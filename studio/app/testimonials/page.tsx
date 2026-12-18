import type { Metadata } from "next";
import { Caveat, DM_Sans, Newsreader } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { TestimonialGallery } from "@/components/testimonials/TestimonialGallery";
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
const hand = Caveat({ subsets: ["latin"], variable: "--tx-hand", display: "swap" });
const fonts = [newsreader, dmSans, hand].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  title: `Testimonial sections - ${site.name}`,
  description:
    "Five testimonial sections to watch or try: reviews that clip in over a dotted map, full-screen masked panels, a logo switcher with Sam's real clients, guests' postcards on a washing line, and a before and after that lights up the customer's words as the work appears.",
};

export default function TestimonialsPage() {
  return (
    <>
      <main id="main" className={fonts}>
        <TestimonialGallery fontClass={fonts} />
      </main>
      <SiteFooter />
    </>
  );
}
