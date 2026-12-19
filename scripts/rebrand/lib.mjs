// Shared by scripts/rebrand/apply.mjs and scripts/rebrand/merge-upstream.mjs.
// See apply.mjs for what the rebrand does and leaves alone.

import { execFileSync } from "node:child_process";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  renameSync,
  rmdirSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";

const root = execFileSync("git", ["rev-parse", "--show-toplevel"], {
  encoding: "utf8",
}).trim();
process.chdir(root);

export const CONFIG_FILE = "brand.config.json";
export const APPLIED_FILE = "scripts/rebrand/applied.json";
export const REMOVE_FILE = "scripts/rebrand/remove.txt";

// Never rewritten.
const EXCLUDED_FILES = new Set([
  CONFIG_FILE,
  APPLIED_FILE,
  REMOVE_FILE,
  "scripts/rebrand/apply.mjs",
  "scripts/rebrand/lib.mjs",
  "scripts/rebrand/merge-upstream.mjs",
  "docs/maintainers/rebrand.md",
  "pnpm-lock.yaml",
  "web/pnpm-lock.yaml",
]);
// Name upstream on purpose (attribution): they follow a change of this
// brand, but their upstream references stay as written.
const KEEP_UPSTREAM_FILES = new Set(["CREDITS.md"]);
const KEEP_LINE = /rebrand:keep|github\.repository\s*==/;
const UPSTREAM_TOKENS =
  /OpenSEO|Open SEO|OPEN_?SEO|openseo|open-seo|open_seo|bensenescu|Ben Senescu|discord\.gg\/c9uGs3cFXr|analytics\.everyapp\.team|Every App, Inc|sfseo\.dev|plugin_asdk_app_6abddd2c|QEZZWxoLl4/;

// Upstream's analytics and telemetry IDs. Blanked wherever an upstream merge
// brings one back, so this deployment never reports to upstream's accounts.
const UPSTREAM_TRACKING_IDS = [
  "phc_xaXj4vE4LikxfvR7q6EHemAYNBSZW4hQkqor7fpf8aGT", // PostHog, self-host telemetry
  "pa-f6y3kIQsae-ldmIxlnaPu", // Plausible, website
  "72114522-d4bd-4f7e-b73b-62ccdaeae482", // analytics.everyapp.team, website
];

const REQUIRED_FIELDS = [
  "name",
  "slug",
  "domain",
  "githubRepo",
  "containerImage",
  "mcpRegistryName",
];

export function readBrand(file) {
  const brand = JSON.parse(readFileSync(file, "utf8"));
  for (const field of REQUIRED_FIELDS) {
    if (typeof brand[field] !== "string" || brand[field].trim() === "") {
      throw new Error(`${file}: "${field}" must be a non-empty string`);
    }
  }
  if ("emailDomain" in brand && typeof brand.emailDomain !== "string") {
    throw new Error(`${file}: "emailDomain" must be a string`);
  }
  if (!/^[a-z][a-z0-9-]*$/.test(brand.slug)) {
    throw new Error(`${file}: "slug" must be lowercase letters, digits, -`);
  }
  return brand;
}

// Addresses such as support@ use `emailDomain` when it is set: the product
// can live on a subdomain while mail goes to the company's own domain.
const emailDomain = (b) => b.emailDomain?.trim() || b.domain;
const envPrefix = (b) => b.slug.toUpperCase().replaceAll("-", "_");
const underscoreSlug = (b) => b.slug.replaceAll("-", "_");
const escapeDots = (s) => s.replaceAll(".", "\\.");

// Stand-ins that keep the repository, image and registry names out of the
// name and slug rules: the repository keeps its name when the brand changes.
const hold = (key) => `\u0000${key}\u0000`;
const HELD = ["containerImage", "mcpRegistryName", "githubRepo"];

