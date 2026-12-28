#!/usr/bin/env node
// Render the Shelby mark, app wordmarks and social card.
//   node scripts/rebrand/make-logos.mjs
//
// Needs Playwright (`require("playwright")` or `@playwright/test`).

import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const root = execFileSync("git", ["rev-parse", "--show-toplevel"], {
  encoding: "utf8",
}).trim();
process.chdir(root);

const require = createRequire(path.join(root, "package.json"));
function loadChromium() {
  for (const name of ["playwright", "@playwright/test"]) {
    try {
      return require(name).chromium;
    } catch {
      // try the next one
    }
  }
  throw new Error("Playwright is not installed: npm i -g playwright");
}

const brand = JSON.parse(readFileSync("brand.config.json", "utf8"));
const font = readFileSync("src/public/fonts/geist-latin.woff2").toString(
  "base64",
);
const INK = "#111111";
const PAPER = "#ffffff";
const ACCENT = "#2259ec";

const escapeHtml = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

function page(body, { width, height, background = "transparent" }) {
  return `<!doctype html><html><head><style>
@font-face { font-family: Brand; src: url(data:font/woff2;base64,${font}) format("woff2"); font-weight: 100 900; }
svg { flex: none; }
html, body { margin: 0; width: ${width}px; height: ${height}px; background: ${background}; overflow: hidden; }
body { font-family: Brand, sans-serif; }
</style></head><body>${body}</body></html>`;
}

function mark(size, radius = 0.23) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">
    <rect width="100" height="100" rx="${100 * radius}" fill="${ACCENT}"/>
    <path fill="none" stroke="white" stroke-width="13" d="M20 75H59A12.5 12.5 0 0 0 59 50H41A12.5 12.5 0 0 1 41 25H70"/>
    <path fill="white" d="M59 9L85 25L59 41Z"/>
  </svg>`;
}

function tile(size, { radius, padded = false } = {}) {
  const inner = padded ? Math.round(size * 0.86) : size;
  return page(
    `<div style="display:grid;place-items:center;height:100%">${mark(inner, radius)}</div>`,
    { width: size, height: size },
  );
}

function nameHtml(color, size) {
  const name = escapeHtml(brand.name).replace(
    /SEO$/,
    '<span style="font-weight:480">SEO</span>',
  );
  return `<div id="name" style="font-weight:740;font-size:${size}px;letter-spacing:-0.055em;color:${color};white-space:nowrap;line-height:1">${name}</div>`;
}

function wordmark(color) {
  return page(
    `<div style="display:flex;align-items:center;gap:26px;height:100%">
      ${mark(144)}
      ${nameHtml(color, 105)}
    </div>`,
    { width: 888, height: 166 },
  );
}

function socialCard() {
  return page(
    `<div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:0 90px;gap:40px">
      <div style="display:flex;align-items:center;gap:30px">
        ${mark(150)}
        ${nameHtml(PAPER, 122)}
      </div>
      <div style="font-size:45px;letter-spacing:-0.035em;color:#ccd5eb">Keyword research, rank tracking and site audits</div>
    </div>`,
    { width: 1200, height: 630, background: "#0c1630" },
  );
}

// A .ico holding PNG images, which every current browser reads.
function ico(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  let offset = 6 + 16 * pngs.length;
  const entries = pngs.map(({ size, data }) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    return entry;
  });
  return Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]);
}

const chromium = loadChromium();
const browser = await chromium.launch();
const context = await browser.newContext({ deviceScaleFactor: 1 });
const shot = async (html, { width, height }, type = "png") => {
  const p = await context.newPage();
  await p.setViewportSize({ width, height });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => {
    const name = document.getElementById("name");
    if (name && name.getBoundingClientRect().right > innerWidth)
      throw new Error("Wordmark exceeds canvas width");
  });
  const data = await p.screenshot({
    type,
    omitBackground: type === "png",
    ...(type === "jpeg" ? { quality: 90 } : {}),
  });
  await p.close();
  return data;
};

const written = [];
const write = (file, data) => {
  writeFileSync(file, data);
  written.push(file);
};

const icon = (size, options) =>
  shot(tile(size, options), { width: size, height: size });

write("src/public/shelby.svg", mark(100));
for (const dir of ["src/public", "web/public"]) {
  write(`${dir}/android-chrome-192x192.png`, await icon(192));
  write(`${dir}/android-chrome-512x512.png`, await icon(512));
  write(`${dir}/apple-touch-icon.png`, await icon(180, { radius: 0 }));
  const f16 = await icon(16, { radius: 0.18 });
  const f32 = await icon(32, { radius: 0.18 });
  write(`${dir}/favicon-16x16.png`, f16);
  write(`${dir}/favicon-32x32.png`, f32);
  write(
    `${dir}/favicon.ico`,
    ico([
      { size: 16, data: f16 },
      { size: 32, data: f32 },
    ]),
  );
}
write("src/public/favicon.png", await icon(32, { radius: 0.18 }));
write("src/public/transparent-logo.png", await icon(1024, { padded: true }));
write(`plugins/${brand.slug}/assets/icon.png`, await icon(512));
write("plugins/openclaw/assets/icon.png", await icon(512));
write("deploy/stripe-app/icon.png", await icon(300));

const size = { width: 888, height: 166 };
write(
  `src/client/assets/${brand.slug}-wordmark-black.png`,
  await shot(wordmark(INK), size),
);
write(
  `src/client/assets/${brand.slug}-wordmark-white.png`,
  await shot(wordmark(PAPER), size),
);
write(
  "web/public/social-card.jpg",
  await shot(socialCard(), { width: 1200, height: 630 }, "jpeg"),
);

await browser.close();
console.log(`Wrote ${written.length} images:\n${written.join("\n")}`);
