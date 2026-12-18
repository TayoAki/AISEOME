# YourBrand on Stripe Projects

YourBrand gives AI agents SEO data and tools over MCP: keyword research, SERP results, backlinks, domain and competitor research, rank tracking, site audits, Google Search Console, local SEO and AI visibility.

## Add YourBrand

```bash
stripe projects add yourbrand/api
```

Once Stripe has verified the Stripe account's email, this creates a YourBrand account for it, or links the existing YourBrand account with that email. It writes two variables:

- `YOURBRAND_API_KEY`: a YourBrand API key (`oseo_...`)
- `YOURBRAND_API_MCP_URL`: the MCP server, `https://app.yourbrand.example/mcp`

The prefix comes from the resource name, so run `stripe projects env` to see the exact names in this project.

## Connect an MCP client

The MCP server takes the key as a bearer token: `Authorization: Bearer $YOURBRAND_API_KEY`.

Claude Code:

```bash
claude mcp add --transport http yourbrand https://app.yourbrand.example/mcp --header "Authorization: Bearer $YOURBRAND_API_KEY"
```

Codex CLI:

```bash
codex mcp add yourbrand --url https://app.yourbrand.example/mcp --bearer-token-env-var YOURBRAND_API_KEY
```

Other clients (`.mcp.json` style):

```json
{
  "mcpServers": {
    "yourbrand": {
      "type": "http",
      "url": "https://app.yourbrand.example/mcp",
      "headers": { "Authorization": "Bearer ${YOURBRAND_API_KEY}" }
    }
  }
}
```

Start with the `list_projects` tool, or `create_project` with the user's website domain. Most tools take a `projectId`.

## Credits and billing

New accounts start with free credits. Research tools spend credits; when they run out, tools return an error with a billing link. Plans (from $10/month) and credit top-ups are bought in YourBrand at https://app.yourbrand.example/billing, not through Stripe Projects. Leave purchases to the human. Prices: https://yourbrand.example/pricing

## Manage

- `stripe projects open yourbrand`: open a one-time sign-in page for the YourBrand dashboard. The human confirms the account there.
- `stripe projects rotate yourbrand/api`: replace the key. The old key stops working immediately.
- `stripe projects remove yourbrand/api`: revoke the key. The YourBrand account, its data and its credits stay.

Keys also appear in YourBrand under Settings → API keys. Disconnecting Stripe Projects under Settings → Connected agents stops Stripe creating keys and revokes the ones it created; run `stripe projects add yourbrand/api` again to reconnect.

`--accept-tos` accepts YourBrand's [Terms](https://yourbrand.example/terms-and-conditions) and [Privacy Policy](https://yourbrand.example/privacy). Full MCP docs: https://yourbrand.example/docs/mcp
