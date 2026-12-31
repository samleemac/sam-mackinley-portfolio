"use client";

import { DemoGallery, type Demo, type DemoGroup } from "@/components/DemoGallery";
import { ReelDemo } from "./ReelDemo";
import { BalloonDemo } from "./BalloonDemo";
import { ParrotDemo } from "./ParrotDemo";
import { SmallDemo } from "./SmallDemo";
import { FortuneDemo } from "./FortuneDemo";
import { CrossDemo } from "./CrossDemo";
import { LollyDemo } from "./LollyDemo";
import { ToastDemo } from "./ToastDemo";
import { EyeDemo } from "./EyeDemo";
import { BallDemo } from "./BallDemo";
import { DogDemo } from "./DogDemo";
import { MowDemo } from "./MowDemo";
import { FridgeDemo } from "./FridgeDemo";
import { StrikerDemo } from "./StrikerDemo";
import { TinDemo } from "./TinDemo";
import { LightDemo } from "./LightDemo";
import { NutsDemo } from "../xmas/NutsDemo";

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
    id: "reel",
    group: "lead-style",
    title: "The whole lot in 36 seconds",
    tags: ["Dark premium", "Plays", "Drag"],
    desc: "Nobody opens an FAQ hoping for a long read, so this one says how long it is before you start. Each question’s drawn to scale on a timeline, as long as its answer takes to read. Play the lot, drag along it, or press the one you came for.",
    who: "Cota, made-up drawing software for architects",
    Component: ReelDemo,
    tryHint: { kind: "click", mouse: "Press play, or drag along the timeline", touch: "Press play, or drag along the timeline", raised: true },
  },
  {
    id: "christmas",
    group: "lead-christmas",
    title: "A tough nut",
    tags: ["Click", "Cracks"],
    desc: "Every question's a walnut. Pick one and it goes over in an arc, he shuts his mouth on it, the shell flies off in both directions and the answer comes out on a strip of paper. The shells stay in the list, so you can see what you've already asked.",
    who: "Mercado de Nadal, a made-up Christmas market",
    Component: NutsDemo,
    tryHint: { kind: "click", mouse: "Pick a nut and give it to him", touch: "Tap a nut to give it to him" },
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
  {
    id: "dog",
    group: "lead-two",
    title: "He'll dig it up",
    tags: ["Press", "A dachshund"],
    desc: "Answers are usually buried, and dachshunds were made for that. Press a sign and he runs over, digs a proper hole and comes up with the thing you asked about. What he finds stays on the lawn, so by the end you've got the whole campsite laid out.",
    who: "Camping Tobeira, a made-up campsite",
    Component: DogDemo,
    tryHint: { kind: "click", mouse: "Press a sign and he'll go and dig", touch: "Tap a sign and he'll go and dig" },
  },
  {
    id: "lolly",
    group: "more",
    title: "It's on the stick",
    tags: ["Press or bite", "Eats itself"],
    desc: "When you were eight you'd eat a whole lolly to read what was on the stick. It still works. Pick a question and it gets eaten for you, or take the bites yourself wherever you like. Short answer on the stick, the rest underneath.",
    who: "Polos Brisa, made-up ice lollies",
    Component: LollyDemo,
    tryHint: { kind: "click", mouse: "Pick a question, or bite the lolly", touch: "Pick a question, or tap the lolly to bite it" },
  },
  {
    id: "toast",
    group: "more",
    title: "How done do you want it?",
    tags: ["Press", "A dial"],
    desc: "The answer pops up burnt onto a slice of toast, and the dial decides how much of it you get. Light is just the answer. Well done is the whole story. Most people only ever want light, and now they can say so.",
    who: "Bar Tostada, a made-up breakfast bar",
    Component: ToastDemo,
    tryHint: { kind: "click", mouse: "Pick a question, then try it well done", touch: "Pick a question, then try it well done" },
  },
  {
    id: "eye",
    group: "more",
    title: "Better with one, or two?",
    tags: ["Press", "Real lenses"],
    desc: "Everybody knows this one. The answer's an eye chart you can't quite read, then the lenses click across and it comes clear, big word first, small print last. For once people want to get to the bottom row.",
    who: "Óptica Lúa, a made-up optician",
    Component: EyeDemo,
    tryHint: { kind: "click", mouse: "Pick a question, then try lens one", touch: "Pick a question, then try lens one" },
  },
  {
    id: "ball",
    group: "more",
    title: "Go on, ask it",
    tags: ["Press or shake", "WebGL"],
    desc: "The ball everybody shook at school, except this one's been to the lessons and tells you the truth. Ask it something, or pick it up and give it a proper shake for a question you hadn't thought of.",
    who: "Autoescuela Rotonda, a made-up driving school",
    Component: BallDemo,
    tryHint: { kind: "click", mouse: "Ask it, or grab the ball and shake it", touch: "Ask it, or grab the ball and shake it" },
  },
  {
    id: "mow",
    group: "lead-three",
    title: "Straight answers, in stripes",
    tags: ["Press or drag", "A ride-on"],
    desc: "Most FAQs could do with a cut. Pick a question and he mows the lawn, up and down, and leaves the answer standing in the long grass. Or take the wheel, drag him wherever you like, and find it yourself.",
    who: "Al Ras, made-up gardeners",
    Component: MowDemo,
    tryHint: { kind: "click", mouse: "Pick a question, or drag the mower", touch: "Pick a question, or drag the mower" },
  },
  {
    id: "fridge",
    group: "even-more",
    title: "It's all on the fridge",
    tags: ["Press or drag", "Magnets"],
    desc: "Like everything else that matters. There's one set of magnetic letters, and every answer is spelt out of it, so asking something sends them scurrying about to find their places. You can move them yourself too, and you will.",
    who: "Los Botones, a made-up nursery",
    Component: FridgeDemo,
    tryHint: { kind: "click", mouse: "Pick a question, or move the letters", touch: "Pick a question, or move the letters" },
  },
  {
    id: "striker",
    group: "even-more",
    title: "How much of a yes?",
    tags: ["Press", "A big hammer"],
    desc: "Hardly any answer is a plain yes or no, so here's a strength tester. Down comes the hammer, up goes the puck, and it stops at how much of a yes it really is. A proper one rings the bell, and people will press everything to find it.",
    who: "Feria Portátil, made-up funfair hire",
    Component: StrikerDemo,
    tryHint: { kind: "click", mouse: "Pick a question and stand back", touch: "Pick a question and stand back" },
  },
  {
    id: "tin",
    group: "even-more",
    title: "It's what it says in the tin",
    tags: ["Press or drag", "Fish"],
    desc: "The question's printed on the lid and the answer's inside, on a slip of paper lying on the fish. The key turns and the lid rolls back, or you can take hold of it and roll it yourself. Each question has a label of its own.",
    who: "Marusía, made-up sardines",
    Component: TinDemo,
    tryHint: { kind: "click", mouse: "Pick a tin, or drag the lid back", touch: "Pick a tin, or drag the lid back" },
  },
  {
    id: "light",
    group: "even-more",
    title: "Let's shed some light on it",
    tags: ["Press", "WebGL"],
    desc: "The answer's out there in the fog, and you can't see it until the lamp comes round. Ask something and the beam swings over, finds it and stops while you read. It's reflected in the sea, and there's somebody out there in a boat reading it too.",
    who: "Escuela Norte, a made-up sailing school",
    Component: LightDemo,
    tryHint: { kind: "click", mouse: "Pick a question, or press the lamp", touch: "Pick a question, or tap the lamp" },
  },
];

