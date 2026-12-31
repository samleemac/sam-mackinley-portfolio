import type { Metadata } from "next";
import {
  Abril_Fatface,
  Big_Shoulders,
  Bricolage_Grotesque,
  DM_Sans,
  Figtree,
  Funnel_Display,
  Gabarito,
  Hanken_Grotesk,
  Instrument_Serif,
  Italiana,
  Literata,
  Onest,
  Red_Hat_Mono,
  Rethink_Sans,
  Rubik,
  Schibsted_Grotesk,
  Syne,
  Urbanist,
} from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { CardGallery } from "@/components/cards/CardGallery";
import { site } from "@/content";

const dmSans = DM_Sans({ subsets: ["latin"], axes: ["opsz"], variable: "--tx-sans", display: "swap" });

// One voice for each demo. None is preloaded: a font's only fetched when the
// demo that wears it is on the page.
const gabarito = Gabarito({ subsets: ["latin"], display: "swap", preload: false, weight: ["700"], variable: "--cd-gabarito" });
const figtree = Figtree({ subsets: ["latin"], display: "swap", preload: false, variable: "--cd-figtree" });
const italiana = Italiana({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--cd-italiana" });
const schibsted = Schibsted_Grotesk({ subsets: ["latin"], display: "swap", preload: false, variable: "--cd-schibsted" });
const funnel = Funnel_Display({ subsets: ["latin"], display: "swap", preload: false, variable: "--cd-funnel" });
const onest = Onest({ subsets: ["latin"], display: "swap", preload: false, variable: "--cd-onest" });
const literata = Literata({ subsets: ["latin"], display: "swap", preload: false, variable: "--cd-literata" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], display: "swap", preload: false, variable: "--cd-bricolage" });
const rethink = Rethink_Sans({ subsets: ["latin"], display: "swap", preload: false, variable: "--cd-rethink" });
const redhat = Red_Hat_Mono({ subsets: ["latin"], display: "swap", preload: false, variable: "--cd-redhat" });
const urbanist = Urbanist({ subsets: ["latin"], display: "swap", preload: false, variable: "--cd-urbanist" });
const abril = Abril_Fatface({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--cd-abril" });
const hanken = Hanken_Grotesk({ subsets: ["latin"], display: "swap", preload: false, variable: "--cd-hanken" });
const syne = Syne({ subsets: ["latin"], display: "swap", preload: false, variable: "--cd-syne" });
const shoulders = Big_Shoulders({ subsets: ["latin"], display: "swap", preload: false, variable: "--cd-shoulders" });
const instrument = Instrument_Serif({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--cd-instrument" });
const rubik = Rubik({ subsets: ["latin"], display: "swap", preload: false, variable: "--cd-rubik" });
const fonts = [rubik, dmSans, gabarito, figtree, italiana, schibsted, funnel, onest, literata, bricolage, rethink, redhat, urbanist, abril, hanken, syne, shoulders, instrument].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  title: `Card interactions - ${site.name}`,
  description:
    "Seventeen card hover effects to watch or try: working UI on top of a photo, a blurred photo with a list that ticks itself off, a picture that opens in a circle where you point, corners that come off, reviews and biographies that arrive when you stop, one enormous word, patterns, a glow that follows you, a sunrise, ingredients that drop in behind the jar, 3D toys, and cards that change a picture on the other side of the page.",
};

export default function CardInteractionsPage() {
  return (
    <>
      <main id="main" className={fonts}>
        <CardGallery fontClass={fonts} />
      </main>
      <SiteFooter />
    </>
  );
}
