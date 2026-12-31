"use client";

import { DemoGallery, type Demo, type DemoGroup } from "@/components/DemoGallery";
import { WordsDemo } from "./WordsDemo";
import { HairDemo } from "./HairDemo";
import { YearDemo } from "./YearDemo";
import { ChocDemo } from "./ChocDemo";
import { LaundryDemo } from "./LaundryDemo";
import { PackDemo } from "./PackDemo";
import { CrackerDemo } from "../xmas/CrackerDemo";

const DEMOS: Demo[] = [
  {
    id: "hair",
    group: "lead",
    title: "By the centimetre",
    tags: ["Touch", "Real hair"],
    desc: "A hairdresser with one price list for everybody. Show her how long your hair is and that's what it costs, whoever's underneath it. Grow it to your waist, change your mind, and watch the rest of it hit the floor.",
    who: "Peluquería Rosalía, made up",
    Component: HairDemo,
    tryHint: { kind: "pointer", mouse: "Move up and down the hair", touch: "Drag up and down the hair" },
  },
  {
    id: "words",
    group: "lead-style",
    title: "Nine cents a word",
    tags: ["Swiss style", "Press", "Write your own"],
    desc: "Translators charge by the word, so the sentence is the price list. Press a word to cross it out and the bill drops nine cents, in the biggest, reddest numbers on the page. Most people get rid of “absolutely” first. Or write your own and see what it comes to.",
    who: "Verba, made-up translators",
    Component: WordsDemo,
    tryHint: { kind: "click", mouse: "Cross some words out", touch: "Tap words to cross them out" },
  },
  {
    id: "christmas",
    group: "lead-christmas",
    title: "Pull one",
    tags: ["Drag", "Bangs"],
    desc: "Three prices, each inside a cracker. Take hold of an end and pull: it stretches, it goes off, and out comes a paper crown with the price, what's in it and a joke that isn't good. The prices stay between the halves so you can compare, and there's a button for people in a hurry.",
    who: "Cea Boa, made-up Christmas dinners, delivered",
    Component: CrackerDemo,
    tryHint: { kind: "pointer", mouse: "Grab the end of a cracker and pull", touch: "Hold the end of a cracker and pull" },
  },
  {
    id: "year",
    group: "showpieces",
    title: "Downhill from August",
    tags: ["Drag", "Rolls"],
    desc: "A holiday house costs something different every week, and the usual way to say so is a table nobody can read. So the prices are the hills. Put the bale on the week you want, let go, and it does what everybody does: ends up somewhere cheaper nearby.",
    who: "O Muíño, a made-up house for six",
    Component: YearDemo,
    tryHint: { kind: "pointer", mouse: "Drag the bale to a week, then let go", touch: "Drag the bale to a week, then let go" },
  },
  {
    id: "choc",
    group: "showpieces",
    title: "Why's it six euros?",
    tags: ["Press", "Snaps"],
    desc: "If you charge more than the shop next door, people want to know what for. So the bar's the bill: twenty-four squares at 25 cents each, and every bit you snap off tells you whose it is. The last square's theirs. They usually eat it.",
    who: "Dous, made-up chocolate",
    Component: ChocDemo,
    tryHint: { kind: "click", mouse: "Snap a bit off", touch: "Snap a bit off" },
  },
  {
    id: "laundry",
    group: "showpieces",
    title: "Four euros a kilo",
    tags: ["Press", "Real weight"],
    desc: "If the price depends on what somebody brings, let them bring it. Throw your washing on the scale and the dial, which is marked in euros, tells you what it comes to. Pull something off and it goes back down.",
    who: "Lavandería Burbuja, made up",
    Component: LaundryDemo,
    tryHint: { kind: "click", mouse: "Throw some washing on", touch: "Throw some washing on" },
  },
  {
    id: "pack",
    group: "showpieces",
    title: "Cheaper by the dog",
    tags: ["Press", "Six dogs"],
    desc: "The price goes down as the pack gets bigger, and you can see why she has to stop at six. Every dog that joins has its own legs, its own lead and its own opinion of whatever you're waving about.",
    who: "Pepa, a made-up dog walker",
    Component: PackDemo,
    tryHint: { kind: "click", mouse: "Add another dog, or wave the ball", touch: "Add another dog, or tap to throw the ball" },
  },
];

const GROUPS: DemoGroup[] = [
  {
    id: "lead",
    title: "If you only have one",
    text: "Most people look for the price first. The good ones make you glad you asked.",
  },
  {
    id: "lead-style",
    title: "In Swiss style",
    text: "A strict grid, one bold typeface and one colour, so the only thing left to look at is the price.",
  },
  {
    id: "lead-christmas",
    title: "For Christmas",
    text: "Finding out what something costs has never been this loud.",
  },
  {
    id: "showpieces",
    title: "Four more ways to say what it costs",
    text: "By the week, by the square, by the kilo and by the dog. There isn't a most popular plan with a badge on it.",
  },
];

export function PricingGallery({ fontClass }: { fontClass?: string }) {
  return (
    <DemoGallery
      demos={DEMOS}
      groups={GROUPS}
      pill="pricing"
      noun="Section"
      heading="What it costs, said nicely"
      intro="Seven pricing sections with no three columns in them: a hairdresser who charges by length, translators you can haggle with by crossing words out, a year of prices you can roll down, a chocolate bar you snap to see where the money goes, laundry by the kilo, a dog walker who gets cheaper the more dogs there are, and a cracker with the price inside. Watch them play, or try each one yourself full size."
      note="The businesses are made up, and so are the prices."
      endTitle="Want one for your business?"
      endText="Send me your price list, even if it's on the back of something. I'll find the clearest way to show it, with a calmer version for visitors who prefer less movement."
      endNote="I'd like a pricing section like the ones on /pricing-sections."
      idPrefix="pr"
      fontClass={fontClass}
    />
  );
}
