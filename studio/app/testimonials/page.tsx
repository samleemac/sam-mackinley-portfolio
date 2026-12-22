import type { Metadata } from "next";
import { Bricolage_Grotesque, Caveat, DM_Sans, Newsreader } from "next/font/google";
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
const fun = Bricolage_Grotesque({ subsets: ["latin"], variable: "--tx-fun", display: "swap" });
const fonts = [newsreader, dmSans, hand, fun].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  title: `Testimonial sections - ${site.name}`,
  description:
    "Nine testimonial sections to watch or try: a wall of reviews you can question, reviews rising out of a dotted map, full-screen window seats with pinned-on notes, a client picker with Sam's real clients, guests' postcards on a washing line, a before and after that lights up the customer's words as the work appears, numbers you can count dot by dot, services paired with real clients, and a ring of coffee cups with something to say.",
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
