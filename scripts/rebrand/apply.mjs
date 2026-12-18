#!/usr/bin/env node
// Applies the brand in brand.config.json to the whole repository.
//
//   node scripts/rebrand/apply.mjs          apply the brand
//   node scripts/rebrand/apply.mjs --check  list upstream brand strings still left
//
// It is safe to run more than once. Run it again after merging upstream
// (see docs/maintainers/rebrand.md) or after changing brand.config.json: the brand it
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

import { applyBrand, check } from "./lib.mjs";

if (process.argv.includes("--check")) check();
else applyBrand();
