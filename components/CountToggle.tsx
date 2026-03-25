"use client";

const COUNTS = [10, 20, 40] as const;

type CountToggleProps = {
	value: (typeof COUNTS)[number];
	onChange: (n: (typeof COUNTS)[number]) => void;
	disabled?: boolean;
	labelledBy?: string;
};

export function CountToggle({ value, onChange, disabled, labelledBy }: CountToggleProps) {
	return (
		<div
			className="inline-flex rounded-lg border border-[#E5E5E5] bg-white p-1 shadow-none"
			role="radiogroup"
			aria-labelledby={labelledBy}
			aria-label={labelledBy ? undefined : "How many hooks"}
		>
			{COUNTS.map((n) => {
				const selected = value === n;
				return (
					<button
						key={n}
						type="button"
						disabled={disabled}
						role="radio"
						aria-checked={selected}
						onClick={() => onChange(n)}
						className={[
							"min-h-[44px] min-w-[52px] rounded-md px-4 text-sm font-semibold transition-colors",
							selected
								? "bg-[#111111] text-white"
								: "bg-transparent text-[#111111] hover:bg-[#111111]/5",
							disabled ? "cursor-not-allowed opacity-60" : "",
						].join(" ")}
					>
						{n}
					</button>
				);
			})}
		</div>
	);
}
