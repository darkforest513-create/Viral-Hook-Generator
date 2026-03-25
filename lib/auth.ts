import { headers } from "next/headers";
import { getWhopClient } from "@/lib/whop-sdk";

/**
 * Whop embeds your app in an iframe and sends a signed user token on each request.
 * This helper verifies that token with the Whop SDK, then loads the user profile.
 *
 * Use this in Server Components and Route Handlers for routes that should only run
 * for logged-in Whop users (e.g. `/experiences/...`, `/dashboard/...`).
 */
export async function getAuthenticatedUser() {
	const whop = getWhopClient();
	const headerList = await headers();
	const { userId, appId } = await whop.verifyUserToken(headerList);
	const user = await whop.users.retrieve(userId);
	return { userId, appId, user };
}
