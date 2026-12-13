import React, { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowPathIcon,
  CheckIcon,
  ChevronDownIcon,
  ClipboardDocumentIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { useAuth } from "../lib/auth";
import { subscribeLocaleChanged } from "../lib/appLocale";
import { translate } from "../lib/i18n/bundles";
import {
  detectBrowserLocale,
  normalizeLocale,
  persistStoredLocale,
  readStoredLocale,
  localeToHtmlLang,
  type Locale,
} from "../lib/i18n/locale";
import { notifyLocaleChanged } from "../lib/appLocale";
import { LanguageMenu } from "./LanguageMenu";
import {
  adminAddComplaint,
  adminDeleteUser,
  adminGrantComplimentary,
  adminRefund,
  adminResolveComplaint,
  adminRevokeComplimentary,
  fetchAdminComplaints,
  fetchAdminCustomers,
  fetchAdminStats,
  fetchComplimentaryGrants,
  type AdminComplaint,
  type AdminComplimentaryGrant,
  type AdminCustomerRow,
  type AdminStats,
} from "../lib/adminApi";
import { AdminRegionBarChart, AdminSalesBarChart } from "./AdminSalesBarChart";
import { ModalCloseButton } from "./ModalCloseButton";
import {
  nativeFixedHeaderClass,
  nativeMainScrollClass,
  nativeScreenRootClass,
} from "../lib/nativeLayout";

const EMPTY_STATS: AdminStats = {
  sales_today: 0,
  sales_amount_cents_today: 0,
  sales_total: 0,
  sales_amount_cents_total: 0,
  free_signups_today: 0,
  signups_total: 0,
  paid_members: 0,
  free_members: 0,
  open_complaints: 0,
  sales_by_platform: { web: 0, ios: 0, android: 0 },
  sales_amount_cents_by_platform: { web: 0, ios: 0, android: 0 },
  sales_by_country: [],
  signups_by_country: [],
  signups_by_platform: { web: 0, ios: 0, android: 0, unknown: 0 },
};

function normalizeAdminStats(raw: Partial<AdminStats>): AdminStats {
  return {
    ...EMPTY_STATS,
    ...raw,
    sales_by_platform: {
      ...EMPTY_STATS.sales_by_platform,
      ...(raw.sales_by_platform ?? {}),
    },
    sales_amount_cents_by_platform: {
      ...EMPTY_STATS.sales_amount_cents_by_platform,
      ...(raw.sales_amount_cents_by_platform ?? {}),
    },
    signups_by_platform: {
      ...EMPTY_STATS.signups_by_platform,
      ...(raw.signups_by_platform ?? {}),
    },
    sales_by_country: raw.sales_by_country ?? [],
    signups_by_country: raw.signups_by_country ?? [],
  };
}

function signupRegionStatsForDisplay(
  stats: AdminStats,
): { country: string; count: number }[] {
  if (stats.signups_by_country.length > 0) return stats.signups_by_country;
  const total = (stats.paid_members ?? 0) + (stats.free_members ?? 0);
  if (total <= 0) return [];
  return [{ country: "unknown", count: total }];
}

function regionStatsForDisplay(
  stats: AdminStats,
): { country: string; count: number }[] {
  if (stats.sales_by_country.length > 0) return stats.sales_by_country;
  const paid = stats.sales_total ?? 0;
  if (paid <= 0) return [];
  return [{ country: "unknown", count: paid }];
}

const LICENSE_AMOUNT_CENTS = 499;
const CUSTOMERS_PAGE_SIZE = 10;

/** Shared surface – IRIS-like: thin border, no shadow. */
const ADMIN_CARD =
  "rounded-lg border border-ink-200 bg-white";

const ADMIN_HEADER_ICON_BTN =
  "ui-icon-btn ui-icon-btn--compact text-ink-600 shrink-0";

const ADMIN_BTN =
  "inline-flex items-center justify-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0";
const ADMIN_BTN_TABLE =
  "inline-flex items-center justify-center gap-0.5 rounded-md px-2 py-1 text-[11px] leading-tight font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0 whitespace-nowrap";
const ADMIN_BTN_FIELD =
  "inline-flex items-center justify-center gap-1 rounded-md px-3 py-2 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0 self-end";
const ADMIN_BTN_PRIMARY = `${ADMIN_BTN} btn-primary border-0`;
const ADMIN_BTN_PRIMARY_FIELD = `${ADMIN_BTN_FIELD} btn-primary border-0`;
const ADMIN_BTN_SECONDARY = `${ADMIN_BTN} bg-transparent text-ink-700 hover:bg-ink-50 border border-ink-200`;
const ADMIN_BTN_SECONDARY_TABLE = `${ADMIN_BTN_TABLE} bg-transparent text-ink-600 hover:bg-ink-50 border border-ink-200`;
const ADMIN_BTN_SECONDARY_DANGER = `${ADMIN_BTN_SECONDARY} text-red-600 border-red-200 hover:bg-red-50`;
const ADMIN_BTN_SECONDARY_DANGER_TABLE = `${ADMIN_BTN_SECONDARY_TABLE} text-red-600 border-red-200 hover:bg-red-50`;

function formatMoney(cents: number | null, currency: string) {
  if (cents == null) return "–";
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: currency.toUpperCase(),
      signDisplay: cents < 0 ? "always" : "auto",
    }).format(cents / 100);
  } catch {
    return cents < 0
      ? `-$${(Math.abs(cents) / 100).toFixed(2)}`
      : `$${(cents / 100).toFixed(2)}`;
  }
}

function rowAmount(row: AdminCustomerRow): number | null {
  if (row.isAdmin) return null;
  if (row.amountCents != null) return row.amountCents;
  if (!row.licenseKey && !row.purchasedAt && !row.refunded) return null;
  const base = LICENSE_AMOUNT_CENTS;
  return row.refunded ? -base : base;
}

function displayPlatform(
  row: AdminCustomerRow,
): AdminCustomerRow["purchasePlatform"] {
  if (row.purchasePlatform) return row.purchasePlatform;
  if (row.signupPlatform) return row.signupPlatform;
  if (row.licenseKey || row.purchasedAt || row.complimentary) return "web";
  if (row.isAdmin || row.plan === "pro") return "web";
  return null;
}

function displayRowDate(row: AdminCustomerRow): string | null {
  return row.purchasedAt ?? row.createdAt ?? null;
}

function formatDate(iso: string | null) {
  if (!iso) return "–";
  return new Date(iso).toLocaleString();
}

function platformLabel(
  platform: AdminCustomerRow["purchasePlatform"],
  t: (key: string) => string,
): string | null {
  if (!platform) return null;
  switch (platform) {
    case "web":
      return t("admin.platformWeb");
    case "ios":
      return t("admin.platformIos");
    case "android":
      return t("admin.platformAndroid");
    default:
      return null;
  }
}

