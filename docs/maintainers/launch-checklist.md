# HireShelbySEO: your launch checklist

Everything here is a step only you can do: it needs your logins, your money or your decisions. Work top to bottom. The details behind each step are in [launch.md](./launch.md).

## Opening the hosted Docker service

The hosted Docker image starts with `PUBLIC_LAUNCH=false` and `HOSTED_MCP_ENABLED=false`. The first setting serves a coming-soon page and keeps application endpoints, including registration and webhooks, closed. Static assets and the Railway health check remain available. The second setting independently blocks the hosted MCP transport after launch. These switches have no effect on standalone password mode.

Test on an isolated environment first. Use separate storage, an auth URL matching the test host, a test email setup and sandbox billing. Set `PUBLIC_LAUNCH=true` there to run the checks below. Keep the production switch off until final legal pages, email, anti-bot checks, data access, billing and a backup restore have all been verified. Keep `HOSTED_MCP_ENABLED=false` until written approval covers your use of the data. Remove or hide remaining agent prompts before a dashboard-only launch.

When ready, change `PUBLIC_LAUNCH` to `true` in Railway and verify login, registration and webhook delivery. Returning it to `false` also stops existing users and webhook delivery. Reconcile missed events before reopening.

## Where things stand

- The app is live on Railway: service **`seo`** in your **`hireshelby`** project. Test it at https://seo-production-36d884da.up.railway.app.
- Every push to the `main` branch on GitHub redeploys it.
- Sign-up is email and password only. Google sign-in is off for now.
- Terms and Privacy pages exist, but they show placeholder drafts.
- **Keep registration closed until the legal pages, backups and bot protection are ready.** Adding Loops can enable registration even without Turnstile. Research needs step 5 and hosted credits need step 6.

## How to add a key on Railway

Most steps below end with "add these variables". Each time:

1. Open Railway → **hireshelby** project → **seo** service → **Variables**.
2. Click **New Variable**, paste the name and the value, and repeat for each one.
3. Click **Deploy** when Railway offers it. The app restarts, which takes about five minutes.

Add keys in Railway yourself. Don't paste secret keys into a chat.

---

## 1. Point your domain at the app (10 minutes)

- [ ] In Squarespace, go to **Domains → hireshelby.com → DNS → Custom records** and add these four records:

| Host                      | Type  | Data                                                                              |
| ------------------------- | ----- | --------------------------------------------------------------------------------- |
| `app.seo`                 | CNAME | `gqupqxdp.up.railway.app`                                                         |
| `_railway-verify.app.seo` | TXT   | `railway-verify=c790cf5a7140e68fafd9d2f811aa350d5fce8ff59efac928e14deda1077e897b` |
| `seo`                     | CNAME | `h2eudc0f.up.railway.app`                                                         |
| `_railway-verify.seo`     | TXT   | `railway-verify=48dd029bc5617a4ce5d371772d98ccc88668f74f9d8fc0ebb3351704df69334a` |

- [ ] Wait up to an hour. In Railway → **seo** → **Settings → Networking**, both domains should show as active with a certificate.
- [ ] Check that https://app.seo.hireshelby.com opens the coming-soon page before launch and that https://seo.hireshelby.com redirects to it.

Your email at hireshelby.com isn't affected.

## 2. Make `main` the default branch on GitHub (1 minute)

- [ ] On GitHub: **TayoAki/AISEOME → Settings → General → Default branch**. Click the switch icon, choose `main`, then **Update**.

## 3. Cloudflare Turnstile: stops bots signing up (10 minutes, free)

- [ ] Create a free Cloudflare account. You don't need to move your domain there.
- [ ] Go to **Turnstile → Add widget**. Use hostname `app.seo.hireshelby.com` and mode **Managed**.
- [ ] Add these variables on Railway:
  - `TURNSTILE_SITE_KEY`
  - `TURNSTILE_SECRET_KEY`

Before enabling registration, complete step 7, schedule backups for the seo-data volume and test restoring a copy in isolation.

## 4. Loops: sign-up and password emails (30–60 minutes)

- [ ] Create a Loops account (loops.so).
- [ ] Under **Settings → Domain**, add `hireshelby.com`. Loops gives you DNS records; add them in Squarespace the same way as step 1. Emails will come from `system@hireshelby.com`.
- [ ] Create four **transactional** emails in Loops. Each one has an ID:

| Email               | It must include                                                           | Railway variable for its ID               |
| ------------------- | ------------------------------------------------------------------------- | ----------------------------------------- |
| Verify your email   | `appName`, `confirmationUrl`                                              | `LOOPS_TRANSACTIONAL_VERIFY_EMAIL_ID`     |
| Reset your password | `appName`, `resetUrl`                                                     | `LOOPS_TRANSACTIONAL_RESET_PASSWORD_ID`   |
| Team invitation     | `appName`, `inviteUrl`, `organizationName`, `inviterName`, `inviterEmail` | `LOOPS_TRANSACTIONAL_INVITATION_ID`       |
| Account deletion    | `deletionDate`                                                            | `LOOPS_TRANSACTIONAL_ACCOUNT_DELETION_ID` |

