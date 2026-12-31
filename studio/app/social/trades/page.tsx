import type { Metadata } from "next";
import localFont from "next/font/local";
import { SiteFooter } from "@/components/SiteFooter";
import { Social } from "@/components/social/Social";
import { trades } from "@/components/social/trades";
import { site } from "@/content";

// The made-up firm's lettering. Kept in the project (see app/layout.tsx).
const archivo = localFont({ src: "../../fonts/ArchivoSign.woff2", weight: "400", variable: "--so-face", display: "swap", preload: false });

export const metadata: Metadata = {
  title: `Social media for trades - ${site.name}`,
  description:
    "An empty Instagram page for a building firm, filled in a step at a time with the reason for each bit: the name, the bio, the link and the first nine posts. Put your own name on it and copy the plan.",
};

export default function TradesSocialPage() {
  return (
    <>
      <main id="main">
        <Social trade={trades} fontClass={archivo.variable} />
      </main>
      <SiteFooter />
    </>
  );
}
