import React, { useMemo } from "react";
import type { AdminStats } from "../lib/adminApi";

type TFn = (key: string, vars?: Record<string, string | number>) => string;

const PLATFORM_SEGMENTS = [
  { key: "web", labelKey: "admin.platformWeb", colorClass: "bg-ink-700" },
  { key: "ios", labelKey: "admin.platformIos", colorClass: "bg-ink-400" },
  {
    key: "android",
    labelKey: "admin.platformAndroid",
    colorClass: "bg-ink-200",
  },
] as const;

type Segment = {
  key: string;
  label: string;
  value: number;
  colorClass: string;
};

function LegendItem({
  colorClass,
  label,
  value,
  amount,
  muted = false,
}: {
  colorClass: string;
  label: string;
  value: number;
  amount?: string;
  muted?: boolean;
}) {
  return (
    <div
      className={`inline-flex items-center gap-1.5 text-xs ${
        muted ? "text-ink-400" : "text-ink-700"
      }`}
    >
      <span
        className={`h-2.5 w-2.5 shrink-0 rounded-full ${colorClass}`}
        aria-hidden
      />
      <span>{label}</span>
      <span
        className={`tabular-nums ${value > 0 ? "text-ink-500" : "text-ink-300"}`}
      >
        {value}
      </span>
      {amount ? (
        <span className="tabular-nums text-ink-500">· {amount}</span>
      ) : null}
    </div>
  );
}

function StackedStorageBar({
  segments,
  total,
  ariaLabel,
}: {
  segments: Segment[];
  total: number;
  ariaLabel: string;
}) {
  const active = segments.filter((s) => s.value > 0);
  const denom = total > 0 ? total : 1;

  return (
    <div
      className="h-1.5 w-full overflow-hidden rounded-sm bg-ink-100 flex"
      role="img"
      aria-label={ariaLabel}
    >
      {total <= 0 ? (
        <div className="h-full w-full bg-ink-100" aria-hidden />
      ) : (
        active.map((seg) => {
          const pct = (seg.value / denom) * 100;
          return (
            <div
              key={seg.key}
              className={`h-full shrink-0 ${seg.colorClass}`}
              style={{
                width: `${pct}%`,
                minWidth: seg.value > 0 ? "3px" : undefined,
              }}
              title={`${seg.label}: ${seg.value}`}
            />
          );
        })
      )}
    </div>
  );
}

export function AdminSalesBarChart({
  stats,
  t,
  formatMoney,
  variant = "card",
}: {
  stats: AdminStats;
  t: TFn;
  formatMoney: (cents: number | null, currency: string) => string;
  variant?: "card" | "embedded";
}) {
  const total = stats.sales_total ?? 0;
  const platform = stats.sales_by_platform ?? { web: 0, ios: 0, android: 0 };
  let web = platform.web;
  const ios = platform.ios;
  const android = platform.android;
  const amounts = stats.sales_amount_cents_by_platform ?? { web: 0, ios: 0, android: 0 };
  const assigned = web + ios + android;
  if (total > assigned) web += total - assigned;

  const segments = useMemo<Segment[]>(
    () =>
      PLATFORM_SEGMENTS.map((item) => ({
        key: item.key,
        label: t(item.labelKey),
        value:
          item.key === "web"
            ? web
            : item.key === "ios"
              ? ios
              : android,
        colorClass: item.colorClass,
      })),
    [android, ios, t, web],
  );

  const barTotal = web + ios + android;

  const ariaLabel = segments
    .filter((s) => s.value > 0)
    .map((s) => `${s.label} ${s.value}`)
    .join(", ");

  const chartBody = (
    <>
      {variant === "embedded" ? (
        <p className="text-xs font-semibold text-ink-700">
          {t("admin.statsByPlatform")}
        </p>
      ) : (
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="text-sm font-semibold tracking-tight text-ink-900">
            {t("admin.statsByPlatform")}
          </h2>
          <p className="text-xs tabular-nums text-ink-400">
            {t("admin.chartSalesSummary", {
              total,
              amount: "",
            }).replace(/\s*·\s*$/, "")}
            {" · "}
            <span className="font-medium text-emerald-600">
              {formatMoney(stats.sales_amount_cents_total ?? 0, "usd")}
            </span>
          </p>
        </div>
      )}

      <div className={variant === "embedded" ? "mt-2" : "mt-3"}>
        <StackedStorageBar
          segments={segments}
          total={barTotal}
          ariaLabel={ariaLabel || t("admin.chartSalesEmpty")}
        />
      </div>

      <div
        className="mt-2 flex flex-wrap gap-x-4 gap-y-2"
        aria-label={t("admin.chartPlatformLegend")}
      >
        {segments.map((seg) => (
          <LegendItem
            key={seg.key}
            colorClass={seg.colorClass}
            label={seg.label}
            value={seg.value}
            amount={formatMoney(
              amounts[seg.key as keyof typeof amounts] ?? 0,
              "usd",
            )}
          />
        ))}
      </div>
      <p className="mt-2 text-xs text-ink-500 leading-relaxed">
        {t("admin.salesChannelNote")}
      </p>
    </>
  );

  if (variant === "embedded") {
    return (
      <div className="pt-3" aria-label={t("admin.chartSalesTitle")}>
        {chartBody}
      </div>
    );
  }

  return (
    <section
      className="rounded-lg border border-ink-200 bg-white p-5 sm:p-6"
      aria-label={t("admin.chartSalesTitle")}
    >
      {chartBody}
    </section>
  );
}

