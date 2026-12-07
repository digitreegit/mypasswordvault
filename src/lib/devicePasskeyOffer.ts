const PASSWORD_UNLOCK_KEY = "mpv_password_unlock_this_session";
const DISMISSED_KEY = "mpv_device_passkey_offer_dismissed";

/** Remember (per tab session) that the vault was opened with the master password. */
export function markPasswordUnlock(): void {
  try {
    sessionStorage.setItem(PASSWORD_UNLOCK_KEY, "1");
  } catch {
    /* storage unavailable */
  }
}

export function wasPasswordUnlock(): boolean {
  try {
    return sessionStorage.getItem(PASSWORD_UNLOCK_KEY) === "1";
  } catch {
    return false;
  }
}

export function clearPasswordUnlock(): void {
  try {
    sessionStorage.removeItem(PASSWORD_UNLOCK_KEY);
  } catch {
    /* storage unavailable */
  }
}

/** localStorage is per device, so dismissal applies to this device only. */
export function isDevicePasskeyOfferDismissed(userId: string | null | undefined): boolean {
  if (!userId) return false;
  try {
    return localStorage.getItem(`${DISMISSED_KEY}:${userId}`) === "1";
  } catch {
    return false;
  }
}

export function dismissDevicePasskeyOffer(userId: string | null | undefined): void {
  if (!userId) return;
  try {
    localStorage.setItem(`${DISMISSED_KEY}:${userId}`, "1");
  } catch {
    /* storage unavailable */
  }
}
