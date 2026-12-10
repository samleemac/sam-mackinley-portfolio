import type { Metadata } from "next";
import { Anton, Manrope, Newsreader } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { TemplatePills } from "@/components/TemplatePills";
import { StackBuilder } from "@/components/stack/StackBuilder";
import { site } from "@/content";
import styles from "./templates.module.css";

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
  title: `Make it yours - ${site.name}`,
  description:
    "Build a homepage for your business in a minute and send it to Sam, or try a nav bar or a footer on its own.",
};

// Templates opens straight into the homepage builder. Nav bars and footers are a
// pill away for anyone who only wants one piece.
export default function TemplatesPage() {
  return (
    <div className={`${manrope.variable} ${newsreader.variable} ${anton.variable}`}>
      <main id="main">
        <section className={styles.hero}>
          <h1 className={styles.title}>Make it yours</h1>
          <p className={styles.lede}>
            Build a homepage for your business in a minute. Pick your line of work, your name and a
            few parts, watch it come together, then send it to Sam.
          </p>
          <TemplatePills current="homepage" />
          <p className={styles.note}>
            Sample words and drawings. Your own photos and copy go in. Dashed picks are suggestions:
            tap one to keep it.
          </p>
        </section>
        <StackBuilder />
      </main>
      <SiteFooter />
    </div>
  );
}
