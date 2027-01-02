import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ChevronDownIcon,
  ChevronRightIcon,
  ChevronUpDownIcon,
  InformationCircleIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { NativeTopHeader, NATIVE_HEADER_ICON_BTN } from "./NativeTopHeader";
import { NativeBackIconButton } from "./NativeBackButton";
import { getNativePlatform } from "../lib/platform";
import { useCheckoutReturn } from "../hooks/useCheckoutReturn";
import {
  clearCheckoutPending,
  clearCheckoutPopupMode,
  type CheckoutReturn,
} from "../lib/checkoutReturn";
import { useVault, type DecryptedEntry } from "../lib/vault";
import { newId, vaultHasPasskeyWrap, type VaultCategory } from "../lib/storage";
import {
  hasPasskeyForThisDevice,
  passkeyDeviceLabel,
  passkeyMethodName,
} from "../lib/passkeyMethods";
import {
  clearPasswordUnlock,
  dismissDevicePasskeyOffer,
  isDevicePasskeyOfferDismissed,
  wasPasswordUnlock,
} from "../lib/devicePasskeyOffer";
import { SyncStatusText } from "./SyncStatusText";
import { PasswordGenerator } from "./PasswordGenerator";
import {
  CategoriesDialog,
  type CategoriesDialogCloseResult,
} from "./CategoriesDialog";
import { PricingDrawer } from "./PricingDrawer";
import { ModalCloseButton } from "./ModalCloseButton";
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  EyeOff,
  Lock,
  Plus,
  Refresh,
  Trash,
  ExternalLink,
  Check,
} from "./Icons";
import { PlanBadge } from "./PlanBadge";
import { VaultMobileSortMenu } from "./VaultMobileSortMenu";
import { UserMenuDropdown } from "./UserMenuDropdown";
import { VaultListProgressAnchor } from "./ListProgressRing";
import { isAppError } from "../lib/errors";
import { useAuth } from "../lib/auth";
import {
  nativeFixedHeaderClass,
  nativeMainScrollClass,
  nativeScreenRootClass,
} from "../lib/nativeLayout";

type SortKey = "category" | "site" | "username" | "updatedAt";

/** Prepend https:// when the user enters a host/path without a scheme. Bare scheme-only → empty. */
function normalizeVaultUrl(raw: string): string {
  // The field starts with "https://", so a pasted full address ends up with two schemes.
  const trimmed = raw.trim().replace(/^https?:\/\/(?=https?:\/\/)/i, "");
  if (!trimmed) return "";
  if (/^https?:\/\/$/i.test(trimmed)) return "";
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("//")) return `https:${trimmed}`;
  return `https://${trimmed}`;
}

function emptyDraftEntry(id: string): DecryptedEntry {
  return {
    id,
    categoryId: "",
    site: "",
    url: "",
    username: "",
    password: "",
    notes: "",
    memo: "",
    updatedAt: Date.now(),
  };
}

/** Matches Tailwind `md:` – mobile list/detail vs desktop table. */
function isMobileVaultLayout(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(max-width: 767px)").matches
  );
}

/** Treat legacy/default placeholder text as empty so hint styling applies. */
function cellDisplayValue(value: string, placeholder?: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (placeholder && trimmed.toLowerCase() === placeholder.trim().toLowerCase()) {
    return "";
  }
  return value;
}

function cellCommitValue(value: string, placeholder?: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (placeholder && trimmed.toLowerCase() === placeholder.trim().toLowerCase()) {
    return "";
  }
  return value;
}

/** After editing ends and the pointer leaves the row, wait before re-sorting. */
const ROW_UNPIN_DELAY_MS = 1000;

const ENTRY_LIMIT_BANNER_DISMISSED_KEY = "mpv_entry_limit_banner_dismissed";
const SECURITY_UPSELL_DISMISSED_KEY = "mpv_security_upsell_dismissed";
/** After "Not now" / close, wait this long before showing the security upsell again. */
const SECURITY_UPSELL_SNOOZE_MS = 7 * 24 * 60 * 60 * 1000;

function readEntryLimitBannerDismissed(userId?: string | null): boolean {
  if (typeof window === "undefined" || !userId) return false;
  return (
    window.localStorage.getItem(`${ENTRY_LIMIT_BANNER_DISMISSED_KEY}:${userId}`) ===
    "1"
  );
}

/** True while snoozed; false once the 7-day window has passed (or legacy permanent dismiss). */
function readSecurityUpsellDismissed(userId?: string | null): boolean {
  if (typeof window === "undefined" || !userId) return false;
  const raw = window.localStorage.getItem(
    `${SECURITY_UPSELL_DISMISSED_KEY}:${userId}`
  );
  if (!raw) return false;
  // Legacy permanent "1" → treat as expired so the banner can resurface.
  if (raw === "1") return false;
  const dismissedAt = Number(raw);
  if (!Number.isFinite(dismissedAt) || dismissedAt <= 0) return false;
  return Date.now() - dismissedAt < SECURITY_UPSELL_SNOOZE_MS;
}

function entryCategoryLabel(
  categoryId: string,
  categories: VaultCategory[],
  t: TFn
): string {
  if (!categoryId) return t("vault.uncategorized");
  return categories.find((c) => c.id === categoryId)?.name ?? t("vault.uncategorized");
}

function filterEntriesByQuery(
  entries: DecryptedEntry[],
  query: string,
  categories: VaultCategory[],
  alwaysIncludeIds: string[] = []
): DecryptedEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return entries;
  const keep = new Set(alwaysIncludeIds);
  const entryCategoryLabel = (e: DecryptedEntry): string => {
    if (!e.categoryId) return "";
    return categories.find((c) => c.id === e.categoryId)?.name ?? "";
  };
  return entries.filter(
    (e) =>
      keep.has(e.id) ||
      e.site.toLowerCase().includes(q) ||
      e.url.toLowerCase().includes(q) ||
      e.username.toLowerCase().includes(q) ||
      e.notes.toLowerCase().includes(q) ||
      e.memo.toLowerCase().includes(q) ||
      entryCategoryLabel(e).toLowerCase().includes(q)
  );
}

function sortVaultEntries(
  entries: DecryptedEntry[],
  query: string,
  sortKey: SortKey,
  sortDir: "asc" | "desc",
  categories: VaultCategory[],
  draftEntryIds: string[],
  pinEntryIds: string[] = [],
  pinSnapshots?: Map<string, DecryptedEntry>
): DecryptedEntry[] {
  const arr = filterEntriesByQuery(entries, query, categories, draftEntryIds);
  const sortBucket = (e: DecryptedEntry): string => {
    if (!e.categoryId) return "";
    return categories.find((c) => c.id === e.categoryId)?.name ?? "\uFFFF";
  };
  const entryForSort = (e: DecryptedEntry): DecryptedEntry => {
    if (pinEntryIds.includes(e.id)) {
      const snap = pinSnapshots?.get(e.id);
      if (snap) return snap;
    }
    return e;
  };
  const compare = (a: DecryptedEntry, b: DecryptedEntry): number => {
    const sa = entryForSort(a);
    const sb = entryForSort(b);
    const dir = sortDir === "asc" ? 1 : -1;

    if (sortKey === "category") {
      const c0 = sortBucket(sa).localeCompare(sortBucket(sb), undefined, {
        sensitivity: "base",
      });
      const groupDir = sortDir === "asc" ? 1 : -1;
      if (c0 !== 0) return c0 * groupDir;
      return sa.site.localeCompare(sb.site, undefined, { sensitivity: "base" });
    }

    if (sortKey === "updatedAt") {
      if (sa.updatedAt < sb.updatedAt) return -1 * dir;
      if (sa.updatedAt > sb.updatedAt) return 1 * dir;
      return sa.site.localeCompare(sb.site, undefined, { sensitivity: "base" });
    }

    if (sortKey === "site") {
      // English collation keeps Latin A at the top on Korean and other locales.
      const siteCmp = sa.site.localeCompare(sb.site, "en", {
        sensitivity: "base",
      });
      if (siteCmp !== 0) return siteCmp * dir;
      return sa.username.localeCompare(sb.username, "en", {
        sensitivity: "base",
      });
    }

    if (sortKey === "username") {
      const userCmp = sa.username.localeCompare(sb.username, undefined, {
        sensitivity: "base",
      });
      if (userCmp !== 0) return userCmp * dir;
      return sa.site.localeCompare(sb.site, undefined, { sensitivity: "base" });
    }

    return 0;
  };

  const topIds = draftEntryIds.filter((id, i, a) => a.indexOf(id) === i);
  const pinnedSet = new Set(topIds);
  const pinned = topIds
    .map((id) => arr.find((e) => e.id === id))
    .filter((e): e is DecryptedEntry => !!e);
  const sortable = arr.filter((e) => !pinnedSet.has(e.id));
  sortable.sort(compare);
  return [...pinned, ...sortable];
}

function orderEntriesByIds(
  arr: DecryptedEntry[],
  orderIds: string[]
): DecryptedEntry[] {
  const byId = new Map(arr.map((e) => [e.id, e]));
  const ordered: DecryptedEntry[] = [];
  const seen = new Set<string>();
  for (const id of orderIds) {
    const e = byId.get(id);
    if (e) {
      ordered.push(e);
      seen.add(id);
    }
  }
  for (const e of arr) {
    if (!seen.has(e.id)) ordered.push(e);
  }
  return ordered;
}

/** Re-sort after one row is saved; rows still being edited stay at their anchor index. */
function resortKeepingPinnedAnchors(
  entries: DecryptedEntry[],
  query: string,
  sortKey: SortKey,
  sortDir: "asc" | "desc",
  categories: VaultCategory[],
  draftEntryIds: string[],
  pinnedIds: string[],
  anchorOrder: string[]
): string[] {
  const sorted = sortVaultEntries(
    entries,
    query,
    sortKey,
    sortDir,
    categories,
    draftEntryIds
  ).map((e) => e.id);
  if (pinnedIds.length === 0) return sorted;

  const result = [...sorted];
  for (const pinId of pinnedIds) {
    const anchorIdx = anchorOrder.indexOf(pinId);
    const currentIdx = result.indexOf(pinId);
    if (anchorIdx === -1 || currentIdx === -1) continue;
    result.splice(currentIdx, 1);
    result.splice(Math.min(anchorIdx, result.length), 0, pinId);
  }
  return result;
}

type TFn = (key: string, vars?: Record<string, string | number>) => string;

