"use client";

import { DemoGallery, type Demo, type DemoGroup } from "@/components/DemoGallery";
import { DialDemo, PileDemo, SpotlightDemo } from "./HowDemos1";
import { SheetDemo } from "./SheetDemo";
import { StickyListDemo } from "./StickyListDemo";
import { MessagesDemo, TiltCardsDemo } from "./HowDemos2";
import { BeanDemo } from "./BeanDemo";
import { HeatDemo } from "./HeatDemo";
import { InkDemo } from "./InkDemo";
import { KnotDemo } from "./KnotDemo";
import { YourPartDemo } from "./YourPartDemo";
import { SnowmanDemo } from "../xmas/SnowmanDemo";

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
    id: "christmas",
    group: "lead-christmas",
    title: "One snowman, three steps",
    tags: ["Click", "Rolls"],
    desc: "Each step rolls in and stacks on the last one, so by the time you've read what happens you've got a snowman, with a hat on. Then they're boiler fitters, so there's a button to put the heating on. You know you shouldn't. The house warms up, and he doesn't make it.",
    who: "Calor Quente, made-up boiler fitters",
    Component: SnowmanDemo,
    tryHint: { kind: "click", mouse: "Press the steps, then put the heating on", touch: "Tap the steps, then put the heating on" },
  },
  {
    id: "knot",
    group: "showpieces",
    title: "Pull the end",
    tags: ["Scroll", "Untangles"],
    desc: "For anything people dread. It starts as a knot with all the frightening words caught in it. Scroll and the loose end comes out, the tangle rolls and shrinks, and each word drops free as a step on a straight line, in the only order that works.",
    who: "Nudo, a made-up paperwork service",
    Component: KnotDemo,
    tryHint: { kind: "scroll", mouse: "Scroll down to pull the end", touch: "Swipe up to pull the end" },
  },
  {
    id: "ink",
    group: "showpieces",
    title: "Ink by ink",
    tags: ["Scroll", "Pull it yourself"],
    desc: "A poster printed in front of you. The screen comes down, the squeegee is pulled and there's one more colour, plus the ones it makes with the last. Take hold and pull it yourself, or change an ink and watch the whole print change.",
    who: "Tres Tintas, a made-up screen printer",
    Component: InkDemo,
    tryHint: { kind: "scroll", mouse: "Scroll down, or drag the squeegee when it lands", touch: "Swipe up, or drag the squeegee when it lands" },
  },
  {
    id: "sheet",
    group: "showpieces",
    title: "One sheet, one chair",
    tags: ["Scroll", "3D"],
    desc: "Say how tall you are and the chair is drawn to fit. Then it comes to bits, the parts drop into the one sheet they're cut from, grain and all, get stacked flat for the post and knock back together. Drag to walk round it.",
    who: "Tablero, a made-up chair maker",
    Component: SheetDemo,
    tryHint: { kind: "scroll", mouse: "Set your height, scroll down, drag to turn it", touch: "Set your height, swipe up, drag to turn it" },
  },
  {
    id: "heat",
    group: "showpieces",
    title: "Where the heat goes",
    tags: ["Scroll", "Live numbers"],
    desc: "Insulation is invisible, so here's a house cut in half on a cold night, with heat really moving through it. Each job goes on as you scroll, that leak goes dark and the cost of the night drops. Point anywhere for the temperature, or open the door.",
    who: "Quente, a made-up insulation firm",
    Component: HeatDemo,
    tryHint: { kind: "scroll", mouse: "Scroll down, and point at the house", touch: "Swipe up, and touch the house" },
  },
  {
    id: "bean",
    group: "showpieces",
    title: "Follow the bean",
    tags: ["Scroll", "Your name on it"],
    desc: "One coffee bean goes through the whole works: out of the sack, round the drum until it's brown, past the fan, onto the scales it tips, into a bag stamped with your name and down to your step. Scroll back and it all runs in reverse.",
    who: "Tostado, a made-up coffee roaster",
    Component: BeanDemo,
    tryHint: { kind: "scroll", mouse: "Type your name, then scroll down", touch: "Type your name, then swipe up" },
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
    id: "lead-christmas",
    title: "For Christmas",
    text: "Three steps is exactly how many snowballs you need.",
  },
  {
    id: "showpieces",
    title: "Showpieces",
    text: "One idea each, taken all the way. They explain by doing it in front of you, so nobody has to picture anything.",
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
      intro="Thirteen ways to show what happens after someone gets in touch, so nobody has to ask: a knot that pulls out straight, a poster printed ink by ink, a sheet of ply that turns into a chair, a house that shows where its heat goes, a coffee bean to follow, and quieter ones for a photographer, a guesthouse and a window cleaner. Watch them play, or try each one yourself full size."
      note="Businesses are made up, apart from Sam's own process; the kitchen was made with Higgsfield, and other photos are from Sam's projects."
      endTitle="Want one for your business?"
      endText="Your steps, your photos and your words, laid out so people know exactly what they're signing up for, and a calmer version for visitors who prefer less movement."
      endNote="I'd like a how it works section like the ones on /how-it-works."
      idPrefix="hw"
      fontClass={fontClass}
    />
  );
}
