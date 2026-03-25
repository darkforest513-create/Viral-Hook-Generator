export const HOOKSMITH_NICHES = [
	{ id: "General", label: "General" },
	{ id: "Fitness", label: "Fitness" },
	{ id: "Finance", label: "Finance" },
	{ id: "Beauty", label: "Beauty" },
	{ id: "Comedy", label: "Comedy" },
	{ id: "Food", label: "Food" },
	{ id: "Tech", label: "Tech" },
	{ id: "Travel", label: "Travel" },
	{ id: "Motivation", label: "Motivation" },
	{ id: "Fashion", label: "Fashion" },
	{ id: "Gaming", label: "Gaming" },
] as const;

export type HooksmithNicheId = (typeof HOOKSMITH_NICHES)[number]["id"];

const ALL_NICHE_IDS: Set<string> = new Set(
	HOOKSMITH_NICHES.map((n) => n.id),
);

export function isValidHooksmithNiche(niche: string): niche is HooksmithNicheId {
	return ALL_NICHE_IDS.has(niche);
}

/** Extra system instructions appended after the base prompt (without changing it). */
export function getNicheSystemAddendum(niche: HooksmithNicheId): string | null {
	if (niche === "General") return null;

	const common = `Tailor the hooks to the selected niche. Use niche-appropriate language and a tone that feels native to creators in ${niche}. Do not invent proof or outcomes. Only use details the user provided (topic, audience, optional proof). When useful, you may infer likely pains/desires from the niche context, but keep claims grounded and non-specific when the user didn't provide details.`;

	switch (niche) {
		case "Fitness":
			return `${common}\n\nFitness style: emphasize training habits, consistency, form/technique, progression, and realistic expectations. Avoid medical advice or guaranteed results.`;
		case "Finance":
			return `${common}\n\nFinance style: emphasize budgeting, saving, investing basics, avoiding common money mistakes, and practical decision-making. Avoid promising returns or regulated financial advice.`;
		case "Beauty":
			return `${common}\n\nBeauty style: emphasize skincare/makeup routines, product types, application habits, and everyday confidence. Avoid making medical/certification claims.`;
		case "Comedy":
			return `${common}\n\nComedy style: hook with relatable tension and a punchline-ready setup/twist. Avoid cruelty or offensive content. Keep it conversational.`;
		case "Food":
			return `${common}\n\nFood style: emphasize cravings, prep/effort, ingredient awareness, and “this is the move” energy. Avoid health/medical claims.`;
		case "Tech":
			return `${common}\n\nTech style: emphasize tools/workflows, developer habit-building, practicality, and common mistakes. Avoid making unrealistic promises or false benchmarks.`;
		case "Travel":
			return `${common}\n\nTravel style: emphasize planning, packing, time-saving tips, and common traveler frustrations. Avoid promises that imply specific outcomes.`;
		case "Motivation":
			return `${common}\n\nMotivation style: write emotionally precise, “feel understood” hooks. Focus on routines, setbacks, and momentum—without fake guru vibes.`;
		case "Fashion":
			return `${common}\n\nFashion style: emphasize outfits, fit, styling choices, thrift/wardrobe habits, and “what to wear” identity energy. Avoid unrealistic before/after claims.`;
		case "Gaming":
			return `${common}\n\nGaming style: emphasize ranks/patch dynamics, meta awareness, queue/lobby realities, and common player mistakes. Avoid fake stats or guaranteed wins.`;
		default:
			return common;
	}
}

