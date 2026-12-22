"use client";

import { DemoGallery, type Demo, type DemoGroup } from "@/components/DemoGallery";
import { DialDemo, PileDemo, SpotlightDemo } from "./HowDemos1";
import { StickyListDemo } from "./StickyListDemo";
import { MessagesDemo, TiltCardsDemo } from "./HowDemos2";
import { YourPartDemo } from "./YourPartDemo";

const DEMOS: Demo[] = [
  {
    id: "your-part",
    group: "lead",
    title: "Your part",
    tags: ["Scroll", "Two clocks"],
    desc: "What people want to know is how much of it lands on them. So six weeks go by in one scroll and a kitchen gets built, while two clocks run: ours races, yours barely moves. Then our weeks fold away and only your four short jobs are left.",
    who: "Talla, made-up kitchen fitters",
    Component: YourPartDemo,
    tryHint: { kind: "scroll", mouse: "Scroll right to the end", touch: "Swipe right to the end" },
  },
  {
    id: "dial",
    group: "scroll",
    title: "The dial",
    tags: ["Scroll", "Pinned"],
    desc: "The section starts as a dark panel in the page, opens out to fill the screen and pins. The whole trip sits inside one big dial: as you scroll, a line fills round it and each step comes up in the middle as the last one leaves.",
    who: "Ría Trips, a made-up sea kayak company",
    Component: DialDemo,
    tryHint: { kind: "scroll", mouse: "Scroll down to turn the dial", touch: "Swipe up to turn the dial" },
  },
  {
    id: "pile",
    group: "scroll",
    title: "Stacking cards",
    tags: ["Scroll", "Screenshots"],
    desc: "Each step is a wide card in its own colour with a real screenshot from that stage. Scroll and each one pins, then the next slides up over it, so they pile up with the earlier steps still showing along the top.",
    who: "Sam's own process, with real client work",
    Component: PileDemo,
    tryHint: { kind: "scroll", mouse: "Scroll down over the cards", touch: "Swipe up over the cards" },
  },
  {
    id: "spotlight",
    group: "scroll",
    title: "Spotlight",
    tags: ["Scroll", "Switch"],
    desc: "Every step is a wide card with a picture of that step. Only the one you're reading is in colour; the rest go grey and fade back, so your eye stays on one step at a time. A switch at the top shows the same job from a builder's side.",
    who: "Terra, a made-up groundworks firm",
    Component: SpotlightDemo,
    tryHint: { kind: "scroll", mouse: "Scroll down through the steps", touch: "Swipe up through the steps" },
  },
  {
    id: "sticky",
    group: "scroll",
    title: "Sticky list",
    tags: ["Scroll", "Pick a date"],
    desc: "Pick a Saturday and the steps fill in with that day's plan. The sun's path is worked out for Galicia on that date, so when to meet, which way to face and when the photos arrive are all real. Scroll and the sun goes down, and the picture takes on its light.",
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
    id: "lead",
    title: "Start with this one",
    text: "The others explain what the business does. This one answers what people are really asking: what do I have to do?",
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
      intro="Seven ways to show what happens after someone gets in touch, so nobody has to ask: a dial for a kayak company, stacking cards for Sam's own process, a spotlight for a groundworks firm, a sticky list for a photographer, tilted cards for a guesthouse and every message a window cleaner's customers get. Watch them play, or try each one yourself full size."
      note="Businesses are made up, apart from Sam's own process; the kitchen was made with Higgsfield, and other photos are from Sam's projects."
      endTitle="Want one for your business?"
      endText="Your steps, your photos and your words, laid out so people know exactly what they're signing up for, and a calmer version for visitors who prefer less movement."
      endNote="I'd like a how it works section like the ones on /how-it-works."
      idPrefix="hw"
      fontClass={fontClass}
    />
  );
}
