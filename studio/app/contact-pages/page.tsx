import type { Metadata } from "next";
import { Anton, Anybody, Caveat, DM_Sans, Familjen_Grotesk, Grenze, Grenze_Gotisch, Martian_Mono, Newsreader, Pixelify_Sans, VT323, Ysabeau } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { ContactGallery } from "@/components/contacts/ContactGallery";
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
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--ft-display", display: "swap" });
const hand = Caveat({ subsets: ["latin"], variable: "--tx-hand", display: "swap" });

// The showpieces each have their own voice. None of these is preloaded: a
// font is fetched only when the demo that wears it is on the page.
const familjen = Familjen_Grotesk({ subsets: ["latin"], display: "swap", preload: false, variable: "--ct-familjen" });
const gotisch = Grenze_Gotisch({ subsets: ["latin"], display: "swap", preload: false, variable: "--ct-gotisch" });
const grenze = Grenze({ subsets: ["latin"], display: "swap", preload: false, weight: ["400", "600"], variable: "--ct-grenze" });
const anybody = Anybody({ subsets: ["latin"], display: "swap", preload: false, axes: ["wdth"], variable: "--ct-anybody" });
const martian = Martian_Mono({ subsets: ["latin"], display: "swap", preload: false, axes: ["wdth"], variable: "--ct-martian" });
const ysabeau = Ysabeau({ subsets: ["latin"], display: "swap", preload: false, variable: "--ct-ysabeau" });
const pixel = Pixelify_Sans({ subsets: ["latin"], display: "swap", preload: false, variable: "--ct-pixel" });
const vt = VT323({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--ct-vt" });
const fonts = [pixel, vt, newsreader, dmSans, anton, hand, familjen, gotisch, grenze, anybody, martian, ysabeau].map((f) => f.variable).join(" ") + ` ${xmasFonts}`;

export const metadata: Metadata = {
  title: `Contact pages - ${site.name}`,
  description:
    "Sixteen contact pages to try: a house where you point at the leak, a message cut into a record as you say it, a drawing bent into steel with a price, a poster that gets louder with how urgent it is, a patch bay you plug in, a piano tuner's round that stretches to your door, a chat that asks one question at a time, pick a reason with short forms and reply times, book a call, a map with hours, a letter with gaps to fill, WhatsApp first, one big question and a just-tell-us box that shows how it read you.",
};

export default function ContactPagesPage() {
  return (
    <>
      <main id="main" className={fonts}>
        <ContactGallery fontClass={fonts} />
      </main>
      <SiteFooter />
    </>
  );
}
