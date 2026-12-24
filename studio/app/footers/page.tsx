import type { Metadata } from "next";
import {
  Anton,
  Barlow_Condensed,
  Bodoni_Moda,
  Bowlby_One,
  Bricolage_Grotesque,
  Caveat,
  Courier_Prime,
  Dela_Gothic_One,
  DM_Sans,
  Familjen_Grotesk,
  Gloock,
  IBM_Plex_Mono,
  Instrument_Sans,
  Josefin_Sans,
  Jost,
  Karla,
  Manrope,
  Newsreader,
  Oleo_Script,
  Saira_Extra_Condensed,
  Tenor_Sans,
  Ultra,
  Yesteryear,
} from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { FooterGallery } from "@/components/footers/FooterGallery";
import { site } from "@/content";

// Typefaces the demo footers use, handed to them as CSS variables.
const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--fx-newsreader",
  display: "swap",
});
const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--fx-bodoni",
  display: "swap",
});
const manrope = Manrope({ subsets: ["latin"], variable: "--fx-manrope", display: "swap" });
const dmSans = DM_Sans({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--fx-dmsans",
  display: "swap",
});
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--fx-anton", display: "swap" });

// The second set. Not preloaded: each is only fetched once its footer draws.
const caveat = Caveat({ subsets: ["latin"], display: "swap", preload: false, variable: "--fx-caveat" });
const instrument = Instrument_Sans({ subsets: ["latin"], display: "swap", preload: false, variable: "--fx-instrument" });
const jost = Jost({ subsets: ["latin"], display: "swap", preload: false, variable: "--fx-jost" });
const bowlby = Bowlby_One({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--fx-bowlby" });
const ultra = Ultra({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--fx-ultra" });
const courier = Courier_Prime({ subsets: ["latin"], display: "swap", preload: false, weight: ["400", "700"], variable: "--fx-courier" });
const barlow = Barlow_Condensed({ subsets: ["latin"], display: "swap", preload: false, weight: ["400", "500", "600"], variable: "--fx-barlow" });
const gloock = Gloock({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--fx-gloock" });
const karla = Karla({ subsets: ["latin"], display: "swap", preload: false, variable: "--fx-karla" });
const dela = Dela_Gothic_One({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--fx-dela" });
const familjen = Familjen_Grotesk({ subsets: ["latin"], display: "swap", preload: false, variable: "--fx-familjen" });
const saira = Saira_Extra_Condensed({ subsets: ["latin"], display: "swap", preload: false, weight: ["500", "700"], variable: "--fx-saira" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], display: "swap", preload: false, weight: ["400", "500"], variable: "--fx-plexmono" });
const tenor = Tenor_Sans({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--fx-tenor" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], display: "swap", preload: false, axes: ["opsz", "wdth"], variable: "--fx-bricolage" });
const yesteryear = Yesteryear({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--fx-yesteryear" });
const oleo = Oleo_Script({ subsets: ["latin"], display: "swap", preload: false, weight: "700", variable: "--fx-oleo" });
const josefin = Josefin_Sans({ subsets: ["latin"], display: "swap", preload: false, variable: "--fx-josefin" });

const fontVariables = [
  newsreader, bodoni, manrope, dmSans, anton, caveat, instrument, jost, bowlby, ultra, courier,
  barlow, gloock, karla, dela, familjen, saira, plexMono, tenor, bricolage, yesteryear, oleo,
  josefin,
]
  .map((font) => font.variable)
  .join(" ");

export const metadata: Metadata = {
  title: `Footer examples - ${site.name}`,
  description:
    "Twenty-eight working website footers to test drive. Scroll them full size, put your business name on them, try the colours and pick the ones you want.",
};

export default function FootersPage() {
  return (
    <>
      <main id="main" className={fontVariables}>
        <FooterGallery fontClassName={fontVariables} />
      </main>
      <SiteFooter />
    </>
  );
}
