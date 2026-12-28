# Launch HireShelbySEO

The short version, as a checklist of your own steps: [launch-checklist.md](./launch-checklist.md). This page has the details.

The hosted service runs on Railway as one container, at `app.seo.hireshelby.com`, with `seo.hireshelby.com` redirecting to it until a website is served there. Sign-up is email and password; Google sign-in and the Search Console and Analytics connections stay off until Google has verified the app (step 8).

Work through the steps in order. Each account gives you values to set as variables on the Railway service (**Railway → `hireshelby` project → `seo` service → Variables**). Saving variables redeploys the service; the container rebuilds the app on start, so allow about five minutes.

## Opening the hosted Docker service

The hosted Docker image starts with `PUBLIC_LAUNCH=false` and `HOSTED_MCP_ENABLED=false`. The first setting serves a coming-soon page and keeps application endpoints, including registration and webhooks, closed. Static assets and the Railway health check remain available. The second setting independently blocks the hosted MCP transport after launch. These switches have no effect on standalone password mode.

Test on an isolated environment first. Use separate storage, an auth URL matching the test host, a test email setup and sandbox billing. Set `PUBLIC_LAUNCH=true` there to run the checks below. Keep the production switch off until final legal pages, email, anti-bot checks, data access, billing and a backup restore have all been verified. Keep `HOSTED_MCP_ENABLED=false` until written approval covers your use of the data. Remove or hide remaining agent prompts before a dashboard-only launch.

When ready, change `PUBLIC_LAUNCH` to `true` in Railway and verify login, registration and webhook delivery. Returning it to `false` also stops existing users and webhook delivery. Reconcile missed events before reopening.

## 1. The Railway service

