import type { Metadata } from "next";
import {
  Anton,
  Bodoni_Moda,
  Cormorant_Garamond,
  DM_Sans,
  Fraunces,
  Inter,
  Inter_Tight,
  Lora,
  Manrope,
  Newsreader,
  Nunito,
  Source_Sans_3,
  Space_Grotesk,
  Syne,
  Work_Sans,
} from "next/font/google";
import { Builder } from "@/components/build/Builder";
import { site } from "@/content";

// Every typeface a visitor can pick, plus the ones the gallery demos use
// (they can watch those here too).
const newsreader = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--tx-serif", display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], axes: ["opsz"], variable: "--tx-sans", display: "swap" });
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--ft-display", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--b-manrope", display: "swap" });
const bodoni = Bodoni_Moda({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--b-bodoni", display: "swap" });

// The rest only download if someone picks them: no preload.
const inter = Inter({ subsets: ["latin"], display: "swap", preload: false, variable: "--b-inter" });
const interTight = Inter_Tight({ subsets: ["latin"], display: "swap", preload: false, variable: "--b-intertight" });
const fraunces = Fraunces({ subsets: ["latin"], display: "swap", preload: false, variable: "--b-fraunces" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], display: "swap", preload: false, variable: "--b-spacegrotesk" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], display: "swap", preload: false, weight: ["500", "600"], variable: "--b-cormorant" });
const workSans = Work_Sans({ subsets: ["latin"], display: "swap", preload: false, variable: "--b-worksans" });
const nunito = Nunito({ subsets: ["latin"], display: "swap", preload: false, variable: "--b-nunito" });
const syne = Syne({ subsets: ["latin"], display: "swap", preload: false, variable: "--b-syne" });
const lora = Lora({ subsets: ["latin"], display: "swap", preload: false, variable: "--b-lora" });
const sourceSans = Source_Sans_3({ subsets: ["latin"], display: "swap", preload: false, variable: "--b-sourcesans" });

export const metadata: Metadata = {
  title: `Build your site - ${site.name}`,
  description:
    "Build your website one layer at a time: your colours, type, nav bar, hero, features, page transitions and footer, with your own name, video and photos. Then send it to Sam.",
};

export default function BuildPage() {
  const fonts = [newsreader, dmSans, anton, manrope, bodoni, inter, interTight, fraunces, spaceGrotesk, cormorant, workSans, nunito, syne, lora, sourceSans]
    .map((f) => f.variable)
    .join(" ");
  return (
    <main id="main">
      <Builder fontClass={fonts} />
    </main>
  );
}
