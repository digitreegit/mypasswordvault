import { ext, VAULT_ORIGINS } from "./env.js";

const CHANNEL = "mpv-extension-bridge-v1";

/** Runs only on the vault's own pages and passes its messages to the background script. */
function start() {
  if (window.top !== window || !VAULT_ORIGINS.includes(location.origin)) return;
  if (globalThis.__mpvBridge) return;
  globalThis.__mpvBridge = true;

  const announce = (enabled) =>
    window.postMessage(
      { channel: CHANNEL, source: "mpv-extension", type: "present", autofillEnabled: enabled },
      location.origin,
    );

  // Rejects when the extension was updated or removed while this tab stayed open.
  const send = (message) => {
    try {
      return Promise.resolve(ext.runtime.sendMessage(message)).catch(() => null);
    } catch {
      return Promise.resolve(null);
    }
  };

  const hello = async () => {
    const state = await send({ type: "vault-hello" });
    if (state?.ok) announce(state.enabled);
  };

  window.addEventListener("message", (event) => {
    if (event.source !== window || event.origin !== location.origin) return;
    const data = event.data;
    if (data?.channel !== CHANNEL || data.source !== "mpv-vault") return;
    if (data.type === "hello") void hello();
    else if (data.type === "sync") void send({ type: "vault-sync", payload: data.payload });
    else if (data.type === "lock") void send({ type: "vault-lock" });
    else if (data.type === "set-autofill") {
      void send({ type: "set-enabled", enabled: data.payload?.enabled === true }).then((state) => {
        if (state?.ok) announce(state.enabled);
      });
    }
  });

  ext.runtime.onMessage.addListener((message) => {
    if (message?.type === "autofill-changed") announce(message.enabled);
  });

  void hello();
}

start();