// Upstream strings to this brand. Longer, more specific strings come first.
function upstreamRules(b) {
  const env = envPrefix(b);
  return [
    ["ghcr.io/every-app/open-seo", hold("containerImage")],
    ["com.everyapp/openseo", hold("mcpRegistryName")],
    ["every-app/open-seo", hold("githubRepo")],
    ["bensenescu/open-seo", hold("githubRepo")],
    ...UPSTREAM_TRACKING_IDS.map((id) => [id, ""]),
    // Upstream's own listings and examples, which would send customers to
    // upstream's service. They point at this brand's docs instead.
    [
      "https://chatgpt.com/plugins/plugin_asdk_app_6abddd2c7e4c819191f1398c4bd8e9b3",
      `https://${b.domain}/docs/chatgpt#custom-connection`,
    ],
    [
      "https://claude.ai/directory/connectors/openseo",
      `https://${b.domain}/docs/claude-code-plugin#custom-connector`,
    ],
    [
      "https://app.openseo.so/s/QEZZWxoLl4TpzhKxeiNRGuM_Hj15eUzY/raw",
      `https://${b.domain}/docs/reports`,
    ],
    [
      "https://app.openseo.so/s/QEZZWxoLl4TpzhKxeiNRGuM_Hj15eUzY",
      `https://${b.domain}/docs/reports`,
    ],
    ["https://everyapp.com/docs/apps/openseo", "https://everyapp.com"],
    // Upstream's DataForSEO affiliate code.
    ["?aff=255379", ""],
    ["&aff=255379", ""],
    ["@openseo.so", `@${emailDomain(b)}`],
    ["openseo\\.so", escapeDots(b.domain)],
    ["openseo.so", b.domain],
    ["OpenSEO", b.name],
    ["Open SEO", b.name],
    ["OPEN_SEO_", `${env}_`],
    ["OPENSEO_", `${env}_`],
    ["OPENSEO", env],
    ["open-seo", b.slug],
    ["open_seo", underscoreSlug(b)],
    ["openseo", b.slug],
  ];
}

// The brand applied last to the new one, for a change of name or domain.
function renameRules(prev, b) {
  if (!prev) return [];
  const pairs = [
    [`@${emailDomain(prev)}`, `@${emailDomain(b)}`],
    [escapeDots(prev.domain), escapeDots(b.domain)],
    [prev.domain, b.domain],
    [`${envPrefix(prev)}_`, `${envPrefix(b)}_`],
    [prev.name, b.name],
    [envPrefix(prev), envPrefix(b)],
    [underscoreSlug(prev), underscoreSlug(b)],
    [prev.slug, b.slug],
  ];
  return pairs.filter(([from, to]) => from !== to);
}

/**
 * `full` turns upstream text, or text with the previous brand, into this
 * brand. `renameOnly` changes the previous brand and leaves upstream's names
 * alone, for attribution.
 */
export function brandRules(b, prev = null) {
  const holdRules = [prev, b]
    .filter(Boolean)
    .flatMap((brand) => HELD.map((key) => [brand[key], hold(key)]));
  const releaseRules = HELD.map((key) => [hold(key), b[key]]);
  const rename = renameRules(prev, b);
  const article = articleRule(b.name);
  return {
    full: [
      ...holdRules,
      ...upstreamRules(b),
      ...rename,
      article,
      ...releaseRules,
    ],
    renameOnly: [...holdRules, ...rename, article, ...releaseRules],
  };
}

// "an OpenSEO" must become "a YourBrand": pick the article from the name's
// first letter (a vowel letter takes "an"). Names that break that guess,
// such as "Hourly" or "SEOkit" read "ess-ee-oh", need a manual pass.
function articleRule(name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const article = /^[aeiou]/i.test(name) ? "an" : "a";
  return [
    new RegExp(`\\b([Aa])n? ${escaped}\\b`, "g"),
    (_match, a) =>
      `${a === "A" ? article[0].toUpperCase() + article.slice(1) : article} ${name}`,
  ];
}

function containsRule(text, from) {
  return typeof from === "string"
    ? text.includes(from)
    : text.search(from) !== -1;
}

export function applyRules(text, rules) {
  let out = text;
  for (const [from, to] of rules) out = out.replaceAll(from, to);
  return out;
}

export function listFiles({ includeUntracked }) {
  const args = ["ls-files", "-z", "--cached"];
  if (includeUntracked) args.push("--others", "--exclude-standard");
  const out = execFileSync("git", args, { encoding: "utf8" });
  return [...new Set(out.split("\0").filter(Boolean))];
}

export function isExcluded(file) {
  return (
    EXCLUDED_FILES.has(file) || /(^|\/)(LICENSE|COPYING)[^/]*$/i.test(file)
  );
}

export function readText(file) {
  if (!existsSync(file)) return null;
  const stat = lstatSync(file);
  if (!stat.isFile()) return null;
  const buffer = readFileSync(file);
  if (buffer.subarray(0, 8000).includes(0)) return null; // binary
  return buffer.toString("utf8");
}

export function rewriteText(file, text, ruleset) {
  const keepFile = KEEP_UPSTREAM_FILES.has(file);
  if (!ruleset.full.some(([from]) => containsRule(text, from))) return text;
  return text
    .split("\n")
    .map((line) =>
      applyRules(
        line,
        keepFile || KEEP_LINE.test(line) ? ruleset.renameOnly : ruleset.full,
      ),
    )
    .join("\n");
}

