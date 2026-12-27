import {
  decryptBytes,
  decryptString,
  encryptBytes,
  encryptString,
  fromBase64,
  importAesGcmKey,
  newSalt,
  randomBytes,
  toBase64,
  VERIFIER_PLAINTEXT,
} from "./crypto";
import { AppError } from "./errors";
import type { VaultMeta } from "./storage";

/**
 * Recovery code: a random 140-bit secret that wraps the vault data key, so the owner can
 * open the vault and choose a new master password after forgetting the old one.
 *
 * The server only ever sees `recoveryWrap` (data key encrypted by the code) and
 * `recoveryEnc` (the code encrypted by the data key, for downloading it again while the
 * vault is unlocked). Neither can be read without the code or an unlocked vault.
 */
export type RecoveryFields = Pick<
  VaultMeta,
  "recoveryWrap" | "recoverySalt" | "recoveryEnc" | "recoveryCreatedAt"
>;

// 32 symbols, so `byte % 32` is unbiased. No I, O, 0 or 1.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const GROUPS = 7;
const GROUP_LEN = 4;
const CODE_LEN = GROUPS * GROUP_LEN;
const HKDF_INFO = new TextEncoder().encode("mypasswordvault::recovery-code::v1");

function formatCode(raw: string): string {
  return raw.match(new RegExp(`.{1,${GROUP_LEN}}`, "g"))?.join("-") ?? raw;
}

export function generateRecoveryKeyCode(): string {
  const raw = Array.from(randomBytes(CODE_LEN), (b) => ALPHABET[b % ALPHABET.length]).join("");
  return formatCode(raw);
}

/** Ignore case, spaces and any kind of dash; null when it cannot be a recovery code. */
export function normalizeRecoveryKeyCode(input: string): string | null {
  const raw = input.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (raw.length !== CODE_LEN) return null;
  return [...raw].every((c) => ALPHABET.includes(c)) ? raw : null;
}

async function wrappingKey(normalized: string, salt: Uint8Array): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(normalized),
    "HKDF",
    false,
    ["deriveKey"],
  );
  // The code is uniformly random with 140 bits of entropy, so no slow hash is needed.
  return crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: salt as BufferSource, info: HKDF_INFO },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

export async function createRecoveryKey(
  dataKey: CryptoKey,
  dataKeyBytes: Uint8Array,
): Promise<{ code: string; fields: Required<RecoveryFields> }> {
  const code = generateRecoveryKeyCode();
  const salt = newSalt();
  const key = await wrappingKey(normalizeRecoveryKeyCode(code)!, salt);
  return {
    code,
    fields: {
      recoveryWrap: await encryptBytes(key, dataKeyBytes),
      recoverySalt: toBase64(salt),
      recoveryEnc: await encryptString(dataKey, code),
      recoveryCreatedAt: Date.now(),
    },
  };
}

export function hasRecoveryKey(meta: RecoveryFields | null | undefined): boolean {
  return Boolean(meta?.recoveryWrap && meta.recoverySalt);
}

/** The code itself, readable only while the vault is unlocked. */
export async function readRecoveryKeyCode(
  meta: RecoveryFields,
  dataKey: CryptoKey,
): Promise<string | null> {
  if (!hasRecoveryKey(meta) || !meta.recoveryEnc) return null;
  return decryptString(dataKey, meta.recoveryEnc);
}

export async function dataKeyFromRecoveryCode(
  meta: VaultMeta,
  input: string,
): Promise<{ dataKey: CryptoKey; dataKeyBytes: Uint8Array }> {
  const normalized = normalizeRecoveryKeyCode(input);
  if (!normalized || !meta.recoveryWrap || !meta.recoverySalt) {
    throw new AppError("errors.invalidRecoveryKey");
  }
  try {
    const key = await wrappingKey(normalized, fromBase64(meta.recoverySalt));
    const dataKeyBytes = await decryptBytes(key, meta.recoveryWrap);
    const dataKey = await importAesGcmKey(dataKeyBytes);
    if ((await decryptString(dataKey, meta.verifier)) === VERIFIER_PLAINTEXT) {
      return { dataKey, dataKeyBytes };
    }
    dataKeyBytes.fill(0);
  } catch {
    // AES-GCM authentication failure: not this vault's code.
  }
  throw new AppError("errors.invalidRecoveryKey");
}
