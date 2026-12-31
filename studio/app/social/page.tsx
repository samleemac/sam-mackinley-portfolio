import type { Metadata } from "next";
import localFont from "next/font/local";
import { SiteFooter } from "@/components/SiteFooter";
import { coffee } from "@/components/social/coffee";
import { Social } from "@/components/social/Social";
import { site } from "@/content";

// The made-up café's lettering. Kept in the project (see app/layout.tsx).
const shrikhand = localFont({ src: "../fonts/Shrikhand.woff2", weight: "400", variable: "--so-face", display: "swap", preload: false });

export const metadata: Metadata = {
  title: `Social media for a coffee shop - ${site.name}`,
  description: "An empty Instagram page, filled in a step at a time with the reason for each bit: the name, the bio, the link and the first nine posts. Put your own name on it and copy the plan.",
};

export default function SocialPage() {
  return (
    <>
      <main id="main">
        <Social trade={coffee} fontClass={shrikhand.variable} />
      </main>
      <SiteFooter />
    </>
  );
}
