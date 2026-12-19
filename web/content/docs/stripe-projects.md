---
title: "Add HireShelbySEO with Stripe Projects"
description: "Create a HireShelbySEO account and API key from the terminal with Stripe Projects."
---

[Stripe Projects](https://projects.dev) sets up developer services from the Stripe CLI and writes their credentials to your `.env`. HireShelbySEO is available as `hireshelbyseo/api`.

```bash
stripe projects add hireshelbyseo/api
```

The command:

- creates a HireShelbySEO account for your Stripe account's email, or links your existing HireShelbySEO account with that email. Stripe must have verified the email first.
- creates an API key in that account
- writes `HIRESHELBYSEO_API_KEY` and `HIRESHELBYSEO_API_MCP_URL` to your `.env`

Run `stripe projects env` to see the exact variable names in your project. Adding HireShelbySEO accepts HireShelbySEO's [Terms](/terms-and-conditions) and [Privacy Policy](/privacy).

## Connect your agent

Use the key with the hosted MCP server, `https://app.seo.hireshelby.com/mcp`. For Claude Code:

```bash
claude mcp add --transport http hireshelbyseo https://app.seo.hireshelby.com/mcp --header "Authorization: Bearer $HIRESHELBYSEO_API_KEY"
```

For Codex CLI:

```bash
codex mcp add hireshelbyseo --url https://app.seo.hireshelby.com/mcp --bearer-token-env-var HIRESHELBYSEO_API_KEY
```

Other clients are covered in [Connect with an API key](/docs/mcp#connect-with-an-api-key).

## Sign in to the dashboard

```bash
stripe projects open hireshelbyseo
```

This opens a page that shows which account you are signing in to. Click **Continue** to sign in. The link works once and expires after ten minutes. Accounts created through Stripe Projects have no password; you can also sign in with Google using the same email, or set a password with **Forgot password**.

## Credits and plans

New accounts start with the same free credits as any HireShelbySEO sign-up. Plans and credit top-ups are billed by HireShelbySEO on the [billing page](https://app.seo.hireshelby.com/billing), not through Stripe Projects. See [pricing](/pricing).

## Rotate or remove the key

```bash
stripe projects rotate hireshelbyseo/api
stripe projects remove hireshelbyseo/api
```

Rotating replaces the key, and the old one stops working straight away. Removing revokes the key but keeps your HireShelbySEO account, projects and credits. The key is also listed under **Settings → API keys** in HireShelbySEO. To cut Stripe off entirely, disconnect **Stripe Projects** under **Settings → Connected agents**: Stripe can no longer create keys, and the keys it created stop working.
