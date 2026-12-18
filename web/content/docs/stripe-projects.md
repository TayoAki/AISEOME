---
title: "Add YourBrand with Stripe Projects"
description: "Create a YourBrand account and API key from the terminal with Stripe Projects."
---

[Stripe Projects](https://projects.dev) sets up developer services from the Stripe CLI and writes their credentials to your `.env`. YourBrand is available as `yourbrand/api`.

```bash
stripe projects add yourbrand/api
```

The command:

- creates a YourBrand account for your Stripe account's email, or links your existing YourBrand account with that email. Stripe must have verified the email first.
- creates an API key in that account
- writes `YOURBRAND_API_KEY` and `YOURBRAND_API_MCP_URL` to your `.env`

Run `stripe projects env` to see the exact variable names in your project. Adding YourBrand accepts YourBrand's [Terms](/terms-and-conditions) and [Privacy Policy](/privacy).

## Connect your agent

Use the key with the hosted MCP server, `https://app.yourbrand.example/mcp`. For Claude Code:

```bash
claude mcp add --transport http yourbrand https://app.yourbrand.example/mcp --header "Authorization: Bearer $YOURBRAND_API_KEY"
```

For Codex CLI:

```bash
codex mcp add yourbrand --url https://app.yourbrand.example/mcp --bearer-token-env-var YOURBRAND_API_KEY
```

Other clients are covered in [Connect with an API key](/docs/mcp#connect-with-an-api-key).

## Sign in to the dashboard

```bash
stripe projects open yourbrand
```

This opens a page that shows which account you are signing in to. Click **Continue** to sign in. The link works once and expires after ten minutes. Accounts created through Stripe Projects have no password; you can also sign in with Google using the same email, or set a password with **Forgot password**.

## Credits and plans

New accounts start with the same free credits as any YourBrand sign-up. Plans and credit top-ups are billed by YourBrand on the [billing page](https://app.yourbrand.example/billing), not through Stripe Projects. See [pricing](/pricing).

## Rotate or remove the key

```bash
stripe projects rotate yourbrand/api
stripe projects remove yourbrand/api
```

Rotating replaces the key, and the old one stops working straight away. Removing revokes the key but keeps your YourBrand account, projects and credits. The key is also listed under **Settings → API keys** in YourBrand. To cut Stripe off entirely, disconnect **Stripe Projects** under **Settings → Connected agents**: Stripe can no longer create keys, and the keys it created stop working.
