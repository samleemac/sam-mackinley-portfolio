"use client";

import { DemoGallery, type Demo, type DemoGroup } from "@/components/DemoGallery";
import { FullMenuDemo, IslandNavDemo, StorefrontNavDemo } from "./NavDemos";

const DEMOS: Demo[] = [
  {
    id: "storefront",
    group: "classic",
    title: "Storefront nav",
    tags: ["Hover", "Scroll", "Make it yours"],
    desc: "Clear over the hero, then a floating glass island once you scroll. One dropdown panel slides and resizes between menus, Add flies into the bag, and Make it yours swaps the name and the trade.",
    who: "a made-up shop in five trades",
    Component: StorefrontNavDemo,
    tryHint: {
      kind: "pointer",
      mouse: "Hover the links, scroll the page, then make it yours",
      touch: "Tap Menu, scroll the page, then make it yours",
    },
  },
  {
    id: "island",
    group: "new",
    title: "Island nav",
    tags: ["Hover", "Scroll", "Click"],
    desc: "One black pill that changes shape with what you're doing: a progress ring and the section you're in, a dot while you scroll down, links when you hover, and a contact card when you press Contact.",
    who: "Sam's studio site",
    Component: IslandNavDemo,
    tryHint: {
      kind: "click",
      mouse: "Scroll, hover the black pill, then press Contact",
      touch: "Scroll, tap the black pill, then Contact",
    },
  },
  {
    id: "full-menu",
    group: "new",
    title: "Full-screen menu",
    tags: ["Click", "Hover"],
    desc: "The Menu button opens a dark room that spills out of the button itself. Big links rise in, letters roll to italic as you hover and a picture wipes in beside them. Pick a page and it all folds back into the button.",
    who: "Sam's studio site",
    Component: FullMenuDemo,
    tryHint: {
      kind: "click",
      mouse: "Open the menu, hover the links, pick one",
      touch: "Open the menu and pick a page",
    },
  },
];

const GROUPS: DemoGroup[] = [
  {
    id: "classic",
    title: "The classic, made better",
    text: "The shop nav most sites need, with the details that make it feel finished. Make it yours to see it in your trade.",
  },
  {
    id: "new",
    title: "Two that people remember",
    text: "Popular on studio and agency sites: a nav that changes shape, and a menu that takes over the screen.",
  },
];

export function NavGallery({ fontClass }: { fontClass?: string }) {
  return (
    <DemoGallery
      demos={DEMOS}
      groups={GROUPS}
      pill="navbars"
      noun="Nav bar"
      heading="Nav bars, made yours"
      intro="Three working nav bars. Watch them play, or try each one yourself full size."
      note="Hover, scroll and click: they all really work."
      endTitle="Want one on your site?"
      endText="Pick the one you like and it gets built into your pages, with your name, colours and links, and a calmer version for visitors who prefer less movement."
      endNote="I'd like a nav bar like the ones on /navbars."
      idPrefix="nv"
      fontClass={fontClass}
    />
  );
}
