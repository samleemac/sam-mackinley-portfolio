import type { Metadata } from "next";
import { Bagel_Fat_One, Bowlby_One, Caprasimo, DM_Sans, Gochi_Hand, Grandstander, Lilita_One, Newsreader, Rokkitt, Shrikhand, Unbounded, Zilla_Slab } from "next/font/google";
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
const bagel = Bagel_Fat_One({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--fq-bagel" });
const shrik = Shrikhand({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--fq-shrik" });
const rokk = Rokkitt({ subsets: ["latin"], display: "swap", preload: false, variable: "--fq-rokk" });
const unb = Unbounded({ subsets: ["latin"], display: "swap", preload: false, variable: "--fq-unb" });
const bowl = Bowlby_One({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--fq-bowl" });
const fonts = [dmSans, capra, lilita, news, grand, zilla, gochi, bagel, shrik, rokk, unb, bowl].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  title: `FAQ sections - ${site.name}`,
  description:
    "Ten FAQ sections to watch or try: worries you drop from a balloon, a parrot that's heard it all, small print that swells into plain English, a dachshund who digs up the answers, ice lollies with the answer on the stick, answers burnt onto toast, an eye test and a ball that tells the truth.",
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
