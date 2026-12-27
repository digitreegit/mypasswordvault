import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdtemp, rm } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import "fake-indexeddb/auto";

const temp = await mkdtemp(join(tmpdir(), "mpv-protection-"));
test.after(() => rm(temp, { recursive: true, force: true }));
const outfile = join(temp, "lib.mjs");
await build({
  stdin: {
    contents: `
      export * from './src/lib/crypto';
      export * from './src/lib/authV2';
      export * from './src/lib/recoveryKey';
      export * from './src/lib/masterPassword';
      export * from './src/lib/siteMatch';
      export * from './src/lib/vaultMerge';
      export * from './src/lib/vaultBackup';
      export * from './src/lib/i18n/langs/protection_i18n';
      export { nativeLogins } from './src/lib/nativeAutofill';
    `,
    resolveDir: process.cwd(),
    loader: "ts",
  },
  outfile, bundle: true, platform: "node", format: "esm",
  define: { "import.meta.env": "{}" },
});
const lib = await import(pathToFileURL(outfile).href);

const PASSWORD = "correct horse battery staple";
const NEW_PASSWORD = "seven purple lanterns drift";

async function newVault() {
  const m = await lib.createAuthV2Material(PASSWORD);
  const meta = {
    id: "vault", authVersion: 2, salt: lib.toBase64(m.salt), pbkdf2Iterations: m.iterations,
    passwordWrap: m.passwordWrap, verifier: await lib.encryptString(m.dataKey, lib.VERIFIER_PLAINTEXT),
    totpSecret: await lib.encryptString(m.dataKey, ""), totpLabel: "", autoLockMinutes: 5,
    createdAt: 1, updatedAt: 1,
  };
  return { meta, dataKey: m.dataKey, dataKeyBytes: m.dataKeyBytes };
}

test("a recovery code opens the vault and sets a new master password", async () => {
  const { meta, dataKey, dataKeyBytes } = await newVault();
  const secret = await lib.encryptString(dataKey, "saved login");
  const { code, fields } = await lib.createRecoveryKey(dataKey, dataKeyBytes);
  assert.match(code, /^([A-HJ-NP-Z2-9]{4}-){6}[A-HJ-NP-Z2-9]{4}$/);
  const withCode = { ...meta, ...fields };

  // Typed differently, still the same code.
  const typed = code.toLowerCase().replaceAll("-", " ");
  const opened = await lib.dataKeyFromRecoveryCode(withCode, typed);
  const recovered = { ...withCode, ...(await lib.rewrapWithMasterPassword(NEW_PASSWORD, opened.dataKeyBytes)) };

  const { dataKey: key } = await lib.assertMasterPassword(recovered, NEW_PASSWORD);
  assert.equal(await lib.decryptString(key, secret), "saved login");
  await assert.rejects(lib.assertMasterPassword(recovered, PASSWORD), /wrongMaster/);
  assert.equal(recovered.verifier, meta.verifier);
});

test("wrong, malformed and replaced recovery codes are refused", async () => {
  const { meta, dataKey, dataKeyBytes } = await newVault();
  const first = await lib.createRecoveryKey(dataKey, dataKeyBytes);
  const second = await lib.createRecoveryKey(dataKey, dataKeyBytes);
  const current = { ...meta, ...first.fields, ...second.fields };
  await lib.dataKeyFromRecoveryCode(current, second.code);
  for (const bad of [first.code, lib.generateRecoveryKeyCode(), "", "ABCD", `${second.code}A`]) {
    await assert.rejects(lib.dataKeyFromRecoveryCode(current, bad), /invalidRecoveryKey/);
  }
  await assert.rejects(lib.dataKeyFromRecoveryCode(meta, first.code), /invalidRecoveryKey/);
});

test("the stored vault never contains the recovery code in readable form", async () => {
  const { meta, dataKey, dataKeyBytes } = await newVault();
  const { code, fields } = await lib.createRecoveryKey(dataKey, dataKeyBytes);
  const json = lib.buildVaultBackupJson({ ...meta, ...fields }, []);
  assert.ok(!json.includes(code) && !json.includes(code.replaceAll("-", "")));
  const parsed = lib.parseVaultBackup(json).meta;
  assert.equal(await lib.readRecoveryKeyCode(parsed, dataKey), code);
  const other = await newVault();
  await assert.rejects(lib.readRecoveryKeyCode(parsed, other.dataKey));
});

test("a vault from before data keys can be re-wrapped without losing entries", async () => {
  const salt = lib.newSalt();
  const key = await lib.deriveKey(PASSWORD, salt, 310_000);
  const legacy = { salt: lib.toBase64(salt), verifier: await lib.encryptString(key, lib.VERIFIER_PLAINTEXT) };
  const secret = await lib.encryptString(key, "old login");
  const opened = await lib.assertMasterPassword(legacy, PASSWORD);
  const upgraded = { ...legacy, ...(await lib.rewrapWithMasterPassword(NEW_PASSWORD, opened.dataKeyBytes)) };
  const { dataKey } = await lib.assertMasterPassword(upgraded, NEW_PASSWORD);
  assert.equal(await lib.decryptString(dataKey, secret), "old login");
});

