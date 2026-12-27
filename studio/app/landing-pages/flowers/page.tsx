import type { Metadata, Viewport } from "next";
import { Rosarivo, Albert_Sans } from "next/font/google";
import { Flowers } from "@/components/landing/Flowers";
import { site } from "@/content";

const head = Rosarivo({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--lp-head", display: "swap" });
const body = Albert_Sans({ subsets: ["latin"], variable: "--lp-body", display: "swap" });

export const metadata: Metadata = {
  title: `Nine Acre, an example landing page - ${site.name}`,
  description: "An example landing page for a made-up flower farm. Scrolling opens a peony.",
};
export const viewport: Viewport = { themeColor: "#f8e7b6" };

export default function Page() {
  return (
    <div className={`${head.variable} ${body.variable}`}>
      <Flowers />
    </div>
  );
}
