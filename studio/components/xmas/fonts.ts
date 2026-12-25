import { Bagel_Fat_One, Caprasimo, Chonburi, Gloock, Gochi_Hand, Marcellus, Paytone_One, Shrikhand, Titan_One, Young_Serif } from "next/font/google";

// The Christmas demos live on eleven different pages, so their typefaces are
// kept together. None is preloaded: each is fetched when something wears it.
const capra = Caprasimo({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--xm-capra" });
const gloock = Gloock({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--xm-gloock" });
const titan = Titan_One({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--xm-titan" });
const young = Young_Serif({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--xm-young" });
const bagel = Bagel_Fat_One({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--xm-bagel" });
const marcellus = Marcellus({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--xm-marc" });
const paytone = Paytone_One({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--xm-pay" });
const shrik = Shrikhand({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--xm-shrik" });
const chon = Chonburi({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--xm-chon" });
const gochi = Gochi_Hand({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--xm-gochi" });

export const xmasFonts = [capra, gloock, titan, young, bagel, marcellus, paytone, shrik, chon, gochi].map((f) => f.variable).join(" ");