function countryStatLabel(country: string, locale: Locale, t: (key: string) => string): string {
  if (country === "unknown") return t("admin.statsCountryUnknown");
  try {
    const name = new Intl.DisplayNames([localeToHtmlLang(locale)], {
      type: "region",
    }).of(country);
    return name ? `${name} (${country})` : country;
  } catch {
    return country;
  }
}

function AdminEmptyMark() {
  return <span className="text-ink-300">–</span>;
}

function AdminCustomerPlanBadges({
  row,
  planBadge,
  t,
}: {
  row: AdminCustomerRow;
  planBadge: { pro: string; free: string };
  t: (key: string) => string;
}) {
  if (row.isAdmin) {
    return (
      <span className="inline-flex rounded-md bg-ink-900 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
        {t("admin.badgeAdmin")}
      </span>
    );
  }
  if (row.refunded) {
    return (
      <span className="inline-flex rounded-md bg-red-50 px-2 py-0.5 text-[10px] font-medium text-red-700">
        {t("admin.badgeRefunded")}
      </span>
    );
  }
  if (row.plan === "pro") {
    return (
      <span className="inline-flex flex-wrap items-center gap-1">
        <span className="inline-flex rounded-md border border-ink-200 bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink-800">
          {planBadge.pro}
        </span>
        {row.complimentary ? (
          <span className="inline-flex rounded-md bg-ink-100 px-2 py-0.5 text-[10px] font-medium text-ink-600">
            {t("admin.badgeComplimentary")}
          </span>
        ) : null}
      </span>
    );
  }
  return (
    <span className="inline-flex rounded-md bg-ink-50 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-ink-500">
      {planBadge.free}
    </span>
  );
}

function AdminCustomerActions({
  row,
  sessionUserId,
  busyId,
  t,
  onComplaint,
  onRefund,
  onDelete,
  className = "",
  compact = false,
}: {
  row: AdminCustomerRow;
  sessionUserId: string | undefined;
  busyId: string | null;
  t: (key: string) => string;
  onComplaint: (row: AdminCustomerRow) => void;
  onRefund: (row: AdminCustomerRow) => void;
  onDelete: (row: AdminCustomerRow) => void;
  className?: string;
  compact?: boolean;
}) {
  const btnSecondary = compact ? ADMIN_BTN_SECONDARY_TABLE : ADMIN_BTN_SECONDARY;
  const btnDanger = compact ? ADMIN_BTN_SECONDARY_DANGER_TABLE : ADMIN_BTN_SECONDARY_DANGER;
  const deleteBtnClass = compact
    ? "inline-flex shrink-0 items-center justify-center rounded-md p-1 text-ink-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50 disabled:pointer-events-none"
    : "inline-flex shrink-0 items-center justify-center rounded-md p-1.5 text-ink-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50 disabled:pointer-events-none";

  return (
    <div
      className={`admin-customers-actions flex flex-row flex-nowrap gap-1.5 justify-end items-center ${className}`.trim()}
    >
      {!row.isAdmin ? (
        <button
          type="button"
          className={btnSecondary}
          disabled={busyId === `complaint-${row.userId}`}
          onClick={() => onComplaint(row)}
        >
          {t("admin.complaint")}
        </button>
      ) : null}
      {row.licenseKey && !row.refunded && !row.isAdmin && row.plan === "pro" ? (
        <button
          type="button"
          className={btnDanger}
          disabled={busyId === row.userId}
          onClick={() => void onRefund(row)}
        >
          {t("admin.refund")}
        </button>
      ) : null}
      {!row.licenseKey &&
      !row.refunded &&
      !row.isAdmin &&
      row.plan === "pro" &&
      (row.purchasePlatform === "ios" || row.purchasePlatform === "android") ? (
        <a
          className={btnSecondary}
          href={
            row.purchasePlatform === "ios"
              ? "https://reportaproblem.apple.com/"
              : "https://play.google.com/console/u/0/developers/6539843721306476188/orders"
          }
          target="_blank"
          rel="noopener noreferrer"
          title={t(
            row.purchasePlatform === "ios"
              ? "admin.storeRefundIosHint"
              : "admin.storeRefundAndroidHint",
          )}
        >
          {t(
            row.purchasePlatform === "ios"
              ? "admin.storeRefundIos"
              : "admin.storeRefundAndroid",
          )}
        </a>
      ) : null}
      <button
        type="button"
        className={deleteBtnClass}
        disabled={
          busyId === `delete-${row.userId}` || row.userId === sessionUserId
        }
        title={t("admin.deleteUser")}
        aria-label={t("admin.deleteUser")}
        onClick={() => onDelete(row)}
      >
        <TrashIcon className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} aria-hidden />
      </button>
    </div>
  );
}

function AdminCustomerMobileCard({
  row,
  planBadge,
  sessionUserId,
  busyId,
  t,
  onComplaint,
  onRefund,
  onDelete,
}: {
  row: AdminCustomerRow;
  planBadge: { pro: string; free: string };
  sessionUserId: string | undefined;
  busyId: string | null;
  t: (key: string, vars?: Record<string, string | number>) => string;
  onComplaint: (row: AdminCustomerRow) => void;
  onRefund: (row: AdminCustomerRow) => void;
  onDelete: (row: AdminCustomerRow) => void;
}) {
  const amount = rowAmount(row);
  const platform = platformLabel(displayPlatform(row), t);

  return (
    <li className="px-4 py-4 space-y-3">
      <div className="min-w-0">
        {row.email ? (
          <p className="font-medium text-ink-900 break-all">{row.email}</p>
        ) : (
          <AdminEmptyMark />
        )}
        <div className="mt-2">
          <AdminCustomerPlanBadges row={row} planBadge={planBadge} t={t} />
        </div>
      </div>

      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm">
        <dt className="text-ink-500">{t("admin.colPlatform")}</dt>
        <dd className="text-ink-800 min-w-0">
          {platform ?? <AdminEmptyMark />}
        </dd>

        <dt className="text-ink-500">{t("admin.colPurchased")}</dt>
        <dd className="text-ink-800 min-w-0">
          {displayRowDate(row) ? formatDate(displayRowDate(row)) : <AdminEmptyMark />}
        </dd>

        <dt className="text-ink-500">{t("admin.colAmount")}</dt>
        <dd
          className={`tabular-nums min-w-0 ${
            row.refunded && !row.isAdmin
              ? "text-red-700 font-medium"
              : amount != null
                ? "text-emerald-600 font-medium"
                : "text-ink-800"
          }`}
        >
          {amount != null ? (
            formatMoney(amount, row.currency)
          ) : (
            <AdminEmptyMark />
          )}
        </dd>

        {row.licenseKey ? (
          <>
            <dt className="text-ink-500 self-center">{t("admin.colLicenseKey")}</dt>
            <dd className="min-w-0">
              <LicenseKeyCell licenseKey={row.licenseKey} t={t} />
            </dd>
          </>
        ) : null}
      </dl>

      <AdminCustomerActions
        row={row}
        sessionUserId={sessionUserId}
        busyId={busyId}
        t={t}
        onComplaint={onComplaint}
        onRefund={onRefund}
        onDelete={onDelete}
        className="justify-start pt-1 border-t border-ink-100"
      />
    </li>
  );
}

