import { getDomain } from "tldts";

/**
 * Decides which saved logins may be offered on a site. Shared by the browser extension and
 * the mobile autofill bridge, so one rule protects both from filling on a look-alike site.
 */
export type MatchableEntry = { site?: string; url?: string };

export type SiteTarget = { host: string; domain: string; httpAllowed: boolean };

function parseUrl(raw: string): URL | null {
  // Older entries can hold two schemes: the URL field starts with "https://" and people pasted after it.
  const text = raw.trim().replace(/^https?:\/\/(?=https?:\/\/)/i, "");
  if (!text) return null;
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : `https://${text}`);
    return url.protocol === "https:" || url.protocol === "http:" ? url : null;
  } catch {
    return null;
  }
}

/**
 * The part of a host one owner controls: `accounts.google.com` -> `google.com`, but
 * `alice.github.io` stays whole because anyone can register a name under `github.io`.
 * Hosts without a public suffix (localhost, IP addresses) only ever match themselves.
 */
export function registrableDomain(host: string): string {
  const clean = host.trim().toLowerCase().replace(/\.$/, "");
  return getDomain(clean, { allowPrivateDomains: true }) ?? clean;
}

export function isLocalHost(host: string): boolean {
  return host === "localhost" || host === "127.0.0.1" || host === "[::1]" || host.endsWith(".localhost");
}

/** Where an entry belongs, from its URL or from a site name that is itself a domain. */
export function entryTarget(entry: MatchableEntry): SiteTarget | null {
  const site = (entry.site ?? "").trim();
  const url = parseUrl(entry.url ?? "") ?? (/^[^\s/]+\.[^\s/]+$/.test(site) ? parseUrl(site) : null);
  if (!url?.hostname) return null;
  const host = url.hostname.toLowerCase();
  return { host, domain: registrableDomain(host), httpAllowed: url.protocol === "http:" };
}

export function entryMatchesPage(entry: MatchableEntry, pageUrl: string): boolean {
  const page = parseUrl(pageUrl);
  const target = entryTarget(entry);
  if (!page?.hostname || !target) return false;
  const host = page.hostname.toLowerCase();
  // Anyone on the network can rewrite an http page, so an https login never goes there.
  if (page.protocol === "http:" && !isLocalHost(host) && !target.httpAllowed) return false;
  return registrableDomain(host) === target.domain;
}

export function rankMatches<T extends MatchableEntry>(entries: readonly T[], pageUrl: string): T[] {
  const host = parseUrl(pageUrl)?.hostname.toLowerCase() ?? "";
  const bare = (h: string) => h.replace(/^www\./, "");
  return entries
    .filter((e) => entryMatchesPage(e, pageUrl))
    .map((e) => ({ e, exact: bare(entryTarget(e)?.host ?? "") === bare(host) ? 0 : 1 }))
    .sort((a, b) => a.exact - b.exact || (a.e.site ?? "").localeCompare(b.e.site ?? ""))
    .map(({ e }) => e);
}
