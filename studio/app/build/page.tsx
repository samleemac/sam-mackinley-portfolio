import type { Metadata } from "next";
import { Anton, Bodoni_Moda, DM_Sans, Manrope, Newsreader } from "next/font/google";
import { Builder } from "@/components/build/Builder";
import { site } from "@/content";

// Every typeface a visitor can pick, plus the ones the gallery demos use
// (they can watch those here too).
const newsreader = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--tx-serif", display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], axes: ["opsz"], variable: "--tx-sans", display: "swap" });
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--ft-display", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--b-manrope", display: "swap" });
const bodoni = Bodoni_Moda({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--b-bodoni", display: "swap" });

export const metadata: Metadata = {
  title: `Build your site - ${site.name}`,
  description:
    "Build your website one layer at a time: your colours, type, nav bar, hero, features, page transitions and footer, with your own name, video and photos. Then send it to Sam.",
};

export default function BuildPage() {
  const fonts = [newsreader, dmSans, anton, manrope, bodoni].map((f) => f.variable).join(" ");
  return (
    <main id="main">
      <Builder fontClass={fonts} />
    </main>
  );
}