function adminErrorLabel(
  code: string,
  t: (key: string, vars?: Record<string, string | number>) => string,
): string {
  const key = `admin.err.${code}`;
  const translated = t(key);
  if (translated !== key) return translated;
  if (/non-2xx/i.test(code)) return t("admin.err.function_error");
  return code;
}

type AdminStatAccordionKey =
  | "salesToday"
  | "salesTotal"
  | "salesTotalExtra";

function StatBox({
  label,
  value,
  amount,
  amountClassName = "text-emerald-600",
  hint,
  children,
}: {
  label: string;
  value: string | number;
  amount?: string;
  amountClassName?: string;
  hint?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={`${ADMIN_CARD} p-5`}>
      <p className="text-[11px] font-medium uppercase tracking-wider text-ink-400">
        {label}
      </p>
      <div className="mt-3 flex items-baseline justify-between gap-3">
        <p className="text-3xl font-semibold tracking-tight text-ink-900 tabular-nums">
          {value}
        </p>
        {amount ? (
          <p
            className={`text-sm font-medium tabular-nums shrink-0 ${amountClassName}`}
          >
            {amount}
          </p>
        ) : null}
      </div>
      {hint ? (
        <p className="mt-2 text-xs text-ink-400 leading-snug">{hint}</p>
      ) : null}
      {children ? <div className="mt-4">{children}</div> : null}
    </div>
  );
}

