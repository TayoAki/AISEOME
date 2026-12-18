#!/usr/bin/env node
// Renders placeholder logos for the brand in brand.config.json: a monogram
// tile (the name's first letter) for icons and favicons, the wordmark for the
// app header, and the website's social card. Replace them with real artwork
// whenever you have it; rerun this after changing the name until then.
//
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
const ACCENT = "#2f6df6";

const escapeHtml = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

function page(body, { width, height, background = "transparent" }) {
  return `<!doctype html><html><head><style>
@font-face { font-family: Brand; src: url(data:font/woff2;base64,${font}) format("woff2"); font-weight: 100 900; }
html, body { margin: 0; width: ${width}px; height: ${height}px; background: ${background}; overflow: hidden; }
body { font-family: Brand, sans-serif; }
.tile { display: grid; place-items: center; background: ${INK}; color: ${PAPER}; font-weight: 800; position: relative; }
.tile::after { content: ""; position: absolute; left: 22%; right: 22%; bottom: 18%; height: 6%; border-radius: 999px; background: ${ACCENT}; }
.tile span { transform: translateY(-4%); }
</style></head><body>${body}</body></html>`;
}

function tile(size, { radius = 0.22, padded = false } = {}) {
  const inner = padded ? Math.round(size * 0.86) : size;
  const offset = (size - inner) / 2;
  const letter = escapeHtml(brand.name.trim().charAt(0).toUpperCase());
  return page(
    `<div class="tile" style="position:absolute;left:${offset}px;top:${offset}px;width:${inner}px;height:${inner}px;border-radius:${Math.round(inner * radius)}px;font-size:${Math.round(inner * 0.62)}px"><span>${letter}</span></div>`,
    { width: size, height: size },
  );
}

// 888 x 166 to match the app's .o-wordmark aspect ratio.
function wordmark(color) {
  const width = 888;
  const height = 166;
  const letter = escapeHtml(brand.name.trim().charAt(0).toUpperCase());
  return page(
    `<div style="display:flex;align-items:center;gap:28px;height:${height}px">
      <div class="tile" style="width:${height}px;height:${height}px;border-radius:36px;font-size:104px;flex:none;${color === PAPER ? `background:${PAPER};color:${INK}` : ""}"><span>${letter}</span></div>
      <div id="name" style="font-weight:800;font-size:150px;letter-spacing:-0.03em;color:${color};white-space:nowrap;line-height:1">${escapeHtml(brand.name)}</div>
    </div>
    <script>
      const el = document.getElementById("name");
      const room = ${width} - ${height} - 28 - 16;
      let size = 150;
      while (el.scrollWidth > room && size > 20) el.style.fontSize = (size -= 2) + "px";
    </script>`,
    { width, height },
  );
}

function socialCard() {
  return page(
    `<div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:0 96px;gap:36px;color:${PAPER}">
      <div style="display:flex;align-items:center;gap:32px">
        <div class="tile" style="width:132px;height:132px;border-radius:30px;font-size:84px;background:${PAPER};color:${INK}"><span>${escapeHtml(brand.name.trim().charAt(0).toUpperCase())}</span></div>
        <div style="font-size:112px;font-weight:800;letter-spacing:-0.03em">${escapeHtml(brand.name)}</div>
      </div>
      <div style="font-size:48px;font-weight:500;color:#c9c9c9;max-width:900px;line-height:1.2">SEO research for you and your AI agent</div>
    </div>`,
    { width: 1200, height: 630, background: INK },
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
