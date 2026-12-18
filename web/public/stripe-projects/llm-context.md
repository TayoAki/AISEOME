# AISEOME on Stripe Projects

AISEOME gives AI agents SEO data and tools over MCP: keyword research, SERP results, backlinks, domain and competitor research, rank tracking, site audits, Google Search Console, local SEO and AI visibility.

## Add AISEOME

```bash
stripe projects add aiseome/api
```

Once Stripe has verified the Stripe account's email, this creates an AISEOME account for it, or links the existing AISEOME account with that email. It writes two variables:

- `AISEOME_API_KEY`: an AISEOME API key (`oseo_...`)
- `AISEOME_API_MCP_URL`: the MCP server, `https://app.aiseome.com/mcp`

The prefix comes from the resource name, so run `stripe projects env` to see the exact names in this project.

## Connect an MCP client

The MCP server takes the key as a bearer token: `Authorization: Bearer $AISEOME_API_KEY`.

Claude Code:

```bash
claude mcp add --transport http aiseome https://app.aiseome.com/mcp --header "Authorization: Bearer $AISEOME_API_KEY"
```

Codex CLI:

```bash
codex mcp add aiseome --url https://app.aiseome.com/mcp --bearer-token-env-var AISEOME_API_KEY
```

Other clients (`.mcp.json` style):

```json
{
  "mcpServers": {
    "aiseome": {
      "type": "http",
      "url": "https://app.aiseome.com/mcp",
      "headers": { "Authorization": "Bearer ${AISEOME_API_KEY}" }
    }
  }
}
```

Start with the `list_projects` tool, or `create_project` with the user's website domain. Most tools take a `projectId`.

## Credits and billing

New accounts start with free credits. Research tools spend credits; when they run out, tools return an error with a billing link. Plans (from $10/month) and credit top-ups are bought in AISEOME at https://app.aiseome.com/billing, not through Stripe Projects. Leave purchases to the human. Prices: https://aiseome.com/pricing

## Manage

- `stripe projects open aiseome`: open a one-time sign-in page for the AISEOME dashboard. The human confirms the account there.
- `stripe projects rotate aiseome/api`: replace the key. The old key stops working immediately.
- `stripe projects remove aiseome/api`: revoke the key. The AISEOME account, its data and its credits stay.

Keys also appear in AISEOME under Settings → API keys. Disconnecting Stripe Projects under Settings → Connected agents stops Stripe creating keys and revokes the ones it created; run `stripe projects add aiseome/api` again to reconnect.

`--accept-tos` accepts AISEOME's [Terms](https://aiseome.com/terms-and-conditions) and [Privacy Policy](https://aiseome.com/privacy). Full MCP docs: https://aiseome.com/docs/mcp
