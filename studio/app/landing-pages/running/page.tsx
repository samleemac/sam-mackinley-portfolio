import type { Metadata, Viewport } from "next";
import { Anybody, Hanken_Grotesk } from "next/font/google";
import { Running } from "@/components/landing/Running";
import { site } from "@/content";

const head = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--lp-head", display: "swap" });
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--lp-body", display: "swap" });

export const metadata: Metadata = {
  title: `Lark, an example landing page - ${site.name}`,
  description: "An example landing page for a made-up running shoe. She runs at the speed you scroll.",
};
export const viewport: Viewport = { themeColor: "#221f3a" };

export default function Page() {
  return (
    <div className={`${head.variable} ${body.variable}`}>
      <Running />
    </div>
  );
}
