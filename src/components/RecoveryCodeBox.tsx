import { useState } from "react";
import { useAuth, getPrimaryAccountEmail } from "../lib/auth";
import { copyTextForClipboard } from "../lib/totp";
import { useVault } from "../lib/vault";
import { downloadTextFile } from "../lib/vaultBackup";
import { Check, Copy, Download } from "./Icons";

function today(): string {
  const d = new Date();
  const two = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

/** Shows a recovery code with copy and download. */
export function RecoveryCodeBox({
  code,
  createdAt,
  primaryDownload = false,
  onSaved,
}: {
  code: string;
  createdAt?: number;
  primaryDownload?: boolean;
  onSaved?: () => void;
}) {
  const { t, locale } = useVault();
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [failed, setFailed] = useState(false);

  async function download() {
    setFailed(false);
    const date = createdAt ? new Date(createdAt).toLocaleDateString() : today();
    const text = t("recovery.fileText", {
      account: (user && getPrimaryAccountEmail(user)) || "-",
      date,
      code,
    });
    try {
      await downloadTextFile(`my-password-vault-recovery-${today()}.txt`, `${text}\n`, {
        extension: ".txt",
        mimeType: "text/plain;charset=utf-8",
      });
      setDownloaded(true);
      onSaved?.();
      window.setTimeout(() => setDownloaded(false), 2500);
    } catch {
      setFailed(true);
    }
  }

  async function copy() {
    await copyTextForClipboard(code);
    setCopied(true);
    onSaved?.();
    window.setTimeout(() => setCopied(false), 2500);
  }

  return (
    <div className="space-y-3" lang={locale === "kr" ? "ko" : undefined}>
      <p
        className="rounded-lg border border-ink-200 bg-ink-50 px-3 py-4 text-center font-mono text-base leading-relaxed text-ink-900 select-all break-words"
        data-testid="recovery-code"
      >
        {code}
      </p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          className={`${primaryDownload ? "btn-primary" : "btn-secondary"} text-sm flex-1 inline-flex items-center justify-center gap-2`}
          onClick={() => void download()}
        >
          {downloaded ? <Check className="h-4 w-4" /> : <Download className="h-4 w-4" />}
          {downloaded ? t("recovery.downloaded") : t("recovery.download")}
        </button>
        <button
          type="button"
          className="btn-secondary text-sm inline-flex items-center justify-center gap-2 sm:px-6"
          onClick={() => void copy()}
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? t("setup.copyRecoveryCodesDone") : t("recovery.copy")}
        </button>
      </div>
      {failed ? <p className="text-sm text-red-600">{t("settings.exportBackupFailed")}</p> : null}
    </div>
  );
}
