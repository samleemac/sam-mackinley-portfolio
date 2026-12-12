"use client";

import { DemoGallery, type Demo, type DemoGroup } from "@/components/DemoGallery";
import { HoverListDemo, StickerDemo } from "./CursorDemos";
import { PhotoColumnDemo, ScatterDemo } from "./MediaDemos";
import { LiveRoomDemo } from "./HeroDemos";
import { BeforeAfterDemo } from "./BeforeAfterDemo";

// Rebuilt from two reels (cursor interactions, media showcase), in the same
// style, with Sam's own projects as the content.
const DEMOS: Demo[] = [
  {
    id: "live-room",
    group: "hero",
    title: "Live room",
    tags: ["Hover", "Hero"],
    desc: "A hero where named cursors are at work: Sam rewrites the coloured words, a customer books a call, Google reads the headline. Join in as You, and they say hi.",
    who: "Sam's own homepage",
    Component: LiveRoomDemo,
    tryHint: { kind: "pointer", mouse: "Move near the cursors, click the coloured words or the lights", touch: "Drag near the cursors, tap the coloured words" },
  },
  {
    id: "sticker",
    group: "cursor",
    title: "Sticker cursor",
    tags: ["Hover", "Footer"],
    desc: "A pink star sticker follows your pointer on a spring, leaning into the turns. Letters lift as it passes, and over a link it turns into a label.",
    who: "Sam's own contact footer",
    Component: StickerDemo,
    tryHint: { kind: "pointer", mouse: "Move your mouse around, then click to stick a star", touch: "Drag your finger around, tap to stick a star" },
  },
  {
    id: "hover-list",
    group: "cursor",
    title: "Hover list",
    tags: ["Hover", "Preview"],
    desc: "Big grey words. The one under your pointer turns black and slides over, and the preview glides alongside and wipes to that project.",
    who: "Sam's projects by line of work",
    Component: HoverListDemo,
    tryHint: { kind: "pointer", mouse: "Run your mouse down the list", touch: "Drag your finger down the list" },
  },
  {
    id: "photo-column",
    group: "media",
    title: "Photo column",
    tags: ["Scroll", "Parallax"],
    desc: "On a dark section the words hold still while a column of pictures glides up past them, each one brightening as it crosses the middle.",
    who: "Sam's client sites",
    Component: PhotoColumnDemo,
    tryHint: { kind: "scroll", mouse: "Scroll down inside the page", touch: "Swipe up inside the page" },
  },
  {
    id: "scatter",
    group: "media",
    title: "Scatter entrance",
    tags: ["Scroll", "Entrance"],
    desc: "Pictures burst out from behind a centred title and untwist as they land. Each sits at its own depth, so they shift with your mouse.",
    who: "Sam's client sites",
    Component: ScatterDemo,
    tryHint: { kind: "scroll", mouse: "Scroll down, then move your mouse", touch: "Swipe up inside the page" },
  },
  {
    id: "before-after",
    group: "media",
    title: "Before and after",
    tags: ["Drag", "Proof"],
    desc: "Your work, proved in one drag: the same view before and after, split by a handle that follows the mouse, a finger or the arrow keys. Shown here as a window clean, grime on one side, the view on the other.",
    who: "a made-up window cleaner",
    Component: BeforeAfterDemo,
    tryHint: { kind: "pointer", mouse: "Move or drag across the window", touch: "Drag the handle across" },
  },
];

const GROUPS: DemoGroup[] = [
  {
    id: "hero",
    title: "Hero sections",
    text: "The first thing a visitor sees, made to feel alive. Press Replay to watch, or Try it yourself to join in.",
  },
  {
    id: "cursor",
    title: "Cursor interactions",
    text: "Parts of the page that answer your pointer. Press Replay to watch, or Try it yourself to have a go.",
  },
  {
    id: "media",
    title: "Media showcase",
    text: "Ways to give your photos and videos a proper entrance instead of a plain grid, and to prove your work at a glance.",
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
      intro="Cursor touches and photo showcases, shown with my own projects. Watch them play, or try each one yourself full size."
      note="Shown with Sam's real client sites."
      endTitle="Want one on your site?"
      endText="Pick the one you like and it gets built into your pages, with your photos and colours, and a calmer version for visitors who prefer less movement."
      endNote="I'd like a feature like the ones on /features."
      idPrefix="ft"
      fontClass={fontClass}
    />
  );
}
