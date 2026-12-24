#!/usr/bin/env node
/**
 * Appends a content hash (?v=…) to landing CSS/JS links in dist/*.html.
 * HTML is always revalidated but these files are browser-cached for hours,
 * so without it returning visitors get new markup with old styles and copy.
 */
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dist = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const LINK = /((?:href|src)=")\.\/(landing-[\w-]+\.(?:css|js))(?:\?v=[^"]*)?"/g;

let count = 0;
for (const page of readdirSync(dist).filter((name) => name.endsWith(".html"))) {
  const file = join(dist, page);
  const html = readFileSync(file, "utf8").replace(LINK, (link, attr, name) => {
    const asset = join(dist, name);
    if (!existsSync(asset)) return link;
    const hash = createHash("sha256").update(readFileSync(asset)).digest("hex").slice(0, 10);
    count += 1;
    return `${attr}./${name}?v=${hash}"`;
  });
  writeFileSync(file, html);
}
console.log(`version-landing-assets: hashed ${count} landing links in dist/`);