function AccordionStatBox({
  panelId,
  label,
  value,
  amount,
  amountClassName = "text-emerald-600",
  hint,
  expanded,
  onToggle,
  children,
}: {
  panelId: string;
  label: string;
  value: string | number;
  amount?: string;
  amountClassName?: string;
  hint?: string;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className={`${ADMIN_CARD} overflow-hidden`}>
      <button
        type="button"
        className="w-full p-5 text-left hover:bg-ink-50/40 transition-colors"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={onToggle}
      >
        <div className="flex items-start gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-wider text-ink-400">
              {label}
            </p>
            <div className="mt-3 flex items-baseline justify-between gap-3">
              <p className="text-3xl font-semibold tracking-tight text-ink-900 tabular-nums">
                {value}
              </p>
              {amount ? (
                <p
                  className={`text-sm font-medium tabular-nums shrink-0 ${amountClassName}`}
                >
                  {amount}
                </p>
              ) : null}
            </div>
            {hint ? (
              <p className="mt-2 text-xs text-ink-400 leading-snug">{hint}</p>
            ) : null}
          </div>
          <ChevronDownIcon
            className={`h-5 w-5 shrink-0 text-ink-300 transition-transform duration-200 ${
              expanded ? "rotate-180" : ""
            }`}
            aria-hidden
          />
        </div>
      </button>
      {expanded ? (
        <div
          id={panelId}
          className="px-5 pb-5 border-t border-ink-100"
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}

function LicenseKeyCell({
  licenseKey,
  t,
}: {
  licenseKey: string;
  t: (key: string, vars?: Record<string, string | number>) => string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(licenseKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  }

  const label = copied ? t("admin.licenseKeyCopied") : t("admin.copyLicenseKey");

  return (
    <div className="admin-license-key-cell flex items-center gap-1 min-w-0 w-full max-w-full overflow-hidden">
      <span
        className="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-xs font-mono text-ink-700"
        title={licenseKey}
      >
        {licenseKey}
      </span>
      <button
        type="button"
        className="admin-license-key-copy inline-flex shrink-0 items-center justify-center rounded-md p-1 text-ink-600 hover:bg-ink-100 hover:text-ink-900 transition-colors disabled:opacity-50"
        aria-label={label}
        title={label}
        onClick={() => void handleCopy()}
      >
        {copied ? (
          <CheckIcon className="h-4 w-4 text-emerald-600" aria-hidden />
        ) : (
          <ClipboardDocumentIcon className="h-4 w-4" aria-hidden />
        )}
      </button>
    </div>
  );
}

function AdminPortalDialog({
  titleId,
  title,
  closeLabel,
  onClose,
  children,
  footer,
  size = "md",
}: {
  titleId: string;
  title: string;
  closeLabel: string;
  onClose: () => void;
  children: React.ReactNode;
  footer: React.ReactNode;
  size?: "md" | "lg";
}) {
  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`card w-full shadow-lg max-h-[85vh] overflow-hidden flex flex-col ${
          size === "lg" ? "max-w-lg" : "max-w-md"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="action-modal__header px-5 py-3 border-b border-ink-200">
          <div className="flex items-center justify-between gap-2">
            <h2
              id={titleId}
              className="font-sans text-lg font-semibold text-ink-900 tracking-tight leading-tight"
            >
              {title}
            </h2>
            <ModalCloseButton onClick={onClose} ariaLabel={closeLabel} />
          </div>
        </div>
        <div className="px-5 py-4 space-y-3 keyboard-scroll-root min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {children}
        </div>
        <div className="action-modal__footer px-5 py-3 border-t border-ink-100 flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
          {footer}
        </div>
      </div>
    </div>,
    document.body,
  );
}

function AdminSelect({
  id,
  label,
  value,
  onChange,
  children,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="label text-xs" htmlFor={id}>
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          className="input text-sm w-full appearance-none bg-white pr-10"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {children}
        </select>
        <span
          className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-ink-400"
          aria-hidden
        >
          <ChevronDownIcon className="h-4 w-4" />
        </span>
      </div>
    </div>
  );
}

export function AdminDashboard() {
  const { session, signOut } = useAuth();
  const [locale, setLocale] = useState<Locale>(
    () => readStoredLocale() ?? normalizeLocale(detectBrowserLocale()),
  );
  const t = useCallback(
    (k: string, v?: Record<string, string | number>) => translate(locale, k, v),
    [locale],
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [rows, setRows] = useState<AdminCustomerRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [complaints, setComplaints] = useState<AdminComplaint[]>([]);
  const [grants, setGrants] = useState<AdminComplimentaryGrant[]>([]);
  const [grantEmail, setGrantEmail] = useState("");
  const [grantNote, setGrantNote] = useState("");
  const [grantMsg, setGrantMsg] = useState<string | null>(null);
  const [complimentaryOpen, setComplimentaryOpen] = useState(false);

  const [q, setQ] = useState("");
  const [plan, setPlan] = useState<"all" | "pro" | "free">("all");
  const [refunded, setRefunded] = useState<"all" | "yes" | "no">("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [complaintTarget, setComplaintTarget] = useState<AdminCustomerRow | null>(
    null,
  );
  const [complaintNote, setComplaintNote] = useState("");
  const [complaintError, setComplaintError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminCustomerRow | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [refundTarget, setRefundTarget] = useState<AdminCustomerRow | null>(null);
  const [refundError, setRefundError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ title: string; message: string } | null>(
    null,
  );
  const [expandedStats, setExpandedStats] = useState<Set<AdminStatAccordionKey>>(
    () => new Set(),
  );

  const toggleStatAccordion = useCallback((key: AdminStatAccordionKey) => {
    setExpandedStats((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  useEffect(() => subscribeLocaleChanged(setLocale), []);

  const changeLocale = useCallback((next: Locale) => {
    const L = normalizeLocale(next);
    setLocale(L);
    persistStoredLocale(L);
    notifyLocaleChanged(L);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    const [statsR, listR, compR, grantsR] = await Promise.all([
      fetchAdminStats(),
      fetchAdminCustomers({
        q,
        plan,
        refunded,
        limit: CUSTOMERS_PAGE_SIZE,
        offset: page * CUSTOMERS_PAGE_SIZE,
      }),
      fetchAdminComplaints(),
      fetchComplimentaryGrants(),
    ]);

    const fatalCode =
      (!statsR.ok &&
        (statsR.error === "forbidden" ||
          statsR.error === "admin_not_configured")) ||
      (!listR.ok &&
        (listR.error === "forbidden" ||
          listR.error === "admin_not_configured"))
        ? !statsR.ok
          ? statsR.error
          : !listR.ok
            ? listR.error
            : "forbidden"
        : null;

    if (fatalCode) {
      setError(fatalCode);
      setLoading(false);
      return;
    }

    const errors: string[] = [];

    if (statsR.ok) setStats(normalizeAdminStats(statsR.data.stats));
    else if (listR.ok) setStats(EMPTY_STATS);
    else errors.push(adminErrorLabel(statsR.error, t));

    if (listR.ok) {
      setRows(listR.data.rows);
      setTotal(listR.data.total);
      const maxPage = Math.max(
        0,
        Math.ceil(listR.data.total / CUSTOMERS_PAGE_SIZE) - 1,
      );
      if (page > maxPage) setPage(maxPage);
    } else errors.push(adminErrorLabel(listR.error, t));

    if (compR.ok) setComplaints(compR.data.complaints);
    if (grantsR.ok) setGrants(grantsR.data.grants);

    setError(errors.length ? errors.join(" · ") : null);
    setLoading(false);
  }, [q, plan, refunded, page, t]);

  const pageCount = Math.max(1, Math.ceil(total / CUSTOMERS_PAGE_SIZE) || 1);
  const rangeFrom = total === 0 ? 0 : page * CUSTOMERS_PAGE_SIZE + 1;
  const rangeTo = Math.min(total, (page + 1) * CUSTOMERS_PAGE_SIZE);

  useEffect(() => {
    void load();
  }, [load]);

  const planBadge = useMemo(
    () => ({
      pro: t("settings.planBadgePro"),
      free: t("settings.planBadgeFree"),
    }),
    [t],
  );

  const regionStats = useMemo(
    () => (stats ? regionStatsForDisplay(stats) : []),
    [stats],
  );

  const signupRegionStats = useMemo(
    () => (stats ? signupRegionStatsForDisplay(stats) : []),
    [stats],
  );

  function openRefundModal(row: AdminCustomerRow) {
    if (!row.licenseKey || row.refunded) return;
    setRefundError(null);
    setRefundTarget(row);
  }

  function closeRefundModal() {
    setRefundTarget(null);
    setRefundError(null);
  }

  async function submitRefund() {
    if (!refundTarget?.licenseKey || refundTarget.refunded) return;
    const row = refundTarget;
    const sessionId = row.licenseKey;
    if (!sessionId) return;
    setRefundError(null);
    setBusyId(row.userId);
    const r = await adminRefund(sessionId);
    setBusyId(null);
    if (!r.ok) {
      setRefundError(adminErrorLabel(r.error, t));
      return;
    }
    closeRefundModal();
    void load();
  }

  async function handleRefund(row: AdminCustomerRow) {
    openRefundModal(row);
  }

  useEffect(() => {
    if (
      !complaintTarget &&
      !deleteTarget &&
      !refundTarget &&
      !notice &&
      !complimentaryOpen
    ) {
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (notice) setNotice(null);
        else if (complimentaryOpen) closeComplimentaryModal();
        else if (refundTarget) closeRefundModal();
        else if (deleteTarget) closeDeleteModal();
        else closeComplaintModal();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [complaintTarget, deleteTarget, refundTarget, notice, complimentaryOpen]);

  function openComplimentaryModal() {
    setGrantMsg(null);
    setComplimentaryOpen(true);
  }

  function closeComplimentaryModal() {
    setComplimentaryOpen(false);
    setGrantMsg(null);
  }

  function openComplaintModal(row: AdminCustomerRow) {
    setComplaintError(null);
    setComplaintTarget(row);
    setComplaintNote("");
  }

  function closeComplaintModal() {
    setComplaintTarget(null);
    setComplaintNote("");
    setComplaintError(null);
  }

  async function submitComplaint() {
    if (!complaintTarget) return;
    const row = complaintTarget;
    setComplaintError(null);
    setBusyId(`complaint-${row.userId}`);
    const r = await adminAddComplaint({
      sessionId: row.licenseKey ?? undefined,
      userId: row.userId,
      email: row.email || undefined,
      note: complaintNote.trim() || undefined,
    });
    setBusyId(null);
    if (!r.ok) {
      setComplaintError(adminErrorLabel(r.error, t));
      return;
    }
    closeComplaintModal();
    void load();
  }

  async function submitDeleteUser() {
    if (!deleteTarget) return;
    const row = deleteTarget;
    setDeleteError(null);
    setBusyId(`delete-${row.userId}`);
    const r = await adminDeleteUser(row.userId);
    setBusyId(null);
    if (!r.ok) {
      setDeleteError(adminErrorLabel(r.error, t));
      return;
    }
    closeDeleteModal();
    void load();
  }

  function openDeleteModal(row: AdminCustomerRow) {
    if (row.userId === session?.user?.id) return;
    setDeleteError(null);
    setDeleteTarget(row);
  }

  function closeDeleteModal() {
    setDeleteTarget(null);
    setDeleteError(null);
  }

  async function handleResolveComplaint(id: string) {
    setBusyId(`resolve-${id}`);
    const r = await adminResolveComplaint(id);
    setBusyId(null);
    if (!r.ok) {
      setNotice({
        title: t("admin.noticeTitle"),
        message: t("admin.resolveFailed", {
          error: adminErrorLabel(r.error, t),
        }),
      });
      return;
    }
    void load();
  }

  async function handleGrantComplimentary(e: React.FormEvent) {
    e.preventDefault();
    const email = grantEmail.trim();
    if (!email) return;
    setGrantMsg(null);
    setBusyId("grant-complimentary");
    const r = await adminGrantComplimentary({
      email,
      note: grantNote.trim() || undefined,
    });
    setBusyId(null);
    if (!r.ok) {
      setGrantMsg(
        t("admin.complimentaryGrantFailed", {
          error: adminErrorLabel(r.error, t),
        }),
      );
      return;
    }
    setGrantEmail("");
    setGrantNote("");
    setGrantMsg(
      r.data.applied
        ? t("admin.complimentaryGranted", { email: r.data.grant.email })
        : t("admin.complimentaryGrantedPending", { email: r.data.grant.email }),
    );
    void load();
  }

  async function handleRevokeComplimentary(id: string) {
    setBusyId(`revoke-grant-${id}`);
    const r = await adminRevokeComplimentary(id);
    setBusyId(null);
    if (!r.ok) {
      setNotice({
        title: t("admin.noticeTitle"),
        message: t("admin.complimentaryRevokeFailed", {
          error: adminErrorLabel(r.error, t),
        }),
      });
      return;
    }
    void load();
  }

  const grantEmailsWithAccount = useMemo(() => {
    const set = new Set(rows.map((r) => r.email.trim().toLowerCase()).filter(Boolean));
    return set;
  }, [rows]);

  if (error === "forbidden") {
    return (
      <div className="min-h-screen min-h-[100dvh] flex items-center justify-center px-4 bg-ink-50">
        <div className="max-w-md text-center space-y-3">
          <h1 className="text-lg font-semibold text-ink-900">
            {t("admin.forbiddenTitle")}
          </h1>
          <p className="text-sm text-ink-600">{t("admin.forbiddenBody")}</p>
          <a href="#/" className="btn-primary inline-block">
            {t("admin.backToApp")}
          </a>
        </div>
      </div>
    );
  }

  if (error === "admin_not_configured") {
    return (
      <div className="min-h-screen min-h-[100dvh] flex items-center justify-center px-4 bg-ink-50">
        <div className="max-w-md text-center space-y-3">
          <h1 className="text-lg font-semibold text-ink-900">
            {t("admin.notConfiguredTitle")}
          </h1>
          <p className="text-sm text-ink-600">{t("admin.notConfiguredBody")}</p>
          <a href="#/" className="btn-primary inline-block">
            {t("admin.backToApp")}
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className={nativeScreenRootClass("bg-[#f7f7f8] text-ink-900")}>
      <header
        className={`${nativeFixedHeaderClass()} border-b border-ink-200 bg-white`}
      >
        <div className="admin-page max-w-7xl mx-auto w-full min-w-0 box-border py-5 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-semibold tracking-tight text-ink-900">
                {t("admin.title")}
              </h1>
              <span className="inline-flex rounded-full bg-ink-900 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                {t("admin.badgeAdmin")}
              </span>
            </div>
            <p className="text-xs text-ink-400 mt-1.5">
              {session?.user?.email ?? "–"} · {t("admin.subtitle")}
            </p>
          </div>
          <div className="flex gap-2 items-center flex-wrap justify-end">
            <button
              type="button"
              className={ADMIN_HEADER_ICON_BTN}
              aria-label={t("admin.refresh")}
              title={t("admin.refresh")}
              onClick={() => void load()}
            >
              <ArrowPathIcon className="h-5 w-5" aria-hidden />
            </button>
            <button
              type="button"
              className="inline-flex items-center rounded-full border border-ink-200 bg-white px-3 py-1.5 text-xs font-medium text-ink-700 hover:bg-ink-50 transition-colors"
              onClick={openComplimentaryModal}
            >
              {t("admin.complimentaryButton")}
              {grants.length > 0 ? (
                <span className="ml-1.5 inline-flex min-w-[1.15rem] items-center justify-center rounded-full bg-ink-900 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-white">
                  {grants.length}
                </span>
              ) : null}
            </button>
            <a
              href="#/"
              className="inline-flex items-center rounded-md bg-accent-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-accent-700 transition-colors"
            >
              {t("admin.app")}
            </a>
            <button
              type="button"
              className="inline-flex items-center rounded-md px-2.5 py-1.5 text-xs font-medium text-ink-500 hover:text-ink-800 hover:bg-ink-50 transition-colors"
              onClick={() => void signOut()}
            >
              {t("admin.signOut")}
            </button>
            <LanguageMenu
              value={locale}
              onChange={changeLocale}
              ariaLabel={t("settings.language")}
              align="right"
              triggerClassName={ADMIN_HEADER_ICON_BTN}
            />
          </div>
        </div>
      </header>

      <main
        className={nativeMainScrollClass(
          "admin-page max-w-7xl mx-auto w-full min-w-0 box-border py-8 space-y-8"
        )}
      >
        {error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {t("admin.errorPrefix")}: {error}
          </div>
        ) : null}

        {stats ? (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatBox
                label={t("admin.statsSignupsTotal")}
                value={
                  stats.signups_total ??
                  stats.free_members + stats.paid_members
                }
                hint={t("admin.statsSignupsPlatformHint", {
                  ios: stats.signups_by_platform?.ios ?? 0,
                  android: stats.signups_by_platform?.android ?? 0,
                  web: stats.signups_by_platform?.web ?? 0,
                })}
              >
                <div className="grid grid-cols-3 gap-px overflow-hidden rounded-md border border-ink-100 bg-ink-100 text-center">
                  <div className="bg-white px-2 py-2.5">
                    <p className="text-[10px] uppercase tracking-wider text-ink-400">
                      {t("admin.platformIos")}
                    </p>
                    <p className="mt-1 text-base font-semibold tabular-nums text-ink-900">
                      {stats.signups_by_platform?.ios ?? 0}
                    </p>
                  </div>
                  <div className="bg-white px-2 py-2.5">
                    <p className="text-[10px] uppercase tracking-wider text-ink-400">
                      {t("admin.platformAndroid")}
                    </p>
                    <p className="mt-1 text-base font-semibold tabular-nums text-ink-900">
                      {stats.signups_by_platform?.android ?? 0}
                    </p>
                  </div>
                  <div className="bg-white px-2 py-2.5">
                    <p className="text-[10px] uppercase tracking-wider text-ink-400">
                      {t("admin.platformWeb")}
                    </p>
                    <p className="mt-1 text-base font-semibold tabular-nums text-ink-900">
                      {stats.signups_by_platform?.web ?? 0}
                    </p>
                  </div>
                </div>
                <p className="mt-2 text-[11px] text-ink-400 leading-snug">
                  {t("admin.statsDownloadsVsSignupsHint")}
                </p>
              </StatBox>
              <AccordionStatBox
                panelId="admin-stat-signups-today"
                label={t("admin.statsFreeSignupsToday")}
                value={stats.free_signups_today}
                hint={t("admin.statsSignupsTodayHint")}
                expanded={expandedStats.has("salesToday")}
                onToggle={() => toggleStatAccordion("salesToday")}
              >
                <p className="text-xs text-ink-600 leading-relaxed">
                  {t("admin.statsSignupsTodayDetail")}
                </p>
              </AccordionStatBox>
              <AccordionStatBox
                panelId="admin-stat-sales-today"
                label={t("admin.statsSalesProToday")}
                value={stats.sales_today}
                amount={formatMoney(stats.sales_amount_cents_today, "usd")}
                expanded={expandedStats.has("salesTotal")}
                onToggle={() => toggleStatAccordion("salesTotal")}
              >
                <AdminRegionBarChart
                  variant="embedded"
                  title={t("admin.statsByRegion")}
                  items={regionStats}
                  labelForCountry={(country) =>
                    countryStatLabel(country, locale, t)
                  }
                  t={t}
                />
              </AccordionStatBox>
              <AccordionStatBox
                panelId="admin-stat-sales-total"
                label={t("admin.statsSalesProTotal")}
                value={stats.sales_total ?? 0}
                amount={formatMoney(stats.sales_amount_cents_total ?? 0, "usd")}
                expanded={expandedStats.has("salesTotalExtra")}
                onToggle={() => toggleStatAccordion("salesTotalExtra")}
              >
                <AdminSalesBarChart
                  variant="embedded"
                  stats={stats}
                  t={t}
                  formatMoney={formatMoney}
                />
              </AccordionStatBox>
            </div>

            <AdminRegionBarChart
              variant="ranking"
              title={t("admin.statsByRegionSignups")}
              summaryKey="admin.chartSignupRegionSummary"
              items={signupRegionStats}
              labelForCountry={(country) =>
                countryStatLabel(country, locale, t)
              }
              t={t}
            />
          </div>
        ) : null}

        {complaints.length > 0 ? (
          <section className={`${ADMIN_CARD} border-amber-200 bg-amber-50/50 p-5`}>
            <h2 className="text-sm font-semibold text-ink-900 mb-4">
              {t("admin.openComplaints")}
            </h2>
            <ul className="space-y-2">
              {complaints.map((c) => (
                <li
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-ink-100 bg-white px-3.5 py-2.5 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-ink-800">
                      {c.account_email || c.stripe_checkout_session_id || c.user_id}
                    </p>
                    {c.note ? (
                      <p className="text-ink-600 text-xs mt-0.5">{c.note}</p>
                    ) : null}
                    <p className="text-ink-400 text-xs mt-1">
                      {formatDate(c.created_at)}
                    </p>
                  </div>
                  <button
                    type="button"
                    className={ADMIN_BTN_SECONDARY}
                    disabled={busyId === `resolve-${c.id}`}
                    onClick={() => void handleResolveComplaint(c.id)}
                  >
                    {t("admin.resolved")}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className={`${ADMIN_CARD} overflow-hidden`}>
          <div className="p-5 border-b border-ink-100 space-y-3">
            <div className="flex flex-wrap items-end gap-3">
              <div className="flex-1 min-w-[12rem]">
                <label className="label text-xs" htmlFor="admin-search">
                  {t("admin.searchLabel")}
                </label>
                <input
                  id="admin-search"
                  className="input w-full text-sm"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={t("admin.searchPlaceholder")}
                />
              </div>
              <AdminSelect
                id="admin-plan"
                label={t("admin.planLabel")}
                value={plan}
                onChange={(v) => {
                  setPlan(v as typeof plan);
                  setPage(0);
                }}
              >
                <option value="all">{t("admin.filterAll")}</option>
                <option value="pro">{t("admin.filterPro")}</option>
                <option value="free">{t("admin.filterFree")}</option>
              </AdminSelect>
              <AdminSelect
                id="admin-refunded"
                label={t("admin.refundFilterLabel")}
                value={refunded}
                onChange={(v) => {
                  setRefunded(v as typeof refunded);
                  setPage(0);
                }}
              >
                <option value="all">{t("admin.filterAll")}</option>
                <option value="no">{t("admin.filterNotRefunded")}</option>
                <option value="yes">{t("admin.filterRefunded")}</option>
              </AdminSelect>
              <button
                type="button"
                className={ADMIN_BTN_PRIMARY_FIELD}
                onClick={() => {
                  setPage(0);
                  void load();
                }}
              >
                {t("admin.apply")}
              </button>
            </div>
            <p className="text-xs text-ink-400 tabular-nums">
              {loading
                ? t("admin.loading")
                : t("admin.totalCount", {
                    total,
                    shown: rows.length,
                    from: rangeFrom,
                    to: rangeTo,
                    page: page + 1,
                    pages: pageCount,
                  })}
            </p>
          </div>

          <ul className="md:hidden divide-y divide-ink-100 list-none m-0 p-0">
            {rows.length === 0 && !loading ? (
              <li className="px-4 py-8 text-center text-sm text-ink-500">
                {t("admin.noResults")}
              </li>
            ) : null}
            {rows.map((row) => (
              <AdminCustomerMobileCard
                key={row.userId}
                row={row}
                planBadge={planBadge}
                sessionUserId={session?.user?.id}
                busyId={busyId}
                t={t}
                onComplaint={openComplaintModal}
                onRefund={handleRefund}
                onDelete={openDeleteModal}
              />
            ))}
          </ul>

          <div className="hidden md:block overflow-x-auto overscroll-x-contain">
            <table className="admin-customers-table w-full table-fixed text-left">
              <colgroup>
                <col className="admin-customers-col-email" />
                <col className="admin-customers-col-plan" />
                <col className="admin-customers-col-platform" />
                <col className="admin-customers-col-purchased" />
                <col className="admin-customers-col-amount" />
                <col className="admin-customers-col-license" />
                <col className="admin-customers-col-actions" />
              </colgroup>
              <thead className="border-b border-ink-100 bg-white text-ink-400">
                <tr>
                  <th className="admin-customers-email-cell px-4 py-3 text-[11px] font-medium uppercase tracking-wider">
                    {t("admin.colEmail")}
                  </th>
                  <th className="px-3 py-3 text-[11px] font-medium uppercase tracking-wider">
                    {t("admin.colPlan")}
                  </th>
                  <th className="px-3 py-3 text-[11px] font-medium uppercase tracking-wider">
                    {t("admin.colPlatform")}
                  </th>
                  <th className="px-3 py-3 text-[11px] font-medium uppercase tracking-wider">
                    {t("admin.colPurchased")}
                  </th>
                  <th className="px-3 py-3 text-[11px] font-medium uppercase tracking-wider">
                    {t("admin.colAmount")}
                  </th>
                  <th className="px-3 py-3 text-[11px] font-medium uppercase tracking-wider">
                    {t("admin.colLicenseKey")}
                  </th>
                  <th className="px-3 py-3 text-[11px] font-medium uppercase tracking-wider text-right">
                    {t("admin.colActions")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100 text-sm">
                {rows.length === 0 && !loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-ink-400">
                      {t("admin.noResults")}
                    </td>
                  </tr>
                ) : null}
                {rows.map((row) => (
                  <tr key={row.userId} className="hover:bg-ink-50/40 transition-colors">
                    <td className="admin-customers-email-cell px-4 py-3.5 align-middle overflow-hidden">
                      {row.email ? (
                        <div
                          className="font-medium text-ink-800 truncate"
                          title={row.email}
                        >
                          {row.email}
                        </div>
                      ) : (
                        <AdminEmptyMark />
                      )}
                    </td>
                    <td className="px-3 py-3.5 align-middle whitespace-nowrap overflow-hidden">
                      <AdminCustomerPlanBadges
                        row={row}
                        planBadge={planBadge}
                        t={t}
                      />
                    </td>
                    <td className="px-3 py-3.5 align-middle whitespace-nowrap overflow-hidden text-ink-600">
                      {platformLabel(displayPlatform(row), t) ?? (
                        <AdminEmptyMark />
                      )}
                    </td>
                    <td className="px-3 py-3.5 align-middle whitespace-nowrap overflow-hidden text-ink-600">
                      {displayRowDate(row) ? (
                        formatDate(displayRowDate(row))
                      ) : (
                        <AdminEmptyMark />
                      )}
                    </td>
                    <td
                      className={`px-3 py-3.5 align-middle whitespace-nowrap tabular-nums ${
                        row.refunded && !row.isAdmin
                          ? "text-red-600 font-medium"
                          : rowAmount(row) != null
                            ? "text-emerald-600 font-medium"
                            : ""
                      }`}
                    >
                      {rowAmount(row) != null ? (
                        formatMoney(rowAmount(row), row.currency)
                      ) : (
                        <AdminEmptyMark />
                      )}
                    </td>
                    <td className="px-3 py-3.5 align-middle overflow-hidden">
                      {row.licenseKey ? (
                        <LicenseKeyCell licenseKey={row.licenseKey} t={t} />
                      ) : (
                        <AdminEmptyMark />
                      )}
                    </td>
                    <td className="admin-customers-actions-cell px-3 py-3.5 align-middle text-right whitespace-nowrap">
                      <AdminCustomerActions
                        row={row}
                        sessionUserId={session?.user?.id}
                        busyId={busyId}
                        t={t}
                        compact
                        onComplaint={openComplaintModal}
                        onRefund={handleRefund}
                        onDelete={openDeleteModal}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {total > 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-100 px-5 py-4">
              <p className="text-xs text-ink-400">
                {t("admin.pageRange", {
                  from: rangeFrom,
                  to: rangeTo,
                  total,
                })}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className={ADMIN_BTN_SECONDARY}
                  disabled={loading || page <= 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                >
                  {t("admin.prevPage")}
                </button>
                <span className="text-xs tabular-nums text-ink-500 px-1">
                  {t("admin.pageOf", { page: page + 1, pages: pageCount })}
                </span>
                <button
                  type="button"
                  className={ADMIN_BTN_SECONDARY}
                  disabled={loading || page + 1 >= pageCount}
                  onClick={() =>
                    setPage((p) => Math.min(pageCount - 1, p + 1))
                  }
                >
                  {t("admin.nextPage")}
                </button>
              </div>
            </div>
          ) : null}
        </section>
      </main>

      {complimentaryOpen ? (
        <AdminPortalDialog
          titleId="admin-complimentary-title"
          title={t("admin.complimentaryTitle")}
          closeLabel={t("common.close")}
          onClose={closeComplimentaryModal}
          size="lg"
          footer={
            <button
              type="button"
              className="btn-secondary text-sm w-full sm:w-auto"
              onClick={closeComplimentaryModal}
            >
              {t("common.close")}
            </button>
          }
        >
          <p className="text-sm text-ink-600 leading-snug">
            {t("admin.complimentaryHint")}
          </p>

          <form
            className="space-y-3"
            onSubmit={(e) => void handleGrantComplimentary(e)}
          >
            <div>
              <label className="label text-xs" htmlFor="admin-grant-email">
                {t("admin.complimentaryEmailLabel")}
              </label>
              <input
                id="admin-grant-email"
                type="email"
                className="input w-full text-sm"
                value={grantEmail}
                onChange={(e) => setGrantEmail(e.target.value)}
                placeholder={t("admin.complimentaryEmailPlaceholder")}
                required
                autoFocus
              />
            </div>
            <div>
              <label className="label text-xs" htmlFor="admin-grant-note">
                {t("admin.complimentaryNoteLabel")}
              </label>
              <input
                id="admin-grant-note"
                className="input w-full text-sm"
                value={grantNote}
                onChange={(e) => setGrantNote(e.target.value)}
                placeholder={t("admin.complimentaryNotePlaceholder")}
              />
            </div>
            <button
              type="submit"
              className="btn-primary text-sm w-full sm:w-auto"
              disabled={
                !grantEmail.trim() || busyId === "grant-complimentary"
              }
            >
              {t("admin.complimentaryGrant")}
            </button>
          </form>

          {grantMsg ? (
            <p className="text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2">
              {grantMsg}
            </p>
          ) : null}

          {grants.length > 0 ? (
            <ul className="space-y-2 border-t border-ink-100 pt-3">
              {grants.map((g) => {
                const hasAccount = grantEmailsWithAccount.has(
                  g.email.trim().toLowerCase(),
                );
                return (
                  <li
                    key={g.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-ink-50 px-3 py-2 text-sm border border-ink-100"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-ink-800 break-all">
                        {g.email}
                      </p>
                      {g.note ? (
                        <p className="text-ink-600 text-xs mt-0.5">{g.note}</p>
                      ) : null}
                      <p className="text-ink-400 text-xs mt-1">
                        {formatDate(g.granted_at)}
                        {!hasAccount ? (
                          <span className="ml-2 text-violet-600">
                            · {t("admin.complimentaryPending")}
                          </span>
                        ) : null}
                      </p>
                    </div>
                    <button
                      type="button"
                      className={ADMIN_BTN_SECONDARY_DANGER}
                      disabled={busyId === `revoke-grant-${g.id}`}
                      onClick={() => void handleRevokeComplimentary(g.id)}
                    >
                      {t("admin.complimentaryRevoke")}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </AdminPortalDialog>
      ) : null}

      {complaintTarget
        ? createPortal(
            <div
              className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40"
              role="presentation"
              onClick={closeComplaintModal}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="admin-complaint-title"
                className="card w-full max-w-md shadow-lg max-h-[85vh] overflow-hidden flex flex-col"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="action-modal__header px-5 py-3 border-b border-ink-200">
                  <div className="flex items-center justify-between gap-2">
                    <h2
                      id="admin-complaint-title"
                      className="font-sans text-lg font-semibold text-ink-900 tracking-tight leading-tight"
                    >
                      {t("admin.complaintModalTitle")}
                    </h2>
                    <ModalCloseButton
                      onClick={closeComplaintModal}
                      ariaLabel={t("common.close")}
                    />
                  </div>
                </div>
                <div className="px-5 py-4 space-y-4 keyboard-scroll-root min-h-0 flex-1 overflow-y-auto overscroll-contain">
                  <p className="text-sm text-ink-600 break-all">
                    {complaintTarget.email || complaintTarget.userId}
                  </p>
                  <div>
                    <label
                      className="label text-xs"
                      htmlFor="admin-complaint-note"
                    >
                      {t("admin.complaintNoteLabel")}
                    </label>
                    <textarea
                      id="admin-complaint-note"
                      className="input w-full min-h-[5.5rem] resize-y text-sm leading-snug"
                      value={complaintNote}
                      onChange={(e) => setComplaintNote(e.target.value)}
                      placeholder={t("admin.complaintNotePlaceholder")}
                      autoFocus
                    />
                  </div>
                  {complaintError ? (
                    <p className="text-sm text-red-800 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                      {t("admin.complaintFailed", { error: complaintError })}
                    </p>
                  ) : null}
                </div>
                <div className="action-modal__footer px-5 py-3 border-t border-ink-100 flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
                  <button
                    type="button"
                    className="btn-secondary text-sm w-full sm:w-auto"
                    onClick={closeComplaintModal}
                    disabled={busyId === `complaint-${complaintTarget.userId}`}
                  >
                    {t("common.cancel")}
                  </button>
                  <button
                    type="button"
                    className="btn-primary text-sm w-full sm:w-auto"
                    disabled={busyId === `complaint-${complaintTarget.userId}`}
                    onClick={() => void submitComplaint()}
                  >
                    {t("admin.complaintSubmit")}
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}

      {refundTarget ? (
        <AdminPortalDialog
          titleId="admin-refund-title"
          title={t("admin.refundModalTitle")}
          closeLabel={t("common.close")}
          onClose={closeRefundModal}
          footer={
            <>
              <button
                type="button"
                className="btn-secondary text-sm w-full sm:w-auto"
                onClick={closeRefundModal}
                disabled={busyId === refundTarget.userId}
              >
                {t("common.cancel")}
              </button>
              <button
                type="button"
                className="btn-danger text-sm w-full sm:w-auto"
                disabled={busyId === refundTarget.userId}
                onClick={() => void submitRefund()}
              >
                {t("admin.refundConfirmAction")}
              </button>
            </>
          }
        >
          <p className="text-sm text-ink-700 leading-snug">
            {t("admin.refundModalBody")}
          </p>
          <p className="text-sm font-medium text-ink-900 break-all">
            {refundTarget.email || refundTarget.userId}
          </p>
          <div>
            <p className="label text-xs mb-1">
              {t("admin.refundModalSessionLabel")}
            </p>
            <p className="text-xs font-mono text-ink-600 break-all rounded-md border border-ink-200 bg-ink-50 px-3 py-2">
              {refundTarget.licenseKey}
            </p>
          </div>
          {refundError ? (
            <p className="text-sm text-red-800 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {t("admin.refundFailed", { error: refundError })}
            </p>
          ) : null}
        </AdminPortalDialog>
      ) : null}

      {notice ? (
        <AdminPortalDialog
          titleId="admin-notice-title"
          title={notice.title}
          closeLabel={t("common.close")}
          onClose={() => setNotice(null)}
          footer={
            <button
              type="button"
              className="btn-primary text-sm w-full sm:w-auto"
              onClick={() => setNotice(null)}
            >
              {t("common.confirm")}
            </button>
          }
        >
          <p className="text-sm text-ink-700 leading-snug whitespace-pre-wrap">
            {notice.message}
          </p>
        </AdminPortalDialog>
      ) : null}

      {deleteTarget
        ? createPortal(
            <div
              className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40"
              role="presentation"
              onClick={closeDeleteModal}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="admin-delete-title"
                className="card w-full max-w-md shadow-lg"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="action-modal__header px-5 py-3 border-b border-ink-200">
                  <div className="flex items-center justify-between gap-2">
                    <h2
                      id="admin-delete-title"
                      className="font-sans text-lg font-semibold text-ink-900 tracking-tight leading-tight"
                    >
                      {t("admin.deleteUser")}
                    </h2>
                    <ModalCloseButton
                      onClick={closeDeleteModal}
                      ariaLabel={t("common.close")}
                    />
                  </div>
                </div>
                <div className="px-5 py-4 space-y-3">
                  <p className="text-sm text-ink-700 leading-snug">
                    {t("admin.deleteUserModalBody", {
                      label: deleteTarget.email || deleteTarget.userId,
                    })}
                  </p>
                  <p className="text-sm text-red-700 leading-snug">
                    {t("admin.deleteUserModalWarning")}
                  </p>
                  {deleteError ? (
                    <p className="text-sm text-red-800 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                      {t("admin.deleteUserFailed", { error: deleteError })}
                    </p>
                  ) : null}
                </div>
                <div className="action-modal__footer px-5 py-3 border-t border-ink-100 flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
                  <button
                    type="button"
                    className="btn-secondary text-sm w-full sm:w-auto"
                    onClick={closeDeleteModal}
                    disabled={busyId === `delete-${deleteTarget.userId}`}
                  >
                    {t("common.cancel")}
                  </button>
                  <button
                    type="button"
                    className="btn-danger text-sm w-full sm:w-auto"
                    disabled={busyId === `delete-${deleteTarget.userId}`}
                    onClick={() => void submitDeleteUser()}
                  >
                    {t("admin.deleteUserConfirmAction")}
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