function CategorySelect({
  value,
  onChange,
  onAddCategory,
  className,
  onEditFocus,
  onEditBlur,
  onOpenChange,
  t,
}: {
  value: string;
  /** Ignored; kept so existing call sites stay typed. Live list comes from useVault(). */
  categories?: VaultCategory[];
  onChange: (categoryId: string) => void;
  onAddCategory: () => void;
  className?: string;
  onEditFocus?: () => void;
  onEditBlur?: () => void;
  onOpenChange?: (open: boolean) => void;
  t: TFn;
}) {
  // Always read live vault state so a category added from this menu appears
  // without closing the surrounding entry modal.
  const { categories } = useVault();
  const [open, setOpen] = useState(false);
  const [panelStyle, setPanelStyle] = useState<React.CSSProperties>({});
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const label = useMemo(() => {
    if (!value) return t("vault.uncategorized");
    return categories.find((c) => c.id === value)?.name ?? t("vault.uncategorized");
  }, [value, categories, t]);

  const closeMenu = useCallback(() => {
    onOpenChange?.(false);
    setOpen(false);
    onEditBlur?.();
  }, [onEditBlur, onOpenChange]);

  const openMenu = useCallback(() => {
    onEditFocus?.();
    onOpenChange?.(true);
    setOpen(true);
  }, [onEditFocus, onOpenChange]);

  useLayoutEffect(() => {
    if (!open || !buttonRef.current) return;

    const updatePosition = () => {
      const rect = buttonRef.current!.getBoundingClientRect();
      const gap = 4;
      const viewportPadding = 8;
      const minWidth = Math.max(rect.width, 176);
      let left = rect.left;
      if (left + minWidth > window.innerWidth - viewportPadding) {
        left = Math.max(
          viewportPadding,
          window.innerWidth - viewportPadding - minWidth,
        );
      }
      const spaceBelow =
        window.innerHeight - rect.bottom - gap - viewportPadding;
      const spaceAbove = rect.top - gap - viewportPadding;
      // Prefer the side with more room so the option list is not crushed.
      const openAbove = spaceAbove > spaceBelow;
      const availableHeight = Math.max(
        120,
        openAbove ? spaceAbove : spaceBelow,
      );
      setPanelStyle({
        position: "fixed",
        top: openAbove ? "auto" : rect.bottom + gap,
        bottom: openAbove ? window.innerHeight - rect.top + gap : "auto",
        left,
        minWidth,
        width: "max-content",
        maxWidth: Math.min(320, window.innerWidth - 16),
        zIndex: 9999,
        maxHeight: Math.min(256, availableHeight),
        overflowY: "auto",
      });
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, categories.length]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (rootRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      closeMenu();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, closeMenu]);

  function pick(categoryId: string) {
    onChange(categoryId);
    closeMenu();
  }

  function handleAdd(e: React.PointerEvent | React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    onAddCategory();
    closeMenu();
  }

  const itemClass = (selected: boolean) =>
    [
      "block w-full whitespace-nowrap text-left px-3 py-2 text-sm transition-colors",
      selected ? "bg-ink-50 text-ink-900" : "text-ink-800 hover:bg-ink-50",
    ].join(" ");

  return (
    <div ref={rootRef} className="relative min-w-0 w-full">
      <button
        ref={buttonRef}
        type="button"
        className={`category-select-trigger flex w-full items-center gap-1 text-left ${className ?? ""}`.trim()}
        onClick={() => {
          if (open) closeMenu();
          else openMenu();
        }}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={
          !value ? `${t("vault.colCategory")}: ${t("vault.uncategorized")}` : t("vault.colCategory")
        }
      >
        <span className="min-w-0 flex-1 truncate flex items-center">
          {!value ? (
            <span
              className="inline-block h-px w-2.5 shrink-0 rounded-full bg-ink-300"
              aria-hidden
            />
          ) : (
            label
          )}
        </span>
        <ChevronDownIcon className="ml-1.5 shrink-0 text-ink-400" aria-hidden />
      </button>
      {open &&
        createPortal(
          <div
            ref={panelRef}
            role="listbox"
            aria-label={t("vault.colCategory")}
            style={panelStyle}
            className="rounded-lg border border-ink-200 bg-white shadow-lg overscroll-contain keyboard-scroll-root"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="py-1">
              <button
                type="button"
                role="option"
                aria-selected={!value}
                className={itemClass(!value)}
                onClick={() => pick("")}
              >
                {t("vault.uncategorized")}
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="option"
                  aria-selected={value === c.id}
                  className={itemClass(value === c.id)}
                  onClick={() => pick(c.id)}
                >
                  {c.name}
                </button>
              ))}
            </div>
            <div className="border-t border-ink-200 bg-white">
              <button
                type="button"
                className="block w-full whitespace-nowrap px-3 py-2.5 text-left text-sm font-medium text-ink-600 hover:bg-ink-50"
                onPointerDown={handleAdd}
              >
                {t("vault.addCategoryMenu")}
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

/** Sort dropdown: compact gray chevron toward the trailing edge */
const heroChevronSort =
  "pointer-events-none absolute right-2 top-1/2 shrink-0 -translate-y-1/2 text-ink-400";

const VAULT_PAGE =
  "vault-page max-w-6xl mx-auto w-full min-w-0 box-border pl-[max(0.75rem,env(safe-area-inset-left,0px))] pr-[max(0.75rem,env(safe-area-inset-right,0px))] sm:pl-[max(1rem,env(safe-area-inset-left,0px))] sm:pr-[max(1rem,env(safe-area-inset-right,0px))] md:pl-[max(1.5rem,env(safe-area-inset-left,0px))] md:pr-[max(1.5rem,env(safe-area-inset-right,0px))] lg:pl-[max(2rem,env(safe-area-inset-left,0px))] lg:pr-[max(2rem,env(safe-area-inset-right,0px))]";
/** Figma toolbar: white pill buttons with light border */
const VAULT_TOOLBAR_BTN_PRIMARY =
  "btn-primary vault-toolbar-add-cta shrink-0 disabled:pointer-events-none";
const VAULT_TOOLBAR_BTN_ICON =
  "ui-icon-btn ui-icon-btn--bordered text-ink-600 shadow-sm transition-colors shrink-0";
const VAULT_TOOLBAR_BTN_ICON_MOBILE =
  "ui-icon-btn ui-icon-btn--compact vault-toolbar-icon-btn ui-icon-btn--bordered text-ink-600 shadow-sm transition-colors shrink-0";
const VAULT_TOOLBAR_ADD_BTN_MOBILE =
  "ui-icon-btn ui-icon-btn--compact vault-toolbar-icon-btn vault-toolbar-add-btn shrink-0 touch-manipulation disabled:opacity-50 disabled:pointer-events-none";

const VAULT_HEADER_ICON_BTN = NATIVE_HEADER_ICON_BTN;

export function VaultScreen() {
  const { configured, user } = useAuth();
  const {
    entries,
    meta,
    lock,
    upsertEntry,
    removeEntry,
    touchActivity,
    t,
    categories,
    atEntryLimit,
    freeEntryLimit,
    licensed,
    isAdmin,
    entitlementLoaded,
    refreshEntitlements,
    finalizePaidCheckout,
    backupTotpEnabled,
    isPasskeySupported,
    addPasskey,
  } = useVault();

  const [checkoutPolling, setCheckoutPolling] = useState(false);

  const onCheckoutReturn = useCallback(
    ({ result, sessionId }: { result: CheckoutReturn; sessionId: string | null }) => {
      if (result === "cancel") {
        clearCheckoutPending();
        clearCheckoutPopupMode();
        return;
      }
      setCheckoutPolling(true);
      void finalizePaidCheckout(sessionId).finally(() => {
        setCheckoutPolling(false);
      });
    },
    [finalizePaidCheckout],
  );

  const { checkoutFlash, dismissCheckoutFlash } =
    useCheckoutReturn(onCheckoutReturn);

  useEffect(() => {
    if (licensed && checkoutFlash === "success") {
      dismissCheckoutFlash();
    }
  }, [licensed, checkoutFlash, dismissCheckoutFlash]);

  const [query, setQuery] = useState("");
  const [mobileDetailId, setMobileDetailId] = useState<string | null>(null);
  /** Desktop: new-entry form opens in a modal instead of an inline table row. */
  const [desktopAddEntryId, setDesktopAddEntryId] = useState<string | null>(null);
  const listRegionRef = useRef<HTMLDivElement>(null);
    const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [generatorFor, setGeneratorFor] = useState<string | null>(null);
  const [mobileGeneratorPassword, setMobileGeneratorPassword] = useState<
    string | null
  >(null);
  const [showCategories, setShowCategories] = useState(false);
  const [categoriesStartWithNew, setCategoriesStartWithNew] = useState(false);
  /** Category ids present when "Add category" was opened from an entry form. */
  const categoryIdsAtOpenRef = useRef<string[]>([]);
  /** Entry that opened "Add category" (modal, mobile detail, or table row). */
  const entryIdForCategoryAddRef = useRef<string | null>(null);
  /** Apply a newly saved category to the open entry form once. */
  const [pendingCategoryPick, setPendingCategoryPick] = useState<{
    entryId: string;
    categoryId: string;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>("site");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [entryLimitModalOpen, setEntryLimitModalOpen] = useState(false);
  const [pricingDrawerOpen, setPricingDrawerOpen] = useState(false);
  const [entryLimitBannerDismissed, setEntryLimitBannerDismissed] = useState(
    () => readEntryLimitBannerDismissed(user?.id)
  );
  const [entryLimitBannerEntered, setEntryLimitBannerEntered] = useState(false);
  const [securityUpsellDismissed, setSecurityUpsellDismissed] = useState(
    () => readSecurityUpsellDismissed(user?.id)
  );
  const [devicePasskeyOfferOpen, setDevicePasskeyOfferOpen] = useState(
    () => wasPasswordUnlock() && !isDevicePasskeyOfferDismissed(user?.id),
  );
  const [devicePasskeyBusy, setDevicePasskeyBusy] = useState(false);
  const [devicePasskeyError, setDevicePasskeyError] = useState<string | null>(null);
  const [devicePasskeyDone, setDevicePasskeyDone] = useState(false);
  /** Entry ids still being created – kept at top until Save (or Cancel/delete). */
  const [draftEntryIds, setDraftEntryIds] = useState<string[]>([]);
  /** Rows being edited – sort position frozen until pointer leaves and delay elapses. */
  const [pinEntryIds, setPinEntryIds] = useState<string[]>([]);
  /** Bumped when edit session ends so filtered list re-sorts reliably. */
  const [sortRevision, setSortRevision] = useState(0);
  const unpinTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  /** Sort snapshot taken when editing starts so field updates do not re-order the row. */
  const pinSortSnapshotsRef = useRef<Map<string, DecryptedEntry>>(new Map());
  /** Row id order frozen for the duration of an edit session. */
  const editDisplayOrderRef = useRef<string[] | null>(null);
  /** Synchronous mirror of pinEntryIds – avoids re-sort before React state flushes. */
  const pinEntryIdsRef = useRef<string[]>([]);
  /** Synchronous mirror of draftEntryIds. */
  const draftEntryIdsRef = useRef<string[]>([]);
  /** Latest entries for pin/unpin handlers outside render. */
  const entriesRef = useRef(entries);
  entriesRef.current = entries;
  draftEntryIdsRef.current = draftEntryIds;
  /** Entry id whose category dropdown is open (suppresses premature unpin). */
  const categoryMenuOpenEntryIdRef = useRef<string | null>(null);

  useEffect(() => {
    setEntryLimitBannerDismissed(readEntryLimitBannerDismissed(user?.id));
    setSecurityUpsellDismissed(readSecurityUpsellDismissed(user?.id));
  }, [user?.id]);

  const cancelScheduledUnpin = useCallback((id: string) => {
    const timer = unpinTimersRef.current.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      unpinTimersRef.current.delete(id);
    }
  }, []);

  const shouldKeepRowPinned = useCallback((id: string): boolean => {
    if (categoryMenuOpenEntryIdRef.current === id) return true;
    const row = document.querySelector<HTMLElement>(
      `[data-vault-entry-id="${CSS.escape(id)}"]`
    );
    if (!row) return false;
    if (row.matches(":hover")) return true;
    if (row.contains(document.activeElement)) return true;
    return false;
  }, []);

  const registerCategoryMenuOpen = useCallback(
    (entryId: string, open: boolean) => {
      if (open) {
        categoryMenuOpenEntryIdRef.current = entryId;
        cancelScheduledUnpin(entryId);
      } else if (categoryMenuOpenEntryIdRef.current === entryId) {
        categoryMenuOpenEntryIdRef.current = null;
      }
    },
    [cancelScheduledUnpin]
  );

  const captureEditDisplayOrder = useCallback(() => {
    if (!editDisplayOrderRef.current) {
      editDisplayOrderRef.current = sortVaultEntries(
        entriesRef.current,
        query,
        sortKey,
        sortDir,
        categories,
        draftEntryIdsRef.current
      ).map((e) => e.id);
    }
  }, [query, sortKey, sortDir, categories]);

  const unpinEntry = useCallback(
    (id: string) => {
      const wasPinned = pinEntryIdsRef.current.includes(id);
      if (!wasPinned && !editDisplayOrderRef.current) return;

      if (wasPinned) {
        const next = pinEntryIdsRef.current.filter((x) => x !== id);
        pinEntryIdsRef.current = next;
        pinSortSnapshotsRef.current.delete(id);
        if (next.length === 0) {
          pinSortSnapshotsRef.current.clear();
        }
        setPinEntryIds(next);
      }

      // New drafts stay pinned at top until explicit Save/Cancel – do not clear draftEntryIds here.
      const remainingPins = pinEntryIdsRef.current;
      const drafts = draftEntryIdsRef.current;
      const anchor = editDisplayOrderRef.current;

      if (remainingPins.length > 0 && anchor) {
        editDisplayOrderRef.current = resortKeepingPinnedAnchors(
          entriesRef.current,
          query,
          sortKey,
          sortDir,
          categories,
          drafts,
          remainingPins,
          anchor
        );
      } else {
        editDisplayOrderRef.current = null;
      }

      setSortRevision((r) => r + 1);
    },
    [query, sortKey, sortDir, categories]
  );

  const clearDraftFlag = useCallback((id: string) => {
    const nextDraft = draftEntryIdsRef.current.filter((x) => x !== id);
    if (nextDraft.length === draftEntryIdsRef.current.length) return;
    draftEntryIdsRef.current = nextDraft;
    setDraftEntryIds(nextDraft);
  }, []);

  /** Finish creating an entry: leave the top draft slot and re-sort into the list. */
  const commitDraftEntry = useCallback(
    (id: string) => {
      cancelScheduledUnpin(id);
      clearDraftFlag(id);
      const wasPinned = pinEntryIdsRef.current.includes(id);
      if (wasPinned) {
        const next = pinEntryIdsRef.current.filter((x) => x !== id);
        pinEntryIdsRef.current = next;
        pinSortSnapshotsRef.current.delete(id);
        if (next.length === 0) pinSortSnapshotsRef.current.clear();
        setPinEntryIds(next);
      }
      editDisplayOrderRef.current = null;
      setSortRevision((r) => r + 1);
    },
    [cancelScheduledUnpin, clearDraftFlag]
  );

  const pinEntryRow = useCallback(
    (id: string) => {
      cancelScheduledUnpin(id);
      if (!pinSortSnapshotsRef.current.has(id)) {
        const entry = entriesRef.current.find((e) => e.id === id);
        if (entry) pinSortSnapshotsRef.current.set(id, { ...entry });
      }
      captureEditDisplayOrder();
      if (!pinEntryIdsRef.current.includes(id)) {
        pinEntryIdsRef.current = [...pinEntryIdsRef.current, id];
        setPinEntryIds([...pinEntryIdsRef.current]);
      }
    },
    [cancelScheduledUnpin, captureEditDisplayOrder]
  );

  const scheduleUnpinRow = useCallback(
    (id: string) => {
      cancelScheduledUnpin(id);
      const timer = setTimeout(() => {
        unpinTimersRef.current.delete(id);
        if (shouldKeepRowPinned(id)) return;
        unpinEntry(id);
      }, ROW_UNPIN_DELAY_MS);
      unpinTimersRef.current.set(id, timer);
    },
    [cancelScheduledUnpin, unpinEntry, shouldKeepRowPinned]
  );

  useEffect(() => {
    return () => {
      for (const timer of unpinTimersRef.current.values()) clearTimeout(timer);
      unpinTimersRef.current.clear();
    };
  }, []);

  const filtered = useMemo(() => {
    const arr = filterEntriesByQuery(entries, query, categories, draftEntryIds);
    const hasActivePins = pinEntryIdsRef.current.length > 0;

    if (hasActivePins) {
      if (!editDisplayOrderRef.current) {
        editDisplayOrderRef.current = sortVaultEntries(
          entries,
          query,
          sortKey,
          sortDir,
          categories,
          draftEntryIds
        ).map((e) => e.id);
      }
      return orderEntriesByIds(arr, editDisplayOrderRef.current);
    }

    return sortVaultEntries(
      entries,
      query,
      sortKey,
      sortDir,
      categories,
      draftEntryIds
    );
  }, [entries, query, sortKey, sortDir, categories, draftEntryIds, pinEntryIds, sortRevision]);

  /** Draft rows are edited in a modal / mobile detail – keep them out of the list UI. */
  const displayEntries = useMemo(
    () => filtered.filter((e) => !draftEntryIds.includes(e.id)),
    [filtered, draftEntryIds],
  );

  const categorySummaryParts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const e of displayEntries) {
      const validId =
        e.categoryId && categories.some((c) => c.id === e.categoryId)
          ? e.categoryId
          : "";
      counts.set(validId, (counts.get(validId) ?? 0) + 1);
    }
    const parts: string[] = [];
    for (const c of categories) {
      const n = counts.get(c.id) ?? 0;
      if (n > 0) parts.push(`${c.name}: ${n}`);
    }
    const unc = counts.get("") ?? 0;
    if (unc > 0) {
      parts.push(`${t("vault.summaryUncategorized")}: ${unc}`);
    }
    return parts;
  }, [displayEntries, categories, t]);

  const mobileDetailEntry = useMemo(() => {
    if (!mobileDetailId) return null;
    const found = entries.find((e) => e.id === mobileDetailId);
    if (found) return found;
    if (draftEntryIds.includes(mobileDetailId)) {
      return emptyDraftEntry(mobileDetailId);
    }
    return null;
  }, [entries, mobileDetailId, draftEntryIds]);

  const desktopAddEntry = useMemo(() => {
    if (!desktopAddEntryId) return null;
    const found = entries.find((e) => e.id === desktopAddEntryId);
    if (found) return found;
    if (draftEntryIds.includes(desktopAddEntryId)) {
      return emptyDraftEntry(desktopAddEntryId);
    }
    return null;
  }, [entries, desktopAddEntryId, draftEntryIds]);

  useEffect(() => {
    if (
      mobileDetailId &&
      !entries.some((e) => e.id === mobileDetailId) &&
      !draftEntryIds.includes(mobileDetailId)
    ) {
      setMobileDetailId(null);
    }
  }, [entries, mobileDetailId, draftEntryIds]);

  useEffect(() => {
    if (
      desktopAddEntryId &&
      !entries.some((e) => e.id === desktopAddEntryId) &&
      !draftEntryIds.includes(desktopAddEntryId)
    ) {
      setDesktopAddEntryId(null);
    }
  }, [entries, desktopAddEntryId, draftEntryIds]);

  useEffect(() => {
    if (!mobileDetailId && !desktopAddEntryId) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileDetailId, desktopAddEntryId]);

  function toggleReveal(id: string) {
    setRevealed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleExpanded(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function copyText(text: string, key: string) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((cur) => (cur === key ? null : cur));
      }, 1200);
      if (key.startsWith("pw:")) {
        setTimeout(async () => {
          try {
            const current = await navigator.clipboard.readText();
            if (current === text) {
              await navigator.clipboard.writeText("");
            }
          } catch {
            /* ignore */
          }
        }, 20_000);
      }
    } catch {
      /* ignore */
    }
    touchActivity();
  }

  useEffect(() => {
    if (!mobileDetailId) return;
    pinEntryRow(mobileDetailId);
  }, [mobileDetailId, pinEntryRow]);

  async function addEntry() {
    const id = newId();
    const nextDraft = [id, ...draftEntryIdsRef.current.filter((x) => x !== id)];
    draftEntryIdsRef.current = nextDraft;
    setDraftEntryIds(nextDraft);
    if (editDisplayOrderRef.current) {
      editDisplayOrderRef.current = [
        id,
        ...editDisplayOrderRef.current.filter((x) => x !== id),
      ];
    }
    const mobile = isMobileVaultLayout();
    if (mobile) {
      setMobileDetailId(id);
    } else {
      setDesktopAddEntryId(id);
    }
    try {
      await upsertEntry({
        id,
        categoryId: "",
        site: "",
        url: "",
        username: "",
        password: "",
        notes: "",
        memo: "",
      });
      pinEntryRow(id);
      setSortRevision((r) => r + 1);
    } catch (e) {
      const without = draftEntryIdsRef.current.filter((x) => x !== id);
      draftEntryIdsRef.current = without;
      setDraftEntryIds(without);
      setMobileDetailId((cur) => (cur === id ? null : cur));
      setDesktopAddEntryId((cur) => (cur === id ? null : cur));
      if (isAppError(e) && e.code === "errors.entryLimitReached") {
        setEntryLimitModalOpen(true);
        return;
      }
      console.error(e);
    }
  }

  async function handleRemoveEntry(id: string) {
    clearDraftFlag(id);
    setExpandedIds((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setMobileDetailId((cur) => (cur === id ? null : cur));
    setDesktopAddEntryId((cur) => (cur === id ? null : cur));
    cancelScheduledUnpin(id);
    unpinEntry(id);
    await removeEntry(id);
  }

  function handleSaveDraftEntry(id: string) {
    commitDraftEntry(id);
    setDesktopAddEntryId((cur) => (cur === id ? null : cur));
  }

  function toggleSort(k: SortKey) {
    editDisplayOrderRef.current = null;
    setSortRevision((r) => r + 1);
    if (sortKey === k) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(k);
      setSortDir(k === "updatedAt" ? "desc" : "asc");
    }
  }

  // Only an actual return from a completed payment; an opened-then-abandoned checkout must not show PRO.
  const awaitingLicenseAfterPay =
    (checkoutFlash === "success" || checkoutPolling) &&
    !licensed &&
    !isAdmin &&
    entitlementLoaded;
  const showProBadge = (licensed && !isAdmin) || awaitingLicenseAfterPay;
  const showAdminBadge = isAdmin && entitlementLoaded;
  const showEntryLimitBanner =
    atEntryLimit &&
    !isAdmin &&
    !licensed &&
    !entryLimitBannerDismissed &&
    !awaitingLicenseAfterPay;
  const hasPasskey =
    (meta?.passkeys?.some((p) => p.prfVerified !== false) ?? false) &&
    vaultHasPasskeyWrap(meta);
  const showDevicePasskeyOffer =
    devicePasskeyOfferOpen &&
    isPasskeySupported &&
    hasPasskey &&
    (devicePasskeyDone || !hasPasskeyForThisDevice(meta?.passkeys ?? [], t)) &&
    !showEntryLimitBanner;
  const needsSecurityUpsell =
    (!hasPasskey && isPasskeySupported) || !backupTotpEnabled;
  const showSecurityUpsell =
    needsSecurityUpsell &&
    !securityUpsellDismissed &&
    !showEntryLimitBanner &&
    !showDevicePasskeyOffer;
  const showHeaderUpgrade =
    atEntryLimit && !licensed && !isAdmin && entitlementLoaded && !awaitingLicenseAfterPay;

  useEffect(() => {
    if (!showEntryLimitBanner) {
      setEntryLimitBannerEntered(false);
      return;
    }
    const id = requestAnimationFrame(() => setEntryLimitBannerEntered(true));
    return () => cancelAnimationFrame(id);
  }, [showEntryLimitBanner]);

  function openPricingDrawer(e?: React.MouseEvent) {
    e?.preventDefault();
    void refreshEntitlements({ keepLoaded: true }).then((lic) => {
      if (lic) return;
      setPricingDrawerOpen(true);
    });
  }

  function dismissEntryLimitBanner() {
    setEntryLimitBannerDismissed(true);
    if (user?.id) {
      window.localStorage.setItem(
        `${ENTRY_LIMIT_BANNER_DISMISSED_KEY}:${user.id}`,
        "1"
      );
    }
  }

  function dismissSecurityUpsell() {
    setSecurityUpsellDismissed(true);
    if (user?.id) {
      window.localStorage.setItem(
        `${SECURITY_UPSELL_DISMISSED_KEY}:${user.id}`,
        String(Date.now())
      );
    }
  }

  function closeDevicePasskeyOffer(remember: boolean) {
    setDevicePasskeyOfferOpen(false);
    clearPasswordUnlock();
    if (remember) dismissDevicePasskeyOffer(user?.id);
  }

  async function enableDevicePasskey() {
    setDevicePasskeyError(null);
    setDevicePasskeyBusy(true);
    try {
      await addPasskey({
        hints: ["client-device"],
        label: passkeyDeviceLabel(t),
        kind: "platform",
      });
      setDevicePasskeyDone(true);
      clearPasswordUnlock();
    } catch (err: unknown) {
      setDevicePasskeyError(
        isAppError(err) ? t(err.code) : t("errors.passkeyFailed"),
      );
    } finally {
      setDevicePasskeyBusy(false);
    }
  }

  useEffect(() => {
    function onOpenCategories() {
      setCategoriesStartWithNew(false);
      setShowCategories(true);
    }
    window.addEventListener("mpv-open-categories", onOpenCategories);
    return () =>
      window.removeEventListener("mpv-open-categories", onOpenCategories);
  }, []);

  const openCategoriesAddNew = useCallback(() => {
    if (mobileDetailId) {
      cancelScheduledUnpin(mobileDetailId);
      pinEntryRow(mobileDetailId);
      registerCategoryMenuOpen(mobileDetailId, true);
    }
    entryIdForCategoryAddRef.current =
      desktopAddEntryId ??
      mobileDetailId ??
      categoryMenuOpenEntryIdRef.current;
    categoryIdsAtOpenRef.current = categories.map((c) => c.id);
    setCategoriesStartWithNew(true);
    setShowCategories(true);
  }, [
    mobileDetailId,
    desktopAddEntryId,
    cancelScheduledUnpin,
    pinEntryRow,
    registerCategoryMenuOpen,
    categories,
  ]);

  const closeCategoriesDialog = useCallback(
    (result?: CategoriesDialogCloseResult) => {
      const wasAdding = categoriesStartWithNew;
      const entryIdForAdd = entryIdForCategoryAddRef.current;
      entryIdForCategoryAddRef.current = null;
      setShowCategories(false);
      setCategoriesStartWithNew(false);
      if (mobileDetailId) {
        registerCategoryMenuOpen(mobileDetailId, false);
      }
      if (!wasAdding || !result?.savedCategories) return;
      const before = new Set(categoryIdsAtOpenRef.current);
      const added = [...result.savedCategories]
        .reverse()
        .find((c) => !before.has(c.id));
      const entryId =
        desktopAddEntryId ?? mobileDetailId ?? entryIdForAdd;
      if (!added || !entryId) return;
      if (
        desktopAddEntryId === entryId ||
        mobileDetailId === entryId
      ) {
        setPendingCategoryPick({ entryId, categoryId: added.id });
      } else {
        void upsertEntry({ id: entryId, categoryId: added.id });
      }
    },
    [
      categoriesStartWithNew,
      mobileDetailId,
      desktopAddEntryId,
      registerCategoryMenuOpen,
      upsertEntry,
    ],
  );

  const openPasswordGenerator = useCallback(
    (entryId: string) => {
      cancelScheduledUnpin(entryId);
      pinEntryRow(entryId);
      registerCategoryMenuOpen(entryId, true);
      setGeneratorFor(entryId);
    },
    [cancelScheduledUnpin, pinEntryRow, registerCategoryMenuOpen]
  );

  const closePasswordGenerator = useCallback(() => {
    const entryId = generatorFor;
    setGeneratorFor(null);
    if (entryId) {
      registerCategoryMenuOpen(entryId, false);
    }
  }, [generatorFor, registerCategoryMenuOpen]);

  return (
    <div
      className={nativeScreenRootClass("bg-white")}
      onMouseMove={touchActivity}
      onTouchStart={touchActivity}
      onKeyDown={touchActivity}
    >
      <div className={nativeFixedHeaderClass()}>
        {awaitingLicenseAfterPay ? (
          <div
            role="status"
            className="border-b border-accent-200 bg-accent-50 px-4 py-2.5 sm:px-6"
          >
            <p className={`${VAULT_PAGE} text-sm text-accent-900 leading-snug`}>
              {t("vault.checkoutActivating")}
            </p>
          </div>
        ) : null}
        {checkoutFlash ? (
          <div
            role="status"
            className={`border-b px-4 py-2.5 sm:px-6 ${
              checkoutFlash === "success"
                ? "border-emerald-200 bg-emerald-50"
                : "border-ink-200 bg-ink-50"
            }`}
          >
            <div className={`${VAULT_PAGE} flex items-start gap-2`}>
              <p
                className={`min-w-0 flex-1 text-sm leading-snug ${
                  checkoutFlash === "success"
                    ? "text-emerald-900"
                    : "text-ink-700"
                }`}
              >
                {checkoutFlash === "success"
                  ? t("pricing.checkoutSuccess")
                  : t("pricing.checkoutCancel")}
              </p>
              <button
                type="button"
                className="shrink-0 rounded-md p-1 text-ink-500 hover:bg-black/5 hover:text-ink-800"
                onClick={dismissCheckoutFlash}
                aria-label={t("vault.entryLimitModalClose")}
              >
                <XMarkIcon className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </div>
        ) : null}
        {showEntryLimitBanner && (
          <div className="overflow-hidden">
            <div
              role="status"
              className={`vault-entry-limit-banner vault-header-banner transition-transform duration-300 ease-out ${
                entryLimitBannerEntered ? "translate-y-0" : "-translate-y-full"
              }`}
            >
            <div
              className={`${VAULT_PAGE} flex items-center gap-2 py-1.5 sm:py-2`}
            >
              <div className="flex min-w-0 flex-1 items-start gap-2">
                <InformationCircleIcon
                  className="vault-entry-limit-banner__icon mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden
                />
                <p className="vault-entry-limit-banner__text min-w-0 flex-1 break-words text-xs leading-snug sm:text-sm">
                  {t("vault.entryLimitBanner", { limit: freeEntryLimit })}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  className="vault-entry-limit-banner__cta"
                  onClick={openPricingDrawer}
                >
                  {t("vault.entryLimitUpgrade")}
                </button>
                <button
                  type="button"
                  className="vault-entry-limit-banner__close"
                  onClick={dismissEntryLimitBanner}
                  aria-label={t("vault.entryLimitBannerDismiss")}
                >
                  <XMarkIcon className="h-4 w-4" aria-hidden />
                </button>
              </div>
            </div>
            </div>
          </div>
        )}
        {showDevicePasskeyOffer ? (
          <div
            role="region"
            aria-label={t("vault.devicePasskeyTitle", { method: passkeyMethodName(t) })}
            className="vault-header-banner border-b border-teal-200 bg-teal-50"
          >
            <div
              className={`${VAULT_PAGE} flex flex-col gap-3 py-1.5 sm:flex-row sm:items-center sm:justify-between`}
            >
              {devicePasskeyDone ? (
                <p className="text-sm font-medium text-teal-950">
                  {t("vault.devicePasskeyDone", { method: passkeyMethodName(t) })}
                </p>
              ) : (
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="text-sm font-semibold text-teal-950">
                    {t("vault.devicePasskeyTitle", { method: passkeyMethodName(t) })}
                  </p>
                  <p className="text-xs leading-snug text-teal-800 sm:text-sm">
                    {t("vault.devicePasskeyBody")}
                  </p>
                  {devicePasskeyError ? (
                    <p className="text-xs text-red-600" role="alert">
                      {devicePasskeyError}
                    </p>
                  ) : null}
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {devicePasskeyDone ? (
                  <button
                    type="button"
                    className="inline-flex items-center justify-center rounded-lg px-2.5 py-2 text-xs font-medium text-teal-700 hover:bg-teal-100 sm:text-sm"
                    onClick={() => closeDevicePasskeyOffer(false)}
                  >
                    {t("common.close")}
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      className="inline-flex items-center justify-center rounded-lg bg-teal-600 px-3 py-2 text-xs font-medium text-white hover:bg-teal-700 disabled:opacity-60 sm:text-sm"
                      disabled={devicePasskeyBusy}
                      onClick={() => void enableDevicePasskey()}
                    >
                      {devicePasskeyBusy
                        ? t("vault.devicePasskeyAdding")
                        : t("vault.devicePasskeyAdd")}
                    </button>
                    <button
                      type="button"
                      className="inline-flex items-center justify-center rounded-lg px-2.5 py-2 text-xs font-medium text-teal-700 hover:bg-teal-100 sm:text-sm"
                      disabled={devicePasskeyBusy}
                      onClick={() => closeDevicePasskeyOffer(true)}
                    >
                      {t("vault.securityUpsellDismiss")}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ) : null}
        <NativeTopHeader
          brandName={t("app.brandName")}
          trailing={
            configured && user?.id ? (
              <>
                {showHeaderUpgrade ? (
                  <button
                    type="button"
                    className="btn-s vault-header-upgrade-btn"
                    onClick={openPricingDrawer}
                  >
                    {t("vault.entryLimitUpgrade")}
                  </button>
                ) : null}
                {entitlementLoaded ? (
                  <PlanBadge
                    label={
                      showAdminBadge
                        ? t("vault.licenseBadgeAdmin")
                        : showProBadge
                          ? t("vault.licenseBadgePro")
                          : t("vault.licenseBadgeFree")
                    }
                    href={showAdminBadge ? "#/admin" : undefined}
                    ariaLabel={showAdminBadge ? t("admin.title") : undefined}
                  />
                ) : (
                  <span
                    className="h-[1.375rem] w-[2.75rem] rounded-none bg-ink-100 animate-pulse shrink-0"
                    aria-hidden
                  />
                )}
                <UserMenuDropdown triggerClassName={VAULT_HEADER_ICON_BTN} />
              </>
            ) : null
          }
        />
        {showSecurityUpsell ? (
          <div
            role="region"
            aria-label={t("vault.securityUpsellTitle")}
            className="border-b border-teal-200 bg-teal-50"
          >
            <div
              className={`${VAULT_PAGE} relative flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:py-2`}
            >
              <button
                type="button"
                className="absolute right-2 top-1.5 inline-flex items-center justify-center rounded-md p-1.5 text-teal-700 hover:bg-teal-100 sm:hidden"
                onClick={dismissSecurityUpsell}
                aria-label={t("vault.entryLimitBannerDismiss")}
              >
                <XMarkIcon className="h-4 w-4" aria-hidden />
              </button>
              <div className="min-w-0 flex-1 space-y-0.5 pr-7 sm:pr-0">
                <p className="text-xs font-semibold text-teal-950 sm:text-sm">
                  {t("vault.securityUpsellTitle")}
                </p>
                <p className="text-xs leading-snug text-teal-800">
                  {getNativePlatform() === "android"
                    ? t("vault.securityUpsellBodyAndroid")
                    : t("vault.securityUpsellBody")}
                </p>
              </div>
              <div className="flex flex-wrap items-stretch gap-2 shrink-0 sm:flex-nowrap sm:items-center">
                {!hasPasskey && isPasskeySupported ? (
                  <a
                    href="#/settings/security"
                    className="inline-flex flex-1 min-w-[10rem] items-center justify-center rounded-md bg-teal-600 px-2.5 py-1.5 text-center text-xs font-medium leading-tight text-white hover:bg-teal-700 sm:flex-none sm:min-w-0 sm:px-3"
                  >
                    {getNativePlatform() === "android"
                      ? t("vault.securityUpsellPasskeyAndroid")
                      : t("vault.securityUpsellPasskey")}
                  </a>
                ) : null}
                {!backupTotpEnabled ? (
                  <a
                    href="#/settings/security"
                    className="inline-flex flex-1 min-w-[10rem] items-center justify-center rounded-md border border-teal-300 bg-white px-2.5 py-1.5 text-center text-xs font-medium leading-tight text-teal-900 hover:bg-teal-100 sm:flex-none sm:min-w-0 sm:px-3"
                  >
                    {t("vault.securityUpsellTotp")}
                  </a>
                ) : null}
                <button
                  type="button"
                  className="hidden items-center justify-center rounded-md p-1.5 text-teal-700 hover:bg-teal-100 sm:inline-flex"
                  onClick={dismissSecurityUpsell}
                  aria-label={t("vault.entryLimitBannerDismiss")}
                >
                  <XMarkIcon className="h-4 w-4" aria-hidden />
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <main className={nativeMainScrollClass("pb-3 sm:pb-6")}>
        <div className={`${VAULT_PAGE} pt-3 pb-5 sm:pt-4 sm:pb-6`}>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-4 mb-1">
          <div className="vault-mobile-search-wrap relative w-full md:hidden input-with-icon">
            <MagnifyingGlassIcon
              className="vault-mobile-search-icon pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
              aria-hidden
            />
            <input
              className="input vault-mobile-search w-full shadow-sm"
              placeholder={t("vault.searchPlaceholder")}
              title={t("vault.search")}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              enterKeyHint="search"
            />
          </div>
          <div className="relative hidden md:block w-full min-w-0 md:w-[25rem] md:max-w-[25rem] shrink-0 input-with-icon">
            <MagnifyingGlassIcon
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
              aria-hidden
            />
            <input
              className="input w-full pl-9 shadow-sm"
              placeholder={t("vault.searchPlaceholder")}
              title={t("vault.search")}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              enterKeyHint="search"
            />
          </div>
          <div className="md:hidden flex w-full min-w-0 flex-col gap-1.5 mb-1.5">
            <div className="flex w-full min-w-0 items-center justify-end gap-2 mb-2">
              <SyncStatusText className="mr-1.5" />
              <VaultMobileSortMenu
                sortKey={sortKey}
                sortDir={sortDir}
                triggerClassName={VAULT_TOOLBAR_BTN_ICON_MOBILE}
                t={t}
                onSortKeyChange={(k) => {
                  editDisplayOrderRef.current = null;
                  setSortRevision((r) => r + 1);
                  setSortKey(k);
                  setSortDir(k === "updatedAt" ? "desc" : "asc");
                }}
                onSortDirToggle={() => {
                  editDisplayOrderRef.current = null;
                  setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                  setSortRevision((r) => r + 1);
                }}
              />
              <button
                type="button"
                className={VAULT_TOOLBAR_BTN_ICON_MOBILE}
                onClick={lock}
                title={t("vault.lock")}
                aria-label={t("vault.lock")}
              >
                <Lock />
              </button>
              <button
                type="button"
                className={VAULT_TOOLBAR_ADD_BTN_MOBILE}
                onClick={addEntry}
                disabled={atEntryLimit}
                title={t("vault.addRow")}
                aria-label={t("vault.addRow")}
              >
                <Plus aria-hidden />
              </button>
            </div>
            <p className="mb-1 w-full min-w-0 text-left text-caption text-ink-500 tabular-nums leading-snug break-words">
              {t("vault.totalItems", { count: displayEntries.length })}
              {categorySummaryParts.length > 0 && (
                <span>{` (${categorySummaryParts.join(", ")})`}</span>
              )}
            </p>
          </div>
          <div className="hidden md:flex w-full items-center gap-2 ml-auto w-auto justify-end">
            <SyncStatusText className="mr-2 whitespace-nowrap" />
            <button
              type="button"
              className={VAULT_TOOLBAR_BTN_PRIMARY}
              onClick={addEntry}
              disabled={atEntryLimit}
              title={t("vault.addRow")}
              aria-label={t("vault.addRow")}
            >
              <Plus />
              <span>{t("vault.addShort")}</span>
            </button>
            <button
              type="button"
              className={VAULT_TOOLBAR_BTN_ICON}
              onClick={lock}
              title={t("vault.lock")}
              aria-label={t("vault.lock")}
            >
              <Lock />
            </button>
          </div>
        </div>
        <p className="hidden md:block mt-2 sm:mt-2.5 mb-1 text-right text-xs text-ink-500 tabular-nums leading-snug">
          {t("vault.totalItems", { count: displayEntries.length })}
          {categorySummaryParts.length > 0 && (
            <span>{` (${categorySummaryParts.join(", ")})`}</span>
          )}
        </p>

        <div ref={listRegionRef} className="relative">
          <VaultListProgressAnchor
            listRef={listRegionRef}
            total={displayEntries.length}
            itemCount={displayEntries.length}
            ariaLabel={(seen, total) =>
              t("vault.listProgressAria", { seen, total })
            }
            title={(seen, total) =>
              t("vault.listProgressTitle", { seen, total })
            }
          />

        <ul className="md:hidden mobile-list-group list-none p-0 m-0 flex flex-col gap-2">
          {displayEntries.length === 0 ? (
            <li className="p-8 text-center space-y-4">
              <p className="text-ink-500 text-base">{t("vault.empty")}</p>
              <p className="text-sm text-ink-500 leading-snug">
                {t("vault.emptyHint")}
              </p>
              <div className="flex flex-col gap-2 items-stretch max-w-xs mx-auto">
                <button
                  type="button"
                  className="inline-flex w-full items-center justify-center rounded-md border border-accent-600 bg-accent-600 px-3 py-2 text-xs font-medium text-white hover:bg-accent-700 disabled:opacity-60"
                  onClick={() => void addEntry()}
                  disabled={atEntryLimit && !licensed && !isAdmin}
                >
                  {t("vault.emptyAddFirst")}
                </button>
                <a
                  href="#/settings/backup"
                  className="inline-flex w-full items-center justify-center rounded-md border border-ink-200 bg-white px-3 py-2 text-xs font-medium text-ink-800 hover:bg-ink-100"
                >
                  {t("vault.emptyImportCsv")}
                </a>
              </div>
            </li>
          ) : (
            displayEntries.map((e, index) => (
              <li key={e.id} data-vault-entry-index={index}>
                <MobileSwipeEntryRow
                  entry={e}
                  categories={categories}
                  onOpen={() => setMobileDetailId(e.id)}
                  onDelete={() => void handleRemoveEntry(e.id)}
                  t={t}
                />
              </li>
            ))
          )}
        </ul>

        <div className="overflow-hidden rounded-lg border border-ink-200 bg-white shadow-sm hidden md:block">
          <div className="overflow-x-auto overscroll-x-contain">
            <table className="vault-desktop-table w-full min-w-[48rem] table-fixed">
              <colgroup>
                <col style={{ width: "12%" }} />
                <col style={{ width: "24%" }} />
                <col style={{ width: "30%" }} />
                <col style={{ width: "27%" }} />
                <col style={{ width: "7%" }} />
              </colgroup>
              <thead className="border-b border-ink-200 bg-white text-ink-400 text-xs">
                <tr className="text-left">
                  <Th
                    onClick={() => toggleSort("category")}
                    active={sortKey === "category"}
                    dir={sortDir}
                  >
                    {t("vault.colCategory")}
                  </Th>
                  <Th
                    onClick={() => toggleSort("site")}
                    active={sortKey === "site"}
                    dir={sortDir}
                  >
                    {t("vault.colSite")}
                  </Th>
                  <Th
                    onClick={() => toggleSort("username")}
                    active={sortKey === "username"}
                    dir={sortDir}
                  >
                    {t("vault.colUser")}
                  </Th>
                  <th className="px-3 py-1 sm:px-4 text-xs font-medium">
                    {t("vault.colPass")}
                  </th>
                  <th className="pl-1 pr-3 sm:pr-4 py-1 text-xs font-medium text-right">
                    {t("vault.colAction")}
                  </th>
                </tr>
              </thead>
              {displayEntries.length === 0 ? (
                <tbody className="text-sm">
                  <tr>
                    <td colSpan={5} className="py-16 px-6">
                      <div className="mx-auto flex max-w-sm flex-col items-center gap-4 text-center">
                        <p className="text-ink-500">{t("vault.empty")}</p>
                        <p className="text-sm text-ink-500 leading-snug">
                          {t("vault.emptyHint")}
                        </p>
                        <div className="flex flex-wrap justify-center gap-2">
                          <button
                            type="button"
                            className="btn-primary btn-sm justify-center disabled:opacity-60"
                            onClick={() => void addEntry()}
                            disabled={atEntryLimit && !licensed && !isAdmin}
                          >
                            {t("vault.emptyAddFirst")}
                          </button>
                          <a
                            href="#/settings/backup"
                            className="inline-flex items-center justify-center rounded-md border border-ink-200 bg-white px-3 py-2 text-xs font-medium text-ink-800 hover:bg-ink-100"
                          >
                            {t("vault.emptyImportCsv")}
                          </a>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              ) : (
                displayEntries.map((e, index) => (
                  <Row
                    key={e.id}
                    entry={e}
                    listIndex={index}
                    expanded={expandedIds.has(e.id)}
                    onToggleExpand={() => toggleExpanded(e.id)}
                    revealed={revealed.has(e.id)}
                    toggleReveal={() => toggleReveal(e.id)}
                    onChange={(patch) => upsertEntry({ id: e.id, ...patch })}
                    onDelete={() => void handleRemoveEntry(e.id)}
                    onGenerate={() => openPasswordGenerator(e.id)}
                    onCopy={copyText}
                    copiedKey={copiedKey}
                    categories={categories}
                    onPinEntryRow={pinEntryRow}
                    onScheduleUnpinEntryRow={scheduleUnpinRow}
                    onCancelScheduledUnpinEntryRow={cancelScheduledUnpin}
                    onRegisterCategoryMenuOpen={registerCategoryMenuOpen}
                    onOpenCategoriesAddNew={openCategoriesAddNew}
                    t={t}
                  />
                ))
              )}
            </table>
          </div>
        </div>
        <p className="mt-4 mb-1 hidden text-center text-sm text-ink-500 tabular-nums leading-snug md:block">
          {t("vault.itemsCount", { count: displayEntries.length })}
        </p>
        </div>

        {mobileDetailEntry ? (
          <MobileEntryDetail
            entry={mobileDetailEntry}
            onClose={() => {
              cancelScheduledUnpin(mobileDetailEntry.id);
              unpinEntry(mobileDetailEntry.id);
              setMobileDetailId(null);
            }}
            revealed={revealed.has(mobileDetailEntry.id)}
            toggleReveal={() => toggleReveal(mobileDetailEntry.id)}
            onSave={async (draft) => {
              await upsertEntry({
                id: draft.id,
                site: draft.site,
                categoryId: draft.categoryId,
                username: draft.username,
                password: draft.password,
                url: normalizeVaultUrl(draft.url),
                memo: draft.memo,
              });
              if (draftEntryIds.includes(draft.id)) {
                commitDraftEntry(draft.id);
              }
            }}
            onDelete={() => void handleRemoveEntry(mobileDetailEntry.id)}
            onGenerate={() => openPasswordGenerator(mobileDetailEntry.id)}
            generatorPassword={mobileGeneratorPassword}
            onGeneratorPasswordConsumed={() => setMobileGeneratorPassword(null)}
            onCopy={copyText}
            copiedKey={copiedKey}
            categories={categories}
            onPinEntryRow={pinEntryRow}
            onScheduleUnpinEntryRow={scheduleUnpinRow}
            onCancelScheduledUnpinEntryRow={cancelScheduledUnpin}
            onRegisterCategoryMenuOpen={registerCategoryMenuOpen}
            onOpenCategoriesAddNew={openCategoriesAddNew}
            pendingCategoryId={
              pendingCategoryPick?.entryId === mobileDetailEntry.id
                ? pendingCategoryPick.categoryId
                : null
            }
            onPendingCategoryConsumed={() => setPendingCategoryPick(null)}
            isNewEntry={draftEntryIds.includes(mobileDetailEntry.id)}
            t={t}
          />
        ) : null}

        {desktopAddEntry ? (
          <AddEntryModal
            entry={desktopAddEntry}
            categories={categories}
            revealed={revealed.has(desktopAddEntry.id)}
            toggleReveal={() => toggleReveal(desktopAddEntry.id)}
            onGenerate={() => openPasswordGenerator(desktopAddEntry.id)}
            generatorPassword={mobileGeneratorPassword}
            onGeneratorPasswordConsumed={() => setMobileGeneratorPassword(null)}
            onOpenCategoriesAddNew={openCategoriesAddNew}
            pendingCategoryId={
              pendingCategoryPick?.entryId === desktopAddEntry.id
                ? pendingCategoryPick.categoryId
                : null
            }
            onPendingCategoryConsumed={() => setPendingCategoryPick(null)}
            onSave={async (draft) => {
              await upsertEntry({
                id: draft.id,
                site: draft.site,
                categoryId: draft.categoryId,
                username: draft.username,
                password: draft.password,
                url: normalizeVaultUrl(draft.url),
                memo: draft.memo,
              });
              handleSaveDraftEntry(draft.id);
            }}
            onCancel={() => void handleRemoveEntry(desktopAddEntry.id)}
            t={t}
          />
        ) : null}

        </div>
      </main>

      {generatorFor && (
        <PasswordGenerator
          onClose={closePasswordGenerator}
          onUse={async (pw) => {
            const entryId = generatorFor;
            if (!entryId) return;
            if (
              (isMobileVaultLayout() && mobileDetailId === entryId) ||
              desktopAddEntryId === entryId
            ) {
              setMobileGeneratorPassword(pw);
            } else {
              await upsertEntry({ id: entryId, password: pw });
            }
            closePasswordGenerator();
          }}
        />
      )}
      {entryLimitModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45"
          role="presentation"
          onClick={() => setEntryLimitModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="vault-entry-limit-title"
            className="w-full max-w-md rounded-xl border border-ink-200 bg-white shadow-xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex gap-3">
              <InformationCircleIcon
                className="h-6 w-6 shrink-0 text-ink-500"
                aria-hidden
              />
              <div className="min-w-0 space-y-2">
                <h2
                  id="vault-entry-limit-title"
                  className="text-base font-semibold text-ink-900 leading-snug"
                >
                  {t("vault.entryLimitModalTitle")}
                </h2>
                <p className="text-sm text-ink-600 leading-snug">
                  {t("vault.entryLimitModalBody", { limit: freeEntryLimit })}
                </p>
              </div>
            </div>
            <div className="flex flex-col-reverse sm:flex-row gap-2 sm:justify-end pt-1">
              <button
                type="button"
                className="btn-secondary text-sm w-full sm:w-auto"
                onClick={() => setEntryLimitModalOpen(false)}
              >
                {t("vault.entryLimitModalClose")}
              </button>
              <button
                type="button"
                className="btn-primary text-sm w-full sm:w-auto"
                onClick={() => {
                  setEntryLimitModalOpen(false);
                  openPricingDrawer();
                }}
              >
                {t("vault.entryLimitModalCta")}
              </button>
            </div>
          </div>
        </div>
      )}
      {showCategories && (
        <CategoriesDialog
          key={categoriesStartWithNew ? "categories-add" : "categories-manage"}
          onClose={closeCategoriesDialog}
          startWithNewCategory={categoriesStartWithNew}
        />
      )}
      <PricingDrawer
        open={pricingDrawerOpen}
        onClose={() => setPricingDrawerOpen(false)}
      />
    </div>
  );
}

interface RowProps {
  entry: DecryptedEntry;
  listIndex: number;
  categories: VaultCategory[];
  expanded: boolean;
  onToggleExpand: () => void;
  revealed: boolean;
  toggleReveal: () => void;
  onChange: (patch: Partial<DecryptedEntry>) => void;
  onDelete: () => void;
  onGenerate: () => void;
  onCopy: (text: string, key: string) => void;
  copiedKey: string | null;
  onPinEntryRow: (id: string) => void;
  onScheduleUnpinEntryRow: (id: string) => void;
  onCancelScheduledUnpinEntryRow: (id: string) => void;
  onRegisterCategoryMenuOpen: (entryId: string, open: boolean) => void;
  onOpenCategoriesAddNew: () => void;
  t: TFn;
}

function useEntryRowEdit(
  entryId: string,
  rowRef: React.RefObject<HTMLElement | null>,
  onPinEntryRow: (id: string) => void,
  onScheduleUnpinEntryRow: (id: string) => void,
  onCancelScheduledUnpinEntryRow: (id: string) => void,
  onRegisterCategoryMenuOpen: (entryId: string, open: boolean) => void
) {
  const categoryMenuOpenRef = useRef(false);

  const onEditFocus = useCallback(() => {
    onPinEntryRow(entryId);
  }, [entryId, onPinEntryRow]);

  const onEditBlur = useCallback(() => {
    /* Re-sort is deferred until the pointer leaves the row (see onRowMouseLeave). */
  }, []);

  const onRowMouseLeave = useCallback(() => {
    if (categoryMenuOpenRef.current) return;
    onScheduleUnpinEntryRow(entryId);
  }, [entryId, onScheduleUnpinEntryRow]);

  const onRowMouseEnter = useCallback(() => {
    onCancelScheduledUnpinEntryRow(entryId);
    onPinEntryRow(entryId);
  }, [entryId, onCancelScheduledUnpinEntryRow, onPinEntryRow]);

  const onCategoryOpenChange = useCallback(
    (open: boolean) => {
      categoryMenuOpenRef.current = open;
      onRegisterCategoryMenuOpen(entryId, open);
      if (open) {
        onPinEntryRow(entryId);
      } else {
        requestAnimationFrame(() => {
          if (categoryMenuOpenRef.current) return;
          if (rowRef.current?.matches(":hover")) return;
          onScheduleUnpinEntryRow(entryId);
        });
      }
    },
    [
      entryId,
      onPinEntryRow,
      onRegisterCategoryMenuOpen,
      onScheduleUnpinEntryRow,
      rowRef,
    ]
  );

  return {
    onEditFocus,
    onEditBlur,
    onRowMouseLeave,
    onRowMouseEnter,
    onCategoryOpenChange,
  };
}

const MOBILE_SWIPE_DELETE_WIDTH = 88;

function MobileSwipeEntryRow({
  entry,
  categories,
  onOpen,
  onDelete,
  t,
}: {
  entry: DecryptedEntry;
  categories: VaultCategory[];
  onOpen: () => void;
  onDelete: () => void;
  t: TFn;
}) {
  const catLabel = entry.categoryId
    ? entryCategoryLabel(entry.categoryId, categories, t)
    : null;
  const siteLabel = entry.site.trim() || t("vault.newEntry");
  const [offset, setOffset] = useState(0);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const startX = useRef(0);
  const startOffset = useRef(0);
  const dragging = useRef(false);

  const closeSwipe = () => setOffset(0);

  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    startX.current = e.touches[0].clientX;
    startOffset.current = offset;
    dragging.current = true;
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (!dragging.current || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - startX.current;
    const next = Math.min(
      0,
      Math.max(-MOBILE_SWIPE_DELETE_WIDTH, startOffset.current + dx)
    );
    setOffset(next);
  };

  const onTouchEnd = () => {
    if (!dragging.current) return;
    dragging.current = false;
    const open = offset < -MOBILE_SWIPE_DELETE_WIDTH / 2;
    setOffset(open ? -MOBILE_SWIPE_DELETE_WIDTH : 0);
  };

  const handleOpen = () => {
    if (offset < 0) {
      closeSwipe();
      return;
    }
    onOpen();
  };

  const handleDeleteConfirm = () => {
    setDeleteModalOpen(false);
    closeSwipe();
    onDelete();
  };

  return (
    <>
      <div
        className={[
          "mobile-swipe-row relative overflow-hidden bg-white",
          offset < 0 ? "mobile-swipe-row--revealed" : "",
        ].join(" ")}
      >
        <button
          type="button"
          className="mobile-swipe-row__delete absolute inset-y-0 right-0 flex items-center justify-center bg-red-600 text-white touch-manipulation"
          onClick={() => setDeleteModalOpen(true)}
          aria-label={t("vault.ttDelete")}
        >
          {t("vault.ttDelete")}
        </button>
        <div
          className="mobile-swipe-row__content relative bg-white transition-transform duration-200 ease-out will-change-transform"
          style={{ transform: `translateX(${offset}px)` }}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          onTouchCancel={onTouchEnd}
        >
          <div className="w-full pl-4 pr-2 py-3 min-h-[3.25rem] flex items-center gap-1.5">
            <button
              type="button"
              className="flex-1 min-w-0 flex flex-col gap-0.5 text-left active:opacity-80 touch-manipulation py-0.5"
              onClick={handleOpen}
            >
              {catLabel ? (
                <span className="vault-entry-category truncate">{catLabel}</span>
              ) : null}
              <span className="text-base font-medium text-ink-900 truncate">
                {siteLabel}
              </span>
            </button>
            <button
              type="button"
              className="shrink-0 p-1 text-ink-300 touch-manipulation"
              onClick={handleOpen}
              aria-label={t("vault.openEntry")}
            >
              <ChevronRightIcon
                className="mobile-list-row-chevron"
                aria-hidden
              />
            </button>
          </div>
        </div>
      </div>
      <MobileActionModal
        open={deleteModalOpen}
        title={t("vault.ttDelete")}
        body={t("vault.mobileDeleteModalBody")}
        cancelLabel={t("common.cancel")}
        confirmLabel={t("vault.mobileDeleteConfirm")}
        onCancel={() => {
          setDeleteModalOpen(false);
          closeSwipe();
        }}
        onConfirm={handleDeleteConfirm}
      />
    </>
  );
}

function mobileEntryDraftFrom(entry: DecryptedEntry): DecryptedEntry {
  return {
    id: entry.id,
    categoryId: entry.categoryId,
    site: entry.site,
    url: entry.url,
    username: entry.username,
    password: entry.password,
    notes: entry.notes,
    memo: entry.memo,
    updatedAt: entry.updatedAt,
  };
}

function mobileEntryDraftDirty(a: DecryptedEntry, b: DecryptedEntry): boolean {
  return (
    a.categoryId !== b.categoryId ||
    a.site !== b.site ||
    a.url !== b.url ||
    a.username !== b.username ||
    a.password !== b.password ||
    a.memo !== b.memo
  );
}

function AddEntryModal({
  entry,
  categories,
  revealed,
  toggleReveal,
  onSave,
  onCancel,
  onGenerate,
  generatorPassword,
  onGeneratorPasswordConsumed,
  onOpenCategoriesAddNew,
  pendingCategoryId,
  onPendingCategoryConsumed,
  t,
}: {
  entry: DecryptedEntry;
  categories: VaultCategory[];
  revealed: boolean;
  toggleReveal: () => void;
  onSave: (draft: DecryptedEntry) => void | Promise<void>;
  onCancel: () => void;
  onGenerate: () => void;
  generatorPassword?: string | null;
  onGeneratorPasswordConsumed?: () => void;
  onOpenCategoriesAddNew: () => void;
  pendingCategoryId?: string | null;
  onPendingCategoryConsumed?: () => void;
  t: TFn;
}) {
  const [draft, setDraft] = useState(() => mobileEntryDraftFrom(entry));
  const [baseline] = useState(() => mobileEntryDraftFrom(entry));
  const [saving, setSaving] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [passwordRevealed, setPasswordRevealed] = useState(revealed);

  useEffect(() => {
    setPasswordRevealed(revealed);
  }, [revealed]);

  useEffect(() => {
    if (generatorPassword == null) return;
    setDraft((current) => ({ ...current, password: generatorPassword }));
    onGeneratorPasswordConsumed?.();
  }, [generatorPassword, onGeneratorPasswordConsumed]);

  useEffect(() => {
    if (!pendingCategoryId) return;
    setDraft((current) => ({ ...current, categoryId: pendingCategoryId }));
    onPendingCategoryConsumed?.();
  }, [pendingCategoryId, onPendingCategoryConsumed]);

  const isDirty = mobileEntryDraftDirty(draft, baseline);
  const patchDraft = (patch: Partial<DecryptedEntry>) => {
    setDraft((current) => ({ ...current, ...patch }));
  };

  const finishCancel = () => {
    onCancel();
  };

  const requestClose = () => {
    if (isDirty) {
      setDiscardOpen(true);
      return;
    }
    finishCancel();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      requestClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  const handleSave = async () => {
    if (saving) return;
    const normalized: DecryptedEntry = {
      ...draft,
      site: cellCommitValue(draft.site, t("vault.newEntry")),
    };
    setSaving(true);
    try {
      await onSave(normalized);
    } finally {
      setSaving(false);
    }
  };

  const fieldBox =
    "input w-full px-3 py-2.5 text-sm text-ink-900";

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40"
        role="presentation"
        onClick={requestClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="vault-add-entry-title"
          className="card w-full max-w-lg shadow-lg max-h-[90vh] overflow-hidden flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="action-modal__header px-5 py-3 border-b border-ink-200">
            <div className="flex items-center justify-between gap-2">
              <h2
                id="vault-add-entry-title"
                className="font-sans text-lg font-semibold text-ink-900 tracking-tight leading-tight"
              >
                {t("vault.addRow")}
              </h2>
              <ModalCloseButton
                onClick={requestClose}
                ariaLabel={t("common.close")}
              />
            </div>
          </div>

          <div className="px-5 py-4 space-y-4 keyboard-scroll-root min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <div className="space-y-1.5">
              <label className="label text-xs" htmlFor={`add-site-${entry.id}`}>
                {t("vault.colSite")}
              </label>
              <input
                id={`add-site-${entry.id}`}
                className={fieldBox}
                value={cellDisplayValue(draft.site, t("vault.newEntry"))}
                placeholder={t("vault.newEntry")}
                autoFocus
                onChange={(e) => patchDraft({ site: e.target.value })}
                onBlur={() =>
                  patchDraft({
                    site: cellCommitValue(draft.site, t("vault.newEntry")),
                  })
                }
              />
            </div>

            <div className="space-y-1.5">
              <span className="label text-xs">{t("vault.colCategory")}</span>
              <CategorySelect
                className={`${fieldBox} cursor-pointer appearance-none`}
                value={draft.categoryId}
                categories={categories}
                onChange={(categoryId) => patchDraft({ categoryId })}
                onAddCategory={onOpenCategoriesAddNew}
                t={t}
              />
            </div>

            <div className="space-y-1.5">
              <label className="label text-xs" htmlFor={`add-user-${entry.id}`}>
                {t("vault.colUser")}
              </label>
              <input
                id={`add-user-${entry.id}`}
                className={fieldBox}
                value={draft.username}
                placeholder={t("vault.phUser")}
                autoComplete="off"
                onChange={(e) => patchDraft({ username: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <label className="label text-xs" htmlFor={`add-pass-${entry.id}`}>
                {t("vault.colPass")}
              </label>
              <div className="flex items-center gap-2">
                <div className="relative min-w-0 flex-1">
                  <input
                    id={`add-pass-${entry.id}`}
                    className={`${fieldBox} pr-12 ${passwordRevealed ? "font-mono [font-feature-settings:'zero']" : ""}`}
                    type={passwordRevealed ? "text" : "password"}
                    value={draft.password}
                    placeholder={t("vault.phPass")}
                    spellCheck={false}
                    autoComplete="new-password"
                    onChange={(e) => patchDraft({ password: e.target.value })}
                  />
                  <button
                    type="button"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 text-ink-400 hover:text-accent-600"
                    onClick={() => {
                      setPasswordRevealed((v) => !v);
                      toggleReveal();
                    }}
                    title={t("vault.ttPasswords")}
                  >
                    {passwordRevealed ? <EyeOff /> : <Eye />}
                  </button>
                </div>
                <button
                  type="button"
                  className="inline-flex shrink-0 items-center justify-center rounded-lg border border-ink-200 bg-white p-2.5 text-ink-500 hover:bg-ink-50 hover:text-accent-600"
                  onClick={onGenerate}
                  title={t("vault.ttGenPass")}
                >
                  <Refresh />
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="label text-xs" htmlFor={`add-url-${entry.id}`}>
                {t("vault.colUrl")}
              </label>
              <input
                id={`add-url-${entry.id}`}
                className={fieldBox}
                value={draft.url}
                placeholder={t("vault.phUrl")}
                inputMode="url"
                autoComplete="url"
                onFocus={(e) => {
                  if (!draft.url.trim()) {
                    patchDraft({ url: "https://" });
                    requestAnimationFrame(() => {
                      const el = e.currentTarget;
                      if (!el) return;
                      const n = el.value.length;
                      el.setSelectionRange(n, n);
                    });
                  }
                }}
                onChange={(e) => patchDraft({ url: e.target.value })}
                onBlur={(e) => {
                  const next = normalizeVaultUrl(e.currentTarget.value);
                  if (next !== draft.url) patchDraft({ url: next });
                }}
              />
            </div>

            <div className="space-y-1.5">
              <label className="label text-xs" htmlFor={`add-memo-${entry.id}`}>
                {t("vault.colMemo")}
              </label>
              <textarea
                id={`add-memo-${entry.id}`}
                className={`${fieldBox} min-h-[5.5rem] resize-y`}
                value={draft.memo}
                placeholder={t("vault.phMemo")}
                onChange={(e) => patchDraft({ memo: e.target.value })}
              />
            </div>
          </div>

          <div className="action-modal__footer px-5 py-3 border-t border-ink-100 flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
            <button
              type="button"
              className="btn-secondary text-sm w-full sm:w-auto"
              onClick={requestClose}
              disabled={saving}
            >
              {t("common.cancel")}
            </button>
            <button
              type="button"
              className="btn-primary text-sm w-full sm:w-auto"
              onClick={() => void handleSave()}
              disabled={saving}
            >
              {saving ? t("app.loading") : t("common.save")}
            </button>
          </div>
        </div>
      </div>

      <MobileActionModal
        open={discardOpen}
        title={t("vault.addRow")}
        body={t("vault.mobileDiscardModalBody")}
        cancelLabel={t("common.cancel")}
        confirmLabel={t("vault.mobileDiscardConfirm")}
        onCancel={() => setDiscardOpen(false)}
        onConfirm={() => {
          setDiscardOpen(false);
          finishCancel();
        }}
      />
    </>,
    document.body,
  );
}

function MobileActionModal({
  open,
  title,
  body,
  warning,
  cancelLabel,
  confirmLabel,
  confirmClassName = "btn-danger",
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  body: string;
  warning?: string;
  cancelLabel: string;
  confirmLabel: string;
  confirmClassName?: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;
  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40"
      role="presentation"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="card w-full max-w-md shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="action-modal__header px-5 py-3 border-b border-ink-200">
          <h2 className="font-sans text-lg font-semibold text-ink-900 tracking-tight leading-tight">
            {title}
          </h2>
        </div>
        <div className="px-5 py-4 space-y-3">
          <p className="text-sm text-ink-700 leading-snug">{body}</p>
          {warning ? (
            <p className="text-sm text-red-700 leading-snug">{warning}</p>
          ) : null}
        </div>
        <div className="action-modal__footer px-5 py-3 border-t border-ink-100 flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
          <button
            type="button"
            className="btn-secondary w-full sm:w-auto"
            onClick={onCancel}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`${confirmClassName} w-full sm:w-auto`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

function MobileEntryDetail({
  entry,
  onClose,
  categories,
  revealed,
  toggleReveal,
  onSave,
  onDelete,
  onGenerate,
  generatorPassword,
  onGeneratorPasswordConsumed,
  onCopy,
  copiedKey,
  onPinEntryRow,
  onScheduleUnpinEntryRow,
  onCancelScheduledUnpinEntryRow,
  onRegisterCategoryMenuOpen,
  onOpenCategoriesAddNew,
  pendingCategoryId,
  onPendingCategoryConsumed,
  isNewEntry = false,
  t,
}: Omit<RowProps, "expanded" | "onToggleExpand" | "onChange" | "listIndex"> & {
  onClose: () => void;
  onSave: (draft: DecryptedEntry) => void | Promise<void>;
  isNewEntry?: boolean;
  generatorPassword?: string | null;
  onGeneratorPasswordConsumed?: () => void;
  pendingCategoryId?: string | null;
  onPendingCategoryConsumed?: () => void;
}) {
  const [savedEntry, setSavedEntry] = useState(() => mobileEntryDraftFrom(entry));
  const [draft, setDraft] = useState(() => mobileEntryDraftFrom(entry));
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [discardModalOpen, setDiscardModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const rowRef = useRef<HTMLDivElement>(null);
  const {
    onEditFocus,
    onEditBlur,
    onRowMouseLeave,
    onRowMouseEnter,
    onCategoryOpenChange,
  } = useEntryRowEdit(
    entry.id,
    rowRef,
    onPinEntryRow,
    onScheduleUnpinEntryRow,
    onCancelScheduledUnpinEntryRow,
    onRegisterCategoryMenuOpen
  );

  useEffect(() => {
    const next = mobileEntryDraftFrom(entry);
    setSavedEntry(next);
    setDraft(next);
  }, [entry.id, entry.updatedAt]);

  useEffect(() => {
    if (generatorPassword == null) return;
    setDraft((current) => ({ ...current, password: generatorPassword }));
    onGeneratorPasswordConsumed?.();
  }, [generatorPassword, onGeneratorPasswordConsumed]);

  useEffect(() => {
    if (!pendingCategoryId) return;
    setDraft((current) => ({ ...current, categoryId: pendingCategoryId }));
    onPendingCategoryConsumed?.();
  }, [pendingCategoryId, onPendingCategoryConsumed]);

  const isDirty = mobileEntryDraftDirty(draft, savedEntry);
  const siteLabel = draft.site.trim() || t("vault.newEntry");
  const patchDraft = (patch: Partial<DecryptedEntry>) => {
    setDraft((current) => ({ ...current, ...patch }));
  };

  const finishClose = () => {
    if (isNewEntry) {
      onDelete();
      return;
    }
    onClose();
  };

  const requestClose = () => {
    if (isDirty) {
      setDiscardModalOpen(true);
      return;
    }
    finishClose();
  };

  const handleSave = async () => {
    if (!isDirty || saving) return;
    const normalized: DecryptedEntry = {
      ...draft,
      site: cellCommitValue(draft.site, t("vault.newEntry")),
    };
    setSaving(true);
    try {
      await onSave(normalized);
      setSavedEntry(mobileEntryDraftFrom(normalized));
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    setDeleteModalOpen(false);
    onDelete();
  };

  return createPortal(
    <>
      <div
        ref={rowRef}
        data-vault-entry-id={entry.id}
        className="mobile-entry-detail flex flex-col bg-white w-full min-w-0 overflow-hidden md:hidden"
        onMouseEnter={onRowMouseEnter}
        onMouseLeave={onRowMouseLeave}
      >
        <header className="mobile-entry-detail__header shrink-0 flex items-center gap-1 border-b border-ink-200 pl-1 pr-3">
          <NativeBackIconButton
            className="-ml-1"
            onClick={requestClose}
            aria-label={t("vault.mobileBack")}
          />
          <div className="min-w-0 flex-1 -ml-1 flex flex-col justify-center gap-0 leading-none">
            {draft.categoryId ? (
              <p className="text-xs text-ink-500 truncate leading-tight">
                {entryCategoryLabel(draft.categoryId, categories, t)}
              </p>
            ) : null}
            <p className="font-semibold text-base leading-tight text-ink-900 truncate">
              {siteLabel}
            </p>
          </div>
        {isNewEntry ? (
          <button
            type="button"
            className="shrink-0 inline-flex items-center justify-center min-h-[2.375rem] px-2 text-sm font-medium text-ink-600 hover:text-ink-900 active:opacity-70 bg-transparent border-0 shadow-none touch-manipulation"
            onClick={requestClose}
          >
            {t("common.cancel")}
          </button>
        ) : (
          <button
            type="button"
            className="ui-icon-btn ui-icon-btn--danger shrink-0 -mr-0.5"
            onClick={() => setDeleteModalOpen(true)}
            title={t("vault.ttDelete")}
            aria-label={t("vault.ttDelete")}
          >
            <Trash />
          </button>
        )}
        </header>

        <div className="mobile-entry-detail__scroll keyboard-scroll-root native-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-4 space-y-4">
          <div className="space-y-1 w-full">
            <span className="mobile-field-label font-medium text-ink-600 block">
              {t("vault.colSite")}
            </span>
            <BlurInput
              id={`m-site-${entry.id}`}
              className="input w-full min-w-0"
              value={cellDisplayValue(draft.site, t("vault.newEntry"))}
              placeholder={t("vault.newEntry")}
              onLiveCommit={(site) => patchDraft({ site })}
              onCommit={(site) =>
                patchDraft({ site: cellCommitValue(site, t("vault.newEntry")) })
              }
              onEditFocus={onEditFocus}
              onEditBlur={onEditBlur}
            />
          </div>

          <div className="space-y-1 w-full">
            <span className="mobile-field-label font-medium text-ink-600 block">
              {t("vault.colCategory")}
            </span>
            <CategorySelect
              className="input w-full cursor-pointer"
              value={draft.categoryId}
              categories={categories}
              onChange={(categoryId) => patchDraft({ categoryId })}
              onAddCategory={onOpenCategoriesAddNew}
              onEditFocus={onEditFocus}
              onEditBlur={onEditBlur}
              onOpenChange={onCategoryOpenChange}
              t={t}
            />
          </div>

          <div className="space-y-1 w-full min-w-0">
            <label
              className="mobile-field-label font-medium text-ink-600 block"
              htmlFor={`m-user-${entry.id}`}
            >
              {t("vault.colUser")}
            </label>
            <div className="flex w-full min-w-0 items-center gap-2">
              <BlurInput
                id={`m-user-${entry.id}`}
                className="input min-w-0 flex-1 w-0"
                value={draft.username}
                placeholder={t("vault.phUser")}
                onLiveCommit={(username) => patchDraft({ username })}
                onCommit={(username) => patchDraft({ username })}
                onEditFocus={onEditFocus}
                onEditBlur={onEditBlur}
              />
              <button
                type="button"
                className={`ui-icon-btn ui-icon-btn--bordered rounded-[0.25rem] shrink-0 touch-manipulation ${
                  copiedKey === `un:${entry.id}`
                    ? "!border-accent-300 !bg-accent-50 !text-accent-600"
                    : ""
                }`}
                onClick={() => onCopy(draft.username, `un:${entry.id}`)}
                title={t("vault.ttCopyUser")}
                aria-label={t("vault.ttCopyUser")}
              >
                {copiedKey === `un:${entry.id}` ? <Check /> : <Copy />}
              </button>
            </div>
          </div>

          <div className="space-y-1 w-full min-w-0">
            <label
              className="mobile-field-label font-medium text-ink-600 block"
              htmlFor={`m-pass-${entry.id}`}
            >
              {t("vault.colPass")}
            </label>
            <div className="flex w-full min-w-0 items-center gap-2">
              <div className="relative min-w-0 flex-1 w-0 vault-password-field">
                <BlurInput
                  id={`m-pass-${entry.id}`}
                  className={`input min-w-0 w-full pr-[5rem] ${revealed ? "font-mono [font-feature-settings:'zero']" : ""}`}
                  type={revealed ? "text" : "password"}
                  value={draft.password}
                  placeholder={t("vault.phPass")}
                  spellCheck={false}
                  autoComplete="off"
                  onLiveCommit={(password) => patchDraft({ password })}
                  onCommit={(password) => patchDraft({ password })}
                  onEditFocus={onEditFocus}
                  onEditBlur={onEditBlur}
                />
                <div className="vault-password-actions absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                  <button
                    type="button"
                    className="vault-password-toggle inline-flex items-center justify-center p-1.5 rounded-md text-ink-500 hover:text-ink-700 active:text-ink-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/30 touch-manipulation"
                    onClick={onGenerate}
                    title={t("vault.ttGenPass")}
                    aria-label={t("vault.ttGenPass")}
                  >
                    <Refresh />
                  </button>
                  <button
                    type="button"
                    className="vault-password-toggle inline-flex items-center justify-center p-1.5 rounded-md text-ink-500 hover:text-ink-700 active:text-ink-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/30 touch-manipulation"
                    onClick={toggleReveal}
                    title={revealed ? t("vault.hide") : t("vault.show")}
                    aria-label={revealed ? t("vault.hide") : t("vault.show")}
                  >
                    {revealed ? <EyeOff /> : <Eye />}
                  </button>
                </div>
              </div>
              <button
                type="button"
                className={`ui-icon-btn ui-icon-btn--bordered rounded-[0.25rem] shrink-0 touch-manipulation ${
                  copiedKey === `pw:${entry.id}`
                    ? "!border-accent-300 !bg-accent-50 !text-accent-600"
                    : ""
                }`}
                onClick={() => onCopy(draft.password, `pw:${entry.id}`)}
                title={t("vault.ttCopyPass")}
                aria-label={t("vault.ttCopyPass")}
              >
                {copiedKey === `pw:${entry.id}` ? <Check /> : <Copy />}
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1 w-full min-w-0">
                <label
                  className="mobile-field-label font-medium text-ink-600 block"
                  htmlFor={`m-url-${entry.id}`}
                >
                  {t("vault.colUrl")}
                </label>
              <div className="flex w-full min-w-0 items-center gap-0.5">
                <ExpandTextInput
                  id={`m-url-${entry.id}`}
                  value={draft.url}
                  onLiveCommit={(url) => patchDraft({ url })}
                  onCommit={(url) => patchDraft({ url: normalizeVaultUrl(url) })}
                  placeholder={t("vault.phUrl")}
                  seedHttpsPrefix
                  onEditFocus={onEditFocus}
                  onEditBlur={onEditBlur}
                />
                {draft.url ? (
                  <a
                    className="ui-icon-btn shrink-0 hover:text-accent-600"
                    href={
                      /^https?:\/\//i.test(draft.url)
                        ? draft.url
                        : `https://${draft.url}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    title={t("vault.ttOpenTab")}
                  >
                    <ExternalLink />
                  </a>
                ) : null}
              </div>
            </div>
            <div className="space-y-1 w-full min-w-0">
                <label
                  className="mobile-field-label font-medium text-ink-600 block"
                  htmlFor={`m-memo-${entry.id}`}
                >
                  {t("vault.colMemo")}
                </label>
              <ExpandMemoArea
                id={`m-memo-${entry.id}`}
                className="vault-mobile-memo"
                value={draft.memo}
                onLiveCommit={(memo) => patchDraft({ memo })}
                onCommit={(memo) => patchDraft({ memo })}
                placeholder={t("vault.phMemo")}
                onEditFocus={onEditFocus}
                onEditBlur={onEditBlur}
              />
            </div>
          </div>
        </div>

        <footer className="mobile-entry-detail__footer shrink-0 bg-white px-4">
          <button
            type="button"
            className="btn-primary w-full"
            disabled={!isDirty || saving}
            onClick={() => void handleSave()}
          >
            {saving ? t("app.loading") : t("common.save")}
          </button>
        </footer>
      </div>

      <MobileActionModal
        open={deleteModalOpen}
        title={t("vault.ttDelete")}
        body={t("vault.mobileDeleteModalBody")}
        cancelLabel={t("common.cancel")}
        confirmLabel={t("vault.mobileDeleteConfirm")}
        onCancel={() => setDeleteModalOpen(false)}
        onConfirm={handleDelete}
      />
      <MobileActionModal
        open={discardModalOpen}
        title={t("vault.mobileBack")}
        body={t("vault.mobileDiscardModalBody")}
        cancelLabel={t("common.cancel")}
        confirmLabel={t("vault.mobileDiscardConfirm")}
        onCancel={() => setDiscardModalOpen(false)}
        onConfirm={() => {
          setDiscardModalOpen(false);
          finishClose();
        }}
      />
    </>,
    document.body
  );
}

function BlurInput({
  id,
  className,
  value,
  placeholder,
  type = "text",
  spellCheck,
  autoComplete,
  onCommit,
  onLiveCommit,
  onEditFocus,
  onEditBlur,
}: {
  id: string;
  className?: string;
  value: string;
  placeholder?: string;
  type?: string;
  spellCheck?: boolean;
  autoComplete?: string;
  onCommit: (v: string) => void;
  onLiveCommit?: (v: string) => void;
  onEditFocus?: () => void;
  onEditBlur?: () => void;
}) {
  const [local, setLocal] = useState(value);
  const userEditedRef = useRef(false);
  React.useEffect(() => {
    setLocal(value);
    userEditedRef.current = false;
  }, [value]);
  return (
    <input
      id={id}
      type={type}
      className={className}
      value={local}
      placeholder={placeholder}
      spellCheck={spellCheck}
      autoComplete={autoComplete}
      onFocus={onEditFocus}
      onPointerDown={(e) => {
        if (e.button === 0) onEditFocus?.();
      }}
      onChange={(e) => {
        setLocal(e.target.value);
        userEditedRef.current = true;
        onLiveCommit?.(e.target.value);
      }}
      onBlur={() => {
        if (userEditedRef.current && local !== value) onCommit(local);
        userEditedRef.current = false;
        onEditBlur?.();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        if (e.key === "Escape") {
          setLocal(value);
          (e.target as HTMLInputElement).blur();
        }
      }}
    />
  );
}

function Th({
  children,
  active,
  dir,
  onClick,
}: {
  children: React.ReactNode;
  active: boolean;
  dir: "asc" | "desc";
  onClick: () => void;
}) {
  return (
    <th
      className="px-3 py-1 sm:px-4 text-xs font-medium cursor-pointer select-none hover:text-ink-600"
      onClick={onClick}
      aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : undefined}
    >
      <span className="inline-flex items-center gap-1">
        {children}
        {active && (
          <span className="inline-flex shrink-0 text-ink-400" aria-hidden>
            <ChevronUpDownIcon className="h-3 w-3" />
          </span>
        )}
      </span>
    </th>
  );
}

function Row({
  entry,
  listIndex,
  categories,
  expanded,
  onToggleExpand,
  revealed,
  toggleReveal,
  onChange,
  onDelete,
  onGenerate,
  onCopy,
  copiedKey,
  onPinEntryRow,
  onScheduleUnpinEntryRow,
  onCancelScheduledUnpinEntryRow,
  onRegisterCategoryMenuOpen,
  onOpenCategoriesAddNew,
  t,
}: RowProps) {
  const [confirmDel, setConfirmDel] = useState(false);
  const rowRef = useRef<HTMLTableSectionElement>(null);
  const {
    onEditFocus,
    onEditBlur,
    onRowMouseLeave,
    onRowMouseEnter,
    onCategoryOpenChange,
  } = useEntryRowEdit(
    entry.id,
    rowRef,
    onPinEntryRow,
    onScheduleUnpinEntryRow,
    onCancelScheduledUnpinEntryRow,
    onRegisterCategoryMenuOpen
  );

  return (
    <tbody
      ref={rowRef}
      data-vault-entry-id={entry.id}
      data-vault-entry-index={listIndex}
      className="group text-sm"
      onMouseEnter={onRowMouseEnter}
      onMouseLeave={onRowMouseLeave}
    >
      <tr className="border-t border-ink-100 hover:bg-ink-50/60 group">
        <td className="px-1.5 py-1 align-middle">
          <CategorySelect
            className="cell-input w-full min-w-[5.5rem] max-w-[12rem] cursor-pointer appearance-none text-ink-800 bg-white"
            value={entry.categoryId}
            categories={categories}
            onChange={(categoryId) => onChange({ categoryId })}
            onAddCategory={onOpenCategoriesAddNew}
            onEditFocus={onEditFocus}
            onEditBlur={onEditBlur}
            onOpenChange={onCategoryOpenChange}
            t={t}
          />
        </td>
        <Cell
          value={entry.site}
          placeholder={t("vault.newEntry")}
          ariaLabel={t("vault.colSite")}
          onChange={(v) => onChange({ site: v })}
          onEditFocus={onEditFocus}
          onEditBlur={onEditBlur}
        />
        <td className="px-0 py-1 align-middle">
          <div className="flex items-center gap-1 pr-2">
            <BlurCellInput
              className="cell-input flex-1 min-w-0"
              value={entry.username}
              onCommit={(username) => onChange({ username })}
              placeholder={t("vault.phUser")}
              onEditFocus={onEditFocus}
              onEditBlur={onEditBlur}
            />
            <button
              type="button"
              className={`vault-table-copy-btn inline-flex items-center gap-1 shrink-0 whitespace-nowrap rounded border px-2 py-1 text-xs font-medium leading-none transition-colors touch-manipulation ${
                copiedKey === `un:${entry.id}`
                  ? "border-accent-300 bg-accent-50 text-accent-600"
                  : "border-ink-200 bg-white text-ink-500 hover:border-ink-300 hover:bg-ink-50 hover:text-ink-800"
              }`}
              onClick={() => onCopy(entry.username, `un:${entry.id}`)}
              title={t("vault.ttCopyUser")}
              aria-label={t("vault.ttCopyUser")}
            >
              {copiedKey === `un:${entry.id}` ? <Check /> : <Copy />}
              <span>
                {copiedKey === `un:${entry.id}`
                  ? t("pwdGen.copied")
                  : t("pwdGen.copy")}
              </span>
            </button>
          </div>
        </td>
        <td className="px-0 py-1 align-middle">
          <div className="flex items-center gap-1 pr-1.5">
            <BlurCellInput
              key={`pass-${entry.id}-${entry.password}`}
              className={`cell-input flex-1 min-w-0 ${revealed ? "font-mono [font-feature-settings:'zero']" : ""}`}
              type={revealed ? "text" : "password"}
              value={entry.password}
              onCommit={(password) => onChange({ password })}
              placeholder={t("vault.phPass")}
              spellCheck={false}
              autoComplete="off"
              onEditFocus={onEditFocus}
              onEditBlur={onEditBlur}
            />
            <button
              type="button"
              className={`vault-table-copy-btn inline-flex items-center gap-1 shrink-0 whitespace-nowrap rounded border px-2 py-1 text-xs font-medium leading-none transition-colors touch-manipulation ${
                copiedKey === `pw:${entry.id}`
                  ? "border-accent-300 bg-accent-50 text-accent-600"
                  : "border-ink-200 bg-white text-ink-500 hover:border-ink-300 hover:bg-ink-50 hover:text-ink-800"
              }`}
              onClick={() => onCopy(entry.password, `pw:${entry.id}`)}
              title={t("vault.ttCopyPass")}
              aria-label={t("vault.ttCopyPass")}
            >
              {copiedKey === `pw:${entry.id}` ? <Check /> : <Copy />}
              <span>
                {copiedKey === `pw:${entry.id}`
                  ? t("pwdGen.copied")
                  : t("pwdGen.copy")}
              </span>
            </button>
            <button
              type="button"
              className="px-1 text-ink-400 hover:text-accent-600 touch-manipulation min-w-7 min-h-7 inline-flex items-center justify-center shrink-0"
              onClick={toggleReveal}
              title={revealed ? t("vault.hide") : t("vault.show")}
              aria-label={revealed ? t("vault.hide") : t("vault.show")}
            >
              {revealed ? <EyeOff /> : <Eye />}
            </button>
            <button
              type="button"
              className="px-1 text-ink-400 hover:text-accent-600 touch-manipulation min-w-7 min-h-7 inline-flex items-center justify-center shrink-0"
              onClick={onGenerate}
              title={t("vault.ttGenPass")}
              aria-label={t("vault.ttGenPass")}
            >
              <Refresh />
            </button>
          </div>
        </td>
        <td className="w-[1%] whitespace-nowrap pl-1 pr-2 sm:pr-3 py-1 align-middle">
          <div className="flex w-full flex-nowrap items-center justify-end gap-0.5">
            <button
              type="button"
              className="text-ink-400 hover:text-red-600 p-1 touch-manipulation min-w-7 min-h-7 inline-flex items-center justify-center"
              onClick={() => setConfirmDel(true)}
              title={t("vault.ttDelete")}
              aria-label={t("vault.ttDelete")}
            >
              <Trash />
            </button>
            <button
              type="button"
              className="inline-flex shrink-0 items-center justify-center leading-none text-ink-500 hover:text-ink-800 p-1 rounded-md hover:bg-ink-100 touch-manipulation min-w-7 min-h-7"
              onClick={onToggleExpand}
              aria-expanded={expanded}
              title={
                expanded ? t("vault.ttCollapseRow") : t("vault.ttExpandRow")
              }
            >
              {expanded ? <ChevronUp /> : <ChevronDown />}
            </button>
          </div>
          <MobileActionModal
            open={confirmDel}
            title={t("vault.ttDelete")}
            body={t("vault.mobileDeleteModalBody")}
            cancelLabel={t("common.cancel")}
            confirmLabel={t("vault.mobileDeleteConfirm")}
            onCancel={() => setConfirmDel(false)}
            onConfirm={() => {
              setConfirmDel(false);
              onDelete();
            }}
          />
        </td>
      </tr>
      {expanded ? (
        <tr className="bg-ink-50/90 border-t border-ink-100">
          <td colSpan={5} className="px-3 py-3 sm:px-4 sm:py-3 align-top">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <label
                  className="w-14 shrink-0 pt-2 text-xs font-medium text-ink-600 sm:w-16"
                  htmlFor={`vault-url-${entry.id}`}
                >
                  {t("vault.colUrl")}
                </label>
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <ExpandTextInput
                    id={`vault-url-${entry.id}`}
                    value={entry.url}
                    onCommit={(url) => onChange({ url: normalizeVaultUrl(url) })}
                    placeholder={t("vault.phUrl")}
                    seedHttpsPrefix
                    onEditFocus={onEditFocus}
                    onEditBlur={onEditBlur}
                  />
                  {entry.url ? (
                    <a
                      className="inline-flex shrink-0 rounded-md border border-ink-200 bg-white p-2 text-ink-400 touch-manipulation hover:text-accent-600"
                      href={
                        /^https?:\/\//i.test(entry.url)
                          ? entry.url
                          : `https://${entry.url}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      title={t("vault.ttOpenTab")}
                    >
                      <ExternalLink />
                    </a>
                  ) : null}
                </div>
              </div>
              <div className="flex items-start gap-3">
                <label
                  className="w-14 shrink-0 pt-2 text-xs font-medium text-ink-600 sm:w-16"
                  htmlFor={`vault-memo-${entry.id}`}
                >
                  {t("vault.colMemo")}
                </label>
                <div className="min-w-0 flex-1">
                  <ExpandMemoArea
                    id={`vault-memo-${entry.id}`}
                    value={entry.memo}
                    onCommit={(memo) => onChange({ memo })}
                    placeholder={t("vault.phMemo")}
                    onEditFocus={onEditFocus}
                    onEditBlur={onEditBlur}
                  />
                </div>
              </div>
            </div>
          </td>
        </tr>
      ) : null}
    </tbody>
  );
}

/** Single-line field with commit on blur (matches main grid cells). */
function ExpandTextInput({
  id,
  value,
  onCommit,
  onLiveCommit,
  placeholder,
  seedHttpsPrefix = false,
  onEditFocus,
  onEditBlur,
}: {
  id: string;
  value: string;
  onCommit: (v: string) => void;
  onLiveCommit?: (v: string) => void;
  placeholder: string;
  /** Empty focus seeds https://; blur normalizes / clears bare scheme. */
  seedHttpsPrefix?: boolean;
  onEditFocus?: () => void;
  onEditBlur?: () => void;
}) {
  const [local, setLocal] = useState(value);
  const userEditedRef = useRef(false);
  React.useEffect(() => {
    setLocal(value);
    userEditedRef.current = false;
  }, [value]);
  return (
    <input
      id={id}
      className="input min-w-0 w-full flex-1"
      value={local}
      inputMode={seedHttpsPrefix ? "url" : undefined}
      autoComplete={seedHttpsPrefix ? "url" : undefined}
      onChange={(e) => {
        setLocal(e.target.value);
        userEditedRef.current = true;
        onLiveCommit?.(e.target.value);
      }}
      placeholder={placeholder}
      spellCheck={false}
      onFocus={(e) => {
        onEditFocus?.();
        if (seedHttpsPrefix && !local.trim()) {
          setLocal("https://");
          userEditedRef.current = true;
          onLiveCommit?.("https://");
          requestAnimationFrame(() => {
            const el = e.currentTarget;
            if (!el) return;
            const n = el.value.length;
            el.setSelectionRange(n, n);
          });
        }
      }}
      onPointerDown={(e) => {
        if (e.button === 0) onEditFocus?.();
      }}
      onBlur={() => {
        if (userEditedRef.current) {
          const next = seedHttpsPrefix ? normalizeVaultUrl(local) : local;
          if (next !== local) setLocal(next);
          if (next !== value) onCommit(next);
        }
        userEditedRef.current = false;
        onEditBlur?.();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        if (e.key === "Escape") {
          setLocal(value);
          (e.target as HTMLInputElement).blur();
        }
      }}
    />
  );
}

function ExpandMemoArea({
  id,
  value,
  onCommit,
  onLiveCommit,
  placeholder,
  onEditFocus,
  onEditBlur,
  className = "",
}: {
  id: string;
  value: string;
  onCommit: (v: string) => void;
  onLiveCommit?: (v: string) => void;
  placeholder: string;
  onEditFocus?: () => void;
  onEditBlur?: () => void;
  className?: string;
}) {
  const [local, setLocal] = useState(value);
  const userEditedRef = useRef(false);
  React.useEffect(() => {
    setLocal(value);
    userEditedRef.current = false;
  }, [value]);
  return (
    <textarea
      id={id}
      className={`input w-full min-h-[6.5rem] resize-y text-sm leading-snug ${className}`.trim()}
      value={local}
      onChange={(e) => {
        setLocal(e.target.value);
        userEditedRef.current = true;
        onLiveCommit?.(e.target.value);
      }}
      placeholder={placeholder}
      spellCheck={true}
      onFocus={onEditFocus}
      onBlur={() => {
        if (userEditedRef.current && local !== value) onCommit(local);
        userEditedRef.current = false;
        onEditBlur?.();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setLocal(value);
          (e.target as HTMLTextAreaElement).blur();
        }
      }}
    />
  );
}

function BlurCellInput({
  value,
  onCommit,
  placeholder,
  className = "",
  type = "text",
  spellCheck,
  autoComplete,
  onEditFocus,
  onEditBlur,
  "aria-label": ariaLabel,
}: {
  value: string;
  onCommit: (v: string) => void;
  placeholder?: string;
  className?: string;
  type?: string;
  spellCheck?: boolean;
  autoComplete?: string;
  onEditFocus?: () => void;
  onEditBlur?: () => void;
  "aria-label"?: string;
}) {
  const [local, setLocal] = useState(value);
  const userEditedRef = useRef(false);
  React.useEffect(() => {
    setLocal(value);
    userEditedRef.current = false;
  }, [value]);
  return (
    <input
      className={className}
      type={type}
      value={local}
      placeholder={placeholder}
      aria-label={ariaLabel}
      spellCheck={spellCheck}
      autoComplete={autoComplete}
      onFocus={onEditFocus}
      onPointerDown={(e) => {
        if (e.button === 0) onEditFocus?.();
      }}
      onChange={(e) => {
        setLocal(e.target.value);
        userEditedRef.current = true;
      }}
      onBlur={() => {
        if (userEditedRef.current && local !== value) onCommit(local);
        userEditedRef.current = false;
        onEditBlur?.();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        if (e.key === "Escape") {
          setLocal(value);
          (e.target as HTMLInputElement).blur();
        }
      }}
    />
  );
}

function Cell({
  value,
  onChange,
  placeholder,
  ariaLabel,
  onEditFocus,
  onEditBlur,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  onEditFocus?: () => void;
  onEditBlur?: () => void;
}) {
  return (
    <td className="px-0 py-1 align-middle">
      <BlurCellInput
        className="cell-input"
        value={cellDisplayValue(value, placeholder)}
        onCommit={(v) => onChange(cellCommitValue(v, placeholder))}
        placeholder={placeholder}
        aria-label={ariaLabel}
        onEditFocus={onEditFocus}
        onEditBlur={onEditBlur}
      />
    </td>
  );
}
