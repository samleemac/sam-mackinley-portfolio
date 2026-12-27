import type { Metadata, Viewport } from "next";
import { Climate_Crisis, Gabarito } from "next/font/google";
import { Lollies } from "@/components/landing/Lollies";
import { site } from "@/content";

const head = Climate_Crisis({ subsets: ["latin"], axes: ["YEAR"], variable: "--lp-head", display: "swap" });
const body = Gabarito({ subsets: ["latin"], variable: "--lp-body", display: "swap" });

export const metadata: Metadata = {
  title: `Drip Dry, an example landing page - ${site.name}`,
  description: "An example landing page for a made-up ice lolly brand. Scrolling eats it.",
};
export const viewport: Viewport = { themeColor: "#ffc9d6" };

export default function Page() {
  return (
    <div className={`${head.variable} ${body.variable}`}>
      <Lollies />
    </div>
  );
}
