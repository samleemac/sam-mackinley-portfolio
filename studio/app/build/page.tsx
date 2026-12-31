import type { Metadata } from "next";
import {
  Anton,
  Bodoni_Moda,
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
import localFont from "next/font/local";
import { Builder } from "@/components/build/Builder";
import { site } from "@/content";
import "../fonts/cormorant-ext.css";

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
// In the project for the same reason as Inter (see layout.tsx).
const cormorant = localFont({
  src: [
    { path: "../fonts/CormorantGaramond-latin.woff2", weight: "500" },
    { path: "../fonts/CormorantGaramond-latin.woff2", weight: "600" },
  ],
  adjustFontFallback: "Times New Roman",
  display: "swap",
  preload: false,
  variable: "--b-cormorant",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});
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
