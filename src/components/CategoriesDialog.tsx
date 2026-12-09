import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useVault } from "../lib/vault";
import { newId, type VaultCategory } from "../lib/storage";
import {
  dropPositionFromPointer,
  setTouchReorderActive,
  TOUCH_REORDER_HANDLE_CLASS,
  type ListDropPosition,
} from "../lib/touchListReorder";
import {
  getKeyboardSession,
  subscribeKeyboardSession,
  syncKeyboardSessionFromViewport,
} from "../lib/keyboardSession";
import { isNativeApp } from "../lib/platform";
import { Check, GripVertical, Plus, Trash } from "./Icons";
import { ModalCloseButton } from "./ModalCloseButton";

function useCategoriesFloatingBarEnabled(): boolean {
  const [enabled, setEnabled] = useState(
    () => isNativeApp() || window.matchMedia("(max-width: 767px)").matches,
  );

  useEffect(() => {
    if (isNativeApp()) return;
    const mq = window.matchMedia("(max-width: 767px)");
    const onChange = () => setEnabled(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return enabled;
}

function stopToolbarFocus(e: React.SyntheticEvent) {
  e.preventDefault();
  e.stopPropagation();
}
function reorderBeforeTarget(
  list: VaultCategory[],
  draggedId: string,
  targetId: string
): VaultCategory[] {
  if (draggedId === targetId) return list;
  const idxDrag = list.findIndex((x) => x.id === draggedId);
  const idxTarget = list.findIndex((x) => x.id === targetId);
  if (idxDrag === -1 || idxTarget === -1) return list;
  const item = list[idxDrag];
  const rest = list.filter((x) => x.id !== draggedId);
  const newTargetIdx = rest.findIndex((x) => x.id === targetId);
  if (newTargetIdx === -1) return list;
  const next = [...rest];
  next.splice(newTargetIdx, 0, item);
  return next;
}

function reorderAfterTarget(
  list: VaultCategory[],
  draggedId: string,
  targetId: string
): VaultCategory[] {
  if (draggedId === targetId) return list;
  const idxDrag = list.findIndex((x) => x.id === draggedId);
  const idxTarget = list.findIndex((x) => x.id === targetId);
  if (idxDrag === -1 || idxTarget === -1) return list;
  const item = list[idxDrag];
  const rest = list.filter((x) => x.id !== draggedId);
  const newTargetIdx = rest.findIndex((x) => x.id === targetId);
  if (newTargetIdx === -1) return list;
  const next = [...rest];
  next.splice(newTargetIdx + 1, 0, item);
  return next;
}

const DROP_LINE_CLASS =
  "pointer-events-none absolute left-1 right-1 z-10 h-0.5 rounded-full bg-ink-200";

function categoriesDraftDirty(
  draft: VaultCategory[],
  saved: VaultCategory[]
): boolean {
  const savedById = new Map(saved.map((c) => [c.id, c.name.trim()]));

  for (const c of draft) {
    const trimmed = c.name.trim();
    const original = savedById.get(c.id);
    if (original === undefined) {
      if (trimmed.length > 0) return true;
      continue;
    }
    if (trimmed !== original) return true;
  }

  const draftExistingIds = draft
    .filter((c) => savedById.has(c.id))
    .map((c) => c.id);
  const savedIds = saved.map((c) => c.id);
  return draftExistingIds.join("|") !== savedIds.join("|");
}

export type CategoriesDialogCloseResult = {
  savedCategories: VaultCategory[];
};

export function CategoriesDialog({
  onClose,
  startWithNewCategory = false,
}: {
  onClose: (result?: CategoriesDialogCloseResult) => void;
  startWithNewCategory?: boolean;
}) {
  const { categories, setCategories, deleteCategory, t } = useVault();
  const [draft, setDraft] = useState<VaultCategory[]>(categories);
  const [busy, setBusy] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropIndicator, setDropIndicator] = useState<{
    id: string;
    position: "before" | "after";
  } | null>(null);
  const pendingFocusIdRef = useRef<string | null>(null);
  const seededNewRef = useRef(false);
  const touchDragRef = useRef<{ draggedId: string; pointerId: number } | null>(
    null,
  );
  const dropIndicatorRef = useRef<ListDropPosition | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const floatingBarEnabled = useCategoriesFloatingBarEnabled();
  const [keyboardOpen, setKeyboardOpen] = useState(
    () => getKeyboardSession().open,
  );
  const [categoryInputFocused, setCategoryInputFocused] = useState(false);

  useEffect(() => subscribeKeyboardSession(({ open }) => setKeyboardOpen(open)), []);

  useEffect(() => {
    const root = dialogRef.current;
    if (!root) return;

    const onFocusIn = (e: FocusEvent) => {
      const target = e.target;
      if (
        target instanceof HTMLInputElement &&
        target.id.startsWith("category-name-")
      ) {
        setCategoryInputFocused(true);
        if (!isNativeApp()) syncKeyboardSessionFromViewport();
      }
    };

    const onFocusOut = () => {
      window.setTimeout(() => {
        const active = document.activeElement;
        if (
          active instanceof HTMLInputElement &&
          active.id.startsWith("category-name-") &&
          root.contains(active)
        ) {
          return;
        }
        setCategoryInputFocused(false);
      }, 0);
    };

    root.addEventListener("focusin", onFocusIn);
    root.addEventListener("focusout", onFocusOut);
    return () => {
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  const showFloatingBar =
    floatingBarEnabled && keyboardOpen && categoryInputFocused;

  const addCategoryRow = useCallback(() => {
    const id = newId();
    pendingFocusIdRef.current = id;
    setDraft((d) => [...d, { id, name: "" }]);
  }, []);

  useEffect(() => {
    if (startWithNewCategory && !seededNewRef.current) {
      seededNewRef.current = true;
      const id = newId();
      pendingFocusIdRef.current = id;
      setDraft([...categories, { id, name: "" }]);
      return;
    }
    if (!startWithNewCategory) {
      seededNewRef.current = false;
      setDraft(categories);
    }
  }, [categories, startWithNewCategory]);

  useEffect(
    () => () => {
      seededNewRef.current = false;
      setTouchReorderActive(false);
    },
    [],
  );

  function applyReorder(
    draggedId: string,
    position: ListDropPosition | null,
  ): void {
    if (!position || draggedId === position.id) return;
    setDraft((prev) =>
      position.position === "after"
        ? reorderAfterTarget(prev, draggedId, position.id)
        : reorderBeforeTarget(prev, draggedId, position.id),
    );
  }

  function updateDropIndicator(position: ListDropPosition | null): void {
    dropIndicatorRef.current = position;
    setDropIndicator(position);
  }

  function finishTouchReorder(): void {
    const drag = touchDragRef.current;
    if (drag) {
      applyReorder(drag.draggedId, dropIndicatorRef.current);
    }
    touchDragRef.current = null;
    dropIndicatorRef.current = null;
    setDraggingId(null);
    setDropIndicator(null);
    setTouchReorderActive(false);
  }

  function onGripPointerDown(
    e: React.PointerEvent<HTMLSpanElement>,
    id: string,
  ): void {
    if (busy || e.pointerType === "mouse") return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    touchDragRef.current = { draggedId: id, pointerId: e.pointerId };
    setDraggingId(id);
    setTouchReorderActive(true);
  }

  function onGripPointerMove(e: React.PointerEvent<HTMLSpanElement>): void {
    const drag = touchDragRef.current;
    if (!drag || e.pointerId !== drag.pointerId) return;
    e.preventDefault();
    updateDropIndicator(
      dropPositionFromPointer(
        e.clientY,
        drag.draggedId,
        "[data-category-row]",
      ),
    );
  }

  function onGripPointerEnd(e: React.PointerEvent<HTMLSpanElement>): void {
    const drag = touchDragRef.current;
    if (!drag || e.pointerId !== drag.pointerId) return;
    e.preventDefault();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    finishTouchReorder();
  }

  useLayoutEffect(() => {
    const id = pendingFocusIdRef.current;
    if (!id) return;
    pendingFocusIdRef.current = null;
    queueMicrotask(() => {
      document.getElementById(`category-name-${id}`)?.focus();
    });
  }, [draft]);

  const canSave = useMemo(
    () => categoriesDraftDirty(draft, categories),
    [draft, categories]
  );

  const deleteTarget = useMemo(
    () => (deleteTargetId ? draft.find((c) => c.id === deleteTargetId) : undefined),
    [deleteTargetId, draft],
  );

  useEffect(() => {
    if (!deleteTargetId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) setDeleteTargetId(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [deleteTargetId, busy]);

  async function confirmDelete() {
    if (!deleteTargetId) return;
    const id = deleteTargetId;
    setBusy(true);
    try {
      if (categories.some((c) => c.id === id)) {
        await deleteCategory(id);
      }
      setDraft((prev) => prev.filter((c) => c.id !== id));
      setDeleteTargetId(null);
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    setBusy(true);
    try {
      // Keep named rows; drop blank draft rows so they never become options.
      const trimmed = draft
        .map((c) => ({ ...c, name: c.name.trim() }))
        .filter((c) => c.name.length > 0);
      await setCategories(trimmed);
      onClose({ savedCategories: trimmed });
    } finally {
      setBusy(false);
    }
  }

  return createPortal(
    <>
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-black/40">
      <div
        ref={dialogRef}
        className="card w-full max-w-md max-h-[85vh] overflow-hidden flex flex-col shadow-lg"
        role="dialog"
        aria-labelledby="cat-dialog-title"
        data-categories-dialog
      >
        <div className="action-modal__header px-5 py-3 border-b border-ink-200">
          <div className="flex items-center justify-between gap-2">
            <h1
              id="cat-dialog-title"
              className="font-sans text-xl font-semibold text-ink-900 tracking-tight leading-tight"
            >
              {t("vault.categoriesTitle")}
            </h1>
            <ModalCloseButton
              onClick={() => onClose()}
              ariaLabel={t("common.close")}
            />
          </div>
        </div>
        <div className="px-5 py-3 keyboard-scroll-root min-h-0 overflow-y-auto flex-1 space-y-2 overscroll-contain">
          <p className="text-sm text-ink-600 leading-snug">{t("vault.categoriesHint")}</p>
          <p className="text-xs text-ink-500 leading-snug">{t("vault.dragToReorder")}</p>
          <ul ref={listRef} className="space-y-2">
            {draft.map((c) => {
              const showDropLineBefore =
                dropIndicator?.id === c.id &&
                dropIndicator.position === "before" &&
                draggingId !== null &&
                draggingId !== c.id;
              const showDropLineAfter =
                dropIndicator?.id === c.id &&
                dropIndicator.position === "after" &&
                draggingId !== null &&
                draggingId !== c.id;
              return (
              <li
                key={c.id}
                data-category-row
                data-category-id={c.id}
                className={[
                  "relative flex items-center gap-1.5 rounded-md border border-transparent px-0.5 py-0.5 transition-colors",
                  draggingId === c.id ? "opacity-50" : "",
                ].join(" ")}
                onDragOver={(e) => {
                  if (busy || !draggingId || draggingId === c.id) return;
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  const rect = e.currentTarget.getBoundingClientRect();
                  const position =
                    e.clientY - rect.top > rect.height / 2 ? "after" : "before";
                  setDropIndicator({ id: c.id, position });
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setDropIndicator((cur) => (cur?.id === c.id ? null : cur));
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const draggedId = e.dataTransfer.getData("text/plain");
                  const position =
                    dropIndicator?.id === c.id ? dropIndicator.position : "before";
                  setDropIndicator(null);
                  setDraggingId(null);
                  if (!draggedId || draggedId === c.id) return;
                  applyReorder(draggedId, { id: c.id, position });
                }}
              >
                {showDropLineBefore ? (
                  <div className={`${DROP_LINE_CLASS} -top-1`} aria-hidden />
                ) : null}
                {showDropLineAfter ? (
                  <div className={`${DROP_LINE_CLASS} -bottom-1`} aria-hidden />
                ) : null}
                <span
                  draggable={!busy}
                  role="button"
                  tabIndex={0}
                  title={t("vault.dragToReorder")}
                  aria-label={t("vault.dragToReorder")}
                  className={[
                    `ui-icon-btn shrink-0 cursor-grab active:cursor-grabbing ${TOUCH_REORDER_HANDLE_CLASS}`,
                    busy ? "cursor-not-allowed opacity-40" : "",
                  ].join(" ")}
                  style={{ touchAction: "none" }}
                  onPointerDown={(e) => onGripPointerDown(e, c.id)}
                  onPointerMove={onGripPointerMove}
                  onPointerUp={onGripPointerEnd}
                  onPointerCancel={onGripPointerEnd}
                  onDragStart={(e) => {
                    if (busy) {
                      e.preventDefault();
                      return;
                    }
                    e.dataTransfer.setData("text/plain", c.id);
                    e.dataTransfer.effectAllowed = "move";
                    setDraggingId(c.id);
                  }}
                  onDragEnd={() => {
                    setDraggingId(null);
                    setDropIndicator(null);
                  }}
                  onKeyDown={(e) => {
                    if (busy) return;
                    const idx = draft.findIndex((x) => x.id === c.id);
                    if (idx === -1) return;
                    if (e.key === "ArrowUp" && idx > 0) {
                      e.preventDefault();
                      const prevId = draft[idx - 1].id;
                      setDraft((list) => reorderBeforeTarget(list, c.id, prevId));
                    } else if (e.key === "ArrowDown" && idx < draft.length - 1) {
                      e.preventDefault();
                      const below = draft[idx + 1];
                      const rest = draft.filter((x) => x.id !== c.id);
                      const belowIdx = rest.findIndex((x) => x.id === below.id);
                      const next = [...rest];
                      next.splice(belowIdx + 1, 0, draft[idx]);
                      setDraft(next);
                    }
                  }}
                >
                  <GripVertical />
                </span>
                <input
                  id={`category-name-${c.id}`}
                  className="input flex-1 min-w-0 text-sm placeholder:text-ink-300 placeholder:font-normal"
                  value={c.name}
                  placeholder={t("vault.newCategory")}
                  onChange={(e) => {
                    const v = e.target.value;
                    setDraft((prev) =>
                      prev.map((x) => (x.id === c.id ? { ...x, name: v } : x))
                    );
                  }}
                  disabled={busy}
                  aria-label={t("vault.categoryName")}
                />
                <button
                  type="button"
                  className="ui-icon-btn ui-icon-btn--danger shrink-0"
                  onClick={() => setDeleteTargetId(c.id)}
                  disabled={busy}
                  title={t("vault.deleteCategory")}
                >
                  <Trash />
                </button>
              </li>
              );
            })}
          </ul>
        </div>
        <div
          className={[
            "action-modal__footer action-modal__footer--normal-btns categories-dialog__footer px-5 py-3 border-t border-ink-100 flex items-center justify-between gap-2",
            showFloatingBar ? "categories-dialog__footer--keyboard-hidden" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <button
            type="button"
            className="btn-secondary shrink-0 inline-flex items-center gap-1"
            disabled={busy}
            onClick={addCategoryRow}
          >
            <Plus aria-hidden />
            {t("vault.addCategory")}
          </button>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="btn-ghost shrink-0"
              onClick={() => onClose()}
              disabled={busy}
            >
              {t("common.cancel")}
            </button>
            <button
              type="button"
              className="btn-primary shrink-0"
              onClick={() => void save()}
              disabled={busy || !canSave}
            >
              {t("common.save")}
            </button>
          </div>
        </div>
      </div>
    </div>

    {deleteTarget ? (
      <div
        className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-black/40"
        role="presentation"
        onClick={() => {
          if (!busy) setDeleteTargetId(null);
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cat-delete-title"
          className="card w-full max-w-md shadow-lg"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="action-modal__header px-5 py-3 border-b border-ink-200">
            <h2
              id="cat-delete-title"
              className="font-sans text-lg font-semibold text-ink-900 tracking-tight leading-tight"
            >
              {t("vault.deleteCategory")}
            </h2>
          </div>
          <div className="px-5 py-4 space-y-3">
            <p className="text-sm text-ink-700 leading-snug">
              {t("vault.deleteCategoryConfirm")}
            </p>
            {deleteTarget.name.trim() ? (
              <p className="text-sm font-medium text-ink-900 leading-snug">
                {deleteTarget.name.trim()}
              </p>
            ) : null}
          </div>
          <div className="action-modal__footer px-5 py-3 border-t border-ink-100 flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
            <button
              type="button"
              className="btn-secondary text-sm w-full sm:w-auto"
              onClick={() => setDeleteTargetId(null)}
              disabled={busy}
            >
              {t("common.cancel")}
            </button>
            <button
              type="button"
              className="btn-danger text-sm w-full sm:w-auto"
              disabled={busy}
              onClick={() => void confirmDelete()}
            >
              {t("vault.deleteCategoryConfirmAction")}
            </button>
          </div>
        </div>
      </div>
    ) : null}

    {showFloatingBar
      ? createPortal(
          <div
            className="keyboard-accessory-bar categories-keyboard-bar"
            role="toolbar"
            aria-label={t("vault.categoriesTitle")}
          >
            <div className="keyboard-accessory-bar__nav">
              <button
                type="button"
                className="categories-keyboard-bar__add"
                disabled={busy}
                onTouchStart={stopToolbarFocus}
                onMouseDown={stopToolbarFocus}
                onClick={addCategoryRow}
              >
                <Plus aria-hidden />
                <span>{t("vault.addCategory")}</span>
              </button>
            </div>
            <button
              type="button"
              className={[
                "keyboard-accessory-bar__done",
                busy || !canSave ? "keyboard-accessory-bar__done--disabled" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              disabled={busy || !canSave}
              aria-label={t("common.save")}
              onTouchStart={stopToolbarFocus}
              onMouseDown={stopToolbarFocus}
              onClick={() => {
                if (busy || !canSave) return;
                void save();
              }}
            >
              <Check aria-hidden strokeWidth={2.5} />
            </button>
          </div>,
          document.body,
        )
      : null}
    </>,
    document.body
  );
}
