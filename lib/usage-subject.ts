import { headers } from "next/headers";
import { getWhopClient } from "@/lib/whop-sdk";
import { getClientIp } from "@/lib/rate-limit-ip";

/**
 * Prefer Whop user id when the request includes a valid iframe token; otherwise
 * fall back to client IP (e.g. opening `/` outside Whop).
 */
export async function resolveUsageSubject(request: Request): Promise<string> {
	try {
		const headerList = await headers();
		const whop = getWhopClient();
		const { userId } = await whop.verifyUserToken(headerList);
		return `user:${userId}`;
	} catch {
		return `ip:${getClientIp(request)}`;
	}
}
