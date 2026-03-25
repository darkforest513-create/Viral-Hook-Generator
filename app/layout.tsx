import { WhopApp } from "@whop/react/components";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
	title: "HookSmith",
	description: "Scroll-stopping hooks for your next video.",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en" suppressHydrationWarning>
			<head>
				<link
					href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700,900&display=swap"
					rel="stylesheet"
				/>
			</head>
			<body className="min-h-screen bg-white text-[#111111] antialiased">
				{/* appearance="light" avoids dark iframe theme; hasBackground={false} removes frosted gray canvas */}
				<WhopApp appearance="light" hasBackground={false}>
					{children}
				</WhopApp>
			</body>
		</html>
	);
}
