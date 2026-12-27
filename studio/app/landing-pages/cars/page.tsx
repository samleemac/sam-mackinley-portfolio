import type { Metadata, Viewport } from "next";
import { Saira, Hanken_Grotesk } from "next/font/google";
import { Cars } from "@/components/landing/Cars";
import { site } from "@/content";

const head = Saira({ subsets: ["latin"], axes: ["wdth"], variable: "--lp-head", display: "swap" });
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--lp-body", display: "swap" });

export const metadata: Metadata = {
  title: `Tarn 01, an example landing page - ${site.name}`,
  description: "An example landing page for a made-up electric coupe. Scrolling walks you round it.",
};
export const viewport: Viewport = { themeColor: "#000000" };

export default function Page() {
  return (
    <div className={`${head.variable} ${body.variable}`}>
      <Cars />
    </div>
  );
}
