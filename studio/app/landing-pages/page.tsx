import type { Metadata } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { LandingGallery } from "@/components/landing/LandingGallery";
import { site } from "@/content";

export const metadata: Metadata = {
  title: `Landing pages - ${site.name}`,
  description:
    "Nine whole landing pages to open and scroll: a coffee roaster, a running shoe, an electric car, a flower farm, ice lollies, riding holidays, a photographer's portfolio, a cabin under the stars and a dog food.",
};

export default function LandingPagesPage() {
  return (
    <>
      <main id="main">
        <LandingGallery />
      </main>
      <SiteFooter />
    </>
  );
}
