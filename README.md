This is a template for a Whop app built with Next.js ([official template](https://github.com/whopio/whop-nextjs-app-template)). Fork it or copy it and keep the parts you need.

# Whop Next.js app template

## Quick start

1. **Install dependencies**

   ```bash
   pnpm install
   ```

2. **Environment variables**

   Copy `.env.example` to `.env.local` and paste your values from the [Whop developer dashboard](https://whop.com/dashboard/developer/) (API keys, app ID, webhook secret). The file comments explain each variable. Never commit `.env.local`.

3. **Configure app URLs in Whop**

   Create an app in the dashboard, then under **Hosting** set:

   - **Base URL** — domain you deploy to (or `http://localhost:3000` for local dev with the proxy).
   - **App path** — `/experiences/[experienceId]`
   - **Dashboard path** — `/dashboard/[companyId]`
   - **Discover path** — `/discover`

4. **Install the app on a Whop**

   Open a Whop in the **same org** as the app, go to **Tools**, and add your app.

5. **Run locally**

   ```bash
   pnpm dev
   ```

   In the embedded Whop UI, use the translucent **settings** icon (top right) → **localhost** → port **3000**.

## Authentication (Whop SDK)

- **`@whop/react`** — `<WhopApp>` in `app/layout.tsx` wires the iframe SDK for the client.
- **`lib/whop-sdk.ts`** — server-side `Whop` client (API key, app ID, webhooks).
- **`lib/auth.ts`** — `getAuthenticatedUser()` verifies the request with `verifyUserToken`, then loads the user. Use this on any server page or API route that should only run for signed-in Whop users.
- **Example API** — `GET /api/me` returns the current user as JSON (same auth as the experience and dashboard pages).

Public marketing pages (e.g. `/`, `/disc`) do not require a Whop session; embedded routes under `/experiences/...` and `/dashboard/...` do.

## Deploying

1. Push this project to GitHub.

2. Import it in [Vercel](https://vercel.com/new) and add the same variables as in `.env.local` (use Vercel’s **Environment Variables** UI).

3. Update **Base URL** and webhook callback URLs in the Whop dashboard if your production domain changed.

## Troubleshooting

**App not loading properly?** Make sure to set the "App path" in your Whop developer dashboard. The placeholder text in the UI does not mean it's set - you must explicitly enter `/experiences/[experienceId]` (or your chosen path name)
a

**Env vars missing?** Copy `.env.example` → `.env.local` and paste real values from the developer dashboard.

More help: [Whop developer docs](https://docs.whop.com/introduction).
