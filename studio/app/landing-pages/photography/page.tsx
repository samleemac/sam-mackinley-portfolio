import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Martian_Mono } from "next/font/google";
import { Photography } from "@/components/landing/Photography";
import { site } from "@/content";

const head = Bodoni_Moda({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--lp-head", display: "swap" });
const body = Martian_Mono({ subsets: ["latin"], axes: ["wdth"], variable: "--lp-body", display: "swap" });

export const metadata: Metadata = {
  title: `Mara Quill, an example landing page - ${site.name}`,
  description: "An example portfolio for a made-up photographer. Every photo has the next one hidden in it.",
};
export const viewport: Viewport = { themeColor: "#161312" };

export default function Page() {
  return (
    <div className={`${head.variable} ${body.variable}`}>
      <Photography />
    </div>
  );
}
