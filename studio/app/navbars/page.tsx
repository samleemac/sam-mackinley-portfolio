import type { Metadata } from "next";
import {
  Abril_Fatface,
  Anton,
  Archivo,
  Bagel_Fat_One,
  Barlow_Condensed,
  DM_Sans,
  Figtree,
  Gloock,
  Jost,
  Krona_One,
  Marcellus,
  Newsreader,
  Syne,
  Young_Serif,
} from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { NavGallery } from "@/components/navs/NavGallery";
import { xmasFonts } from "@/components/xmas/fonts";
import { site } from "@/content";

const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--tx-serif",
  display: "swap",
});
const dmSans = DM_Sans({ subsets: ["latin"], axes: ["opsz"], variable: "--tx-sans", display: "swap" });

// The showpieces each have their own voice. None of these is preloaded: a
// font is fetched only when the demo that wears it is on the page.
const krona = Krona_One({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--nv-krona" });
const barlow = Barlow_Condensed({ subsets: ["latin"], display: "swap", preload: false, weight: ["500", "700"], variable: "--nv-barlow" });
const gloock = Gloock({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--nv-gloock" });
const anton = Anton({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--nv-anton" });
const archivo = Archivo({ subsets: ["latin"], display: "swap", preload: false, axes: ["wdth"], variable: "--nv-archivo" });
const syne = Syne({ subsets: ["latin"], display: "swap", preload: false, variable: "--nv-syne" });
const young = Young_Serif({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--nv-young" });
const jost = Jost({ subsets: ["latin"], display: "swap", preload: false, variable: "--nv-jost" });
const abril = Abril_Fatface({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--nv-abril" });
const figtree = Figtree({ subsets: ["latin"], display: "swap", preload: false, variable: "--nv-figtree" });
const marcellus = Marcellus({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--nv-marcellus" });
const bagel = Bagel_Fat_One({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--nv-bagel" });

export const metadata: Metadata = {
  title: `Nav bars - ${site.name}`,
  description:
    "Thirty-two working nav bars to watch or try, including a small bar that unfolds into the whole menu, a bar of real glass, a split-flap departures board, a museum floor plan you walk through, a department store lift, a book with index tabs, a nav that builds your shortlist, a smart sticky nav, a thumb bar, a search-first nav, a picture menu, an open-now bar, a you-are-here nav, a next-slot booking nav, an announcement bar, a basket nav, a wordmark nav, a call-back nav, a dock, a push-aside menu, a sticky book bar, a command menu and a mega menu that waits for you.",
};

export default function NavBarsPage() {
  const fonts = [newsreader, dmSans, krona, barlow, gloock, anton, archivo, syne, young, jost, abril, figtree, bagel, marcellus].map((f) => f.variable).join(" ") + ` ${xmasFonts}`;
  return (
    <>
      <main id="main" className={fonts}>
        <NavGallery fontClass={fonts} />
      </main>
      <SiteFooter />
    </>
  );
}
