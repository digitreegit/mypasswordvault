/* global __MPV_DEV__ */
export const ext = globalThis.browser ?? globalThis.chrome;

const PRODUCTION = "https://mypasswordvault.app";
/** Development builds (`npm run extension:build -- --dev`) also trust the local dev server. */
const DEV = "http://localhost:5173";

export const VAULT_ORIGINS = __MPV_DEV__ ? [PRODUCTION, DEV] : [PRODUCTION];
export const VAULT_URL = __MPV_DEV__ ? `${DEV}/app/` : `${PRODUCTION}/app/`;

export function msg(key, substitution) {
  return ext.i18n.getMessage(key, substitution) || key;
}
