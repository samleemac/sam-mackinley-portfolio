import type { Metadata } from "next";
import { Caprasimo, DM_Sans, Gochi_Hand, Grandstander, Lilita_One, Newsreader, Zilla_Slab } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { FaqGallery } from "@/components/faqs/FaqGallery";
import { site } from "@/content";

// Typefaces the demo sites use, handed to them as CSS variables. Only the plain
// one is preloaded: the rest are fetched when a demo that wears them is on the page.
const dmSans = DM_Sans({ subsets: ["latin"], axes: ["opsz"], variable: "--tx-sans", display: "swap" });
const capra = Caprasimo({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--fq-capra" });
const lilita = Lilita_One({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--fq-lilita" });
const news = Newsreader({ subsets: ["latin"], display: "swap", preload: false, axes: ["opsz"], style: ["normal", "italic"], variable: "--fq-news" });
const grand = Grandstander({ subsets: ["latin"], display: "swap", preload: false, variable: "--fq-grand" });
const zilla = Zilla_Slab({ subsets: ["latin"], display: "swap", preload: false, weight: ["400", "600", "700"], variable: "--fq-zilla" });
const gochi = Gochi_Hand({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--fq-gochi" });
const fonts = [dmSans, capra, lilita, news, grand, zilla, gochi].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  title: `FAQ sections - ${site.name}`,
  description:
    "Five FAQ sections to watch or try: worries you drop from a balloon to go up, a parrot that's heard every question before, small print that swells up into plain English, a paper fortune teller that opens on the real answers, and a crossword where every answer is one word.",
};

export default function FaqsPage() {
  return (
    <>
      <main id="main" className={fonts}>
        <FaqGallery fontClass={fonts} />
      </main>
      <SiteFooter />
    </>
  );
}
