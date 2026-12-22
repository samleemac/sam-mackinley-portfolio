import type { Metadata } from "next";
import { Anton, Caveat, DM_Sans, Newsreader } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { ContactGallery } from "@/components/contacts/ContactGallery";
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
const fonts = [newsreader, dmSans, anton, hand].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  title: `Contact pages - ${site.name}`,
  description:
    "Nine contact pages to try: a house where you point at the leak, a chat that asks one question at a time, pick a reason with short forms and reply times, book a call, a map with hours, a letter with gaps to fill, WhatsApp first, one big question and a just-tell-us box that shows how it read you.",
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
