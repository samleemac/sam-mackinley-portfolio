import type { Metadata } from "next";
import { Alfa_Slab_One, Bodoni_Moda, DM_Sans, Epilogue, Hepta_Slab, Paytone_One, Podkova } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { AboutGallery } from "@/components/abouts/AboutGallery";
import { xmasFonts } from "@/components/xmas/fonts";
import { site } from "@/content";

// Typefaces the demo sites use, handed to them as CSS variables. Only the plain
// one is preloaded: the rest are fetched when a demo that wears them is on the page.
const dmSans = DM_Sans({ subsets: ["latin"], axes: ["opsz"], variable: "--tx-sans", display: "swap" });
const slab = Alfa_Slab_One({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--ab-slab" });
const bodoni = Bodoni_Moda({ subsets: ["latin"], display: "swap", preload: false, style: ["normal", "italic"], variable: "--ab-bodoni" });
const hepta = Hepta_Slab({ subsets: ["latin"], display: "swap", preload: false, variable: "--ab-hepta" });
const epi = Epilogue({ subsets: ["latin"], display: "swap", preload: false, variable: "--ab-epi" });
const paytone = Paytone_One({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--ab-paytone" });
const podkova = Podkova({ subsets: ["latin"], display: "swap", preload: false, variable: "--ab-podkova" });
const fonts = [dmSans, slab, bodoni, hepta, epi, paytone, podkova].map((f) => f.variable).join(" ") + ` ${xmasFonts}`;

export const metadata: Metadata = {
  title: `About and team sections - ${site.name}`,
  description:
    "Six about and team sections to watch or try: two sisters who disagree about everything and whose faces make their bottle, a family firm's history in the rings of a tree, a team you meet by the coats on their pegs, another by what they have for lunch, and one person's life sewn into a sampler.",
};

export default function AboutPagesPage() {
  return (
    <>
      <main id="main" className={fonts}>
        <AboutGallery fontClass={fonts} />
      </main>
      <SiteFooter />
    </>
  );
}
