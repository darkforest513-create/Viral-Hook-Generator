import { NextResponse } from "next/server";
import { HOOKSMITH_SYSTEM_PROMPT } from "@/lib/hooksmith-system-prompt";
import type { HooksmithGenerateApiResponse, HooksmithGeneratePayload } from "@/lib/hooksmith-types";
import { resolveLlmConfig } from "@/lib/llm-config";
import {
	buildUsageSnapshot,
	HOOKSMITH_MONTHLY_LIMIT,
	getUsageCount,
	incrementUsage,
	utcMonthKey,
	formatResetLabel,
	nextResetDateUtc,
} from "@/lib/hooksmith-usage-store";
import { resolveUsageSubject } from "@/lib/usage-subject";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit-ip";
import { getNicheSystemAddendum, isValidHooksmithNiche, type HooksmithNicheId } from "@/lib/niche-presets";

const ALLOWED_STYLES = new Set(["HOW-TO", "OPINION", "LIST", "LIFESTYLE"]);
const ALLOWED_COUNTS = new Set([10, 20, 40]);
const VARIATION_COUNT = 5;

function isHooksmithGeneratePayload(
	parsed: unknown,
): parsed is HooksmithGeneratePayload {
	if (!parsed || typeof parsed !== "object") return false;
	const obj = parsed as { categories?: unknown };
	if (!Array.isArray(obj.categories)) return false;
	for (const cat of obj.categories) {
		if (
			!cat ||
			typeof (cat as { name?: unknown }).name !== "string" ||
			!Array.isArray((cat as { hooks?: unknown }).hooks) ||
			!((cat as { hooks?: unknown }).hooks as unknown[]).every(
				(h) => typeof h === "string",
			)
		) {
			return false;
		}
	}
	return true;
}

export async function POST(request: Request) {
	const ip = getClientIp(request);
	if (!checkRateLimit(ip)) {
		return NextResponse.json(
			{ error: "Too many requests. Try again in a minute." },
			{ status: 429 },
		);
	}

	const llm = resolveLlmConfig();
	if ("error" in llm) {
		return NextResponse.json({ error: llm.error }, { status: 500 });
	}

	const subject = await resolveUsageSubject(request);
	const monthKey = utcMonthKey();
	const usedBefore = await getUsageCount(subject, monthKey);
	if (usedBefore >= HOOKSMITH_MONTHLY_LIMIT) {
		const resetLabel = formatResetLabel(nextResetDateUtc());
		return NextResponse.json(
			{
				error: `You've used all your generations for this month. Resets on ${resetLabel}.`,
				code: "MONTHLY_LIMIT",
				resetLabel,
				usage: buildUsageSnapshot(usedBefore),
			},
			{ status: 429 },
		);
	}

	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
	}

	if (!body || typeof body !== "object") {
		return NextResponse.json({ error: "Invalid request." }, { status: 400 });
	}

	const {
		videoTopic,
		audience,
		proof,
		styles,
		count,
		niche,
	} = body as Record<string, unknown>;

	if (typeof videoTopic !== "string" || videoTopic.trim().length === 0) {
		return NextResponse.json({ error: "Topic is required." }, { status: 400 });
	}
	if (typeof audience !== "string" || audience.trim().length === 0) {
		return NextResponse.json({ error: "Audience is required." }, { status: 400 });
	}
	if (!Array.isArray(styles) || styles.length === 0) {
		return NextResponse.json(
			{ error: "Select at least one hook style." },
			{ status: 400 },
		);
	}
	for (const s of styles) {
		if (typeof s !== "string" || !ALLOWED_STYLES.has(s)) {
			return NextResponse.json({ error: "Invalid hook style." }, { status: 400 });
		}
	}
	if (styles.length > 4) {
		return NextResponse.json(
			{ error: "Too many styles selected." },
			{ status: 400 },
		);
	}
	if (typeof count !== "number" || !ALLOWED_COUNTS.has(count)) {
		return NextResponse.json({ error: "Invalid hook count." }, { status: 400 });
	}

	let nicheId: HooksmithNicheId = "General";
	if (typeof niche === "string") {
		const trimmed = niche.trim();
		if (trimmed.length > 0) {
			if (!isValidHooksmithNiche(trimmed)) {
				return NextResponse.json({ error: "Invalid niche." }, { status: 400 });
			}
			nicheId = trimmed;
		}
	}

	const proofText =
		typeof proof === "string" && proof.trim().length > 0
			? proof.trim()
			: "None provided — do not invent any.";

	const selectedCategories = styles as string[];

	const userMessage = `Write ${count} hooks for a short-form video.

TOPIC: ${videoTopic.trim()}

TARGET AUDIENCE: ${audience.trim()}

PROOF / CREDIBILITY (use only if provided): ${proofText}

CATEGORIES REQUESTED: ${selectedCategories.join(", ")}

Distribute hooks evenly across the requested categories. Return JSON only.`;

	const nicheAddendum = getNicheSystemAddendum(nicheId);

	const messages: Array<{ role: "system" | "user"; content: string }> = [
		{ role: "system", content: HOOKSMITH_SYSTEM_PROMPT },
		...(nicheAddendum ? [{ role: "system" as const, content: nicheAddendum }] : []),
		{ role: "user", content: userMessage },
	];

	let upstreamResponse: Response;
	try {
		upstreamResponse = await fetch(llm.baseUrl, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${llm.apiKey}`,
			},
			body: JSON.stringify({
				model: llm.model,
				messages,
				response_format: { type: "json_object" },
				max_tokens: 4096,
				n: VARIATION_COUNT,
			}),
		});
	} catch {
		return NextResponse.json(
			{ error: "Something went wrong, try again." },
			{ status: 502 },
		);
	}

	if (!upstreamResponse.ok) {
		const errText = await upstreamResponse.text();
		console.error(
			`[HookSmith] ${llm.provider} error:`,
			upstreamResponse.status,
			errText,
		);
		return NextResponse.json(
			{ error: "Something went wrong, try again." },
			{ status: 502 },
		);
	}

	let completion: {
		choices?: Array<{ message?: { content?: string | null } }>;
	};
	try {
		completion = await upstreamResponse.json();
	} catch {
		return NextResponse.json(
			{ error: "Something went wrong, try again." },
			{ status: 502 },
		);
	}

	const rawChoices = completion.choices ?? [];
	if (!Array.isArray(rawChoices) || rawChoices.length < VARIATION_COUNT) {
		return NextResponse.json(
			{ error: "Something went wrong, try again." },
			{ status: 502 },
		);
	}

	const variations: HooksmithGeneratePayload[] = [];
	for (let i = 0; i < VARIATION_COUNT; i++) {
		const rawContent = rawChoices[i]?.message?.content;
		if (!rawContent || typeof rawContent !== "string") {
			return NextResponse.json(
				{ error: "Something went wrong, try again." },
				{ status: 502 },
			);
		}
		let parsed: unknown;
		try {
			parsed = JSON.parse(rawContent) as HooksmithGeneratePayload;
		} catch {
			return NextResponse.json(
				{ error: "Something went wrong, try again." },
				{ status: 502 },
			);
		}
		if (!isHooksmithGeneratePayload(parsed)) {
			return NextResponse.json(
				{ error: "Something went wrong, try again." },
				{ status: 502 },
			);
		}
		variations.push(parsed);
	}

	const usedAfter = await incrementUsage(subject, monthKey);
	const usage = buildUsageSnapshot(usedAfter);

	return NextResponse.json({
		variations,
		usage,
	} satisfies HooksmithGenerateApiResponse);
}
