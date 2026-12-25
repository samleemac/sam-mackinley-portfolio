import type { Metadata } from "next";
import { DM_Sans, Newsreader } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { TransitionGallery } from "@/components/transitions/TransitionGallery";
import { xmasFonts } from "@/components/xmas/fonts";
import { site } from "@/content";

// Typefaces the demo sites use, handed to them as CSS variables.
const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--tx-serif",
  display: "swap",
});
const dmSans = DM_Sans({ subsets: ["latin"], axes: ["opsz"], variable: "--tx-sans", display: "swap" });

export const metadata: Metadata = {
  title: `Transitions - ${site.name}`,
  description:
    "Nineteen working section and page transitions to try: words that fly to the next page, arch reveals, tilted card stacks, pixel dissolves, a menu that burns away, card shuffles, rising pages, a card that grows into a page, a phone-style swipe back, a real page turn, blinds, a camera aperture, a zoom-through, a brush stroke, lift doors and a zoom out to an overview of every page.",
};

export default function TransitionsPage() {
  return (
    <>
      <main id="main" className={`${xmasFonts} ${newsreader.variable} ${dmSans.variable}`}>
        <TransitionGallery fontClass={`${xmasFonts} ${newsreader.variable} ${dmSans.variable}`} />
      </main>
      <SiteFooter />
    </>
  );
}
