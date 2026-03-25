export type HooksmithCategory = {
	name: string;
	hooks: string[];
};

export type HooksmithGeneratePayload = {
	categories: HooksmithCategory[];
};

export type HooksmithUsageSnapshot = {
	used: number;
	limit: number;
	remaining: number;
	resetLabel: string;
};

export type HooksmithVariationsResponse = {
	variations: HooksmithGeneratePayload[];
	usage: HooksmithUsageSnapshot;
};

/** Successful POST /api/generate JSON body (with variations). */
export type HooksmithGenerateApiResponse = HooksmithVariationsResponse;

/** Single generation payload (one set of hooks). */
export type HooksmithSingleResponse = HooksmithGeneratePayload;
