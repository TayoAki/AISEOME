# HireShelbySEO on Stripe Projects

HireShelbySEO gives AI agents SEO data and tools over MCP: keyword research, SERP results, backlinks, domain and competitor research, rank tracking, site audits, Google Search Console, local SEO and AI visibility.

## Add HireShelbySEO

```bash
stripe projects add hireshelbyseo/api
```

Once Stripe has verified the Stripe account's email, this creates a HireShelbySEO account for it, or links the existing HireShelbySEO account with that email. It writes two variables:

- `HIRESHELBYSEO_API_KEY`: a HireShelbySEO API key (`oseo_...`)
- `HIRESHELBYSEO_API_MCP_URL`: the MCP server, `https://app.seo.hireshelby.com/mcp`

The prefix comes from the resource name, so run `stripe projects env` to see the exact names in this project.

## Connect an MCP client

The MCP server takes the key as a bearer token: `Authorization: Bearer $HIRESHELBYSEO_API_KEY`.

Claude Code:

```bash
claude mcp add --transport http hireshelbyseo https://app.seo.hireshelby.com/mcp --header "Authorization: Bearer $HIRESHELBYSEO_API_KEY"
```

Codex CLI:

```bash
codex mcp add hireshelbyseo --url https://app.seo.hireshelby.com/mcp --bearer-token-env-var HIRESHELBYSEO_API_KEY
```

Other clients (`.mcp.json` style):

```json
{
  "mcpServers": {
    "hireshelbyseo": {
      "type": "http",
      "url": "https://app.seo.hireshelby.com/mcp",
      "headers": { "Authorization": "Bearer ${HIRESHELBYSEO_API_KEY}" }
    }
  }
}
```

Start with the `list_projects` tool, or `create_project` with the user's website domain. Most tools take a `projectId`.

## Credits and billing

New accounts start with free credits. Research tools spend credits; when they run out, tools return an error with a billing link. Plans (from $10/month) and credit top-ups are bought in HireShelbySEO at https://app.seo.hireshelby.com/billing, not through Stripe Projects. Leave purchases to the human. Prices: https://seo.hireshelby.com/pricing

## Manage

- `stripe projects open hireshelbyseo`: open a one-time sign-in page for the HireShelbySEO dashboard. The human confirms the account there.
- `stripe projects rotate hireshelbyseo/api`: replace the key. The old key stops working immediately.
- `stripe projects remove hireshelbyseo/api`: revoke the key. The HireShelbySEO account, its data and its credits stay.

Keys also appear in HireShelbySEO under Settings → API keys. Disconnecting Stripe Projects under Settings → Connected agents stops Stripe creating keys and revokes the ones it created; run `stripe projects add hireshelbyseo/api` again to reconnect.

`--accept-tos` accepts HireShelbySEO's [Terms](https://seo.hireshelby.com/terms-and-conditions) and [Privacy Policy](https://seo.hireshelby.com/privacy). Full MCP docs: https://seo.hireshelby.com/docs/mcp
