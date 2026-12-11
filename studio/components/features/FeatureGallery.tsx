"use client";

import { DemoGallery, type Demo, type DemoGroup } from "@/components/DemoGallery";
import { HoverListDemo, StickerDemo } from "./CursorDemos";
import { PhotoColumnDemo, ScatterDemo } from "./MediaDemos";

// Rebuilt from two reels (cursor interactions, media showcase), in the same
// style, with Sam's own projects as the content.
const DEMOS: Demo[] = [
  {
    id: "sticker",
    group: "cursor",
    title: "Sticker cursor",
    tags: ["Hover", "Footer"],
    desc: "A pink star sticker follows your pointer around a big contact footer, a beat behind it, leaning into the turns.",
    who: "Sam's own contact footer",
    Component: StickerDemo,
  },
  {
    id: "hover-list",
    group: "cursor",
    title: "Hover list",
    tags: ["Hover", "Preview"],
    desc: "Big grey words. The one under your pointer turns black and the preview beside it wipes up to that project.",
    who: "Sam's projects by line of work",
    Component: HoverListDemo,
  },
  {
    id: "photo-column",
    group: "media",
    title: "Photo column",
    tags: ["Scroll", "Parallax"],
    desc: "On a dark section the words hold still while a column of pictures runs up past them, faster than the page.",
    who: "Sam's client sites",
    Component: PhotoColumnDemo,
  },
  {
    id: "scatter",
    group: "media",
    title: "Scatter entrance",
    tags: ["Scroll", "Entrance"],
    desc: "Pictures burst out from behind a centred title as the section scrolls in, then keep drifting gently apart.",
    who: "Sam's client sites",
    Component: ScatterDemo,
  },
];

const GROUPS: DemoGroup[] = [
  {
    id: "cursor",
    title: "Cursor interactions",
    text: "Parts of the page that answer your pointer. Move your mouse over them, or press Replay to watch.",
  },
  {
    id: "media",
    title: "Media showcase",
    text: "Ways to give your photos and videos a proper entrance instead of a plain grid. These follow the scroll.",
  },
];

export function FeatureGallery({ fontClass }: { fontClass?: string }) {
  return (
    <DemoGallery
      demos={DEMOS}
      groups={GROUPS}
      pill="features"
      noun="Feature"
      heading="Little features that feel expensive"
      intro="Cursor touches and photo showcases, shown with my own projects. Move your mouse over them, replay them, or open them full size."
      note="Shown with Sam's real client sites."
      endTitle="Want one on your site?"
      endText="Pick the one you like and it gets built into your pages, with your photos and colours, and a calmer version for visitors who prefer less movement."
      endNote="I'd like a feature like the ones on /features."
      idPrefix="ft"
      fontClass={fontClass}
    />
  );
}
