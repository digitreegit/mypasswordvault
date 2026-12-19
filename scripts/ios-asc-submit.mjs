#!/usr/bin/env node
/**
 * App Store Connect API helper for My Password Vault (iOS).
 * Reads credentials from ~/.appstoreconnect/mpv.json and
 * ~/.appstoreconnect/private_keys/AuthKey_<KEY_ID>.p8 (never stored in git).
 *
 * Usage:
 *   node scripts/ios-asc-submit.mjs --status
 *   node scripts/ios-asc-submit.mjs --version 1.0.14 --build 21 \
 *     --notes-en "..." [--notes-ko "..."] [--submit]
 */
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ASC_BASE = "https://api.appstoreconnect.apple.com/v1";

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--")) continue;
    const key = a.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith("--")) {
      out[key] = true;
    } else {
      out[key] = next;
      i++;
    }
  }
  return out;
}

function loadConfig() {
  const dir = path.join(os.homedir(), ".appstoreconnect");
  const cfgPath = path.join(dir, "mpv.json");
  if (!fs.existsSync(cfgPath)) {
    throw new Error(`Missing ${cfgPath}`);
  }
  const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
  const p8Path = path.join(dir, "private_keys", `AuthKey_${cfg.keyId}.p8`);
  if (!fs.existsSync(p8Path)) {
    throw new Error(`Missing ${p8Path}`);
  }
  const privateKey = fs.readFileSync(p8Path, "utf8");
  return { ...cfg, privateKey };
}

function b64url(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input, "utf8");
  return buf.toString("base64url");
}

function signAscJwt({ issuerId, keyId, privateKey }) {
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "ES256", kid: keyId, typ: "JWT" }));
  const payload = b64url(
    JSON.stringify({
      iss: issuerId,
      iat: now,
      exp: now + 15 * 60,
      aud: "appstoreconnect-v1",
    }),
  );
  const signingInput = `${header}.${payload}`;
  const sig = crypto.sign("sha256", Buffer.from(signingInput), {
    key: privateKey,
    dsaEncoding: "ieee-p1363",
  });
  return `${signingInput}.${b64url(sig)}`;
}

async function ascFetch(cfg, method, relPath, body) {
  const token = signAscJwt(cfg);
  const url = relPath.startsWith("http") ? relPath : `${ASC_BASE}${relPath}`;
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`ASC ${method} ${relPath} failed (${res.status}): ${text.slice(0, 1000)}`);
  }
  return text ? JSON.parse(text) : {};
}

async function showStatus(cfg) {
  const [versionsRes, buildsRes] = await Promise.all([
    ascFetch(
      cfg,
      "GET",
      `/apps/${cfg.appId}/appStoreVersions?filter[platform]=IOS&limit=5&include=build`,
    ),
    ascFetch(
      cfg,
      "GET",
      `/builds?filter[app]=${cfg.appId}&sort=-uploadedDate&limit=5`,
    ),
  ]);

  const includedBuilds = new Map(
    (versionsRes.included ?? [])
      .filter((x) => x.type === "builds")
      .map((b) => [b.id, b.attributes]),
  );

  console.log("=== App Store Versions ===");
  for (const v of versionsRes.data ?? []) {
    const buildId = v.relationships?.build?.data?.id;
    const b = buildId ? includedBuilds.get(buildId) : null;
    console.log(
      `- ${v.attributes.versionString} | state=${v.attributes.appStoreState} | build=${b?.version ?? "none"} | id=${v.id}`,
    );
  }

  console.log("\n=== Recent Builds ===");
  for (const b of buildsRes.data ?? []) {
    console.log(
      `- build ${b.attributes.version} | processing=${b.attributes.processingState} | uploaded=${b.attributes.uploadedDate} | id=${b.id}`,
    );
  }
}

async function waitForValidBuild(cfg, buildNumber, maxWaitMs = 15 * 60 * 1000) {
  const deadline = Date.now() + maxWaitMs;
  while (Date.now() < deadline) {
    const res = await ascFetch(
      cfg,
      "GET",
      `/builds?filter[app]=${cfg.appId}&filter[version]=${encodeURIComponent(buildNumber)}&sort=-uploadedDate&limit=5`,
    );
    const build = (res.data ?? [])[0];
    if (build) {
      const state = build.attributes.processingState;
      console.log(`Build ${buildNumber}: processingState=${state} (id=${build.id})`);
      if (state === "VALID") return build;
      if (state === "INVALID" || state === "FAILED") {
        throw new Error(`Build ${buildNumber} failed processing: ${state}`);
      }
    } else {
      console.log(`Waiting for build ${buildNumber} to appear in App Store Connect...`);
    }
    await new Promise((r) => setTimeout(r, 15000));
  }
  throw new Error(`Timed out waiting for build ${buildNumber} to become VALID`);
}

