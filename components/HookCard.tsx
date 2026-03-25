"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useState } from "react";

type HookCardProps = {
	text: string;
	staggerIndex: number;
	score: number;
};

export function HookCard({ text, staggerIndex, score }: HookCardProps) {
	const [copied, setCopied] = useState(false);

	const copy = useCallback(async () => {
		try {
			await navigator.clipboard.writeText(text);
			setCopied(true);
			window.setTimeout(() => setCopied(false), 1500);
		} catch {
			// Clipboard may be unavailable
		}
	}, [text]);

	return (
		<motion.div
			initial={{ opacity: 0, y: 6 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.28, delay: staggerIndex * 0.08, ease: "easeOut" }}
			className="relative flex items-start gap-3 rounded-xl border border-[#E5E5E5] bg-white p-4 shadow-none"
		>
			<p className="min-w-0 flex-1 text-lg leading-snug text-[#111111]">
				{text}
			</p>

			<div className="relative flex shrink-0 flex-col items-end gap-2">
				<span
					className={[
						"inline-flex items-center rounded-full border px-2 py-1 text-xs font-semibold",
						score >= 80
							? "border-green-200 bg-green-50 text-green-800"
							: score >= 50
								? "border-yellow-200 bg-yellow-50 text-yellow-800"
								: "border-red-200 bg-red-50 text-red-800",
					].join(" ")}
					aria-label={`Virality score ${score}`}
				>
					{score}
				</span>

				<div className="relative shrink-0">
					<button
						type="button"
						onClick={copy}
						aria-label="Copy hook to clipboard"
						className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E5E5] text-[#111111] transition-colors hover:bg-[#111111]/5 active:bg-[#111111]/10"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							width="18"
							height="18"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
							aria-hidden
						>
							<rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
							<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
						</svg>
					</button>

					<AnimatePresence mode="wait">
						{copied ? (
							<motion.span
								key="copied"
								initial={{ opacity: 0, y: -4 }}
								animate={{ opacity: 1, y: 0 }}
								exit={{ opacity: 0 }}
								transition={{ duration: 0.2 }}
								className="absolute -bottom-7 right-0 whitespace-nowrap text-xs font-medium text-[#111111]"
							>
								Copied!
							</motion.span>
						) : null}
					</AnimatePresence>
				</div>
			</div>
		</motion.div>
	);
}
