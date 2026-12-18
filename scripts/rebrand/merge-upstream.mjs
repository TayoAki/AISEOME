#!/usr/bin/env node
// Merges upstream into the current branch and re-applies the brand.
//
//   node scripts/rebrand/merge-upstream.mjs [ref]     (default: upstream/main)
//
// Steps: fetch upstream, merge with `-X theirs` (where both sides changed the
// same lines, upstream's version wins and the brand is re-applied after), resolve
// the conflicts that leaves (files one side deleted), run apply.mjs, and stage
// the result without committing. It then lists the files you edited by hand
// that upstream also changed, because those may have lost a hand edit: review
// them, run the checks, then `git commit`.

import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import {
  APPLIED_FILE,
  applyBrand,
  applyRules,
  brandRules,
  check,
  readBrand,
  rewriteText,
} from "./lib.mjs";

const ref = process.argv[2] ?? "upstream/main";
const git = (...args) =>
  execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 28 });
const lines = (out) => out.split("\n").filter(Boolean);

if (git("status", "--porcelain").trim()) {
  console.error("Commit or stash your changes first.");
  process.exit(1);
}
if (!existsSync(APPLIED_FILE)) {
  console.error(`${APPLIED_FILE} is missing: run apply.mjs once first.`);
  process.exit(1);
}

if (ref.startsWith("upstream/")) git("fetch", "upstream");
const base = git("merge-base", "HEAD", ref).trim();

// Files that differ from what the script alone makes of upstream's version:
// those carry hand edits.
const ruleset = brandRules(readBrand(APPLIED_FILE));
const rules = ruleset.full;
const basePathFor = new Map(
  lines(git("ls-tree", "-r", "--name-only", base)).map((p) => [
    applyRules(p, rules),
    p,
  ]),
);
function showText(rev, file) {
  try {
    const text = git("show", `${rev}:${file}`);
    return text.includes("\0") ? null : text;
  } catch {
    return null;
  }
}
const handEdited = lines(git("diff", "--name-only", base, "HEAD")).filter(
  (file) => {
    const basePath = basePathFor.get(file);
    if (!basePath) return false; // our own new file
    const ours = showText("HEAD", file);
    const theirs = showText(base, basePath);
    return (
      ours !== null &&
      theirs !== null &&
      rewriteText(file, theirs, ruleset) !== ours
    );
  },
);
const upstreamChanged = new Set(
  lines(git("diff", "--name-only", base, ref)).map((p) => applyRules(p, rules)),
);

const merge = spawnSync(
  "git",
  ["merge", "-X", "theirs", "--no-ff", "--no-commit", ref],
  { encoding: "utf8" },
);
if (merge.status !== 0 && !/CONFLICT/.test(merge.stdout + merge.stderr)) {
  console.error(merge.stdout + merge.stderr);
  process.exit(1);
}

// Conflicts left after -X theirs: one side deleted a file the other changed.
const stages = new Map();
for (const entry of lines(git("ls-files", "-u"))) {
  const [meta, file] = entry.split("\t");
  const stage = meta.split(" ")[2];
  stages.set(file, (stages.get(file) ?? new Set()).add(stage));
}
const notes = [];
for (const [file, s] of stages) {
  if (s.has("2") && s.has("3")) {
    // Both changed it and git could not merge (binary files such as logos).
    git("checkout", "--theirs", "--", file);
    git("add", "--", file);
    notes.push(`took upstream's version of ${file}`);
  } else {
    // Upstream deleted a file we changed, or we deleted one upstream changed.
    git("rm", "-q", "--", file);
    notes.push(
      s.has("2") ? `upstream deleted ${file}` : `kept our deletion of ${file}`,
    );
  }
}

applyBrand();
git("add", "-A");

const review = handEdited.filter((file) => upstreamChanged.has(file));
if (notes.length) console.log(`\nResolved:\n  ${notes.join("\n  ")}`);
if (review.length) {
  console.log(
    `\nUpstream changed files you edited by hand. Where both changed the same lines, upstream's version was kept. Review these:\n  ${review.join("\n  ")}`,
  );
}
if (notes.some((n) => /\.(png|ico|jpe?g|webp|svg)$/.test(n))) {
  console.log(
    "\nUpstream changed a logo or icon: rerun node scripts/rebrand/make-logos.mjs.",
  );
}
console.log("");
check();
console.log(
  "\nStaged, not committed. Run the checks (pnpm lint, pnpm test, pnpm build), then git commit.",
);
