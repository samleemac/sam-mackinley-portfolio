import type { Metadata, Viewport } from "next";
import { Sofia_Sans, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { Coffee } from "@/components/landing/Coffee";
import { site } from "@/content";

const head = Sofia_Sans_Extra_Condensed({ subsets: ["latin"], variable: "--lp-head", display: "swap" });
const body = Sofia_Sans({ subsets: ["latin"], variable: "--lp-body", display: "swap" });

export const metadata: Metadata = {
  title: `Second Crack, an example landing page - ${site.name}`,
  description: "An example landing page for a made-up coffee roaster. Scrolling roasts the bean.",
};
export const viewport: Viewport = { themeColor: "#c9cdab" };

export default function Page() {
  return (
    <div className={`${head.variable} ${body.variable}`}>
      <Coffee />
    </div>
  );
}
