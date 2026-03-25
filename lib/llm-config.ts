/**
 * Hook generation uses an OpenAI-compatible Chat Completions API.
 *
 * Whop’s `WHOP_API_KEY` is for Whop’s own APIs (users, webhooks, experiences, etc.).
 * It does **not** provide a general-purpose LLM endpoint for HookSmith.
 *
 * **Primary:** `OPENAI_API_KEY` (used whenever set, unless `LLM_PROVIDER=groq`).
 * **Optional:** `GROQ_API_KEY` for Groq’s OpenAI-compatible API — set `LLM_PROVIDER=groq`,
 * or use Groq only when `OPENAI_API_KEY` is unset.
 */
export type LlmProvider = "groq" | "openai";

export type ResolvedLlm = {
	provider: LlmProvider;
	apiKey: string;
	baseUrl: string;
	model: string;
};

const GROQ_DEFAULT_MODEL = "llama-3.3-70b-versatile";
const OPENAI_DEFAULT_MODEL = "gpt-4o-mini";

export function resolveLlmConfig(): ResolvedLlm | { error: string } {
	const explicit = process.env.LLM_PROVIDER?.trim().toLowerCase();

	if (explicit === "openai") {
		const apiKey = process.env.OPENAI_API_KEY?.trim();
		if (!apiKey) {
			return {
				error:
					"LLM_PROVIDER=openai but OPENAI_API_KEY is missing. Add your OpenAI key or set LLM_PROVIDER=groq with GROQ_API_KEY.",
			};
		}
		return {
			provider: "openai",
			apiKey,
			baseUrl: "https://api.openai.com/v1/chat/completions",
			model: process.env.OPENAI_MODEL?.trim() || OPENAI_DEFAULT_MODEL,
		};
	}

	if (explicit === "groq") {
		const apiKey = process.env.GROQ_API_KEY?.trim();
		if (!apiKey) {
			return {
				error:
					"LLM_PROVIDER=groq but GROQ_API_KEY is missing. Get a key at https://console.groq.com",
			};
		}
		return {
			provider: "groq",
			apiKey,
			baseUrl: "https://api.groq.com/openai/v1/chat/completions",
			model: process.env.GROQ_MODEL?.trim() || GROQ_DEFAULT_MODEL,
		};
	}

	const openaiKey = process.env.OPENAI_API_KEY?.trim();
	if (openaiKey) {
		return {
			provider: "openai",
			apiKey: openaiKey,
			baseUrl: "https://api.openai.com/v1/chat/completions",
			model: process.env.OPENAI_MODEL?.trim() || OPENAI_DEFAULT_MODEL,
		};
	}

	const groqKey = process.env.GROQ_API_KEY?.trim();
	if (groqKey) {
		return {
			provider: "groq",
			apiKey: groqKey,
			baseUrl: "https://api.groq.com/openai/v1/chat/completions",
			model: process.env.GROQ_MODEL?.trim() || GROQ_DEFAULT_MODEL,
		};
	}

	return {
		error:
			"No LLM key configured. Add OPENAI_API_KEY for HookSmith (or GROQ_API_KEY as an alternative). Whop’s API key cannot be used for text generation.",
	};
}
