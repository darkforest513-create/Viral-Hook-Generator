import { Whop } from "@whop/sdk";

/**
 * Single shared SDK client for server-side code: verifying users, calling the API,
 * and unwrapping webhooks. Configure secrets in `.env.local` (see `.env.example`).
 *
 * Lazily constructed so `next build` can run without Whop env vars; real requests
 * still require a valid `WHOP_API_KEY`.
 */
let _client: Whop | undefined;

export function getWhopClient(): Whop {
	if (!_client) {
		_client = new Whop({
			appID: process.env.NEXT_PUBLIC_WHOP_APP_ID,
			apiKey: process.env.WHOP_API_KEY,
			webhookKey: btoa(process.env.WHOP_WEBHOOK_SECRET || ""),
		});
	}
	return _client;
}
