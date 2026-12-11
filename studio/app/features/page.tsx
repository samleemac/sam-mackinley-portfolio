import type { Metadata } from "next";
import { Anton, DM_Sans, Newsreader } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { FeatureGallery } from "@/components/features/FeatureGallery";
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

export const metadata: Metadata = {
  title: `Features - ${site.name}`,
  description:
    "Working cursor interactions and photo showcases to try, shown with real client sites: a sticker cursor, a hover list with previews, a photo column and a scatter entrance.",
};

export default function FeaturesPage() {
  return (
    <>
      <main id="main" className={`${newsreader.variable} ${dmSans.variable} ${anton.variable}`}>
        <FeatureGallery fontClass={`${newsreader.variable} ${dmSans.variable} ${anton.variable}`} />
      </main>
      <SiteFooter />
    </>
  );
}
