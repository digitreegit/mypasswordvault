import { useEffect, useState } from "react";
import { useVault } from "../lib/vault";

function useNow(intervalMs: number): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

export function SyncStatusText({ className = "" }: { className?: string }) {
  const { cloudSync, syncVaultNow, t } = useVault();
  const now = useNow(30_000);
  const [retrying, setRetrying] = useState(false);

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

  const minutes = cloudSync.at ? Math.floor((now - cloudSync.at) / 60_000) : 0;
  const label =
    minutes < 1
      ? t("vault.syncedJustNow")
      : minutes < 60
        ? t("vault.syncedMinutesAgo", { count: minutes })
        : t("vault.syncedAt", {
            time: new Date(cloudSync.at ?? now).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          });

  return (
    <span className={`text-caption text-ink-500 ${className}`} role="status">
      {label}
    </span>
  );
}
