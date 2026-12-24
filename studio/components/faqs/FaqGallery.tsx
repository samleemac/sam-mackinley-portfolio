"use client";

import { DemoGallery, type Demo, type DemoGroup } from "@/components/DemoGallery";
import { BalloonDemo } from "./BalloonDemo";
import { ParrotDemo } from "./ParrotDemo";
import { SmallDemo } from "./SmallDemo";
import { FortuneDemo } from "./FortuneDemo";
import { CrossDemo } from "./CrossDemo";

const DEMOS: Demo[] = [
  {
    id: "balloon",
    group: "lead",
    title: "Ballast",
    tags: ["Press", "Real weight"],
    desc: "Every worry is a sandbag holding the balloon down. Press one and it drops, you get a straight answer and you go up. By the time you've run out of questions you're above the clouds, which is where the booking button is.",
    who: "Ventolera, made-up balloon flights",
    Component: BalloonDemo,
    tryHint: { kind: "click", mouse: "Press a sandbag to drop it", touch: "Tap a sandbag to drop it" },
  },
  {
    id: "parrot",
    group: "showpieces",
    title: "The parrot knows",
    tags: ["Press", "Stroke him"],
    desc: "A frequently asked question is one that's been said so often the bird knows it. Ask, and he thinks, ruffles up and tells you, short version first. You can stroke him too. That isn't information, but people stay longer.",
    who: "Lanchas Pardela, a made-up island ferry",
    Component: ParrotDemo,
    tryHint: { kind: "click", mouse: "Press a question, or stroke the parrot", touch: "Tap a question, or stroke the parrot" },
  },
  {
    id: "small",
    group: "showpieces",
    title: "The small print, out loud",
    tags: ["Press", "Type"],
    desc: "A real page of terms, set as small as they always are. Ask a question and the clause that answers it swells out of the page, drops every word that isn't the point, and the ones that matter fly together into a sentence you can read across the room.",
    who: "Gimnasio Hierro, a made-up gym",
    Component: SmallDemo,
    tryHint: { kind: "click", mouse: "Press a question and watch the page", touch: "Tap a question and watch the page" },
  },
  {
    id: "fortune",
    group: "showpieces",
    title: "Pick a number",
    tags: ["Press", "Real folds"],
    desc: "The paper game everybody could fold when they were eight. Pick a question and it opens and shuts that many times, lies down flat, and the right flap lifts with the answer under it. The game is so people read more than one.",
    who: "Tía Merche, made-up birthday parties",
    Component: FortuneDemo,
    tryHint: { kind: "click", mouse: "Pick a number", touch: "Pick a number" },
  },
  {
    id: "cross",
    group: "showpieces",
    title: "One word each",
    tags: ["Press or type", "A biro"],
    desc: "The questions are the clues, and every answer is a single word because it can be. Press a clue and a biro fills it in, with the longer version underneath. Or type your guess first: people can't leave one of these alone.",
    who: "Hotel Dos Faros, a made-up hotel",
    Component: CrossDemo,
    tryHint: { kind: "click", mouse: "Press a clue, or type your guess", touch: "Tap a clue to fill it in" },
  },
];

const GROUPS: DemoGroup[] = [
  {
    id: "lead",
    title: "If you only have one",
    text: "An FAQ is where people go when they nearly want to say yes. This one turns each answer into a step closer.",
  },
  {
    id: "showpieces",
    title: "Four more ways to answer",
    text: "Each one starts with why people don't read FAQs, and fixes that. No stack of grey boxes that open one at a time.",
  },
];

export function FaqGallery({ fontClass }: { fontClass?: string }) {
  return (
    <DemoGallery
      demos={DEMOS}
      groups={GROUPS}
      pill="faqs"
      noun="FAQ"
      heading="Questions people actually read"
      intro="Five FAQ sections that don't look like FAQ sections: worries you drop from a balloon, a parrot that's heard every question, small print that swells up into plain English, a paper fortune teller and a crossword of one-word answers. Watch them play, or try each one yourself full size."
      note="The businesses are made up, and so are their questions and answers."
      endTitle="Want one for your business?"
      endText="Send me the five questions you're tired of answering. I'll write them up plainly and give them somewhere better to live, with a calmer version for visitors who prefer less movement."
      endNote="I'd like an FAQ section like the ones on /faqs."
      idPrefix="fq"
      fontClass={fontClass}
    />
  );
}
