# HireShelbySEO

SEO research for you and your AI agent: keyword research, rank tracking, competitor insights, backlinks, site audits and AI visibility, in a web app and an MCP server that Claude, ChatGPT, Codex and Cursor can use.

HireShelbySEO is built on [OpenSEO](https://github.com/every-app/open-seo), which is open source under the MIT License. See [CREDITS.md](./CREDITS.md). <!-- rebrand:keep -->

## Before launch

The name, domain and logos are placeholders until the real brand is set in `brand.config.json`. [docs/maintainers/rebrand.md](./docs/maintainers/rebrand.md) is the checklist: the name and trademark search, artwork, accounts and keys, and what still needs a decision (legal pages, pricing and promises, agent directory listings, screenshots).

To launch the hosted service on Railway, follow [docs/maintainers/launch-checklist.md](./docs/maintainers/launch-checklist.md) (details in [launch.md](./docs/maintainers/launch.md)).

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

The `upstream` remote points at OpenSEO. To bring in its updates and re-apply the brand, follow [docs/maintainers/rebrand.md](./docs/maintainers/rebrand.md). <!-- rebrand:keep -->

## License

MIT. The original copyright notice in [LICENSE](./LICENSE) must stay in this repository and in copies of the software. See [CREDITS.md](./CREDITS.md).
