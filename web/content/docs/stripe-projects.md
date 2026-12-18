---
title: "Add HireSheblySEO with Stripe Projects"
description: "Create a HireSheblySEO account and API key from the terminal with Stripe Projects."
---

[Stripe Projects](https://projects.dev) sets up developer services from the Stripe CLI and writes their credentials to your `.env`. HireSheblySEO is available as `hiresheblyseo/api`.

```bash
stripe projects add hiresheblyseo/api
```

The command:

- creates a HireSheblySEO account for your Stripe account's email, or links your existing HireSheblySEO account with that email. Stripe must have verified the email first.
- creates an API key in that account
- writes `HIRESHEBLYSEO_API_KEY` and `HIRESHEBLYSEO_API_MCP_URL` to your `.env`

Run `stripe projects env` to see the exact variable names in your project. Adding HireSheblySEO accepts HireSheblySEO's [Terms](/terms-and-conditions) and [Privacy Policy](/privacy).

## Connect your agent

Use the key with the hosted MCP server, `https://app.hiresheblyseo.example/mcp`. For Claude Code:

```bash
claude mcp add --transport http hiresheblyseo https://app.hiresheblyseo.example/mcp --header "Authorization: Bearer $HIRESHEBLYSEO_API_KEY"
```

For Codex CLI:

```bash
codex mcp add hiresheblyseo --url https://app.hiresheblyseo.example/mcp --bearer-token-env-var HIRESHEBLYSEO_API_KEY
```

Other clients are covered in [Connect with an API key](/docs/mcp#connect-with-an-api-key).

## Sign in to the dashboard

```bash
stripe projects open hiresheblyseo
```

This opens a page that shows which account you are signing in to. Click **Continue** to sign in. The link works once and expires after ten minutes. Accounts created through Stripe Projects have no password; you can also sign in with Google using the same email, or set a password with **Forgot password**.

## Credits and plans

New accounts start with the same free credits as any HireSheblySEO sign-up. Plans and credit top-ups are billed by HireSheblySEO on the [billing page](https://app.hiresheblyseo.example/billing), not through Stripe Projects. See [pricing](/pricing).

## Rotate or remove the key

```bash
stripe projects rotate hiresheblyseo/api
stripe projects remove hiresheblyseo/api
```

Rotating replaces the key, and the old one stops working straight away. Removing revokes the key but keeps your HireSheblySEO account, projects and credits. The key is also listed under **Settings → API keys** in HireSheblySEO. To cut Stripe off entirely, disconnect **Stripe Projects** under **Settings → Connected agents**: Stripe can no longer create keys, and the keys it created stop working.
