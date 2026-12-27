import { entryMatchesPage, rankMatches } from "../../src/lib/siteMatch.ts";
import { ext, VAULT_ORIGINS, VAULT_URL } from "./env.js";

const SESSION_KEY = "mpvAutofillSession";
const ENABLED_KEY = "mpvAutofillEnabled";
const ALARM_LOCK = "mpv-autofill-lock";
/** Used when the vault's own auto-lock is off. */
const MAX_SESSION_MINUTES = 12 * 60;

/**
 * Logins live in `storage.session`: memory only, never written to disk, and not readable by
 * content scripts. Without it (old browsers) they stay in this variable and are lost when
 * the background script stops, which only means opening the vault again.
 */
let memorySession = null;
const sessionStore = ext.storage.session ?? null;

async function readSession() {
  const session = sessionStore
    ? (await sessionStore.get(SESSION_KEY))?.[SESSION_KEY]
    : memorySession;
  if (!session) return null;
  if (Date.now() >= session.lockAt) {
    await clearSession();
    return null;
  }
  return session;
}

async function writeSession(session) {
  if (sessionStore) await sessionStore.set({ [SESSION_KEY]: session });
  else memorySession = session;
  await ext.alarms.create(ALARM_LOCK, { when: session.lockAt });
}

async function clearSession() {
  memorySession = null;
  if (sessionStore) await sessionStore.remove(SESSION_KEY);
  await ext.alarms.clear(ALARM_LOCK);
}

function lockTime(autoLockMinutes) {
  return Date.now() + (autoLockMinutes > 0 ? autoLockMinutes : MAX_SESSION_MINUTES) * 60_000;
}

/** Filling a login counts as activity, like using the vault itself. */
async function extendSession(session) {
  await writeSession({ ...session, lockAt: lockTime(session.autoLockMinutes) });
}

async function isEnabled() {
  return (await ext.storage.local.get(ENABLED_KEY))?.[ENABLED_KEY] !== false;
}

async function setEnabled(enabled) {
  await ext.storage.local.set({ [ENABLED_KEY]: enabled });
  if (!enabled) await clearSession();
  // Pages show or remove their key icons right away.
  for (const tab of await ext.tabs.query({})) {
    if (tab.id == null) continue;
    ext.tabs.sendMessage(tab.id, { type: "autofill-changed", enabled }).catch(() => undefined);
  }
}

async function applyVaultSync(payload) {
  if (!(await isEnabled()) || !Array.isArray(payload?.entries)) return;
  const minutes = Number(payload.autoLockMinutes);
  const autoLockMinutes = Number.isFinite(minutes) && minutes >= 0 ? minutes : 5;
  const entries = payload.entries
    .filter((entry) => entry && typeof entry.id === "string")
    .map((entry) => ({
      id: entry.id,
      site: String(entry.site || ""),
      url: String(entry.url || ""),
      username: String(entry.username || ""),
      password: String(entry.password || ""),
    }));
  await writeSession({ entries, autoLockMinutes, lockAt: lockTime(autoLockMinutes) });
}

const withoutPassword = ({ id, site, url, username }) => ({ id, site, url, username });

function originOf(url) {
  try {
    return new URL(url).origin;
  } catch {
    return "";
  }
}

/** The page the message came from, as reported by the browser and not by the page. */
function classifySender(sender) {
  if (sender.id !== ext.runtime.id) return "unknown";
  if (sender.url?.startsWith(ext.runtime.getURL(""))) return "popup";
  if (sender.frameId === 0 && VAULT_ORIGINS.includes(originOf(sender.url))) return "vault";
  return sender.tab ? "page" : "unknown";
}

const pageHandlers = {
  async "get-matches"(_message, sender) {
    const enabled = await isEnabled();
    const session = enabled ? await readSession() : null;
    return {
      ok: true,
      enabled,
      locked: !session,
      matches: session ? rankMatches(session.entries, sender.url ?? "").map(withoutPassword) : [],
    };
  },
  /** Releases one password, only to a page that login was saved for. */
  async "get-fill-secret"(message, sender) {
    const session = (await isEnabled()) ? await readSession() : null;
    const entry = session?.entries.find((item) => item.id === message.entryId);
    if (!entry || !entryMatchesPage(entry, sender.url ?? "")) return { ok: false };
    await extendSession(session);
    return { ok: true, username: entry.username, password: entry.password };
  },
  async "open-vault"() {
    await openVault();
    return { ok: true };
  },
  async "get-enabled"() {
    return { ok: true, enabled: await isEnabled() };
  },
};

