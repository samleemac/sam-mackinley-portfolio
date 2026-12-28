import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import { Unlit } from "@/components/landing/Unlit";
import { site } from "@/content";

const mona = Mona_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--lp-body", display: "swap" });

export const metadata: Metadata = {
  title: `Unlit, an example landing page - ${site.name}`,
  description: "An example landing page for a made-up cabin under a dark sky. Scrolling puts the lights out and counts the real stars that come out.",
};
export const viewport: Viewport = { themeColor: "#0b1220" };

export default function Page() {
  return (
    <div className={mona.variable}>
      <Unlit />
    </div>
  );
}
