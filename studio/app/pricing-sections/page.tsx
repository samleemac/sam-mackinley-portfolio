import type { Metadata } from "next";
import { Abril_Fatface, Chango, DM_Sans, Inter_Tight, Londrina_Solid, Outfit, Shrikhand } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { PricingGallery } from "@/components/pricing/PricingGallery";
import { xmasFonts } from "@/components/xmas/fonts";
import { site } from "@/content";

// Typefaces the demo sites use, handed to them as CSS variables. Only the plain
// one is preloaded: the rest are fetched when a demo that wears them is on the page.
const dmSans = DM_Sans({ subsets: ["latin"], axes: ["opsz"], variable: "--tx-sans", display: "swap" });
const abril = Abril_Fatface({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--pr-abril" });
const outfit = Outfit({ subsets: ["latin"], display: "swap", preload: false, variable: "--pr-outfit" });
const shrikhand = Shrikhand({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--pr-shrikhand" });
const chango = Chango({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--pr-chango" });
const londrina = Londrina_Solid({ subsets: ["latin"], display: "swap", preload: false, weight: ["400", "900"], variable: "--pr-londrina" });
const interTight = Inter_Tight({ subsets: ["latin"], display: "swap", preload: false, variable: "--pr-inter" });
const fonts = [interTight, dmSans, abril, outfit, shrikhand, chango, londrina].map((f) => f.variable).join(" ") + ` ${xmasFonts}`;

export const metadata: Metadata = {
  title: `Pricing sections - ${site.name}`,
  description:
    "Seven pricing sections to watch or try: a hairdresser who charges by length, translators who charge by the word, a year of prices you can roll a hay bale down, a chocolate bar you snap to see where the money goes, laundry by the kilo on a real scale, and a dog walker who gets cheaper the more dogs there are.",
};

export default function PricingSectionsPage() {
  return (
    <>
      <main id="main" className={fonts}>
        <PricingGallery fontClass={fonts} />
      </main>
      <SiteFooter />
    </>
  );
}
