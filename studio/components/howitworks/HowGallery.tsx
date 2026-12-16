"use client";

import { DemoGallery, type Demo, type DemoGroup } from "@/components/DemoGallery";
import { DialDemo, PileDemo, SpotlightDemo } from "./HowDemos1";
import { MessagesDemo, StickyListDemo, TiltCardsDemo } from "./HowDemos2";

const DEMOS: Demo[] = [
  {
    id: "dial",
    group: "turn",
    title: "The dial",
    tags: ["Click", "Drag"],
    desc: "The whole process round a clock face. The hand ticks on to each stop with a little overshoot, the photo in the middle changes and the words beside it follow, with the time of day for each step. Tap a number, press Next or drag the hand round.",
    who: "Ría Trips, a made-up sea kayak company",
    Component: DialDemo,
    tryHint: { kind: "click", mouse: "Press Next stop, tap a number, or drag the hand", touch: "Tap Next stop, or drag the hand round" },
  },
  {
    id: "pile",
    group: "scroll",
    title: "Photo stack",
    tags: ["Scroll", "Screenshots"],
    desc: "A card for each stage, each in its own colour with a screenshot of real work from that stage. Scroll and they drop onto the pile one by one, so by the end you're holding the whole project, with the earlier stages still showing at the edges.",
    who: "Sam's own process, with real client work",
    Component: PileDemo,
    tryHint: { kind: "scroll", mouse: "Scroll down over the cards", touch: "Swipe up over the cards" },
  },
  {
    id: "spotlight",
    group: "scroll",
    title: "Spotlight",
    tags: ["Scroll", "Focus"],
    desc: "A dark stage with one light. Only the step you're on is lit; the ones you've passed fade right out and the next waits in the dark, so there's never more than one thing to read. The photo beside it comes up in the same light.",
    who: "Terra, a made-up groundworks firm",
    Component: SpotlightDemo,
    tryHint: { kind: "scroll", mouse: "Scroll down through the steps", touch: "Swipe up through the steps" },
  },
  {
    id: "sticky",
    group: "scroll",
    title: "Sticky list",
    tags: ["Scroll", "Photos"],
    desc: "A few short paragraphs to read at your own pace. The numbers down the side show which one you're on, with a line that fills as you go, and the photo on the right changes to match. Tap a number to jump.",
    who: "Lume, a made-up photographer",
    Component: StickyListDemo,
    tryHint: { kind: "scroll", mouse: "Scroll down, or click a number", touch: "Swipe up, or tap a number" },
  },
  {
    id: "tilt",
    group: "scroll",
    title: "Tilted cards",
    tags: ["Scroll", "Sideways"],
    desc: "The steps as a row of cards that moves sideways as you scroll down. Each one swings in at an angle, settles straight in the middle with its number popping on, then leans away as the next arrives.",
    who: "Casa da Fonte, a made-up guesthouse",
    Component: TiltCardsDemo,
    tryHint: { kind: "scroll", mouse: "Scroll down to move the cards along", touch: "Swipe up to move the cards along" },
  },
  {
    id: "messages",
    group: "scroll",
    title: "Every message you'll get",
    tags: ["Scroll", "Proof"],
    desc: "Instead of describing the process, show it: the actual texts a customer gets from booking to paying, arriving on a phone as you scroll. The van moves on the map, the before and after wipes across, the bill gets paid. It answers \"what happens next?\" with the real thing.",
    who: "Brightside, a made-up window cleaner",
    Component: MessagesDemo,
    tryHint: { kind: "scroll", mouse: "Scroll down to get the next message", touch: "Swipe up to get the next message" },
  },
];

const GROUPS: DemoGroup[] = [
  {
    id: "turn",
    title: "Turn through it",
    text: "For a process that's short and the same every time. The visitor moves it on, at their own speed.",
  },
  {
    id: "scroll",
    title: "Scroll through it",
    text: "The steps follow the page as it scrolls, so reading on is all it takes. Each keeps one step in focus at a time.",
  },
];

export function HowGallery({ fontClass }: { fontClass?: string }) {
  return (
    <DemoGallery
      demos={DEMOS}
      groups={GROUPS}
      pill="how"
      noun="Section"
      heading="How it works, made clear"
      intro="Six ways to show what happens after someone gets in touch, so nobody has to ask: a dial for a kayak company, a photo stack of Sam's own process, a spotlight for a groundworks firm, a sticky list for a photographer, tilted cards for a guesthouse and every message a window cleaner's customers get. Watch them play, or try each one yourself full size."
      note="Businesses are made up, apart from Sam's own process; photos are from Sam's projects."
      endTitle="Want one for your business?"
      endText="Your steps, your photos and your words, laid out so people know exactly what they're signing up for, and a calmer version for visitors who prefer less movement."
      endNote="I'd like a how it works section like the ones on /how-it-works."
      idPrefix="hw"
      fontClass={fontClass}
    />
  );
}
