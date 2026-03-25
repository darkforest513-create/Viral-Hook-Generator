import { withWhopAppConfig } from "@whop/react/next.config";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	images: {
		remotePatterns: [{ hostname: "**" }],
	},
	// `@whop/react` reads this during static generation; use a real value in `.env.local` or your host’s env.
	env: {
		NEXT_PUBLIC_WHOP_APP_ID:
			process.env.NEXT_PUBLIC_WHOP_APP_ID ?? "replace_me_see_env_example",
	},
};

export default withWhopAppConfig(nextConfig);
