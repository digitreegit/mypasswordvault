import { ext, msg } from "./env.js";

const $ = (id) => document.getElementById(id);
let state = { enabled: true, locked: true, matches: [], others: [] };

document.documentElement.lang = ext.i18n.getUILanguage();
for (const node of document.querySelectorAll("[data-i18n]")) node.textContent = msg(node.dataset.i18n);
$("search").placeholder = msg("search");
$("search").setAttribute("aria-label", msg("search"));

const send = (message) => ext.runtime.sendMessage(message).catch(() => null);

async function copyPassword(entry, button) {
  const secret = await send({ type: "popup-secret", entryId: entry.id });
  if (!secret?.ok) return;
  await navigator.clipboard.writeText(secret.password);
  button.textContent = msg("copied");
  setTimeout(() => { button.textContent = msg("copyPassword"); }, 1500);
}

function item(entry, matched) {
  const node = document.createElement(matched ? "button" : "div");
  node.className = "item";
  const text = document.createElement("span");
  text.className = "text";
  const site = document.createElement("span");
  site.className = "site";
  site.textContent = entry.site || entry.url;
  const user = document.createElement("span");
  user.className = "user";
  user.textContent = entry.username || msg("noUsername");
  text.append(site, user);
  node.append(text);
  if (matched) {
    node.type = "button";
    node.addEventListener("click", async () => {
      const result = await send({ type: "popup-fill", entryId: entry.id });
      if (result?.ok) window.close();
    });
  } else {
    // Saved for another site: never filled here, so a fake page cannot receive it.
    const copy = document.createElement("button");
    copy.type = "button";
    copy.className = "copy";
    copy.textContent = msg("copyPassword");
    copy.addEventListener("click", () => void copyPassword(entry, copy));
    node.append(copy);
  }
  return node;
}

function renderList() {
  const query = $("search").value.trim().toLowerCase();
  const found = (entries) =>
    entries.filter((e) => `${e.site} ${e.username} ${e.url}`.toLowerCase().includes(query));
  const groups = [
    ["forThisSite", found(state.matches), true],
    ["otherLogins", found(state.others), false],
  ];
  const list = $("list");
  list.replaceChildren();
  for (const [title, entries, matched] of groups) {
    if (!entries.length) continue;
    const heading = document.createElement("h2");
    heading.textContent = msg(title);
    list.append(heading, ...entries.map((entry) => item(entry, matched)));
  }
  if (!list.childElementCount) {
    const empty = document.createElement("p");
    empty.textContent = msg("nothingFound");
    list.append(empty);
  }
}

async function refresh() {
  state = (await send({ type: "popup-state" })) ?? state;
  $("toggle").setAttribute("aria-checked", String(state.enabled));
  $("off").hidden = state.enabled;
  $("locked").hidden = !state.enabled || !state.locked;
  $("unlocked").hidden = !state.enabled || state.locked;
  if (!$("unlocked").hidden) renderList();
}

$("toggle").addEventListener("click", async () => {
  await send({ type: "set-enabled", enabled: !state.enabled });
  await refresh();
});
$("open-vault").addEventListener("click", async () => {
  await send({ type: "open-vault" });
  window.close();
});
$("lock").addEventListener("click", async () => {
  await send({ type: "popup-lock" });
  await refresh();
});
$("search").addEventListener("input", renderList);

void refresh();
