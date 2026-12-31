import type { Metadata } from "next";
import { Anton, DM_Sans, Hanken_Grotesk, Newsreader } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { HeroGallery } from "@/components/heroes/HeroGallery";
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
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--ft-display", display: "swap" });
const hanken = Hanken_Grotesk({ subsets: ["latin"], display: "swap", preload: false, variable: "--hr-hanken" });

export const metadata: Metadata = {
  title: `Hero sections - ${site.name}`,
  description:
    "Hero sections that pop and convert, to watch or try: a layered studio room made with AI image generation that you walk into as you scroll, a painted winery that turns through the four seasons, a café hero with order-ahead, a window cleaner's hero you wipe clean with an instant price, a cinematic story hero for a trips company, a do-we-cover-you hero for trades, a book-direct hero for a guesthouse, a tonight hero for a restaurant, a film-strip hero for a photographer, a live invitation preview for a letterpress studio, plus five photography heroes: a deep field of photos, a sticker book, flying postcards, cameras you look through and a darkroom where the print comes up as you rock the tray.",
};

export default function HeroesPage() {
  return (
    <>
      <main id="main" className={`${xmasFonts} ${newsreader.variable} ${dmSans.variable} ${anton.variable} ${hanken.variable}`}>
        <HeroGallery fontClass={`${xmasFonts} ${newsreader.variable} ${dmSans.variable} ${anton.variable} ${hanken.variable}`} />
      </main>
      <SiteFooter />
    </>
  );
}
