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
    "Three working nav bars to watch or try: a shop nav you can make your own, an island that changes shape, and a full-screen menu.",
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