test("a later unlock on another device does not bring back the old master password", async () => {
  const { meta, dataKeyBytes, dataKey } = await newVault();
  const { fields } = await lib.createRecoveryKey(dataKey, dataKeyBytes);
  const changed = { ...meta, ...fields, ...(await lib.rewrapWithMasterPassword(NEW_PASSWORD, dataKeyBytes)), updatedAt: 10 };
  const stale = { ...meta, autoLockMinutes: 15, updatedAt: 99 };
  for (const [local, remote] of [[changed, stale], [stale, changed]]) {
    const merged = lib.mergeVaultSnapshots({ meta: local, entries: [] }, { meta: remote, entries: [] }, null);
    assert.equal(merged.meta.passwordWrap, changed.passwordWrap);
    assert.equal(merged.meta.salt, changed.salt);
    assert.equal(merged.meta.recoveryWrap, changed.recoveryWrap);
    assert.equal(merged.meta.autoLockMinutes, 15);
  }
});

test("guessable master passwords are refused", () => {
  for (const pw of ["aaaaaaaaaa", "1234567890", "password123", "qwerty12345", "abcdefghij", "0987654321", "83920174655"]) {
    assert.equal(lib.masterPasswordIssue(pw), "errors.masterTooWeak", pw);
  }
  assert.equal(lib.masterPasswordIssue("short"), "errors.masterTooShort");
  for (const pw of [PASSWORD, "Tr7!kmQ2zv", "우리집고양이는까만색이야"]) assert.equal(lib.masterPasswordIssue(pw), null, pw);
});

test("logins are only offered on the site they were saved for", () => {
  const google = { site: "Google", url: "https://accounts.google.com/signin" };
  const yes = [
    [google, "https://mail.google.com/"],
    [{ url: "github.com" }, "https://github.com/login"],
    [{ site: "naver.com" }, "https://nid.naver.com/"],
    [{ url: "https://a.example.co.uk" }, "https://b.example.co.uk/"],
    [{ url: "http://router.example.com" }, "http://router.example.com/"],
    [{ url: "http://localhost:3000" }, "http://localhost:3000/"],
    [{ url: "https://https://github.com/login" }, "https://github.com/"],
  ];
  const no = [
    [google, "https://google.com.evil.example/"],
    [google, "https://accounts-google.com/"],
    [google, "http://accounts.google.com/"], // https login on an http page
    [{ url: "https://alice.github.io" }, "https://mallory.github.io/"],
    [{ url: "https://a.co.uk" }, "https://b.co.uk/"],
    [{ site: "Google" }, "https://google.com/"], // a name is not a site
    [{ site: "", url: "" }, "https://google.com/"],
    [google, "about:blank"],
    [google, ""],
  ];
  for (const [entry, page] of yes) assert.equal(lib.entryMatchesPage(entry, page), true, page);
  for (const [entry, page] of no) assert.equal(lib.entryMatchesPage(entry, page), false, page);
  const ranked = lib.rankMatches([{ id: 1, url: "https://mail.google.com" }, { id: 2, ...google }], "https://accounts.google.com/");
  assert.deepEqual(ranked.map((e) => e.id), [2, 1]);
});

test("phone autofill gets the owning domain, not a shared one", () => {
  const [a, b] = lib.nativeLogins([
    { id: "1", site: "x", url: "https://alice.github.io/login", username: "u", password: "p" },
    { id: "2", site: "Bank", url: "https://login.bank.co.kr", username: "u", password: "p" },
    { id: "3", site: "note", url: "", username: "", password: "" },
  ]);
  assert.equal(a.domain, "alice.github.io");
  assert.equal(b.domain, "bank.co.kr");
});

test("every language has every recovery and autofill string", () => {
  for (const [locale, count] of Object.entries(lib.PROTECTION_ROW_LENGTHS)) {
    assert.equal(count, lib.PROTECTION_KEY_COUNT, locale);
  }
  const en = lib.PROTECTION_MESSAGES.en;
  for (const [locale, table] of Object.entries(lib.PROTECTION_MESSAGES)) {
    for (const [key, text] of Object.entries(table)) {
      const vars = (s) => (s.match(/\{\{\w+\}\}/g) ?? []).sort().join();
      assert.equal(vars(text), vars(en[key]), `${locale} ${key}`);
      assert.ok(!text.includes("\u2014"), `${locale} ${key} has an em dash`);
    }
  }
  const locales = JSON.parse(readFileSync("extension/locales.json", "utf8"));
  assert.equal(Object.keys(locales).length, 13);
  for (const messages of Object.values(locales)) assert.deepEqual(Object.keys(messages), Object.keys(locales.en));
});
