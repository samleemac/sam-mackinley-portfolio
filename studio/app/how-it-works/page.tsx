import type { Metadata } from "next";
import { DM_Sans, Newsreader } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { HowGallery } from "@/components/howitworks/HowGallery";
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
  title: `How it works sections - ${site.name}`,
  description:
    "Six how it works sections to watch or try: a dial that ticks round a kayak trip, a photo stack of a web project, a spotlight on a groundworks job, a sticky list for a photographer, tilted cards for a guesthouse stay, and every message a window cleaner's customers get, arriving on a phone as you scroll.",
};

export default function HowItWorksPage() {
  return (
    <>
      <main id="main" className={`${newsreader.variable} ${dmSans.variable}`}>
        <HowGallery fontClass={`${newsreader.variable} ${dmSans.variable}`} />
      </main>
      <SiteFooter />
    </>
  );
}
