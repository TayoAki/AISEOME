# HireSheblySEO on Stripe Projects

HireSheblySEO gives AI agents SEO data and tools over MCP: keyword research, SERP results, backlinks, domain and competitor research, rank tracking, site audits, Google Search Console, local SEO and AI visibility.

## Add HireSheblySEO

```bash
stripe projects add hiresheblyseo/api
```

Once Stripe has verified the Stripe account's email, this creates a HireSheblySEO account for it, or links the existing HireSheblySEO account with that email. It writes two variables:

- `HIRESHEBLYSEO_API_KEY`: a HireSheblySEO API key (`oseo_...`)
- `HIRESHEBLYSEO_API_MCP_URL`: the MCP server, `https://app.hiresheblyseo.example/mcp`

The prefix comes from the resource name, so run `stripe projects env` to see the exact names in this project.

## Connect an MCP client

The MCP server takes the key as a bearer token: `Authorization: Bearer $HIRESHEBLYSEO_API_KEY`.

Claude Code:

```bash
claude mcp add --transport http hiresheblyseo https://app.hiresheblyseo.example/mcp --header "Authorization: Bearer $HIRESHEBLYSEO_API_KEY"
```

Codex CLI:

```bash
codex mcp add hiresheblyseo --url https://app.hiresheblyseo.example/mcp --bearer-token-env-var HIRESHEBLYSEO_API_KEY
```

Other clients (`.mcp.json` style):

```json
{
  "mcpServers": {
    "hiresheblyseo": {
      "type": "http",
      "url": "https://app.hiresheblyseo.example/mcp",
      "headers": { "Authorization": "Bearer ${HIRESHEBLYSEO_API_KEY}" }
    }
  }
}
```

Start with the `list_projects` tool, or `create_project` with the user's website domain. Most tools take a `projectId`.

## Credits and billing

New accounts start with free credits. Research tools spend credits; when they run out, tools return an error with a billing link. Plans (from $10/month) and credit top-ups are bought in HireSheblySEO at https://app.hiresheblyseo.example/billing, not through Stripe Projects. Leave purchases to the human. Prices: https://hiresheblyseo.example/pricing

## Manage

- `stripe projects open hiresheblyseo`: open a one-time sign-in page for the HireSheblySEO dashboard. The human confirms the account there.
- `stripe projects rotate hiresheblyseo/api`: replace the key. The old key stops working immediately.
- `stripe projects remove hiresheblyseo/api`: revoke the key. The HireSheblySEO account, its data and its credits stay.

Keys also appear in HireSheblySEO under Settings → API keys. Disconnecting Stripe Projects under Settings → Connected agents stops Stripe creating keys and revokes the ones it created; run `stripe projects add hiresheblyseo/api` again to reconnect.

`--accept-tos` accepts HireSheblySEO's [Terms](https://hiresheblyseo.example/terms-and-conditions) and [Privacy Policy](https://hiresheblyseo.example/privacy). Full MCP docs: https://hiresheblyseo.example/docs/mcp
