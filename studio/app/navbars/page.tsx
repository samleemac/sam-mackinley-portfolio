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
    "Twenty working nav bars to watch or try, including a nav that builds your shortlist, a smart sticky nav, a thumb bar, a search-first nav, a picture menu, an open-now bar, a you-are-here nav, a next-slot booking nav, an announcement bar, a basket nav, a wordmark nav, a call-back nav, a dock, a push-aside menu, a sticky book bar, a command menu and a mega menu that waits for you.",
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
