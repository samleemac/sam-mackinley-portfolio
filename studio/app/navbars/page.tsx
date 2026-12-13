import type { Metadata } from "next";
import { DM_Sans, Newsreader } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { NavGallery } from "@/components/navs/NavGallery";
import { site } from "@/content";

const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--tx-serif",
  display: "swap",
});
const dmSans = DM_Sans({ subsets: ["latin"], axes: ["opsz"], variable: "--tx-sans", display: "swap" });

export const metadata: Metadata = {
  title: `Nav bars - ${site.name}`,
  description:
    "Twelve working nav bars to watch or try, including nine built around research: a smart sticky nav, a thumb bar, a search-first nav, a picture menu, an open-now bar, a you-are-here nav, a next-slot booking nav, an announcement bar and a basket nav.",
};

export default function NavBarsPage() {
  const fonts = `${newsreader.variable} ${dmSans.variable}`;
  return (
    <>
      <main id="main" className={fonts}>
        <NavGallery fontClass={fonts} />
      </main>
      <SiteFooter />
    </>
  );
}
