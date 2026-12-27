/** Finding the login fields on a page and filling them. */

const TEXT_TYPES = new Set(["text", "email", "tel", ""]);
const USER_HINT = /user|e-?mail|login|account|(^|[^a-z])id([^a-z]|$)|아이디|이메일|계정|ログイン|メール|用户|邮箱|帳號/i;
const NOT_USER = /search|query|captcha|otp|one-?time|coupon|promo|zip|postal|검색/i;

export function isVisible(el) {
  if (!el.isConnected || el.disabled || el.readOnly) return false;
  const rect = el.getBoundingClientRect();
  if (rect.width < 40 || rect.height < 14) return false;
  const style = getComputedStyle(el);
  return style.visibility !== "hidden" && style.display !== "none" && Number(style.opacity) > 0.1;
}

/** Includes inputs inside open shadow roots, which many sites use for their login form. */
export function allInputs(root = document, out = []) {
  for (const el of root.querySelectorAll("*")) {
    if (el instanceof HTMLInputElement) out.push(el);
    else if (el.shadowRoot) allInputs(el.shadowRoot, out);
  }
  return out;
}

const hintText = (el) =>
  `${el.name} ${el.id} ${el.placeholder} ${el.getAttribute("aria-label") ?? ""}`;

const autocompleteOf = (el) => (el.getAttribute("autocomplete") ?? "").toLowerCase();

export function isPassword(el) {
  return el.type === "password" && !/one-time-code|cc-/.test(autocompleteOf(el));
}

function isUserCandidate(el) {
  if (!TEXT_TYPES.has(el.type)) return false;
  return !NOT_USER.test(hintText(el)) && !/one-time-code|cc-/.test(autocompleteOf(el));
}

function looksLikeUser(el) {
  if (!isUserCandidate(el)) return false;
  return /username|email|webauthn/.test(autocompleteOf(el)) || el.type === "email" || USER_HINT.test(hintText(el));
}

/** The username field that goes with a password: the best hint before it in the same form. */
export function usernameFor(password, inputs) {
  const before = inputs
    .slice(0, inputs.indexOf(password))
    .filter((el) => isUserCandidate(el) && isVisible(el) && (!password.form || el.form === password.form));
  return before.filter(looksLikeUser).at(-1) ?? before.at(-1) ?? null;
}

/** Every field that should carry the key icon. */
export function loginFields(inputs) {
  const fields = new Set();
  for (const el of inputs) {
    if (!isPassword(el) || !isVisible(el)) continue;
    // A new-password box is for choosing a password, not for an existing login.
    if (autocompleteOf(el).includes("new-password")) continue;
    fields.add(el);
    const user = usernameFor(el, inputs);
    if (user) fields.add(user);
  }
  if (fields.size === 0) {
    // Two-step sign-in pages ask for the username alone first.
    for (const el of inputs) {
      const auto = autocompleteOf(el);
      const inLoginForm = /log-?in|sign-?in|auth/i.test(`${el.form?.id} ${el.form?.action} ${location.pathname}`);
      if (isVisible(el) && isUserCandidate(el) && (/username|webauthn/.test(auto) || (inLoginForm && looksLikeUser(el)))) {
        fields.add(el);
      }
    }
  }
  return fields;
}

function setValue(el, value) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  el.focus({ preventScroll: true });
  setter.call(el, value); // bypasses React's own value tracking
  el.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true, inputType: "insertReplacementText" }));
  el.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
}

/** Fill the form around `anchor`, or the first login form when there is none. */
export function fillLogin(anchor, { username, password }) {
  const inputs = allInputs();
  const visible = inputs.filter((el) => isPassword(el) && isVisible(el) && !autocompleteOf(el).includes("new-password"));
  let passwordEl = null;
  if (anchor && isPassword(anchor)) passwordEl = anchor;
  else if (anchor) {
    passwordEl = visible.find((el) => usernameFor(el, inputs) === anchor) ??
      visible.find((el) => el.form && el.form === anchor.form) ?? null;
  } else passwordEl = visible[0] ?? null;

  const userEl = anchor && !isPassword(anchor)
    ? anchor
    : passwordEl
      ? usernameFor(passwordEl, inputs)
      : [...loginFields(inputs)][0] ?? null;
  if (userEl && username) setValue(userEl, username);
  if (passwordEl && password) setValue(passwordEl, password);
  return Boolean(userEl || passwordEl);
}