| Item                    | Value                                                                                                                                                                                                                                                                                                                                                                   |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Service                 | `seo` in the `hireshelby` project, deployed from the `main` branch of `TayoAki/AISEOME` with `deploy/docker/Dockerfile`. Every push to `main` redeploys it                                                                                                                                                                                                              |
| Test address            | https://seo-production-36d884da.up.railway.app (sign-in works only on `app.seo.hireshelby.com`)                                                                                                                                                                                                                                                                         |
| Health check            | `/api/health`, 15-minute timeout to cover the build on start                                                                                                                                                                                                                                                                                                            |
| Data                    | SQLite and app state on the volume `seo-data`, mounted at `/app/.wrangler`. Turn on backups for it in its Railway settings if your plan offers them                                                                                                                                                                                                                     |
| Variables set at deploy | `AUTH_MODE=hosted`, `CLOUDFLARE_INCLUDE_PROCESS_ENV=true` (passes Railway's variables to the app), `PORT=3001`, `BETTER_AUTH_URL=https://app.seo.hireshelby.com`, `BETTER_AUTH_SECRET`, `CRAWLER_ACCESS_SECRET`, `ALLOWED_HOST`, `REDIRECT_HOSTS=seo.hireshelby.com`, `VITE_SHOW_DEVTOOLS=false`, `VITE_HIRESHELBYSEO_LEGACY_DOCKER=false` (hides the self-host notice) |

`ALLOWED_HOST` must keep `healthcheck.railway.app`: Railway's health check uses that hostname, and without it the app refuses the check and the deploy never goes live.

Configure Turnstile before enabling Loops. With both Turnstile keys absent, hosted auth can accept sign-ups without a bot check once email is configured. DataForSEO powers the research tools.

## 2. DNS at Squarespace

In Squarespace: **Domains → hireshelby.com → DNS → Custom records**, add these four records:

| Host                      | Type  | Data                                                                              |
| ------------------------- | ----- | --------------------------------------------------------------------------------- |
| `app.seo`                 | CNAME | `gqupqxdp.up.railway.app`                                                         |
| `_railway-verify.app.seo` | TXT   | `railway-verify=c790cf5a7140e68fafd9d2f811aa350d5fce8ff59efac928e14deda1077e897b` |
| `seo`                     | CNAME | `h2eudc0f.up.railway.app`                                                         |
| `_railway-verify.seo`     | TXT   | `railway-verify=48dd029bc5617a4ce5d371772d98ccc88668f74f9d8fc0ebb3351704df69334a` |

Railway issues the HTTPS certificates once the records resolve, usually within an hour (Railway → `seo` → Settings → Networking shows the status). Your existing mail records (MX) are unaffected.

## 3. Cloudflare Turnstile (recommended before opening sign-up)

Free; no need to move DNS to Cloudflare.

1. Create a Cloudflare account, then **Turnstile → Add widget**, hostname `app.seo.hireshelby.com`, mode **Managed**.
2. Set on Railway: `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`.

## 4. Loops (sign-up and password emails, required)

1. Create a Loops account. Under **Settings → Domain**, add `hireshelby.com` and enter the DNS records Loops gives you at Squarespace. Loops sends from `system@hireshelby.com`.
2. Create these **transactional** emails. Each uses the data variables listed (exact names are in `src/server/email/loops.ts`):

| Email            | Railway variable                          | Data variables                                                            |
| ---------------- | ----------------------------------------- | ------------------------------------------------------------------------- |
| Verify email     | `LOOPS_TRANSACTIONAL_VERIFY_EMAIL_ID`     | `appName`, `confirmationUrl`                                              |
| Reset password   | `LOOPS_TRANSACTIONAL_RESET_PASSWORD_ID`   | `appName`, `resetUrl`                                                     |
| Team invitation  | `LOOPS_TRANSACTIONAL_INVITATION_ID`       | `appName`, `inviteUrl`, `organizationName`, `inviterName`, `inviterEmail` |
| Account deletion | `LOOPS_TRANSACTIONAL_ACCOUNT_DELETION_ID` | `deletionDate`                                                            |

3. Set `LOOPS_API_KEY` and the template IDs on Railway. Optional: `LOOPS_PRODUCT_UPDATES_LIST_ID` for a newsletter list.

To test sign-up before Loops is ready, set `BYPASS_EMAIL_VERIFICATION=true`; remove it before launch, or anyone can sign up with someone else's address.

## 5. DataForSEO (all SEO data, required)

1. Sign up at dataforseo.com and add funds (minimum top-up $50).
2. From **API Access**, take your login and password and encode them: `printf '%s' 'LOGIN:PASSWORD' | base64`. Set the result as `DATAFORSEO_API_KEY`.
3. **Before selling MCP access, read step 9.** DataForSEO's terms allow a paid app built on its data but name MCP endpoints and per-query resale as needing a separate written agreement.

## 6. Stripe and Autumn (payments, required to sell)

1. **Stripe:** create an account with the business details. Before Stripe activates payments, the website must show what you sell with prices, contact details, a refund and cancellation policy, terms and a privacy policy, reachable without signing in (step 9).
2. **Autumn** (useautumn.com) runs the plans and credits on top of Stripe. Connect it to Stripe, then create these features and products. The IDs must match exactly (`src/shared/billing.ts`); `docs/maintainers/specs/0002-hosted-dataforseo-metering-with-autumn.md` explains how credits are metered.

| Kind              | ID                                                          | Notes                                               |
| ----------------- | ----------------------------------------------------------- | --------------------------------------------------- |
| Feature (boolean) | `managed_service_access`                                    | In the free default plan and every paid plan        |
| Feature (boolean) | `paid_plan`                                                 | In every paid plan                                  |
| Feature (metered) | `usage_credits`                                             | Monthly credits, reset each month                   |
| Feature (metered) | `topup_credits`                                             | Prepaid credits that don't expire monthly           |
| Product (default) | free plan                                                   | Grants `managed_service_access` and $0.50 once      |
| Products          | `base-plan`, `pro-plan`, `agency-plan`                      | Monthly. Pro grants 20% more credits than its price |
| Products          | `base-plan-annual`, `pro-plan-annual`, `agency-plan-annual` | Ten months' price, credits refill monthly           |
| Product (add-on)  | `credit-top-up`                                             | One-off credit purchase                             |

3. Set `AUTUMN_SECRET_KEY` on Railway. Add a webhook in Autumn pointing at `https://app.seo.hireshelby.com/api/autumn/webhook` and set its signing secret as `AUTUMN_WEBHOOK_SECRET` (check the path against `src/server/billing/autumn-webhook.ts`).
4. Prices: the website and `src/client/features/billing/subscribe-tiers.ts` say $100/year base, $300 pro, $1,000 max (and $10/month base). Match Autumn to whatever you decide and update those files to agree.

Test the whole flow in Stripe test mode first, then switch keys.

## 7. Optional services

| Service     | Variables                            | What it adds                                                                              |
| ----------- | ------------------------------------ | ----------------------------------------------------------------------------------------- |
| OpenRouter  | `OPENROUTER_API_KEY`                 | AI features (prompt research, reports). Pick providers that don't train on or retain data |
| PostHog     | `POSTHOG_PUBLIC_KEY`, `POSTHOG_HOST` | Product analytics and session replay. Ask EU and UK visitors for consent first            |
| Context.dev | `CONTEXT_API_KEY`                    | JavaScript rendering in site audits, web research tools                                   |

## 8. Google sign-in and Search Console / Analytics (later)

Off until `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set; with them, "Continue with Google" appears and customers can connect Search Console and Analytics. Before setting them:

1. Verify `hireshelby.com` in Google Search Console and add it as an authorized domain on the OAuth consent screen.
2. Publish a public homepage that describes the product (Google rejects a bare sign-in page), plus the privacy policy and terms, on the same domain.
3. The privacy policy needs a Google data section: what is read (Search Console queries and pages, Analytics reports, email), how it's used, who receives it (hosting, OpenRouter and its model providers, the customer's own AI agent), encryption, retention and deletion, no ads, sale or AI-model training, and this sentence: "HireShelbySEO's use of information received from Google APIs will adhere to Google API Services User Data Policy, including the Limited Use requirements."
4. Request only `webmasters.readonly`, `analytics.readonly`, `openid` and email. Neither data scope is restricted, so no security assessment; expect brand verification (2–3 business days) and sensitive-scope verification (about 10 business days) with a demo video and a reason for each scope.
5. Until verified, Google allows 100 users over the project's lifetime and shows a warning screen.

Sources: https://developers.google.com/terms/api-services-user-data-policy, https://support.google.com/cloud/answer/13464321, https://support.google.com/cloud/answer/13463817 (accessed 2026-12-18).

## 9. Legal, before taking payments

This summarizes research from 2026-12-18. It is a briefing for your lawyer, not legal advice.

**DataForSEO.** Its legal FAQ says "Nothing in the Terms of Service conditions use on the product being free or non-commercial", and dashboards and reports shown "to the client's own paying users" are fine. But it requires a separate written agreement for data passed on "as an untransformed standalone feed … or raw API service", naming "MCP endpoints" and "per-query wallet resale models", and treats exports "designed to deliver raw or near-raw API responses" as a breach. This product's MCP tools return provider rows in full and are paid per credit, so **email DataForSEO, describe the MCP server and credits, and get their answer in writing before selling MCP access.** No attribution is required; no published reseller program exists (only an affiliate program); the contract is with DataForSEO OÜ (Estonia) and the terms state no governing law. You indemnify them for misuse of search-engine data, so pass that restriction on to your customers in your terms. Sources: https://dataforseo.com/terms-of-service, https://dataforseo.com/help-center/quick-answers-to-frequently-asked-legal-questions.

**Privacy policy** must cover: who you are and how to contact you; what you collect (accounts, team invitations, API keys, billing through Stripe and Autumn, saved reports, free-tool inputs and IP addresses, logs, analytics and session replay, prompts sent to OpenRouter); purposes and legal bases; every processor with its location (Railway, Stripe, Autumn, Loops, DataForSEO, OpenRouter, PostHog, Cloudflare Turnstile); retention; transfers out of the EU and UK; people's rights and how to use them; how changes are announced; an effective date; Do Not Track. California's CalOPPA applies to any site with Californian visitors; the CCPA applies only above about $26.6M revenue or 100,000 consumers. Serving EU subscribers likely needs an EU representative (GDPR Art. 27) and a data processing agreement for business customers.

**Terms** must cover: auto-renewal disclosed before payment with express consent, cancellation as easy as sign-up (California's law also wants a cancel button, annual reminders for annual plans and 7–30 days' notice of price changes); credits (what they buy, expiry, no cash value, refunds) and opt-in auto top-up; acceptable use (no reselling data, no scraping the free tools, rate limits, the DataForSEO pass-through); third-party data as is, no affiliation with Google; AI output may be wrong; customers answer for their API keys and agents; public share links; ownership; the MIT license notice for the code; warranty disclaimer and liability cap; termination and data export; governing law (your state). Register a DMCA agent ($6) if customers can publish content.

**Stripe** requires on the site: business name, what you sell with prices and currency, customer-service contact, refund and cancellation policy, terms and privacy policy, business address, HTTPS, all reachable without signing in.

**Where the text lives:** `web/content/legal/terms-and-conditions.md` and `web/content/legal/privacy.md`. The app serves them at `/terms-and-conditions` and `/privacy` (the sign-up page links there), and the website uses the same files. Replace the drafts with the final text and push to `main`; Railway redeploys.

**Routes:** Common Paper's free Terms of Service and DPA (business customers only) and a Termly privacy policy (from about $10/month) as drafts, then a flat-fee lawyer review (published examples $2,000–$4,000) of the DataForSEO pass-through, credits, cancellation rules and session-replay consent.

## 10. Before announcing

- Sign up, verify email, subscribe (test mode, then live), run keyword research and a site audit, invite a teammate, cancel.
- Make `main` the default branch on GitHub (Settings → General).
- Point `seo.hireshelby.com` at a real homepage when there is one: deploy the website in `web/` (built for Cloudflare Workers), then remove `seo.hireshelby.com` from `REDIRECT_HOSTS` and `ALLOWED_HOST`.

## Running on Railway

The container runs the app in Miniflare, Cloudflare's local runtime, with its data in SQLite files on the volume. It is one instance; it can't scale out, and a redeploy restarts it with a rebuild. That suits launch-scale traffic. To scale, move to Cloudflare Workers with `docs/maintainers/production-deployment.md`, which also covers the website.
