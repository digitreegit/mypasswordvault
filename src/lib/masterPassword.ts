export const MASTER_PASSWORD_MIN = 10;

const COMMON = [
  "password", "passw0rd", "qwerty", "asdfgh", "zxcvbn", "letmein", "iloveyou",
  "welcome", "admin", "monkey", "dragon", "football", "baseball", "sunshine",
  "princess", "mypasswordvault", "1q2w3e", "qazwsx", "abc123",
];

/** Collapse runs like `aaaa`, `1234` and `dcba` to one character; they add almost nothing. */
function withoutRuns(pw: string): string {
  const chars = [...pw];
  return chars
    .filter((c, i) => {
      if (i === 0) return true;
      const step = c.codePointAt(0)! - chars[i - 1]!.codePointAt(0)!;
      return Math.abs(step) > 1;
    })
    .join("");
}

/**
 * A synced vault can be attacked offline if the server is ever breached, so passwords that
 * a guessing tool tries first are refused. Returns an error key, or null when acceptable.
 */
export function masterPasswordIssue(pw: string): "errors.masterTooShort" | "errors.masterTooWeak" | null {
  if ([...pw].length < MASTER_PASSWORD_MIN) return "errors.masterTooShort";
  let rest = pw.toLowerCase();
  for (const word of COMMON) rest = rest.split(word).join("");
  const effective = withoutRuns(rest);
  if (effective.length < 6 || new Set(effective).size < 5) return "errors.masterTooWeak";
  if (/^\d+$/.test(pw) && pw.length < 16) return "errors.masterTooWeak";
  return null;
}