/** Quiet IRIS-like bars – soft ink fills, no rainbow. */
const UNKNOWN_REGION_COLOR = "bg-ink-200";
const REGION_BAR_COLOR = "bg-ink-300";
const REGION_SEGMENT_COLORS = [
  "bg-ink-500",
  "bg-ink-400",
  "bg-ink-300",
  "bg-ink-200",
] as const;

export function AdminRegionBarChart({
  items,
  title,
  labelForCountry,
  summaryKey = "admin.chartRegionSummary",
  t,
  variant = "card",
}: {
  items: { country: string; count: number }[];
  title: string;
  labelForCountry: (country: string) => string;
  summaryKey?: string;
  t: TFn;
  variant?: "card" | "embedded" | "ranking";
}) {
  const total = items.reduce((sum, item) => sum + item.count, 0);
  const max = Math.max(1, ...items.map((item) => item.count));

  const segments = useMemo<Segment[]>(() => {
    let colorIndex = 0;
    return items.map((item) => ({
      key: item.country,
      label: labelForCountry(item.country),
      value: item.count,
      colorClass:
        item.country === "unknown"
          ? UNKNOWN_REGION_COLOR
          : REGION_SEGMENT_COLORS[
              colorIndex++ % REGION_SEGMENT_COLORS.length
            ],
    }));
  }, [items, labelForCountry]);

  if (items.length === 0 && variant !== "embedded" && variant !== "ranking") {
    return null;
  }

  const ariaLabel = segments
    .filter((s) => s.value > 0)
    .map((s) => `${s.label} ${s.value}`)
    .join(", ");

  if (variant === "ranking") {
    return (
      <section
        className="rounded-lg border border-ink-200 bg-white p-5 sm:p-6"
        aria-label={title}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="text-sm font-semibold tracking-tight text-ink-900">
            {title}
          </h2>
          {items.length > 0 ? (
            <p className="text-xs tabular-nums text-ink-400">
              {t(summaryKey, {
                total,
                regions: items.length,
              })}
            </p>
          ) : null}
        </div>

        {items.length === 0 ? (
          <p className="mt-5 text-sm text-ink-400">{t("admin.chartSalesEmpty")}</p>
        ) : (
          <ul className="mt-6 space-y-3.5" role="list">
            {segments.map((seg) => {
              const pct = Math.max(4, (seg.value / max) * 100);
              return (
                <li key={seg.key}>
                  <div className="flex items-center justify-between gap-3 mb-1">
                    <span
                      className={`text-sm truncate ${
                        seg.key === "unknown"
                          ? "font-medium text-ink-400"
                          : "font-medium text-ink-800"
                      }`}
                    >
                      {seg.label}
                    </span>
                    <span className="text-sm font-semibold tabular-nums text-ink-900 shrink-0">
                      {seg.value}
                    </span>
                  </div>
                  <div
                    className="h-1.5 w-full overflow-hidden rounded-sm bg-ink-100"
                    role="img"
                    aria-label={`${seg.label}: ${seg.value}`}
                  >
                    <div
                      className={`h-full rounded-sm ${
                        seg.key === "unknown" ? UNKNOWN_REGION_COLOR : REGION_BAR_COLOR
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    );
  }

  const chartBody = (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2
          className={
            variant === "embedded"
              ? "text-xs font-semibold text-ink-700"
              : "text-sm font-semibold text-ink-900"
          }
        >
          {title}
        </h2>
        {items.length > 0 ? (
          <p
            className={`tabular-nums ${
              variant === "embedded" ? "text-xs text-ink-500" : "text-sm text-ink-600"
            }`}
          >
            {t(summaryKey, {
              total,
              regions: items.length,
            })}
          </p>
        ) : null}
      </div>

      <div className={variant === "embedded" ? "mt-2" : "mt-3"}>
        <StackedStorageBar
          segments={segments}
          total={total}
          ariaLabel={ariaLabel || t("admin.chartSalesEmpty")}
        />
      </div>

      {items.length > 0 ? (
        <div
          className={`flex flex-wrap gap-x-4 gap-y-2 ${
            variant === "embedded" ? "mt-2" : "mt-3"
          }`}
        >
          {segments.map((seg) => (
            <LegendItem
              key={seg.key}
              colorClass={seg.colorClass}
              label={seg.label}
              value={seg.value}
              muted={seg.key === "unknown"}
            />
          ))}
        </div>
      ) : (
        <p className="mt-2 text-xs text-ink-400">{t("admin.chartSalesEmpty")}</p>
      )}
    </>
  );

  if (variant === "embedded") {
    return (
      <div className="pt-3" aria-label={title}>
        {chartBody}
      </div>
    );
  }

  return (
    <section
      className="rounded-lg border border-ink-200 bg-white p-5 sm:p-6"
      aria-label={title}
    >
      {chartBody}
    </section>
  );
}
