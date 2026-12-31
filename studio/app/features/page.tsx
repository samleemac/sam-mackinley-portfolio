import type { Metadata } from "next";
import { Anton, DM_Sans, Newsreader, Onest } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { FeatureGallery } from "@/components/features/FeatureGallery";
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
const onest = Onest({ subsets: ["latin"], display: "swap", preload: false, variable: "--ft-onest" });

export const metadata: Metadata = {
  title: `Features - ${site.name}`,
  description:
    "Working website features to try: cursor touches, photo showcases, before and after, and features that sell, like a review wall, an instant quote, gift vouchers, a find-us card, a chat button, a menu with allergen filters, a class timetable, answers as you type, a loyalty card, pricing plans, a project gallery and a live order status card.",
};

export default function FeaturesPage() {
  return (
    <>
      <main id="main" className={`${xmasFonts} ${newsreader.variable} ${dmSans.variable} ${anton.variable} ${onest.variable}`}>
        <FeatureGallery fontClass={`${xmasFonts} ${newsreader.variable} ${dmSans.variable} ${anton.variable} ${onest.variable}`} />
      </main>
      <SiteFooter />
    </>
  );
}
