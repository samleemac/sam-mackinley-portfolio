"use client";

import { DemoGallery, type Demo, type DemoGroup } from "@/components/DemoGallery";
import { ClipRevealDemo, LogoSwitcherDemo, MaskedPanelsDemo } from "./TestDemos1";
import { BeforeAfterDemo, PostcardsDemo } from "./TestDemos2";

const DEMOS: Demo[] = [
  {
    id: "clip",
    group: "classic",
    title: "Clip reveal",
    tags: ["Scroll", "Map"],
    desc: "A dotted map of Spain stays put under the heading. Each review card rises from below, growing as it comes and unclipping from the bottom edge up, while its photo drifts the other way inside it. Then it slides off the top, clipping away, and the busiest dots on the map bloom into little flowers before the next one arrives.",
    who: "Ría, a made-up trips company",
    Component: ClipRevealDemo,
    tryHint: { kind: "scroll", mouse: "Scroll down through the reviews", touch: "Swipe up through the reviews" },
  },
  {
    id: "masked",
    group: "classic",
    title: "Masked panels",
    tags: ["Scroll", "Full screen"],
    desc: "Full-screen photo panels with a review card in the middle of each. The photos are held still while the panels move, so each panel works like a window sliding over its picture: one shrinks away at the top as the next grows from the bottom.",
    who: "Wander, a made-up city break company",
    Component: MaskedPanelsDemo,
    tryHint: { kind: "scroll", mouse: "Scroll down through the panels", touch: "Swipe up through the panels" },
  },
  {
    id: "logos",
    group: "classic",
    title: "Logo switcher",
    tags: ["Click", "Real reviews"],
    desc: "A picture of the project and the review on two tilted cards, with the clients' names along the bottom. Pick a name and the pair drops away as the next rises in, its words coming up one at a time. These are Sam's real clients, in their own words.",
    who: "Sam's own clients: Ostara East, Elle Vie, Recipy and Gijs Running",
    Component: LogoSwitcherDemo,
    tryHint: { kind: "click", mouse: "Click a client's name", touch: "Tap a client's name" },
  },
  {
    id: "postcards",
    group: "made",
    title: "Postcards on the line",
    tags: ["Scroll", "AI-made", "Flip"],
    desc: "Guests' reviews as risograph postcards, printed by ElevenLabs image generation, pegged to a washing line. Scrolling pulls the line along and the cards swing on their pegs as fast as you scroll, then the one that reaches the middle turns over to show what the guest wrote on the back.",
    who: "Casa Mareira, a made-up guesthouse",
    Component: PostcardsDemo,
    tryHint: { kind: "scroll", mouse: "Scroll to pull the line along", touch: "Swipe up to pull the line along" },
  },
  {
    id: "beforeafter",
    group: "made",
    title: "Before and after, in their words",
    tags: ["Scroll", "AI-made", "Proof"],
    desc: "A garden as it was and as it is now. ElevenLabs made the finished photo first, then edited that same photo back to how it started, so nothing but the work changes. Scrolling wipes from before to after, and the customer's words light up in step with the wipe, so the review is read as the work appears.",
    who: "Pedra & Horta, a made-up garden and stonework firm",
    Component: BeforeAfterDemo,
    tryHint: { kind: "scroll", mouse: "Scroll down to wipe to the after", touch: "Swipe up to wipe to the after" },
  },
];

const GROUPS: DemoGroup[] = [
  {
    id: "classic",
    title: "Three that move well",
    text: "Each one keeps a single review in focus and gives it room, with movement that follows your scroll or your click instead of sliding on its own.",
  },
  {
    id: "made",
    title: "Made with AI, built by hand",
    text: "Pictures made with ElevenLabs, so the reviews come with something to look at: a guest's postcard, or the proof of the work itself.",
  },
];

export function TestimonialGallery({ fontClass }: { fontClass?: string }) {
  return (
    <DemoGallery
      demos={DEMOS}
      groups={GROUPS}
      pill="testimonials"
      noun="Section"
      heading="Reviews people actually read"
      intro="Five ways to show what customers say without a grid of grey quote boxes: reviews that clip in over a map, full-screen masked panels, a logo switcher with Sam's real clients, guests' postcards on a washing line, and a before and after that lights up the words as the work appears. Watch them play, or try each one yourself full size."
      note="Businesses are made up apart from the logo switcher, which uses Sam's real clients and their own words. Postcards and garden photos were made with ElevenLabs."
      endTitle="Want one for your business?"
      endText="Your customers' words and your photos, given the room they deserve, with a calmer version for visitors who prefer less movement."
      endNote="I'd like a testimonials section like the ones on /testimonials."
      idPrefix="ts"
      fontClass={fontClass}
    />
  );
}