- [ ] Add your Loops API key as `LOOPS_API_KEY`, plus the four IDs above.

Want to try sign-up before Loops is ready? Add `BYPASS_EMAIL_VERIFICATION` = `true`. **Remove it before you go live**, or anyone can sign up with someone else's email address.

## 5. DataForSEO: all the SEO data (15 minutes, $50 minimum)

- [ ] Sign up at dataforseo.com and add funds (the minimum top-up is $50).
- [ ] From **API Access**, copy your API login and password. On a Mac, open **Terminal** and run this, with your own login and password:

```bash
printf '%s' 'YOUR_LOGIN:YOUR_PASSWORD' | base64
```

- [ ] Add the result on Railway as `DATAFORSEO_API_KEY`.
- [ ] **Email DataForSEO before you sell access for AI agents (MCP).** Their terms allow a paid app built on their data, but they want a separate agreement for "MCP endpoints" and per-use resale. You can send this:

> Hi DataForSEO team, we're launching HireShelbySEO (seo.hireshelby.com), an SEO app built on your API under our account. Customers see keyword, SERP, backlink and audit results in our dashboards and reports. They can also connect their own AI assistants (Claude, ChatGPT) to our MCP server, which calls your API on their behalf and returns results, billed through prepaid credits. Your legal FAQ says MCP endpoints need a separate written agreement. Can you confirm whether our setup is allowed under the standard terms, or what agreement we need? Thanks.

## 6. Stripe and Autumn: taking payments (1–2 hours)

- [ ] **Stripe:** create an account with your business details.
- [ ] **Autumn** (useautumn.com) runs the plans and credits. Create an account and connect it to Stripe.
- [ ] In Autumn, create these **features** with exactly these IDs:

| Feature ID               | Type                    | Purpose                      |
| ------------------------ | ----------------------- | ---------------------------- |
| `managed_service_access` | on/off                  | every account, free and paid |
| `paid_plan`              | on/off                  | paid plans only              |
| `usage_credits`          | metered, resets monthly | monthly credits              |
| `topup_credits`          | metered, doesn't reset  | bought credits               |

- [ ] Then create these **products** with exactly these IDs:
  - A free plan, set as the default. It includes `managed_service_access` and a one-time $0.50 credit grant to match the app.
  - Monthly plans: `base-plan`, `pro-plan`, `agency-plan`.
  - Yearly plans, each at ten months' price: `base-plan-annual`, `pro-plan-annual`, `agency-plan-annual`.
  - One-off credit purchase: `credit-top-up`.
- [ ] In Autumn, add a webhook pointing at `https://app.seo.hireshelby.com/api/autumn/webhook`.
- [ ] Add these variables on Railway:
  - `AUTUMN_SECRET_KEY`
  - `AUTUMN_WEBHOOK_SECRET` (the webhook's signing secret)
- [ ] Do a test purchase in Stripe **test mode** first. Switch to live keys only when it works.

## 7. Legal pages (with a lawyer)

- [ ] Give your lawyer section 9 of [launch.md](./launch.md). It's the research on what your Terms and Privacy Policy must cover, with sources.
- [ ] When the final text is ready, either replace `web/content/legal/terms-and-conditions.md` and `web/content/legal/privacy.md` yourself, or send the text to Claude to do it. A push to `main` puts it live.
- [ ] Stripe needs these on the site before it approves payments: your business name and address, contact details, and refund and cancellation terms.

## 8. Decide before you sell

- [ ] **Prices.** The app still uses upstream's prices: $10/month base, plus 28% on data costs. Keep them, or tell Claude the new ones.
- [ ] **Promises.** The local plan cards omit Slack, setup help and priority support. Check the rest of the website and documentation for refund and service promises before publishing.
- [ ] **AI-agent (MCP) access.** Get written clearance or disable access and verify that the endpoint is unavailable before opening registration. Removing sales copy alone leaves the endpoint in place.

## 9. Test it end to end

- [ ] Sign up with a real email, verify it and sign in.
- [ ] Run a keyword search and a site audit.
- [ ] Buy a plan in test mode, then cancel.
- [ ] Invite a teammate.
- [ ] Reset your password.

## Later (optional)

- **Google sign-in and Search Console / Analytics:** needs Google's app review, about two weeks. The steps are in [launch.md](./launch.md), step 8.
- **A marketing homepage at seo.hireshelby.com:** right now that address just sends visitors to the app.
- **Logo artwork:** review the blue Shelby mark in the app and social card before publishing.
