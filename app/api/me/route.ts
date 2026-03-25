import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";

/**
 * Example JSON API that requires a valid Whop user session.
 * Call from the client with `fetch("/api/me")` while the app is embedded in Whop.
 */
export async function GET() {
	const { userId, appId, user } = await getAuthenticatedUser();
	return NextResponse.json({
		userId,
		appId,
		user: {
			id: user.id,
			username: user.username,
			name: user.name,
		},
	});
}
