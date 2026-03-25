import { NextResponse } from "next/server";
import {
	buildUsageSnapshot,
	getUsageCount,
	utcMonthKey,
} from "@/lib/hooksmith-usage-store";
import { resolveUsageSubject } from "@/lib/usage-subject";

export async function GET(request: Request) {
	try {
		const subject = await resolveUsageSubject(request);
		const monthKey = utcMonthKey();
		const used = await getUsageCount(subject, monthKey);
		return NextResponse.json(buildUsageSnapshot(used));
	} catch (e) {
		console.error("[HookSmith] usage GET", e);
		return NextResponse.json(
			{ error: "Could not load usage." },
			{ status: 500 },
		);
	}
}