async function ensureVersion(cfg, versionString) {
  const res = await ascFetch(
    cfg,
    "GET",
    `/apps/${cfg.appId}/appStoreVersions?filter[platform]=IOS&filter[versionString]=${encodeURIComponent(versionString)}&limit=5`,
  );
  const existing = (res.data ?? []).find(
    (v) => v.attributes.versionString === versionString,
  );
  if (existing) {
    console.log(
      `Reusing existing version ${versionString} (state=${existing.attributes.appStoreState}, id=${existing.id})`,
    );
    return existing;
  }

  const created = await ascFetch(cfg, "POST", "/appStoreVersions", {
    data: {
      type: "appStoreVersions",
      attributes: {
        platform: "IOS",
        versionString,
      },
      relationships: {
        app: { data: { type: "apps", id: cfg.appId } },
      },
    },
  });
  console.log(`Created version ${versionString} (id=${created.data.id})`);
  return created.data;
}

async function updateWhatsNew(cfg, versionId, notesByLocale) {
  const locsRes = await ascFetch(
    cfg,
    "GET",
    `/appStoreVersions/${versionId}/appStoreVersionLocalizations?limit=50`,
  );
  for (const loc of locsRes.data ?? []) {
    const locale = loc.attributes.locale;
    const text =
      notesByLocale[locale] ??
      (locale.startsWith("ko") ? notesByLocale.ko : notesByLocale.en);
    if (!text) continue;
    await ascFetch(cfg, "PATCH", `/appStoreVersionLocalizations/${loc.id}`, {
      data: {
        type: "appStoreVersionLocalizations",
        id: loc.id,
        attributes: { whatsNew: text },
      },
    });
    console.log(`Updated whatsNew for locale ${locale}`);
  }
}

async function attachBuild(cfg, versionId, buildId) {
  await ascFetch(cfg, "PATCH", `/appStoreVersions/${versionId}/relationships/build`, {
    data: { type: "builds", id: buildId },
  });
  console.log(`Attached build ${buildId} to version ${versionId}`);
}

async function submitForReview(cfg, versionId) {
  // Check for existing unsubmitted review submission first.
  const existingRes = await ascFetch(
    cfg,
    "GET",
    `/apps/${cfg.appId}/reviewSubmissions?filter[platform]=IOS&filter[state]=READY_FOR_REVIEW,UNRESOLVED_ISSUES&limit=5`,
  );
  let submissionId = (existingRes.data ?? [])[0]?.id;
  if (!submissionId) {
    const created = await ascFetch(cfg, "POST", "/reviewSubmissions", {
      data: {
        type: "reviewSubmissions",
        attributes: { platform: "IOS" },
        relationships: {
          app: { data: { type: "apps", id: cfg.appId } },
        },
      },
    });
    submissionId = created.data.id;
  }

  const itemsRes = await ascFetch(
    cfg,
    "GET",
    `/reviewSubmissions/${submissionId}/items?limit=20`,
  );
  const alreadyAdded = (itemsRes.data ?? []).some(
    (item) => item.relationships?.appStoreVersion?.data?.id === versionId,
  );
  if (!alreadyAdded) {
    await ascFetch(cfg, "POST", "/reviewSubmissionItems", {
      data: {
        type: "reviewSubmissionItems",
        relationships: {
          reviewSubmission: { data: { type: "reviewSubmissions", id: submissionId } },
          appStoreVersion: { data: { type: "appStoreVersions", id: versionId } },
        },
      },
    });
  }

  await ascFetch(cfg, "PATCH", `/reviewSubmissions/${submissionId}`, {
    data: {
      type: "reviewSubmissions",
      id: submissionId,
      attributes: { submitted: true },
    },
  });
  console.log(`Submitted version ${versionId} for App Review (submission=${submissionId})`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const cfg = loadConfig();

  if (args.status || (!args.version && !args.build)) {
    await showStatus(cfg);
    return;
  }

  const versionString = String(args.version ?? "").trim();
  const buildNumber = String(args.build ?? "").trim();
  if (!versionString || !buildNumber) {
    throw new Error("Both --version and --build are required.");
  }

  const build = await waitForValidBuild(cfg, buildNumber);
  const version = await ensureVersion(cfg, versionString);

  const notesByLocale = {};
  if (args["notes-en"]) notesByLocale.en = String(args["notes-en"]);
  if (args["notes-ko"]) notesByLocale.ko = String(args["notes-ko"]);
  if (Object.keys(notesByLocale).length > 0) {
    await updateWhatsNew(cfg, version.id, notesByLocale);
  }

  await attachBuild(cfg, version.id, build.id);

  if (args.submit) {
    await submitForReview(cfg, version.id);
  } else {
    console.log("Prepared version without submitting (pass --submit to submit for review).");
  }
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
