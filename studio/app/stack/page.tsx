import type { Metadata } from "next";
import { Anton, Manrope, Newsreader } from "next/font/google";
import { Footer } from "@/components/Footer";
import { StackBuilder } from "@/components/stack/StackBuilder";
import { site } from "@/content";

// Typefaces the mock homepage can switch between, handed over as CSS variables.
// They sit on a wrapper round the page and the footer, so the footer's mini
// homepage can use them too.
const manrope = Manrope({ subsets: ["latin"], variable: "--sk-manrope", display: "swap" });
const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--sk-newsreader",
  display: "swap",
});
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--sk-anton", display: "swap" });

export const metadata: Metadata = {
  title: `Stack your homepage - ${site.name}`,
  description:
    "Pick your line of work, your name and a few parts, and watch a homepage for your business build in front of you. Then send it to Sam.",
};

export default function StackPage() {
  return (
    <div className={`${manrope.variable} ${newsreader.variable} ${anton.variable}`}>
      <main id="main">
        <StackBuilder />
      </main>
      <Footer />
    </div>
  );
}
