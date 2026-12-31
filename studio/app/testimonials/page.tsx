import type { Metadata } from "next";
import {
  Atkinson_Hyperlegible,
  Big_Shoulders,
  Bowlby_One,
  Bricolage_Grotesque,
  Caveat,
  Covered_By_Your_Grace,
  DM_Sans,
  Fredoka,
  Gabarito,
  Gochi_Hand,
  Homemade_Apple,
  IM_Fell_English,
  Lexend,
  Newsreader,
  Reenie_Beanie,
  Rokkitt,
  Rozha_One,
  Spectral,
  Tilt_Warp,
} from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { TestimonialGallery } from "@/components/testimonials/TestimonialGallery";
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
const hand = Caveat({ subsets: ["latin"], variable: "--tx-hand", display: "swap" });
const fun = Bricolage_Grotesque({ subsets: ["latin"], variable: "--tx-fun", display: "swap" });

// The showpieces each have their own voice, and a few have several people's
// handwriting. None is preloaded: a font is fetched only when it's on the page.
const bowlby = Bowlby_One({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--ts-bowlby" });
const rokkitt = Rokkitt({ subsets: ["latin"], display: "swap", preload: false, variable: "--ts-rokkitt" });
const fell = IM_Fell_English({ subsets: ["latin"], display: "swap", preload: false, weight: "400", style: ["normal", "italic"], variable: "--ts-fell" });
const fredoka = Fredoka({ subsets: ["latin"], display: "swap", preload: false, variable: "--ts-fredoka" });
const lexend = Lexend({ subsets: ["latin"], display: "swap", preload: false, variable: "--ts-lexend" });
const shoulders = Big_Shoulders({ subsets: ["latin"], display: "swap", preload: false, variable: "--ts-shoulders" });
const rozha = Rozha_One({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--ts-rozha" });
const gabarito = Gabarito({ subsets: ["latin"], display: "swap", preload: false, variable: "--ts-gabarito" });
const reenie = Reenie_Beanie({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--ts-reenie" });
const apple = Homemade_Apple({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--ts-apple" });
const gochi = Gochi_Hand({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--ts-gochi" });
const grace = Covered_By_Your_Grace({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--ts-grace" });
const tilt = Tilt_Warp({ subsets: ["latin"], display: "swap", preload: false, variable: "--ts-tilt" });
const atkinson = Atkinson_Hyperlegible({ subsets: ["latin"], display: "swap", preload: false, weight: ["400", "700"], variable: "--ts-atkinson" });
const spectral = Spectral({ subsets: ["latin"], display: "swap", preload: false, weight: ["300", "400"], variable: "--tt-spectral" });
const fonts = [spectral, atkinson, tilt, newsreader, dmSans, hand, fun, bowlby, rokkitt, fell, fredoka, lexend, shoulders, rozha, gabarito, reenie, apple, gochi, grace].map((f) => f.variable).join(" ") + ` ${xmasFonts}`;

export const metadata: Metadata = {
  title: `Testimonial sections - ${site.name}`,
  description:
    "Twenty-one testimonial sections to watch or try: a whale made of the words of the people who saw it, a choir that sings its reviews, jeans that fade over ten years of them, one review with five opinions, a vet's x-rays held up to the light, a grapevine of who told whom, a signed plaster cast, a capsule machine, folded theatre posters, a climbing wall, a wall of reviews you can question, reviews rising out of a dotted map, full-screen window seats with pinned-on notes, a client picker with Sam's real clients, guests' postcards on a washing line, a before and after that lights up the customer's words as the work appears, numbers you can count dot by dot, services paired with real clients, and a ring of coffee cups with something to say.",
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
