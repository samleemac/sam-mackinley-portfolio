import type { Metadata } from "next";
import localFont from "next/font/local";
import { SiteFooter } from "@/components/SiteFooter";
import { salon } from "@/components/social/salon";
import { Social } from "@/components/social/Social";
import { site } from "@/content";

// The made-up salon's lettering. Kept in the project (see app/layout.tsx).
const imbue = localFont({ src: "../../fonts/Imbue.woff2", weight: "400", variable: "--so-face", display: "swap", preload: false });

export const metadata: Metadata = {
  title: `Social media for a salon - ${site.name}`,
  description:
    "An empty Instagram page for a hair salon, filled in a step at a time with the reason for each bit: the name, the bio, the link and the first nine posts. Put your own name on it and copy the plan.",
};

export default function SalonSocialPage() {
  return (
    <>
      <main id="main">
        <Social trade={salon} fontClass={imbue.variable} />
      </main>
      <SiteFooter />
    </>
  );
}
