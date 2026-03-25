"use client";

import { motion } from "framer-motion";

export function LoadingState() {
	return (
		<div
			className="flex flex-col items-center justify-center gap-4 py-12"
			role="status"
			aria-live="polite"
			aria-busy="true"
		>
			<p className="text-base text-[#111111]">Writing your hooks...</p>
			<div className="flex items-center gap-1.5" aria-hidden>
				{[0, 1, 2].map((i) => (
					<motion.span
						key={i}
						className="h-2 w-2 rounded-full bg-[#111111]"
						animate={{ opacity: [0.25, 1, 0.25] }}
						transition={{
							duration: 1.2,
							repeat: Number.POSITIVE_INFINITY,
							delay: i * 0.2,
							ease: "easeInOut",
						}}
					/>
				))}
			</div>
		</div>
	);
}
