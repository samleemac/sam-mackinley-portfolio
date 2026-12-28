import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { Fibber } from "@/components/landing/Fibber";
import { site } from "@/content";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--lp-body", display: "swap" });

export const metadata: Metadata = {
  title: `Fibber, an example landing page - ${site.name}`,
  description: "An example landing page for a made-up dog food. Scroll past a very long dog who says nobody's fed him.",
};
export const viewport: Viewport = { themeColor: "#1b3be0" };

export default function Page() {
  return (
    <div className={archivo.variable}>
      <Fibber />
    </div>
  );
}