const GROUPS: DemoGroup[] = [
  {
    id: "lead",
    title: "If you only have one",
    text: "An FAQ is where people go when they nearly want to say yes. This one turns each answer into a step closer.",
  },
  {
    id: "lead-style",
    title: "In dark premium",
    text: "Near-black, hairlines, small crisp type and one accent. Quiet and precise, for people who like things measured.",
  },
  {
    id: "lead-christmas",
    title: "For Christmas",
    text: "For the questions nobody else has managed to get into.",
  },
  {
    id: "showpieces",
    title: "Four more ways to answer",
    text: "Each one starts with why people don't read FAQs, and fixes that. No stack of grey boxes that open one at a time.",
  },
  {
    id: "lead-two",
    title: "Or send the dog",
    text: "The problem with most FAQs is digging through them. This one does the digging.",
  },
  {
    id: "more",
    title: "Four more, for short answers",
    text: "Most questions only need four words. These make the four words worth waiting a second for, and keep the detail for anyone who wants it.",
  },
  {
    id: "lead-three",
    title: "Or cut it right back",
    text: "Most answers are twice as long as they need to be. This one gets mown.",
  },
  {
    id: "even-more",
    title: "And four you can't help pressing",
    text: "If people press one question to see what happens, they usually press the rest. That's the whole trick.",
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
      intro="Seventeen FAQ sections that don't look like FAQ sections. There's a balloon weighed down with worries, a dachshund who digs up the answers, a lawn with the answer mown into it, a funfair hammer that shows how much of a yes it is, a nutcracker for the hard ones, and twelve more. Watch them play, or try each one yourself full size."
      note="The businesses are made up, and so are their questions and answers."
      endTitle="Want one for your business?"
      endText="Send me the five questions you're tired of answering. I'll write them up plainly and give them somewhere better to live, with a calmer version for visitors who prefer less movement."
      endNote="I'd like an FAQ section like the ones on /faqs."
      idPrefix="fq"
      fontClass={fontClass}
    />
  );
}
