import { HookSmithApp } from "@/components/HookSmithApp";

/**
 * Whop opens your app at this path when “App path” is `/experiences/[experienceId]`.
 * HookSmith must live here so users see it inside the Whop iframe, not only on `/`.
 */
export default function ExperiencePage() {
	return <HookSmithApp />;
}
