"use client";

const OPTIONS: { id: string; label: string }[] = [
	{ id: "HOW-TO", label: "How-To" },
	{ id: "OPINION", label: "Opinion" },
	{ id: "LIST", label: "List" },
	{ id: "LIFESTYLE", label: "Lifestyle" },
];

type PillSelectorProps = {
	value: string[];
	onChange: (next: string[]) => void;
	disabled?: boolean;
	labelledBy?: string;
};

export function PillSelector({
	value,
	onChange,
	disabled,
	labelledBy,
}: PillSelectorProps) {
	function toggle(id: string) {
		if (disabled) return;
		const set = new Set(value);
		if (set.has(id)) {
			if (set.size <= 1) return;
			set.delete(id);
		} else {
			if (set.size >= 4) return;
			set.add(id);
		}
		onChange([...set]);
	}

	return (
		<div
			className="flex flex-wrap gap-2"
			role="group"
			aria-labelledby={labelledBy}
			aria-label={labelledBy ? undefined : "Hook style"}
		>
			{OPTIONS.map((opt) => {
				const selected = value.includes(opt.id);
				return (
					<button
						key={opt.id}
						type="button"
						disabled={disabled}
						onClick={() => toggle(opt.id)}
						className={[
							"rounded-full border px-4 py-2 text-sm font-medium transition-colors",
							"min-h-[44px] min-w-[44px]",
							selected
								? "border-[#111111] bg-[#111111] text-white"
								: "border-[#E5E5E5] bg-white text-[#111111] hover:border-[#111111]/30",
							disabled ? "cursor-not-allowed opacity-60" : "",
						].join(" ")}
					>
						{opt.label}
					</button>
				);
			})}
		</div>
	);
}
