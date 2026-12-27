import { ext, msg, VAULT_ORIGINS } from "./env.js";
import { allInputs, fillLogin, isVisible, loginFields } from "./fields.js";

const ICON = 20;
const KEY_PATH =
  "M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.03 5.91c-.56-.1-1.16.03-1.56.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.82c0-.6.24-1.17.66-1.59l6.5-6.5c.4-.4.53-1 .43-1.56A6 6 0 1 1 21.75 8.25Z";

const CSS = `
  :host { all: initial; }
  * { box-sizing: border-box; }
  button { font: inherit; color: inherit; border: 0; margin: 0; cursor: pointer; }
  .icon {
    position: fixed; width: ${ICON}px; height: ${ICON}px; padding: 1px;
    display: grid; place-items: center; border-radius: 4px; background: transparent; color: #0071e3;
  }
  .icon:hover, .icon[aria-expanded="true"] { background: rgb(0 113 227 / 0.12); }
  .icon:focus-visible { outline: 2px solid #0071e3; outline-offset: 1px; }
  .icon svg { width: 100%; height: 100%; display: block; }
  .menu {
    position: fixed; overflow: hidden; background: #fff; color: #202124;
    border: 1px solid #dadce0; border-radius: 8px; box-shadow: 0 4px 16px rgb(60 64 67 / 0.22);
    font: 14px/1.4 system-ui, -apple-system, "Segoe UI", sans-serif;
  }
  .head { padding: 10px 14px 6px; color: #5f6368; font-size: 12px; }
  .list { max-height: 232px; overflow-y: auto; }
  .row {
    display: flex; align-items: center; gap: 12px; width: 100%; min-height: 48px;
    padding: 7px 14px; background: #fff; text-align: left;
  }
  .row:hover, .row:focus-visible { background: #f1f3f4; outline: none; }
  .row svg { flex: 0 0 20px; width: 20px; height: 20px; color: #5f6368; }
  .copy { min-width: 0; flex: 1; }
  .copy span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .dots { color: #5f6368; font-size: 12px; }
  .note { margin: 0; padding: 4px 14px 12px; }
  .foot { border-top: 1px solid #e8eaed; }
  .foot .row { min-height: 42px; }
  @media (prefers-color-scheme: dark) {
    .menu, .row { background: #292a2d; color: #e8eaed; }
    .menu { border-color: #5f6368; }
    .head, .dots, .row svg { color: #bdc1c6; }
    .row:hover, .row:focus-visible { background: #3c4043; }
    .foot { border-color: #3c4043; }
  }
`;

