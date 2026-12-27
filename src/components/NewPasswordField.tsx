import { useId, useMemo, useState } from "react";
import { masterPasswordIssue } from "../lib/masterPassword";
import { passwordStrengthScore } from "../lib/passwordGenerator";
import { useVault } from "../lib/vault";
import { Eye, EyeOff } from "./Icons";

const BAR = ["bg-red-400", "bg-red-400", "bg-yellow-400", "bg-green-400", "bg-emerald-500"];

export function PasswordField({
  label,
  value,
  onChange,
  autoComplete,
  autoFocus,
  strength = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: "new-password" | "current-password";
  autoFocus?: boolean;
  /** Show the strength meter (for a new master password). */
  strength?: boolean;
}) {
  const { t } = useVault();
  const id = useId();
  const [shown, setShown] = useState(false);
  const score = useMemo(() => {
    const raw = passwordStrengthScore(value);
    // The meter must not call a password strong that the vault then refuses.
    return masterPasswordIssue(value) ? Math.min(raw, 1) : raw;
  }, [value]);

  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="relative">
        <input
          id={id}
          type={shown ? "text" : "password"}
          className={`input pr-12 ${shown ? "font-mono [font-feature-settings:'zero']" : ""}`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={strength ? t("setup.placeholderMin") : undefined}
          autoFocus={autoFocus}
          spellCheck={false}
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete={autoComplete}
        />
        <button
          type="button"
          className="absolute right-1 top-1/2 -translate-y-1/2 p-2 rounded-md text-ink-400 hover:text-accent-600"
          onClick={() => setShown((v) => !v)}
          aria-label={shown ? t("vault.hide") : t("vault.show")}
        >
          {shown ? <EyeOff /> : <Eye />}
        </button>
      </div>
      {strength ? (
        <div className="mt-1 flex items-center gap-2 text-xs">
          <div className="flex-1 h-1.5 rounded bg-ink-100 overflow-hidden">
            <div
              className={`h-full transition-all ${BAR[score]}`}
              style={{ width: `${(score / 4) * 100}%` }}
            />
          </div>
          <span className="text-ink-500 w-20 text-right shrink-0">{t(`strength.${score}`)}</span>
        </div>
      ) : null}
    </div>
  );
}
