#!/usr/bin/env node
/**
 * Build the browser extension for every supported browser.
 *
 *   npm run extension:build            store builds + zip files to upload
 *   npm run extension:build -- --dev   also trusts http://localhost:5173 (never publish)
 *
 * Output: dist-extension/{chromium,firefox,safari}. Chrome, Edge, Brave, Opera and Vivaldi
 * all use the chromium build. See docs/autofill.md for publishing.
 */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "extension/src");
const outRoot = join(root, "dist-extension");
const dev = process.argv.includes("--dev");
const readJson = (path) => JSON.parse(readFileSync(join(root, path), "utf8"));

const base = readJson("extension/manifest.json");
const locales = readJson("extension/locales.json");

const TARGETS = {
  // storage.session needs Chrome 102.
  chromium: { minimum_chrome_version: "102", background: { service_worker: "background.js" } },
  // Firefox 140 grants site access on install and shows the data declaration.
  firefox: {
    background: { scripts: ["background.js"] },
    browser_specific_settings: {
      gecko: {
        id: "browser@mypasswordvault.app",
        strict_min_version: "140.0",
        // Nothing leaves the browser: logins come from the vault tab and stay in memory.
        data_collection_permissions: { required: ["none"] },
      },
    },
  },
  // Safari has no idle permission.
  safari: {
    background: { service_worker: "background.js" },
    permissions: base.permissions.filter((p) => p !== "idle"),
  },
};

function writeIcons(dir) {
  mkdirSync(dir, { recursive: true });
  for (const size of [16, 32, 48, 128]) {
    execFileSync("sips", [
      "-z", String(size), String(size),
      join(root, "resources/app-icon-1024.png"),
      "--out", join(dir, `icon-${size}.png`),
    ], { stdio: "ignore" });
  }
}

for (const [name, overrides] of Object.entries(TARGETS)) {
  const dir = join(outRoot, name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });

  const manifest = structuredClone({ ...base, ...overrides });
  if (dev) {
    manifest.name = "My Password Vault (dev)";
    manifest.content_scripts[0].matches.push("http://localhost/*");
  }
  writeFileSync(join(dir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);

  for (const [locale, messages] of Object.entries(locales)) {
    const localeDir = join(dir, "_locales", locale);
    mkdirSync(localeDir, { recursive: true });
    writeFileSync(
      join(localeDir, "messages.json"),
      JSON.stringify(Object.fromEntries(Object.entries(messages).map(([k, message]) => [k, { message }]))),
    );
  }

  await build({
    entryPoints: ["background", "vault-bridge", "content-autofill", "popup"].map((f) => join(src, `${f}.js`)),
    outdir: dir,
    bundle: true,
    format: "iife",
    target: ["chrome102", "firefox115", "safari16"],
    define: { __MPV_DEV__: String(dev) },
    legalComments: "none",
  });
  for (const file of ["popup.html", "popup.css"]) cpSync(join(src, file), join(dir, file));
  writeIcons(join(dir, "icons"));

  const zip = join(outRoot, `${name}.zip`);
  rmSync(zip, { force: true });
  if (!dev && name !== "safari") {
    execFileSync("zip", ["-qr", zip, "."], { cwd: dir });
  }
  console.log(`Built ${name}${dev ? " (dev)" : ""} → ${dir}`);
}

const safariProject = join(outRoot, "safari-xcode");
if (process.argv.includes("--safari-app")) {
  if (existsSync(safariProject)) rmSync(safariProject, { recursive: true });
  execFileSync("xcrun", [
    "safari-web-extension-converter", join(outRoot, "safari"),
    "--project-location", safariProject,
    "--app-name", "My Password Vault",
    "--bundle-identifier", "com.skyface.mypasswordvault.safari",
    "--macos-only", "--copy-resources", "--no-open", "--no-prompt", "--force",
  ], { stdio: "inherit" });
}
