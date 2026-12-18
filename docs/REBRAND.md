# Rebrand and upstream updates

AISEOME is a rebrand of OpenSEO (https://github.com/every-app/open-seo, MIT License). The rebrand is mostly mechanical and lives in `scripts/rebrand/`, so it can be redone after a rename or an upstream update.

## What is where

| File                                 | What it does                                                                                                                                                                                                                 |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `brand.config.json`                  | The brand: name, lowercase slug, domain, GitHub repository, container image, MCP registry name.                                                                                                                              |
| `scripts/rebrand/apply.mjs`          | Replaces upstream's name, domain, repository, image and registry name everywhere, renames branded paths, deletes the files in `remove.txt`, and blanks upstream's analytics and telemetry IDs. `--check` lists what is left. |
| `scripts/rebrand/remove.txt`         | Upstream files that are about upstream's company, people or history (blog, founder page, careers, roadmap, partner program, testimonials, release notes).                                                                    |
| `scripts/rebrand/make-logos.mjs`     | Renders placeholder logos, favicons, plugin icons and the social card from the brand name.                                                                                                                                   |
| `scripts/rebrand/merge-upstream.mjs` | Merges upstream and re-applies the brand (below).                                                                                                                                                                            |
| `scripts/rebrand/applied.json`       | The brand applied last. Don't edit it.                                                                                                                                                                                       |

The script leaves these alone on purpose:

- `LICENSE` files and `CREDITS.md`. The MIT notice must stay as written.
- Lines containing `rebrand:keep`, used where the text must name OpenSEO (attribution).
- The `github.repository ==` guards in `.github/workflows/`. Upstream's deploy, website, Docker publish and preview workflows stay switched off in this repository until you change a guard yourself. CI (`ci.yml`) and `release.yml` do run.
- Mixed-case code identifiers such as `createOpenSeoMcpServer`. No customer sees them, and leaving them keeps upstream merges small.

Everything else in the rebrand was edited by hand and is in git history: the README, legal page drafts, website social proof and analytics, the app's support page, telemetry, and plugin authors.

## Change the name or domain

1. Edit `brand.config.json`.
2. Run:

```bash
node scripts/rebrand/apply.mjs
```

```bash
node scripts/rebrand/make-logos.mjs
```

```bash
node scripts/rebrand/apply.mjs --check
```

The script replaces the previous brand too, because it remembers it in `applied.json`. Check the diff, then run the app's checks (below).

## Bring in upstream updates

Once per clone, add the upstream remote:

```bash
git remote add upstream https://github.com/every-app/open-seo.git
```

Then, on a clean working tree:

```bash
node scripts/rebrand/merge-upstream.mjs
```

It fetches upstream, merges `upstream/main` with `-X theirs` (where both sides changed the same lines, upstream's version wins and the brand is applied again after), resolves the conflicts that leaves (a file one side deleted), re-applies the brand, and stages the result without committing. It then lists:

- **Files you edited by hand that upstream also changed.** Where both changed the same lines, upstream's version was kept, so a hand edit may be gone. Review each with `git diff HEAD -- <file>`.
- **Brand strings still left** (`--check`), such as new upstream text naming its founder or community.
- **Logos** upstream changed, if any: rerun `make-logos.mjs`.

Then run the checks and commit:

```bash
pnpm lint && pnpm test && pnpm build
```

```bash
(cd web && pnpm types:check && pnpm build)
```

```bash
git commit
```

New upstream content to watch for: blog posts and marketing pages that state upstream's prices, customers, team or open-source status, and new links to upstream's Discord or social accounts. `--check` catches the names, but not every claim.
