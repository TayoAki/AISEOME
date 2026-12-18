# AISEOME

SEO research for you and your AI agent: keyword research, rank tracking, competitor insights, backlinks, site audits and AI visibility, in a web app and an MCP server that Claude, ChatGPT, Codex and Cursor can use.

AISEOME is built on [OpenSEO](https://github.com/every-app/open-seo), which is open source under the MIT License. See [CREDITS.md](./CREDITS.md). <!-- rebrand:keep -->

## Before launch

This repository has been rebranded, but it is not ready to sell yet. Still to do:

- **Name and trademark.** Confirm the name with a trademark search, then set it in `brand.config.json` (see [docs/REBRAND.md](./docs/REBRAND.md)).
- **Legal pages.** `web/content/legal/terms-and-conditions.md` and `web/content/legal/privacy.md` are drafts. Have a lawyer write them for your company.
- **Your own accounts.** DataForSEO (SEO data), Autumn and Stripe (billing and plans), Loops (email), PostHog (product analytics), Google OAuth (sign-in, Search Console, Analytics), Cloudflare (hosting), and optionally Context.dev, Cloro and Google Maps. Check DataForSEO's terms for reselling its data in a paid product.
- **Pricing and plans.** The plans in `src/client/features/billing/subscribe-tiers.ts` and the prices on the website still follow upstream's ($10/month base plan, plus a markup on data costs). The higher tiers promise priority support, a Slack Connect channel and hands-on AI enablement.
- **Artwork and screenshots.** The logos are placeholders from `scripts/rebrand/make-logos.mjs`. Website screenshots, the demo video and the docs image still show the upstream product.
- **Website positioning.** The marketing site describes the product as open source and self-hostable from GitHub. That is only true if this repository is public.

## Development

See [docs/LOCAL_DEVELOPMENT.md](./docs/LOCAL_DEVELOPMENT.md). In short:

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

The app needs a DataForSEO API key for SEO data; see [docs/DATAFORSEO_API_KEY.md](./docs/DATAFORSEO_API_KEY.md). The marketing site is a separate app in `web/`.

## Hosting

The hosted service runs on Cloudflare in `AUTH_MODE=hosted`. Deployment is described in [docs/maintainers/production-deployment.md](./docs/maintainers/production-deployment.md). The self-hosting guides in `docs/` (Docker and Cloudflare) also still apply.

## Upstream updates

The `upstream` remote points at OpenSEO. To bring in its updates and re-apply the brand, follow [docs/REBRAND.md](./docs/REBRAND.md). <!-- rebrand:keep -->

## License

MIT. The original copyright notice in [LICENSE](./LICENSE) must stay in this repository and in copies of the software. See [CREDITS.md](./CREDITS.md).
