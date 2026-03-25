import fs from "node:fs/promises";
import path from "node:path";

/** Max successful generations per subject (Whop user or IP) per UTC calendar month. */
export const HOOKSMITH_MONTHLY_LIMIT = 100;

const DATA_FILE = path.join(process.cwd(), "data", "hooksmith-usage.json");

type UsageFileV1 = {
	version: 1;
	months: Record<string, Record<string, number>>;
};

/** Serializes file reads/writes to reduce corruption from concurrent requests. */
let chain: Promise<unknown> = Promise.resolve();

function withLock<T>(fn: () => Promise<T>): Promise<T> {
	const run = chain.then(() => fn());
	chain = run.then(() => {}).catch(() => {});
	return run;
}

async function readFile(): Promise<UsageFileV1> {
	try {
		const raw = await fs.readFile(DATA_FILE, "utf8");
		const parsed = JSON.parse(raw) as UsageFileV1;
		if (parsed.version !== 1 || typeof parsed.months !== "object") {
			throw new Error("invalid usage file");
		}
		return parsed;
	} catch {
		return { version: 1, months: {} };
	}
}

async function writeFile(data: UsageFileV1): Promise<void> {
	await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
	await fs.writeFile(DATA_FILE, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

/** Current month as `YYYY-MM` (UTC). */
export function utcMonthKey(): string {
	const d = new Date();
	const y = d.getUTCFullYear();
	const m = String(d.getUTCMonth() + 1).padStart(2, "0");
	return `${y}-${m}`;
}

/** First instant of next calendar month (UTC). */
export function nextResetDateUtc(): Date {
	const d = new Date();
	return new Date(
		Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1, 0, 0, 0, 0),
	);
}

export function formatResetLabel(date: Date): string {
	return new Intl.DateTimeFormat("en-US", {
		month: "long",
		day: "numeric",
		year: "numeric",
		timeZone: "UTC",
	}).format(date);
}

export async function getUsageCount(
	subject: string,
	monthKey: string,
): Promise<number> {
	return withLock(async () => {
		const file = await readFile();
		return file.months[monthKey]?.[subject] ?? 0;
	});
}

/** Increments after a successful generation. Returns the new total for this month. */
export async function incrementUsage(
	subject: string,
	monthKey: string,
): Promise<number> {
	return withLock(async () => {
		const file = await readFile();
		if (!file.months[monthKey]) {
			file.months[monthKey] = {};
		}
		const cur = file.months[monthKey][subject] ?? 0;
		const next = cur + 1;
		file.months[monthKey][subject] = next;
		const keys = Object.keys(file.months).sort();
		for (const k of keys.slice(0, -4)) {
			delete file.months[k];
		}
		await writeFile(file);
		return next;
	});
}

export function buildUsageSnapshot(used: number): {
	used: number;
	limit: number;
	remaining: number;
	resetLabel: string;
} {
	const limit = HOOKSMITH_MONTHLY_LIMIT;
	const remaining = Math.max(0, limit - used);
	return {
		used,
		limit,
		remaining,
		resetLabel: formatResetLabel(nextResetDateUtc()),
	};
}