const vaultHandlers = {
  async "vault-hello"() {
    return { ok: true, enabled: await isEnabled() };
  },
  async "vault-sync"(message) {
    await applyVaultSync(message.payload);
    return { ok: true };
  },
  async "vault-lock"() {
    await clearSession();
    return { ok: true };
  },
  async "set-enabled"(message) {
    await setEnabled(message.enabled === true);
    return { ok: true, enabled: await isEnabled() };
  },
};

const popupHandlers = {
  async "popup-state"() {
    const enabled = await isEnabled();
    const session = enabled ? await readSession() : null;
    if (!session) return { ok: true, enabled, locked: true, matches: [], others: [] };
    const [tab] = await ext.tabs.query({ active: true, currentWindow: true });
    const matches = rankMatches(session.entries, tab?.url ?? "");
    const ids = new Set(matches.map((entry) => entry.id));
    return {
      ok: true,
      enabled,
      locked: false,
      matches: matches.map(withoutPassword),
      others: session.entries
        .filter((entry) => !ids.has(entry.id))
        .sort((a, b) => a.site.localeCompare(b.site))
        .map(withoutPassword),
    };
  },
  async "popup-fill"(message) {
    const session = await readSession();
    const entry = session?.entries.find((item) => item.id === message.entryId);
    const [tab] = await ext.tabs.query({ active: true, currentWindow: true });
    if (!entry || tab?.id == null || !entryMatchesPage(entry, tab.url ?? "")) return { ok: false };
    await extendSession(session);
    await ext.tabs.sendMessage(
      tab.id,
      { type: "fill-credentials", origin: originOf(tab.url), username: entry.username, password: entry.password },
      { frameId: 0 },
    );
    return { ok: true };
  },
  /** For a login saved under another site: the user copies it instead of filling it. */
  async "popup-secret"(message) {
    const session = await readSession();
    const entry = session?.entries.find((item) => item.id === message.entryId);
    return entry ? { ok: true, password: entry.password } : { ok: false };
  },
  async "popup-lock"() {
    await clearSession();
    return { ok: true };
  },
  "open-vault": pageHandlers["open-vault"],
  "set-enabled": vaultHandlers["set-enabled"],
};

const HANDLERS = { page: pageHandlers, vault: vaultHandlers, popup: popupHandlers };

async function openVault() {
  const tabs = await ext.tabs.query({});
  const open = tabs.find((tab) => tab.url?.startsWith(VAULT_URL));
  if (open?.id != null) {
    await ext.tabs.update(open.id, { active: true });
    if (open.windowId != null) await ext.windows?.update(open.windowId, { focused: true });
  } else {
    await ext.tabs.create({ url: VAULT_URL });
  }
}

ext.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const handlers = HANDLERS[classifySender(sender)];
  const handler = handlers && Object.hasOwn(handlers, message?.type) ? handlers[message.type] : null;
  if (!handler) {
    sendResponse({ ok: false });
    return false;
  }
  handler(message, sender).then(sendResponse, () => sendResponse({ ok: false }));
  return true;
});

ext.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_LOCK) void clearSession();
});

// Locking the computer locks the extension too.
ext.idle?.onStateChanged?.addListener((state) => {
  if (state === "locked") void clearSession();
});

ext.runtime.onInstalled.addListener(() => {
  void (async () => {
    await clearSession();
    // Connect vault tabs that were already open, so installing needs no reload.
    const urls = VAULT_ORIGINS.map((origin) => `${origin}/*`);
    for (const tab of await ext.tabs.query({ url: urls })) {
      if (tab.id == null) continue;
      await ext.scripting
        ?.executeScript({ target: { tabId: tab.id }, files: ["vault-bridge.js"] })
        .catch(() => undefined);
    }
  })();
});
