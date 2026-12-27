import type { Metadata, Viewport } from "next";
import { Gilda_Display, Karla } from "next/font/google";
import { Horses } from "@/components/landing/Horses";
import { site } from "@/content";

const head = Gilda_Display({ subsets: ["latin"], weight: "400", variable: "--lp-head", display: "swap" });
const body = Karla({ subsets: ["latin"], variable: "--lp-body", display: "swap" });

export const metadata: Metadata = {
  title: `Long Rein, an example landing page - ${site.name}`,
  description: "An example landing page for made-up riding holidays. Scrolling brings the horse over.",
};
export const viewport: Viewport = { themeColor: "#d8d3c6" };

export default function Page() {
  return (
    <div className={`${head.variable} ${body.variable}`}>
      <Horses />
    </div>
  );
}
