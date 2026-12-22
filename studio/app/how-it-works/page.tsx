import type { Metadata } from "next";
import { Archivo, Bricolage_Grotesque, DM_Sans, Fraunces, Newsreader, Schibsted_Grotesk, Young_Serif } from "next/font/google";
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
// One voice per business, so no two sections share a look.
const dial = Bricolage_Grotesque({ subsets: ["latin"], variable: "--hw-dial", display: "swap" });
const terra = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--hw-terra", display: "swap" });
const lume = Fraunces({ subsets: ["latin"], axes: ["opsz"], variable: "--hw-lume", display: "swap" });
const fonte = Young_Serif({ subsets: ["latin"], weight: "400", variable: "--hw-fonte", display: "swap" });
const bright = Schibsted_Grotesk({ subsets: ["latin"], variable: "--hw-bright", display: "swap" });
const fonts = [newsreader, dmSans, dial, terra, lume, fonte, bright].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  title: `How it works sections - ${site.name}`,
  description:
    "Seven how it works sections to watch or try: a kitchen built in one scroll with a clock for your part, a dial that ticks round a kayak trip, a photo stack of a web project, a spotlight on a groundworks job, a photographer's plan that follows the real sunset, tilted cards for a guesthouse stay, and every message a window cleaner's customers get, arriving on a phone as you scroll.",
};

export default function HowItWorksPage() {
  return (
    <>
      <main id="main" className={fonts}>
        <HowGallery fontClass={fonts} />
      </main>
      <SiteFooter />
    </>
  );
}
