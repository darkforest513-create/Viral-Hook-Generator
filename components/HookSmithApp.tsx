"use client";

import { HookCard } from "@/components/HookCard";
import { CountToggle } from "@/components/CountToggle";
import { LoadingState } from "@/components/LoadingState";
import { PillSelector } from "@/components/PillSelector";
import {
	HOOKSMITH_NICHES,
	type HooksmithNicheId,
} from "@/lib/niche-presets";
import { viralityScore } from "@/lib/hooksmith-score";
import type {
	HooksmithGeneratePayload,
	HooksmithUsageSnapshot,
} from "@/lib/hooksmith-types";
import { useCallback, useEffect, useMemo, useState } from "react";

const DEFAULT_STYLES = ["HOW-TO", "OPINION", "LIST", "LIFESTYLE"] as const;

const CATEGORY_HEADINGS: Record<string, string> = {
	"HOW-TO": "How-To",
	OPINION: "Opinion",
	LIST: "List",
	LIFESTYLE: "Lifestyle",
};

export function HookSmithApp() {
	const [videoTopic, setVideoTopic] = useState("");
	const [audience, setAudience] = useState("");
	const [proof, setProof] = useState("");
	const [styles, setStyles] = useState<string[]>([...DEFAULT_STYLES]);
	const [count, setCount] = useState<10 | 20 | 40>(20);
	const [niche, setNiche] = useState<HooksmithNicheId>("General");

	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [variations, setVariations] = useState<
		HooksmithGeneratePayload[] | null
	>(null);
	const [activeVariationIdx, setActiveVariationIdx] = useState(0);
	const [usage, setUsage] = useState<HooksmithUsageSnapshot | null>(null);

	useEffect(() => {
		let cancelled = false;
		(async () => {
			try {
				const res = await fetch("/api/generate/usage");
				if (!res.ok) return;
				const data: unknown = await res.json();
				if (
					cancelled ||
					typeof data !== "object" ||
					data === null ||
					typeof (data as HooksmithUsageSnapshot).remaining !== "number"
				) {
					return;
				}
				setUsage(data as HooksmithUsageSnapshot);
			} catch {
				// ignore
			}
		})();
		return () => {
			cancelled = true;
		};
	}, []);

	const runGenerate = useCallback(async () => {
		setLoading(true);
		setError(null);
		try {
			const res = await fetch("/api/generate", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					videoTopic,
					audience,
					proof: proof.trim() || undefined,
					styles,
					count,
					niche,
				}),
			});

			let data: unknown;
			try {
				data = await res.json();
			} catch {
				setError("Something went wrong, try again.");
				return;
			}

			if (!res.ok) {
				if (
					typeof data === "object" &&
					data !== null &&
					"usage" in data &&
					typeof (data as { usage: HooksmithUsageSnapshot }).usage ===
						"object"
				) {
					setUsage((data as { usage: HooksmithUsageSnapshot }).usage);
				}
				if (
					res.status === 429 &&
					typeof data === "object" &&
					data !== null &&
					"usage" in data
				) {
					return;
				}
				const msg =
					typeof data === "object" &&
					data !== null &&
					"error" in data &&
					typeof (data as { error: unknown }).error === "string"
						? (data as { error: string }).error
						: "Something went wrong, try again.";
				setError(msg);
				return;
			}

			if (
				typeof data === "object" &&
				data !== null &&
				"variations" in data &&
				"usage" in data &&
				Array.isArray((data as { variations?: unknown }).variations)
			) {
				const body = data as {
					variations: HooksmithGeneratePayload[];
					usage: HooksmithUsageSnapshot;
				};
				setVariations(body.variations);
				setActiveVariationIdx(0);
				setUsage(body.usage);
				return;
			}

			setError("Something went wrong, try again.");
		} catch {
			setError("Something went wrong, try again.");
		} finally {
			setLoading(false);
		}
	}, [audience, count, niche, proof, styles, videoTopic]);

	function startOver() {
		setVideoTopic("");
		setAudience("");
		setProof("");
		setStyles([...DEFAULT_STYLES]);
		setCount(20);
		setNiche("General");
		setVariations(null);
		setActiveVariationIdx(0);
		setError(null);
	}

	const disabledForm = loading;
	const atMonthlyLimit = usage !== null && usage.remaining === 0;
	const activeVariation = useMemo(() => {
		if (!variations) return null;
		return variations[activeVariationIdx] ?? null;
	}, [activeVariationIdx, variations]);

	return (
		<main className="mx-auto min-h-screen max-w-[640px] bg-white px-4 py-10 pb-20 text-[#111111]">
			<header className="mb-12 text-center">
				<h1 className="font-heading text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
					HookSmith
				</h1>
				<p className="mt-3 text-base text-[#111111]/80">
					Scroll-stopping hooks for your next video.
				</p>
				{usage ? (
					<p className="mt-4 text-sm font-medium text-[#111111]/70">
						{usage.remaining}/{usage.limit} generations remaining this month
					</p>
				) : null}
				{atMonthlyLimit ? (
					<p className="mt-3 text-sm text-[#111111]/85" role="status">
						You&apos;ve used all your generations for this month. Resets on{" "}
						{usage?.resetLabel}.
					</p>
				) : null}
			</header>

			<section className="space-y-8" aria-labelledby="form-heading">
				<h2 id="form-heading" className="sr-only">
					Hook generator form
				</h2>

				<div>
					<label
						htmlFor="video-topic"
						className="mb-2 block text-sm font-medium text-[#111111]"
					>
						What&apos;s your video about?
					</label>
					<textarea
						id="video-topic"
						required
						rows={4}
						disabled={disabledForm}
						value={videoTopic}
						onChange={(e) => setVideoTopic(e.target.value)}
						placeholder="e.g. Why most people fail at growing on TikTok in the first 90 days"
						className="w-full resize-y rounded-xl border border-[#E5E5E5] bg-white px-4 py-3 text-base text-[#111111] placeholder:text-[#111111]/40 focus:outline-none focus:ring-2 focus:ring-[#111111]/20 disabled:opacity-60"
					/>
				</div>

				<div>
					<label
						htmlFor="audience"
						className="mb-2 block text-sm font-medium text-[#111111]"
					>
						Who&apos;s your audience?
					</label>
					<input
						id="audience"
						type="text"
						required
						disabled={disabledForm}
						value={audience}
						onChange={(e) => setAudience(e.target.value)}
						placeholder="e.g. Beginner content creators trying to grow online"
						className="h-12 w-full rounded-xl border border-[#E5E5E5] bg-white px-4 text-base text-[#111111] placeholder:text-[#111111]/40 focus:outline-none focus:ring-2 focus:ring-[#111111]/20 disabled:opacity-60"
					/>
				</div>

				<div>
					<label
						htmlFor="proof"
						className="mb-2 block text-sm font-medium text-[#111111]"
					>
						Any proof, results, or credibility to mention?{" "}
						<span className="font-normal text-[#111111]/60">(optional)</span>
					</label>
					<textarea
						id="proof"
						rows={3}
						disabled={disabledForm}
						value={proof}
						onChange={(e) => setProof(e.target.value)}
						placeholder="e.g. I grew from 0 to 50k followers in 6 months, I make $8k/mo from digital products"
						className="w-full resize-y rounded-xl border border-[#E5E5E5] bg-white px-4 py-3 text-base text-[#111111] placeholder:text-[#111111]/40 focus:outline-none focus:ring-2 focus:ring-[#111111]/20 disabled:opacity-60"
					/>
				</div>

				<div>
					<span
						id="hook-style-label"
						className="mb-2 block text-sm font-medium text-[#111111]"
					>
						Hook style
					</span>
					<PillSelector
						value={styles}
						onChange={setStyles}
						disabled={disabledForm}
						labelledBy="hook-style-label"
					/>
					<p className="mt-2 text-xs text-[#111111]/55">
						Select 1–4 styles. At least one required.
					</p>
				</div>

				<div>
					<label
						htmlFor="niche"
						className="mb-2 block text-sm font-medium text-[#111111]"
					>
						Niche preset <span className="font-normal text-[#111111]/60">(optional)</span>
					</label>
					<select
						id="niche"
						disabled={disabledForm}
						value={niche}
						onChange={(e) => setNiche(e.target.value as HooksmithNicheId)}
						className="h-12 w-full rounded-xl border border-[#E5E5E5] bg-white px-4 text-base text-[#111111] placeholder:text-[#111111]/40 focus:outline-none focus:ring-2 focus:ring-[#111111]/20 disabled:opacity-60"
					>
						{HOOKSMITH_NICHES.map((n) => (
							<option key={n.id} value={n.id}>
								{n.label}
							</option>
						))}
					</select>
				</div>

				<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
					<span
						id="count-label"
						className="text-sm font-medium text-[#111111]"
					>
						How many hooks?
					</span>
					<CountToggle
						value={count}
						onChange={setCount}
						disabled={disabledForm}
						labelledBy="count-label"
					/>
				</div>

				<button
					type="button"
					disabled={
						loading ||
						atMonthlyLimit ||
						!videoTopic.trim() ||
						!audience.trim() ||
						styles.length === 0
					}
					onClick={runGenerate}
					className="w-full rounded-lg bg-[#111111] py-3.5 text-base font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
				>
					Generate Hooks
				</button>
			</section>

			{loading ? <LoadingState /> : null}

			{error ? (
				<div
					className="mt-8 rounded-xl border border-[#E5E5E5] bg-white p-4 text-center text-sm text-[#111111] shadow-none"
					role="alert"
				>
					{error}
				</div>
			) : null}

			{variations && activeVariation && !loading ? (
				<section className="mt-14 space-y-10" aria-labelledby="results-heading">
					<h2
						id="results-heading"
						className="font-heading text-xl font-semibold text-[#111111]"
					>
						Your hooks
					</h2>

					<div className="flex items-center justify-between gap-4">
						<p className="text-sm font-medium text-[#111111]/80">
							Variation {activeVariationIdx + 1} / {variations.length}
						</p>
						<select
							disabled={loading}
							value={activeVariationIdx}
							onChange={(e) => setActiveVariationIdx(Number(e.target.value))}
							className="h-10 rounded-xl border border-[#E5E5E5] bg-white px-3 text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#111111]/20"
							aria-label="Select hook variation"
						>
							{variations.map((_, i) => (
								<option key={i} value={i}>
									{i + 1}
								</option>
							))}
						</select>
					</div>

					{(() => {
						if (!activeVariation) return null;
						let staggerIndex = 0;
						return activeVariation.categories.map((cat) => {
							if (!cat.hooks?.length) return null;
							const heading =
								CATEGORY_HEADINGS[cat.name] ?? cat.name.replace(/_/g, " ");
							const scoredHooks = cat.hooks
								.map((hook) => ({
									text: hook,
									score: viralityScore(hook),
								}))
								.sort((a, b) => b.score - a.score);
							return (
								<div key={cat.name} className="space-y-4">
									<h3 className="text-sm font-semibold uppercase tracking-wide text-[#111111]/70">
										{heading}
									</h3>
									<div className="space-y-3">
										{scoredHooks.map((hook, i) => {
											const idx = staggerIndex;
											staggerIndex += 1;
											return (
												<HookCard
													key={`${cat.name}-${i}-${hook.text.slice(0, 24)}-${hook.score}`}
													text={hook.text}
													staggerIndex={idx}
													score={hook.score}
												/>
											);
										})}
									</div>
								</div>
							);
						});
					})()}

					<div className="flex flex-col gap-4 pt-4 sm:flex-row sm:items-center sm:justify-between">
						<button
							type="button"
							disabled={loading || atMonthlyLimit}
							onClick={runGenerate}
							className="w-full rounded-lg bg-[#111111] py-3.5 text-base font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto sm:min-w-[200px]"
						>
							Generate Again
						</button>
						<button
							type="button"
							onClick={startOver}
							className="text-center text-sm font-medium text-[#111111] underline underline-offset-4 hover:opacity-80"
						>
							Start Over
						</button>
					</div>
				</section>
			) : null}
		</main>
	);
}
