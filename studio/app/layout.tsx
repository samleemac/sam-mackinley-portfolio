import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter } from "next/font/google";
import localFont from "next/font/local";
import { Header } from "@/components/Header";
import { CalmHeader } from "@/components/calm/CalmHeader";
import { LogoScript } from "@/components/LogoScript";
import { Details } from "@/components/details";
import { ViewDock } from "@/components/ViewSwitch";
import { getChosenView } from "@/lib/view-server";
import { DEFAULT_VIEW } from "@/lib/view";
import { site } from "@/content";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-body",
  display: "swap",
});

// The Calm view's quiet accents (section titles, labels).
const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const satoshi = localFont({
  src: "./fonts/Satoshi-Variable.woff2",
  variable: "--font-display",
  weight: "300 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: site.title,
  description: site.description,
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const chosen = await getChosenView();
  const view = chosen ?? DEFAULT_VIEW;

  return (
    <html
      lang="en"
      className={`${inter.variable} ${satoshi.variable} ${instrument.variable}`}
      data-view={view}
      style={{ colorScheme: "light" }}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className={inter.className}>
        <LogoScript />
        <a className="skip-link" href="#main">
          Skip to main content
        </a>
        {view === "calm" ? <CalmHeader /> : <Header />}
        {children}
        <ViewDock current={view} ask={!chosen} />
        <Details />
      </body>
    </html>
  );
}
