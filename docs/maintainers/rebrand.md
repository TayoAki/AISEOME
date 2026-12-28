# Rebrand

This product is OpenSEO (https://github.com/every-app/open-seo, MIT License), rebranded. It started under the placeholder brand YourBrand at `yourbrand.example`; the `.example` domain is reserved, so no link or email in the placeholder build reaches anyone else. The real brand goes in one file, `brand.config.json`, and the scripts in `scripts/rebrand/` apply it everywhere. This page is the checklist for that, in order. The scripts never rewrite this page.

## 1. Pick the name

- Run a trademark search on the name in software and SaaS (USPTO, EUIPO, WIPO), and check the domain and the names on the ChatGPT app directory, Claude's connector directory and the MCP registry. Stay clear of names close to OpenSEO and other SEO tools.
- Pick a slug too: lowercase letters, digits and `-`. It names the env vars (`SLUG_TELEMETRY_DISABLED`), Workers, database, MCP server, plugin, cookies and package.
- Do the rename before the first deploy. Afterwards it changes cookie names (everyone is signed out), Worker and database names (new resources) and env var names (secrets to set again).

## 2. Set the brand

Edit `brand.config.json`:

| Field             | What it is                                                                                                                      | Example                    |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| `name`            | The product name as people see it                                                                                               | `Rankly`                   |
| `slug`            | Lowercase identifier (see above)                                                                                                | `rankly`                   |
| `domain`          | Website domain. The app is `app.<domain>`, email `support@<domain>` and others                                                  | `rankly.io`                |
| `githubRepo`      | This repository, `owner/name`                                                                                                   | `TayoAki/AISEOME`          |
| `containerImage`  | Where the Docker image is published, lowercase                                                                                  | `ghcr.io/tayoaki/aiseome`  |
| `mcpRegistryName` | Name in the MCP registry. `io.github.<owner>/<slug>` needs only your GitHub login; `com.<domain>/<slug>` needs DNS verification | `io.github.tayoaki/rankly` |

Then run:

```bash
node scripts/rebrand/apply.mjs
```

```bash
node scripts/rebrand/make-logos.mjs
```

```bash
node scripts/rebrand/apply.mjs --check
```

`apply.mjs` replaces the previous brand everywhere, renames branded paths, corrects "a"/"an" before the name (it guesses from the first letter: "an Acme", "a Rankly"; check names like "Hourly" by hand), and reformats what it changed. `make-logos.mjs` renders the Shelby mark and the configured name. Then run the checks in [Checks](#checks) and commit.

Changing `githubRepo` or `containerImage` also needs the GitHub repository renamed or the image published there.

## 3. Artwork

`make-logos.mjs` draws the blue Shelby arrow, saves its SVG in `src/public/shelby.svg` and sets the name in Geist. Review the wordmark width after any name change:

| File                                                                                                                                                                                           | Size                                                                                                   |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `src/client/assets/<slug>-wordmark-black.png` and `-white.png`                                                                                                                                 | 888 × 166, transparent (the app keeps this aspect ratio in `.o-wordmark`, `src/client/styles/app.css`) |
| `src/public/` and `web/public/`: `favicon.ico` (16 and 32), `favicon-16x16.png`, `favicon-32x32.png`, `apple-touch-icon.png` (180), `android-chrome-192x192.png`, `android-chrome-512x512.png` | as named                                                                                               |
| `src/public/favicon.png`                                                                                                                                                                       | 32 × 32                                                                                                |
| `src/public/transparent-logo.png`                                                                                                                                                              | 1024 × 1024, transparent                                                                               |
| `plugins/<slug>/assets/icon.png`, `plugins/openclaw/assets/icon.png`                                                                                                                           | 512 × 512                                                                                              |
| `deploy/stripe-app/icon.png`                                                                                                                                                                   | 300 × 300                                                                                              |
| `web/public/social-card.jpg`                                                                                                                                                                   | 1200 × 630                                                                                             |

Colors and fonts: `src/client/styles/app.css` and `src/client/styles/optic/` for the app (see `docs/maintainers/design-language.md`), `web/src/styles/app.css` for the website.

The homepage demo video is off. Record one of this product, save it as `web/public/demo.mp4` with a first-frame poster `web/public/demo-poster.webp` (1440 × 900), and set `SHOW_DEMO_VIDEO` to `true` in `web/src/components/landing-page.tsx`.

## 4. Screenshots that still show OpenSEO

These images are screenshots of the upstream app, with its name and logo. Retake them from this app once it has real data:

- `web/public/features/` (8 images, the feature pages)
- `web/public/library/` (38 images, the strategy library guides)

## 5. Accounts and keys

Hosted deploys read these through Alchemy (`deploy/alchemy/alchemy.run.ts`); local development reads `.env.local` (see `.env.example`).

| Service                                     | Settings                                                                                                                                                                                                                                                                |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sign-in                                     | `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `AUTH_MODE=hosted`                                                                                                                                                                                                             |
| DataForSEO (SEO data, required)             | `DATAFORSEO_API_KEY`. Check its terms allow reselling data in a paid product                                                                                                                                                                                            |
| Autumn and Stripe (billing)                 | `AUTUMN_SECRET_KEY`, `AUTUMN_WEBHOOK_SECRET`; the plans are below                                                                                                                                                                                                       |
| Loops (email)                               | `LOOPS_API_KEY`, `LOOPS_WEBHOOK_SECRET`, the template and list IDs in `.env.example`                                                                                                                                                                                    |
| Google (sign-in, Search Console, Analytics) | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`                                                                                                                                                                                                                              |
| PostHog (product analytics)                 | `POSTHOG_PUBLIC_KEY`, `POSTHOG_HOST`, `POSTHOG_API_HOST`, `POSTHOG_PROJECT_ID`                                                                                                                                                                                          |
| OpenRouter (AI features)                    | `OPENROUTER_API_KEY`                                                                                                                                                                                                                                                    |
| Cloudflare Turnstile (free tools)           | `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`                                                                                                                                                                                                                            |
| Optional                                    | `CONTEXT_API_KEY` (JavaScript rendering, web research), `CLORO_API_KEY`, `GOOGLE_MAPS_API_KEY`, `DUB_API_KEY` (referrals), `META_PIXEL_ID` and `META_CONVERSIONS_API_TOKEN`, Trustpilot invitations (`TRUSTPILOT_*`), `OPENAI_SIWC_CLIENT_ID` ("Continue with ChatGPT") |
| Website analytics                           | `PLAUSIBLE_SCRIPT_URL` on the website Worker; off when unset                                                                                                                                                                                                            |
| Self-host telemetry                         | `<SLUG>_TELEMETRY_POSTHOG_KEY` for installs other people run; off when unset                                                                                                                                                                                            |

Upstream's own analytics, telemetry and affiliate IDs are removed, and the script blanks them if an upstream merge brings one back.

## 6. Decisions the script can't make

- **Legal pages.** `web/content/legal/terms-and-conditions.md` and `privacy.md` are drafts. Have a lawyer write them before taking sign-ups or payments.
- **Pricing.** Plans and prices still follow upstream's: a $10/month base plan, Pro and Max tiers, and a 28% markup on data costs. They are in Autumn (plan IDs in `src/shared/billing.ts`), `src/client/features/billing/subscribe-tiers.ts` and `plan-offers.ts`, `web/src/routes/_marketing/pricing.tsx`, the plugin marketplace descriptions (`.claude-plugin/marketplace.json`, `.agents/plugins/marketplace.json`) and website copy (`web/content/docs/billing.md`, `web/content/marketing/`).
- **Promises.** The Max tier offers a Slack Connect channel and hands-on AI enablement, Pro offers priority email support, and the site offers a 30-day money-back guarantee (`web/src/components/money-back-guarantee.tsx` and the pricing FAQ). Keep only what you will do.
- **Agent directory listings.** The docs tell people to install the ChatGPT plugin and the Claude connector, but those listings are upstream's. Until you publish your own (ChatGPT: `pnpm chatgpt:zip` and OpenAI's app submission; Claude's connector directory; the MCP registry from `server.json`), those links go to the custom connection steps in `web/content/docs/chatgpt.md` and `web/content/docs/claude-code-plugin.md`. Update the docs once the listings exist.
- **Community and social links.** There are none. Add yours to `web/src/components/site-footer.tsx`, the website support page `web/src/routes/_marketing/support.tsx` and the app's `src/routes/_app/support.tsx`.
- **First-person stories.** A few strategy guides tell upstream's author's own experiences ("I ran a grid…"): `web/content/marketing/library/search-console-vs-rank-tracker.mdx`, `gsc-programmatic-discovery.mdx` and `local-rank-tracking.mdx`. Rewrite them in your voice or drop those passages.
- **Open source.** The site presents the product as open source, with GitHub links and self-hosting guides. That holds while this repository is public under the MIT License. If it goes private, rewrite that copy (the home page, `/open-source-seo`, the comparison and feature pages) and remove the GitHub links.
- **Deploy workflows.** `deploy-production.yml`, `deploy-website.yml`, `docker-image.yml` and `preview-cleanup.yml` in `.github/workflows/` only run in upstream's repositories (their `github.repository ==` guards). Point a guard at this repository when you want that workflow, and add the secrets it uses. CI runs here already.

## Upstream updates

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
- **Upstream strings still left** (`--check`), such as new text naming its founder or community.
- **Logos** upstream changed, if any: rerun `make-logos.mjs` or restore your artwork.

New upstream content to watch for: blog posts and marketing pages that state upstream's prices, customers, team or history, and new links to upstream's Discord, social accounts or directory listings. `--check` catches the names, not every claim.

## Checks

```bash
pnpm run ci:check && pnpm test && pnpm build
```

```bash
pnpm --dir web run types:check && pnpm --dir web run test:protection && pnpm --dir web run build
```

## How the script works

| File                                 | What it does                                                                     |
| ------------------------------------ | -------------------------------------------------------------------------------- |
| `scripts/rebrand/apply.mjs`          | Applies `brand.config.json`; `--check` lists upstream strings left               |
| `scripts/rebrand/lib.mjs`            | The replacement rules                                                            |
| `scripts/rebrand/remove.txt`         | Upstream files about upstream's company, people or history, deleted on every run |
| `scripts/rebrand/make-logos.mjs`     | Placeholder artwork                                                              |
| `scripts/rebrand/merge-upstream.mjs` | Upstream merges                                                                  |
| `scripts/rebrand/applied.json`       | The brand applied last, so a new one replaces it. Don't edit it                  |

Left alone on purpose:

- `LICENSE` files and this page. `CREDITS.md` and lines containing `rebrand:keep` follow a change of brand but keep their references to OpenSEO, for attribution.
- The repository and image names when the product name changes.
- The `github.repository ==` guards in `.github/workflows/`.
- Mixed-case code identifiers such as `createOpenSeoMcpServer`. No customer sees them, and leaving them keeps upstream merges small.
