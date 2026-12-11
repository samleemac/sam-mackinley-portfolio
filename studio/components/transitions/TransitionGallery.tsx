"use client";

import { DemoGallery, type Demo, type DemoGroup } from "@/components/DemoGallery";
import { ArchDemo, GlowDemo, PixelDemo, TiltStackDemo } from "./SectionDemos";
import { RiseFastDemo, RiseStraightDemo, RiseTiltDemo, ShuffleDemo } from "./PageDemos";

const DEMOS: Demo[] = [
  {
    id: "arch",
    group: "section",
    title: "Arch reveal",
    tags: ["Scroll", "SVG edge"],
    desc: "The next section rises with a soft hump in its top edge that widens and flattens as it lands, while the photo behind scrolls at half speed.",
    who: "Hollow Pine, cabins in the woods",
    Component: ArchDemo,
  },
  {
    id: "tilt-stack",
    group: "section",
    title: "Tilted card stack",
    tags: ["Scroll", "3D"],
    desc: "A rounded card slides over a pinned dark section, tipped back and turned a few degrees, and straightens out as it settles on top.",
    who: "Quest & Cup, a board game café",
    Component: TiltStackDemo,
  },
  {
    id: "pixel",
    group: "section",
    title: "Pixel dissolve",
    tags: ["Scroll", "Canvas"],
    desc: "A band of square tiles in black, white, green and blue eats the line between a dark section and a white one, then thins out tile by tile.",
    who: "Northline Physio, a clinic",
    Component: PixelDemo,
  },
  {
    id: "glow",
    group: "section",
    title: "Glow dome",
    tags: ["Scroll", "SVG blur"],
    desc: "A black section rises as a tall dome wrapped in an ember glow, from peach to orange to deep red, until the whole screen is night.",
    who: "Ember & Oak, a wood-fired kitchen",
    Component: GlowDemo,
  },
  {
    id: "shuffle",
    group: "page",
    title: "Card shuffle",
    tags: ["Click", "0.9 s"],
    desc: "The page pulls in from the edges, slides sideways out of view as the next page follows it in, then grows back to full screen.",
    who: "Ferro & Lane, architects",
    Component: ShuffleDemo,
  },
  {
    id: "rise",
    group: "page",
    title: "Rise and reveal",
    tags: ["Click", "0.67 s"],
    desc: "The calm one. The next page rises from below with a straight edge while the old one drifts up into shadow, then the headline slides up line by line once it lands.",
    who: "Larkspur, an interior design studio",
    Component: RiseStraightDemo,
  },
  {
    id: "cover",
    group: "page",
    title: "Quick cover",
    tags: ["Click", "0.4 s"],
    desc: "The quick one. A thin white edge leads a dark page up in under half a second, with no headline reveal, and the content settles a touch after it lands.",
    who: "Larkspur, an interior design studio",
    Component: RiseFastDemo,
  },
  {
    id: "tilt-rise",
    group: "page",
    title: "Tilted rise",
    tags: ["Click", "0.67 s"],
    desc: "The angled one. The leading edge starts tilted, left side higher, and levels out three quarters of the way up, while the old page sinks hard into the dark.",
    who: "Larkspur, an interior design studio",
    Component: RiseTiltDemo,
  },
];

const GROUPS: DemoGroup[] = [
  {
    id: "section",
    title: "Section transitions",
    text: "Between one part of a page and the next. These follow the scroll, so try them with your own wheel or finger at full size.",
  },
  {
    id: "page",
    title: "Page transitions",
    text: "Between pages. Click a link inside the demo and the next page takes over. The last three come from one agency site in the reel: the same rising page, tuned three ways.",
  },
];

export function TransitionGallery({ fontClass }: { fontClass?: string }) {
  return (
    <DemoGallery
      demos={DEMOS}
      groups={GROUPS}
      pill="transitions"
      noun="Transition"
      heading="Transitions that carry you through"
      intro="Eight working transitions, between sections and between pages. Press the button inside each one, replay it, or open it full size and try it yourself."
      note="The businesses in these demos are made up."
      endTitle="Want one on your site?"
      endText="Tell me which one caught your eye and it gets built into your pages, in your colours, with a calm version for visitors who prefer less movement."
      endNote="I'd like page or section transitions like the ones on /transitions."
      idPrefix="tx"
      fontClass={fontClass}
    />
  );
}
