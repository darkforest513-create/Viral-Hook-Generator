const WINDOW_MS = 60_000;
const MAX_REQUESTS = 10;

const buckets = new Map<string, number[]>();

function pruneOldEntries(ip: string, now: number): void {
	const timestamps = buckets.get(ip);
	if (!timestamps) return;
	const recent = timestamps.filter((t) => now - t < WINDOW_MS);
	if (recent.length === 0) {
		buckets.delete(ip);
	} else {
		buckets.set(ip, recent);
	}
}

export function getClientIp(request: Request): string {
	const forwarded = request.headers.get("x-forwarded-for");
	if (forwarded) {
		const first = forwarded.split(",")[0]?.trim();
		if (first) return first;
	}
	const real = request.headers.get("x-real-ip");
	if (real) return real.trim();
	return "unknown";
}

/** Returns true if the request is allowed, false if rate limited. */
export function checkRateLimit(ip: string): boolean {
	const now = Date.now();
	pruneOldEntries(ip, now);
	const timestamps = buckets.get(ip) ?? [];
	if (timestamps.length >= MAX_REQUESTS) {
		return false;
	}
	timestamps.push(now);
	buckets.set(ip, timestamps);
	return true;
}