function svgKey() {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", KEY_PATH);
  path.setAttribute("fill", "none");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", "1.8");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  svg.append(path);
  return svg;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function start() {
  if (VAULT_ORIGINS.includes(location.origin) && location.pathname.startsWith("/app")) return;

  let host = null;
  let shadow = null;
  let menu = null; // { node, field, openedAt }
  const icons = new Map(); // input -> button
  let enabled = true;
  let stopped = false;

  const send = async (message) => {
    try {
      return await ext.runtime.sendMessage(message);
    } catch {
      stop(); // the extension was updated or removed; this copy can no longer work
      return null;
    }
  };

  /** Inside an open modal dialog only the dialog's own children can be clicked. */
  function mountPoint(field) {
    return field?.closest?.("dialog[open]") ?? document.documentElement;
  }

  function ensureHost(field) {
    if (!host) {
      host = document.createElement("div");
      host.style.cssText = "all:initial!important;position:fixed!important;inset:0 auto auto 0!important;width:0!important;height:0!important;z-index:2147483647!important;";
      // Closed, so the page cannot read usernames from the menu or click it from script.
      shadow = host.attachShadow({ mode: "closed" });
      const style = document.createElement("style");
      style.textContent = CSS;
      shadow.append(style);
    }
    const mount = mountPoint(field);
    if (host.parentNode !== mount) mount.append(host);
  }

  /**
   * A page could make the menu invisible, or lay something over it, to trick someone into
   * clicking. Only accept a real click on a menu the person could actually see.
   */
  function isGenuineClick(event, node) {
    if (!event.isTrusted) return false;
    if (menu && node !== icons.get(menu.field) && performance.now() - menu.openedAt < 250) return false;
    for (let n = host; n; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (Number(s.opacity) < 0.9 || s.visibility === "hidden" || s.filter.includes("opacity") || s.clipPath !== "none") return false;
      if (n === host && s.transform !== "none") return false;
    }
    // Keyboard activation has no pointer position.
    if (event.detail === 0) return true;
    return isUncovered(event.clientX, event.clientY);
  }

  /**
   * Hit testing skips `pointer-events: none`, so a page could paint such a layer over the menu
   * and still let the click through. Test again with every layer made clickable.
   */
  function isUncovered(x, y) {
    if (document.elementFromPoint(x, y) !== host) return false;
    const style = document.createElement("style");
    style.textContent = "*, *::before, *::after { pointer-events: auto !important; }";
    document.documentElement.append(style);
    const inline = [...document.querySelectorAll("[style*='pointer-events']")].filter((n) => n !== host);
    const saved = inline.map((n) => n.getAttribute("style"));
    for (const n of inline) n.style.setProperty("pointer-events", "auto", "important");
    const top = document.elementFromPoint(x, y);
    inline.forEach((n, i) => n.setAttribute("style", saved[i]));
    style.remove();
    return top === host;
  }

  function onClick(node, action) {
    node.addEventListener("mousedown", (event) => event.preventDefault()); // keep the field focused
    node.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (isGenuineClick(event, node)) action();
    });
  }

  function placeIcon(field, button) {
    const rect = field.getBoundingClientRect();
    const top = rect.top + (rect.height - ICON) / 2;
    let left = rect.right - ICON - 8;
    // Sites often have their own "show password" button there; sit to the left of it.
    host.style.setProperty("pointer-events", "none", "important");
    button.style.pointerEvents = "none";
    for (let i = 0; i < 3 && left > rect.left + rect.width / 2; i++) {
      let hit = document.elementFromPoint(left + ICON / 2, top + ICON / 2);
      while (hit?.shadowRoot && hit !== host) {
        const inner = hit.shadowRoot.elementFromPoint(left + ICON / 2, top + ICON / 2);
        if (!inner || inner === hit) break;
        hit = inner;
      }
      if (!hit || hit === field || !hit.closest?.("button, a, [role=button], svg, img, i")) break;
      left = Math.min(left, hit.getBoundingClientRect().left) - ICON - 4;
    }
    host.style.removeProperty("pointer-events");
    button.style.pointerEvents = "";
    const onScreen = rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth;
    button.style.display = onScreen ? "" : "none";
    button.style.top = `${Math.round(top)}px`;
    button.style.left = `${Math.round(left)}px`;
  }

  function placeMenu() {
    if (!menu) return;
    const rect = menu.field.getBoundingClientRect();
    const width = Math.min(Math.max(rect.width, 280), 360, innerWidth - 16);
    const height = menu.node.offsetHeight;
    const below = rect.bottom + 4;
    const fitsBelow = below + height <= innerHeight - 8 || rect.top < height + 12;
    menu.node.style.width = `${width}px`;
    menu.node.style.left = `${Math.max(8, Math.min(rect.left, innerWidth - width - 8))}px`;
    menu.node.style.top = `${fitsBelow ? below : rect.top - height - 4}px`;
  }

  function closeMenu(refocus = false) {
    if (!menu) return;
    const { node, field } = menu;
    icons.get(field)?.setAttribute("aria-expanded", "false");
    node.remove();
    menu = null;
    if (refocus) field.focus({ preventScroll: true });
  }

  function row(label, sub, action, withKey = true) {
    const button = el("button", "row");
    button.type = "button";
    if (withKey) button.append(svgKey());
    const copy = el("span", "copy");
    copy.append(el("span", "", label));
    if (sub) copy.append(el("span", "dots", sub));
    button.append(copy);
    onClick(button, action);
    return button;
  }

  async function fill(entry, field) {
    const secret = await send({ type: "get-fill-secret", entryId: entry.id });
    closeMenu();
    if (secret?.ok) fillLogin(field, secret);
  }

  async function openMenu(field) {
    closeMenu();
    const state = await send({ type: "get-matches" });
    if (!state?.ok || !state.enabled || stopped || !icons.has(field)) return;
    ensureHost(field);
    const node = el("div", "menu");
    node.setAttribute("role", "dialog");
    node.setAttribute("aria-label", msg("extName"));

    if (state.locked) {
      node.append(el("div", "head", msg("extName")), el("p", "note", msg("lockedNote")));
    } else if (!state.matches.length) {
      node.append(el("div", "head", msg("extName")), el("p", "note", msg("noMatch", location.hostname)));
    } else {
      node.append(el("div", "head", msg("useSaved", location.hostname)));
      const list = el("div", "list");
      for (const entry of state.matches) {
        const detail = entry.site ? `${"•".repeat(8)}  ${entry.site}` : "•".repeat(8);
        list.append(row(entry.username || msg("noUsername"), detail, () => void fill(entry, field)));
      }
      node.append(list);
    }
    const foot = el("div", "foot");
    foot.append(
      row(msg(state.locked ? "unlock" : "manage"), "", () => {
        closeMenu();
        void send({ type: "open-vault" });
      }, false),
    );
    node.append(foot);

    shadow.append(node);
    menu = { node, field, openedAt: performance.now() };
    icons.get(field)?.setAttribute("aria-expanded", "true");
    placeMenu();
  }

  function addIcon(field) {
    ensureHost(field);
    const button = el("button", "icon");
    button.type = "button";
    button.title = msg("extName");
    button.setAttribute("aria-label", msg("iconLabel"));
    button.setAttribute("aria-expanded", "false");
    button.append(svgKey());
    onClick(button, () => {
      if (menu?.field === field) closeMenu();
      else void openMenu(field);
    });
    shadow.append(button);
    icons.set(field, button);
  }

  function refresh() {
    if (stopped) return;
    const fields = enabled ? loginFields(allInputs()) : new Set();
    for (const [field, button] of icons) {
      if (fields.has(field)) continue;
      button.remove();
      icons.delete(field);
      if (menu?.field === field) closeMenu();
    }
    for (const field of fields) if (!icons.has(field)) addIcon(field);
    if (icons.size) {
      ensureHost([...icons.keys()].at(-1));
      reposition();
    } else host?.remove();
  }

  function reposition() {
    for (const [field, button] of icons) {
      if (isVisible(field)) placeIcon(field, button);
      else button.style.display = "none";
    }
    placeMenu();
  }

  let timer = 0;
  const refreshSoon = () => {
    if (!timer) timer = setTimeout(() => { timer = 0; refresh(); }, 300);
  };
  let frame = 0;
  const repositionSoon = () => {
    if (icons.size && !frame) frame = requestAnimationFrame(() => { frame = 0; reposition(); });
  };

  const observer = new MutationObserver((changes) => {
    if (changes.some((c) => c.target !== host && ![...c.addedNodes, ...c.removedNodes].includes(host))) refreshSoon();
  });

  const onOutside = (event) => {
    if (menu && event.isTrusted && event.composedPath()[0] !== host && event.target !== menu.field) closeMenu();
  };
  const onKey = (event) => {
    if (!menu) return;
    if (event.key === "Escape") {
      event.stopPropagation();
      closeMenu(true);
    } else if (event.key === "ArrowDown" && event.isTrusted) {
      event.preventDefault();
      const rows = [...menu.node.querySelectorAll("button.row")];
      rows[(rows.indexOf(shadow.activeElement) + 1) % rows.length]?.focus();
    } else if (event.key === "ArrowUp" && event.isTrusted) {
      event.preventDefault();
      const rows = [...menu.node.querySelectorAll("button.row")];
      rows.at(rows.indexOf(shadow.activeElement) - 1)?.focus();
    }
  };

  function onMessage(message) {
    if (message?.type === "autofill-changed") {
      enabled = message.enabled;
      refresh();
    } else if (message?.type === "fill-credentials" && message.origin === location.origin) {
      fillLogin(null, message);
    }
  }

  function stop() {
    if (stopped) return;
    stopped = true;
    closeMenu();
    observer.disconnect();
    host?.remove();
    icons.clear();
    removeEventListener("scroll", repositionSoon, true);
    removeEventListener("resize", repositionSoon);
    document.removeEventListener("focusin", refreshSoon, true);
    document.removeEventListener("pointerdown", onOutside, true);
    document.removeEventListener("keydown", onKey, true);
  }

  ext.runtime.onMessage.addListener(onMessage);
  void send({ type: "get-enabled" }).then((state) => {
    if (stopped) return;
    enabled = state?.enabled !== false;
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["type", "style", "class", "hidden", "disabled", "open"],
    });
    addEventListener("scroll", repositionSoon, { capture: true, passive: true });
    addEventListener("resize", repositionSoon);
    document.addEventListener("focusin", refreshSoon, true);
    document.addEventListener("pointerdown", onOutside, true);
    document.addEventListener("keydown", onKey, true);
    refresh();
  });
}

start();
