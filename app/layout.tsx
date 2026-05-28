import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Growth Co-Pilot — CookUnity",
  description: "40 chef brands across four growth touchpoints with live AI tools for ad copy variants, Snowflake-to-Braze segment generation, and LP hero variants — Claude-backed, generative UI, narrated 90-sec architecture walkthrough",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="grain">{children}</body>
    </html>
  );
}
