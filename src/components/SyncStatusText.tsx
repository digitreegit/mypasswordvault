import { useState } from "react";
import { CloudCheck } from "./Icons";
import { useVault } from "../lib/vault";

export function SyncStatusText({ className = "" }: { className?: string }) {
  const { cloudSync, syncVaultNow, t } = useVault();
  const [retrying, setRetrying] = useState(false);
  const [hoverToast, setHoverToast] = useState(false);

  if (cloudSync.state === "idle") return null;

  if (cloudSync.state === "syncing" || retrying) {
    return (
      <span className={`text-caption text-ink-500 ${className}`} role="status">
        {t("vault.syncing")}
      </span>
    );
  }

  if (cloudSync.state === "error") {
    return (
      <span
        className={`inline-flex items-center gap-1 text-caption text-red-600 ${className}`}
        role="status"
      >
        {t("vault.syncFailed")}
        <span aria-hidden>·</span>
        <button
          type="button"
          className="font-medium underline underline-offset-2 hover:text-red-700"
          onClick={() => {
            setRetrying(true);
            void syncVaultNow().finally(() => setRetrying(false));
          }}
        >
          {t("vault.syncRetry")}
        </button>
      </span>
    );
  }

  const label = t("vault.syncedJustNow");

  return (
    <span
      className={`relative inline-flex items-center text-ink-500 ${className}`}
      role="status"
      aria-label={label}
      onMouseEnter={() => setHoverToast(true)}
      onMouseLeave={() => setHoverToast(false)}
      onFocus={() => setHoverToast(true)}
      onBlur={() => setHoverToast(false)}
      tabIndex={0}
    >
      <CloudCheck className="!h-5 !w-5" aria-hidden />
      {hoverToast ? (
        <span
          role="tooltip"
          className="pointer-events-none absolute left-1/2 bottom-full z-50 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-ink-200 bg-white px-2.5 py-1.5 text-xs font-medium text-ink-700 shadow-md"
        >
          {label}
        </span>
      ) : null}
    </span>
  );
}
