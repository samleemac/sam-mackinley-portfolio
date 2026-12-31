import type { Metadata, Viewport } from "next";
import { Instrument_Serif } from "next/font/google";
import localFont from "next/font/local";
import { Header } from "@/components/Header";
import { CalmHeader } from "@/components/calm/CalmHeader";
import { LogoScript } from "@/components/LogoScript";
import { Details } from "@/components/details";
import { ViewDock } from "@/components/ViewSwitch";
import { getChosenView } from "@/lib/view-server";
import { DEFAULT_VIEW } from "@/lib/view";
import { site } from "@/content";
import "./fonts/inter-ext.css";
import "./globals.css";

// Kept in the project, not fetched from Google: about one request in ten came
// back in a form Next can't read, and that failed the whole build. One file
// holds both weights.
const inter = localFont({
  src: [
    { path: "./fonts/Inter-latin.woff2", weight: "400" },
    { path: "./fonts/Inter-latin.woff2", weight: "600" },
  ],
  variable: "--font-body",
  display: "swap",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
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