function removeUpstreamOnlyFiles() {
  if (!existsSync(REMOVE_FILE)) return 0;
  const specs = readFileSync(REMOVE_FILE, "utf8")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));
  if (specs.length === 0) return 0;
  const out = execFileSync(
    "git",
    ["rm", "-r", "-f", "--ignore-unmatch", "--", ...specs],
    { encoding: "utf8" },
  );
  return out.split("\n").filter((line) => line.startsWith("rm ")).length;
}

function renamePaths(rules) {
  // Paths never hold the repository name, so `full` is enough here.
  const tracked = new Set(listFiles({ includeUntracked: false }));
  let count = 0;
  for (const file of listFiles({ includeUntracked: true })) {
    if (!existsSync(file) && !isSymlink(file)) continue;
    const target = applyRules(file, rules);
    if (isSymlink(file)) {
      const link = readlinkSync(file);
      const newLink = applyRules(link, rules);
      if (newLink !== link || target !== file) {
        unlinkSync(file);
        mkdirSync(path.dirname(target), { recursive: true });
        symlinkSync(newLink, target);
        if (tracked.has(file)) {
          execFileSync("git", ["rm", "-q", "--cached", "--", file]);
          execFileSync("git", ["add", "--", target]);
        }
        count++;
      }
      continue;
    }
    if (target === file) continue;
    mkdirSync(path.dirname(target), { recursive: true });
    if (tracked.has(file)) execFileSync("git", ["mv", "--", file, target]);
    else renameSync(file, target);
    removeEmptyParents(path.dirname(file));
    count++;
  }
  return count;
}

function removeEmptyParents(dir) {
  for (let d = dir; d && d !== "."; d = path.dirname(d)) {
    try {
      if (readdirSync(d).length > 0) return;
      rmdirSync(d);
    } catch {
      return;
    }
  }
}

function isSymlink(file) {
  try {
    return lstatSync(file).isSymbolicLink();
  } catch {
    return false;
  }
}

export function applyBrand() {
  const brand = readBrand(CONFIG_FILE);
  const prev = existsSync(APPLIED_FILE) ? readBrand(APPLIED_FILE) : null;
  const ruleset = brandRules(brand, prev);
  const rules = ruleset.full;

  const removed = removeUpstreamOnlyFiles();

  const changed = [];
  for (const file of listFiles({ includeUntracked: true })) {
    if (isExcluded(file)) continue;
    const text = readText(file);
    if (text === null) continue;
    const next = rewriteText(file, text, ruleset);
    if (next !== text) {
      writeFileSync(file, next);
      changed.push(file);
    }
  }

  const renamed = renamePaths(rules);
  formatWithPrettier(changed.map((file) => applyRules(file, rules)));
  writeFileSync(APPLIED_FILE, `${JSON.stringify(brand, null, 2)}\n`);
  console.log(
    `Applied "${brand.name}": ${changed.length} files rewritten, ${renamed} paths renamed, ${removed} upstream-only files removed.`,
  );
}

// A new name or domain of a different length moves line breaks; CI checks
// formatting, so reformat what changed. Skipped before `pnpm install`.
function formatWithPrettier(files) {
  const prettier = path.join("node_modules", ".bin", "prettier");
  if (files.length === 0 || !existsSync(prettier)) return;
  for (let i = 0; i < files.length; i += 200) {
    execFileSync(
      prettier,
      [
        "--write",
        "--ignore-unknown",
        "--log-level",
        "warn",
        "--",
        ...files.slice(i, i + 200),
      ],
      { stdio: "inherit" },
    );
  }
}

export function check() {
  const hits = [];
  for (const file of listFiles({ includeUntracked: true })) {
    if (isExcluded(file) || KEEP_UPSTREAM_FILES.has(file)) continue;
    if (UPSTREAM_TOKENS.test(file)) hits.push(`${file} (path)`);
    const text = readText(file);
    if (text === null) continue;
    text.split("\n").forEach((line, i) => {
      if (UPSTREAM_TOKENS.test(line) && !KEEP_LINE.test(line)) {
        hits.push(`${file}:${i + 1}: ${line.trim().slice(0, 140)}`);
      }
    });
  }
  if (hits.length === 0) {
    console.log("No upstream brand strings left.");
    return;
  }
  console.log(hits.join("\n"));
  console.log(`\n${hits.length} upstream brand strings left.`);
  process.exitCode = 1;
}
