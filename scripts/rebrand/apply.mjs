#!/usr/bin/env node
// Applies the brand in brand.config.json to the whole repository.
//
//   node scripts/rebrand/apply.mjs          apply the brand
//   node scripts/rebrand/apply.mjs --check  list upstream brand strings still left
//
// It is safe to run more than once. Run it again after merging upstream
// (see docs/REBRAND.md) or after changing brand.config.json: the brand it
// applied last is kept in scripts/rebrand/applied.json, so a new name
// replaces the old one too.
//
// Left alone on purpose:
// - LICENSE files and CREDITS.md: the MIT notices must stay as written.
// - Any line containing "rebrand:keep".
// - Lines with `github.repository ==`: the upstream deploy workflows stay
//   switched off in this repository until someone enables them by hand.
// - Mixed-case code identifiers such as createOpenSeoMcpServer, which no
//   customer sees, so upstream changes keep merging cleanly.

import { execFileSync } from "node:child_process";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readlinkSync,
  renameSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";

const root = execFileSync("git", ["rev-parse", "--show-toplevel"], {
  encoding: "utf8",
}).trim();
process.chdir(root);

const CONFIG_FILE = "brand.config.json";
const APPLIED_FILE = "scripts/rebrand/applied.json";
const REMOVE_FILE = "scripts/rebrand/remove.txt";

const EXCLUDED_FILES = new Set([
  CONFIG_FILE,
  APPLIED_FILE,
  REMOVE_FILE,
  "scripts/rebrand/apply.mjs",
  "CREDITS.md",
  "docs/REBRAND.md",
  "pnpm-lock.yaml",
  "web/pnpm-lock.yaml",
]);
const KEEP_LINE = /rebrand:keep|github\.repository\s*==/;
const UPSTREAM_TOKENS =
  /OpenSEO|Open SEO|OPEN_?SEO|openseo|open-seo|open_seo/;

const REQUIRED_FIELDS = [
  "name",
  "slug",
  "domain",
  "githubRepo",
  "containerImage",
  "mcpRegistryName",
];

function readBrand(file) {
  const brand = JSON.parse(readFileSync(file, "utf8"));
  for (const field of REQUIRED_FIELDS) {
    if (typeof brand[field] !== "string" || brand[field].trim() === "") {
      throw new Error(`${file}: "${field}" must be a non-empty string`);
    }
  }
  if (!/^[a-z][a-z0-9-]*$/.test(brand.slug)) {
    throw new Error(`${file}: "slug" must be lowercase letters, digits, -`);
  }
  return brand;
}

const envPrefix = (b) => b.slug.toUpperCase().replaceAll("-", "_");
const underscoreSlug = (b) => b.slug.replaceAll("-", "_");
const escapeDots = (s) => s.replaceAll(".", "\\.");

// Upstream strings to this brand. Longer, more specific strings come first.
function upstreamRules(b) {
  const env = envPrefix(b);
  return [
    ["ghcr.io/every-app/open-seo", b.containerImage],
    ["com.everyapp/openseo", b.mcpRegistryName],
    ["every-app/open-seo", b.githubRepo],
    ["bensenescu/open-seo", b.githubRepo],
    // Upstream's DataForSEO affiliate code.
    ["?aff=255379", ""],
    ["&aff=255379", ""],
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
    [prev.containerImage, b.containerImage],
    [prev.mcpRegistryName, b.mcpRegistryName],
    [prev.githubRepo, b.githubRepo],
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

function applyRules(text, rules) {
  let out = text;
  for (const [from, to] of rules) out = out.replaceAll(from, to);
  return out;
}

function listFiles({ includeUntracked }) {
  const args = ["ls-files", "-z", "--cached"];
  if (includeUntracked) args.push("--others", "--exclude-standard");
  const out = execFileSync("git", args, { encoding: "utf8" });
  return [...new Set(out.split("\0").filter(Boolean))];
}

function isExcluded(file) {
  return (
    EXCLUDED_FILES.has(file) || /(^|\/)(LICENSE|COPYING)[^/]*$/i.test(file)
  );
}

function readText(file) {
  if (!existsSync(file)) return null;
  const stat = lstatSync(file);
  if (!stat.isFile()) return null;
  const buffer = readFileSync(file);
  if (buffer.subarray(0, 8000).includes(0)) return null; // binary
  return buffer.toString("utf8");
}

function rewriteText(text, rules) {
  if (!rules.some(([from]) => text.includes(from))) return text;
  return text
    .split("\n")
    .map((line) => (KEEP_LINE.test(line) ? line : applyRules(line, rules)))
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
    ["rm", "-r", "--ignore-unmatch", "--", ...specs],
    { encoding: "utf8" },
  );
  return out.split("\n").filter((line) => line.startsWith("rm ")).length;
}

function renamePaths(rules) {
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
    count++;
  }
  return count;
}

function isSymlink(file) {
  try {
    return lstatSync(file).isSymbolicLink();
  } catch {
    return false;
  }
}

function apply() {
  const brand = readBrand(CONFIG_FILE);
  const prev = existsSync(APPLIED_FILE) ? readBrand(APPLIED_FILE) : null;
  const rules = [...upstreamRules(brand), ...renameRules(prev, brand)];

  const removed = removeUpstreamOnlyFiles();

  let changed = 0;
  for (const file of listFiles({ includeUntracked: true })) {
    if (isExcluded(file)) continue;
    const text = readText(file);
    if (text === null) continue;
    const next = rewriteText(text, rules);
    if (next !== text) {
      writeFileSync(file, next);
      changed++;
    }
  }

  const renamed = renamePaths(rules);
  writeFileSync(APPLIED_FILE, `${JSON.stringify(brand, null, 2)}\n`);
  console.log(
    `Applied "${brand.name}": ${changed} files rewritten, ${renamed} paths renamed, ${removed} upstream-only files removed.`,
  );
}

function check() {
  const hits = [];
  for (const file of listFiles({ includeUntracked: true })) {
    if (isExcluded(file)) continue;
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

if (process.argv.includes("--check")) check();
else apply();
