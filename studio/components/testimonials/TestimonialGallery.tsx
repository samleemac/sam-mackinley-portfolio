"use client";

import { DemoGallery, type Demo, type DemoGroup } from "@/components/DemoGallery";
import { ClipRevealDemo, LogoSwitcherDemo, MaskedPanelsDemo } from "./TestDemos1";
import { BeforeAfterDemo, PostcardsDemo } from "./TestDemos2";

const DEMOS: Demo[] = [
  {
    id: "clip",
    group: "classic",
    title: "Postcards from the map",
    tags: ["Scroll", "Where they came from"],
    desc: "Shows how far the word has spread. A dotted map of Spain sits under one big number, and each guest's review rises up out of it, opening from the bottom as it grows while their trip photo drifts slowly inside. It carries on up and away, and the busiest spots on the map burst into flowers before the next one surfaces.",
    who: "Ría, a made-up trips company",
    Component: ClipRevealDemo,
    tryHint: { kind: "scroll", mouse: "Scroll down through the reviews", touch: "Swipe up through the reviews" },
  },
  {
    id: "masked",
    group: "classic",
    title: "Window seats",
    tags: ["Scroll", "Full screen", "Stickers"],
    desc: "Each trip gets the whole screen. The photos stay perfectly still while the frames around them slide, so scrolling feels like moving from one window seat to the next. The reviews are pinned on like notes: taped on, tipped at an angle, with a bright offset shadow, a sticker and stars in that trip's colour, leaning a little as their window passes.",
    who: "Wander, a made-up city break company",
    Component: MaskedPanelsDemo,
    tryHint: { kind: "scroll", mouse: "Scroll down through the panels", touch: "Swipe up through the panels" },
  },
  {
    id: "logos",
    group: "classic",
    title: "Pick a client",
    tags: ["Click", "Real reviews"],
    desc: "Lets visitors choose whose story to hear. Every client is a name along the bottom; tap one and their site and their words land as a pair of tilted cards, the old pair dropping out of focus and the new quote arriving a word at a time. Sam's real clients, quoted exactly.",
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
    desc: "A garden as it was and as it is now, shot like a real site photo on an overcast day. ElevenLabs made the finished photo first, then edited that same photo back to how it started, so nothing but the work changes. Scrolling wipes from before to after, and the customer's words light up in step with the wipe, so the review is read as the work appears.",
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
      intro="Five ways to show what customers say without a grid of grey quote boxes: reviews rising out of a map, full-screen window seats with pinned-on notes, a client picker with Sam's real clients, guests' postcards on a washing line, and a before and after that lights up the words as the work appears. Watch them play, or try each one yourself full size."
      note="Businesses are made up apart from Pick a client, which uses Sam's real clients and their own words. Postcards and garden photos were made with ElevenLabs."
      endTitle="Want one for your business?"
      endText="Your customers' words and your photos, given the room they deserve, with a calmer version for visitors who prefer less movement."
      endNote="I'd like a testimonials section like the ones on /testimonials."
      idPrefix="ts"
      fontClass={fontClass}
    />
  );
}
