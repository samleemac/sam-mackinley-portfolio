import type { Metadata } from "next";
import { Anton, Bodoni_Moda, DM_Sans, Manrope, Newsreader } from "next/font/google";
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

const fontVariables = [newsreader, bodoni, manrope, dmSans, anton]
  .map((font) => font.variable)
  .join(" ");

export const metadata: Metadata = {
  title: `Footer examples - ${site.name}`,
  description:
    "Seventeen working website footers to test drive. Scroll them full size, put your business name on them, try the colours and pick the ones you want.",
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
