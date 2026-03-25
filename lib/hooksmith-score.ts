const EMOTIONAL_TRIGGER_WORDS = [
	"honest",
	"confession",
	"regret",
	"fear",
	"scared",
	"stuck",
	"failed",
	"failure",
	"fail",
	"tired",
	"burnout",
	"overwhelmed",
	"nobody",
	"real",
	"finally",
	"mistake",
	"trap",
	"worst",
	"cringe",
	"hot",
	"unfair",
	"pressure",
	"anxious",
] as const;

const CURIOSITY_GAP_PHRASES = [
	"why",
	"how",
	"secret",
	"the reason",
	"this is why",
	"you think",
	"but actually",
	"but here's",
	"but the real",
	"the truth",
	"nobody tells you",
	"nobody wants to say",
	"here's what",
	"here's the",
	"the only video",
	"three signs",
	"signs you're",
	"watch this",
	"i thought",
	"i wish",
	"i stopped",
] as const;

const PATTERN_INTERRUPT_PHRASES = [
	"hot take",
	"unpopular opinion",
	"nobody tells you",
	"nobody wants to say",
	"stop doing",
	"stop trying",
	"if you're still doing",
	"if you still",
	"you're not bad",
	"three signs",
	"the reason you keep",
	"i thought",
	"but actually",
	"i wish i knew",
] as const;

function clamp(n: number, min: number, max: number): number {
	return Math.max(min, Math.min(max, n));
}

function includesAny(haystack: string, needles: readonly string[]): boolean[] {
	const lower = haystack.toLowerCase();
	return needles.map((n) => lower.includes(n));
}

/**
 * Deterministic 1-100 virality score.
 * Heuristic weights are based on the factors you specified.
 *
 * No extra AI calls; scores are computed instantly in the browser.
 */
export function viralityScore(text: string): number {
	const trimmed = text.trim();
	if (!trimmed) return 1;

	const lower = trimmed.toLowerCase();
	const words = trimmed.split(/\s+/).filter(Boolean);
	const wordCount = words.length;

	// Brevity: short, spoken-feeling lines.
	let brevity = 0;
	if (wordCount <= 10) brevity = 20;
	else if (wordCount <= 14) brevity = 18;
	else if (wordCount <= 18) brevity = 16;
	else if (wordCount <= 24) brevity = 12;
	else if (wordCount <= 30) brevity = 7;
	else brevity = 3;

	// Emotional triggers: signals that create immediate resonance.
	const emotionalHits = includesAny(lower, EMOTIONAL_TRIGGER_WORDS).filter(
		Boolean,
	).length;
	const emotional = clamp(Math.round(emotionalHits * 2.2), 0, 20);

	// Curiosity gap: keywords/phrases that promise an answer or reveal.
	const curiosityHits = includesAny(lower, CURIOSITY_GAP_PHRASES).filter(
		Boolean,
	).length;
	const curiosity = clamp(Math.round(curiosityHits * 2.8), 0, 20);

	// Specificity: numbers, time windows, or platform-specific anchors.
	let specificity = 0;
	if (/\d/.test(lower)) specificity += 14;
	if (/\b(\d+)\s*(day|days|week|weeks|month|months|year|years)\b/i.test(lower)) {
		specificity += 8;
	}
	if (/\b(tiktok|reels|instagram|shorts)\b/.test(lower)) specificity += 6;
	if (/:/.test(trimmed) || /—|-/.test(trimmed)) specificity += 3;
	specificity = clamp(specificity, 0, 20);

	// Pattern interrupt: “Hook-y” framing that changes the viewer’s expectations.
	const piHits = includesAny(lower, PATTERN_INTERRUPT_PHRASES).filter(
		Boolean,
	).length;
	let patternInterrupt = clamp(Math.round(piHits * 3.2), 0, 20);

	// Extra boost if the hook starts with a strong framing.
	if (
		/^(hot take|unpopular opinion|nobody tells you|stop doing|if you're still doing|if you still|three signs|the reason you keep|i thought|i wish|i stopped)/i.test(
			trimmed,
		)
	) {
		patternInterrupt = clamp(patternInterrupt + 6, 0, 20);
	}

	const total = emotional + curiosity + specificity + brevity + patternInterrupt;
	return clamp(Math.round(total), 1, 100);
}

