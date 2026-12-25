import type { Metadata } from "next";
import {
  Archivo,
  Bricolage_Grotesque,
  Calistoga,
  Chivo_Mono,
  Dela_Gothic_One,
  DM_Sans,
  Fraunces,
  Funnel_Display,
  Newsreader,
  Rethink_Sans,
  Schibsted_Grotesk,
  Young_Serif,
} from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { HowGallery } from "@/components/howitworks/HowGallery";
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
// One voice per business, so no two sections share a look.
const dial = Bricolage_Grotesque({ subsets: ["latin"], variable: "--hw-dial", display: "swap" });
const terra = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--hw-terra", display: "swap" });
const lume = Fraunces({ subsets: ["latin"], axes: ["opsz"], variable: "--hw-lume", display: "swap" });
const fonte = Young_Serif({ subsets: ["latin"], weight: "400", variable: "--hw-fonte", display: "swap" });
const bright = Schibsted_Grotesk({ subsets: ["latin"], variable: "--hw-bright", display: "swap" });
// Not preloaded: a font is fetched only when the demo that wears it is on the page.
const rethink = Rethink_Sans({ subsets: ["latin"], display: "swap", preload: false, variable: "--hw-rethink" });
const dela = Dela_Gothic_One({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--hw-dela" });
const funnel = Funnel_Display({ subsets: ["latin"], display: "swap", preload: false, variable: "--hw-funnel" });
const chivo = Chivo_Mono({ subsets: ["latin"], display: "swap", preload: false, variable: "--hw-chivo" });
const calistoga = Calistoga({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--hw-calistoga" });
const fonts = [newsreader, dmSans, dial, terra, lume, fonte, bright, rethink, dela, funnel, chivo, calistoga].map((f) => f.variable).join(" ") + ` ${xmasFonts}`;

export const metadata: Metadata = {
  title: `How it works sections - ${site.name}`,
  description:
    "Thirteen how it works sections to watch or try: a kitchen built in one scroll with a clock for your part, a knot of paperwork that pulls out straight, a poster printed one ink at a time, a chair cut from one sheet of ply in 3D, a house seen by where its heat goes, a coffee bean followed from sack to doorstep, a dial that ticks round a kayak trip, a photo stack of a web project, a spotlight on a groundworks job, a photographer's plan that follows the real sunset, tilted cards for a guesthouse stay, and every message a window cleaner's customers get, arriving on a phone as you scroll.",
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
