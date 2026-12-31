"use client";

import { DemoGallery, type Demo, type DemoGroup } from "@/components/DemoGallery";
import { ClickDemo } from "./ClickDemo";
import { PatternDemo, GlowDemo, SunDemo, JarDemo } from "./BackDemos";
import { TimesDemo, BlindDemo } from "./LinkedDemos";
import { NudgeDemo, CubeDemo } from "./MicroDemos";
import { PanelDemo, BlurDemo } from "./OverlayDemos";
import { CircleDemo } from "./RevealDemo";
import { CornerDemo, NotchDemo } from "./ShapeDemos";
import { QuoteDemo, BioDemo, LoudDemo } from "./TextDemos";

const HINT = { kind: "pointer" as const, mouse: "Move over the cards", touch: "Tap a card" };

const DEMOS: Demo[] = [
  {
    id: "tactile",
    group: "lead-style",
    title: "Switches that switch",
    tags: ["Tactile", "Press and drag", "Four controls"],
    desc: "The best way to sell a light switch is to let somebody use it. Every card is one: a rocker, a dial, a big button and a slider, all in the same yellow plastic. Each lights its own lamp, the price comes up out of the card, and the room goes dark if you turn them all off.",
    who: "Clic, made-up light switches",
    Component: ClickDemo,
    tryHint: { kind: "click", mouse: "Press them, turn them, slide them", touch: "Press them, turn them, slide them" },
  },
  {
    id: "panel",
    group: "overlay",
    title: "A bit of the app",
    tags: ["On hover", "Working UI"],
    desc: "Best on cards with a photo. The picture dims and a small piece of the product turns up on top of it, doing its job: a temperature climbing, a switch going on by itself, a week of bills. You've shown people the thing works without asking them to press anything.",
    who: "Morno, made-up heating for old houses",
    Component: PanelDemo,
    tryHint: HINT,
  },
  {
    id: "blur",
    group: "overlay",
    title: "Out of focus",
    tags: ["On hover", "Blur"],
    desc: "The photo sells the day, then goes soft so there's somewhere to put the details. The list comes up a line at a time and ticks itself off. Two cards do the work of a whole page of small print.",
    who: "Andar, made-up walking holidays",
    Component: BlurDemo,
    tryHint: HINT,
  },
  {
    id: "circle",
    group: "lead-reveal",
    title: "Opens where you point",
    tags: ["On hover", "Photo"],
    desc: "It starts as three numbers, which is all most people want. Point at one and the photo opens in a circle from exactly where you came in, with the words turning white as the edge passes through them, while the map behind draws the way there.",
    who: "Casa Miradouro, a made-up guesthouse",
    Component: CircleDemo,
    tryHint: HINT,
  },
  {
    id: "corner",
    group: "shape",
    title: "A corner off",
    tags: ["On hover", "Changes shape"],
    desc: "The photo loses a corner and there's an arrow in the gap. It's one small cut, and it says this one's a link more clearly than another button would.",
    who: "Raro Stays, made-up odd places to sleep",
    Component: CornerDemo,
    tryHint: HINT,
  },
  {
    id: "notch",
    group: "shape",
    title: "A bite out of the side",
    tags: ["On hover", "Changes shape"],
    desc: "A flat coloured card with a headline on it. Go near and the photo comes up behind the words, a bite slides in from the edge with an arrow in it, and there's your button.",
    who: "Lousa, made-up stone layers",
    Component: NotchDemo,
    tryHint: HINT,
  },
  {
    id: "quote",
    group: "text",
    title: "The rest of what they said",
    tags: ["On hover", "Text"],
    desc: "One line on the photo to make you curious, and the rest of the review comes up on a card when you are. Three reviews fit where one used to.",
    who: "Seis Maletas, made-up trips for six",
    Component: QuoteDemo,
    tryHint: HINT,
  },
  {
    id: "bio",
    group: "text",
    title: "Short biographies",
    tags: ["On hover", "Text"],
    desc: "For a team page that isn't four paragraphs nobody reads. The card stays quiet until you're interested, then the biography arrives a word at a time. Here they're chairs, and they've got more to say than most people.",
    who: "Tabúa, made-up chair makers",
    Component: BioDemo,
    tryHint: HINT,
  },
  {
    id: "loud",
    group: "lead-loud",
    title: "One enormous word",
    tags: ["On hover", "Big type"],
    desc: "Tidy little cards with tidy little labels, until you land on one. Then the small print drops out and a single word goes past at full size, for as long as you stay.",
    who: "Estudio Ruído, a made-up recording studio",
    Component: LoudDemo,
    tryHint: HINT,
  },
  {
    id: "pattern",
    group: "back",
    title: "Colour, with a pattern",
    tags: ["On hover", "Pattern"],
    desc: "A change of colour's enough on its own. This one runs a row of stripes through the card as it changes, and lifts the text to make room for the link.",
    who: "Faísca, made-up evening classes",
    Component: PatternDemo,
    tryHint: HINT,
  },
  {
    id: "glow",
    group: "back",
    title: "A light under the page",
    tags: ["Follows the pointer", "Glow"],
    desc: "The grid's dark until your pointer's over it, and then there's a light underneath that goes where you go, bringing the dots up as it passes. The card you're on gets the outline and the bright button.",
    who: "Vixía, made-up IT support",
    Component: GlowDemo,
    tryHint: HINT,
  },
  {
    id: "sun",
    group: "back",
    title: "The sun comes up",
    tags: ["On hover", "Gradient"],
    desc: "Three plain white cards with a number on. Each one fills from the bottom with its own time of day, and the sun rises to the height it would be. It's the explanation and the decoration at once.",
    who: "Abrente Solar, made-up solar panels",
    Component: SunDemo,
    tryHint: HINT,
  },
  {
    id: "jar",
    group: "back",
    title: "What's in the jar",
    tags: ["On hover", "Shapes"],
    desc: "The ingredients drop in behind the product, one after another, while the jar leans over and the card tips slightly. The button follows your pointer, so it's always where you're looking.",
    who: "Conservas Rita, made-up preserves",
    Component: JarDemo,
    tryHint: HINT,
  },
  {
    id: "nudge",
    group: "micro",
    title: "A bit more room",
    tags: ["On hover", "Layout shifts"],
    desc: "The card you're on takes a little space from its neighbours, a line fades up, and the arrow leaves by one corner and comes back in at the other. Nobody could tell you what happened. They just think it's a nice site.",
    who: "Contas Claras, made-up accountants",
    Component: NudgeDemo,
    tryHint: HINT,
  },
  {
    id: "cube",
    group: "micro",
    title: "Toys that show you",
    tags: ["On hover", "3D"],
    desc: "The picture steps back inside its card, and the thing in the picture does what it's for: one comes apart, one turns, one breathes. Real 3D, no video, so it's sharp at any size and loads at once.",
    who: "Taller Cubo, made-up toy makers",
    Component: CubeDemo,
    tryHint: HINT,
  },
  {
    id: "times",
    group: "linked",
    title: "Over there",
    tags: ["On hover", "Linked picture"],
    desc: "The card you point at barely changes. The big picture on the other side of the page does: each poster grows out of the corner of the last one. Good for timetables, menus and anything else that's really a list.",
    who: "Poster Day, a made-up fair",
    Component: TimesDemo,
    tryHint: HINT,
  },
  {
    id: "blind",
    group: "linked",
    title: "Up like a blind",
    tags: ["On hover", "Linked picture"],
    desc: "Same idea for articles. Read down the headlines and the photo for each one comes up like a blind, pushing the last one out of the top.",
    who: "Slow Rooms, a made-up magazine",
    Component: BlindDemo,
    tryHint: HINT,
  },
];

const GROUPS: DemoGroup[] = [
  {
    id: "lead-style",
    title: "Tactile",
    text: "One bold material, raised numbers and keys that go in. You’ll want to press them, so let people.",
  },
  {
    id: "overlay",
    title: "UI overlay",
    text: "Something small and useful turns up on top of the photo.",
  },
  {
    id: "lead-reveal",
    title: "Image reveal",
    text: "Start with almost nothing, and let the picture be the reward.",
  },
  {
    id: "shape",
    title: "Shape change",
    text: "The easiest way to make a plain rectangle look like you thought about it.",
  },
  {
    id: "text",
    title: "Text reveal",
    text: "Keep the card quiet and save the words for people who stop.",
  },
  {
    id: "lead-loud",
    title: "Text reveal, at full volume",
    text: "The same idea with the volume up. Best used once on a site.",
  },
  {
    id: "back",
    title: "Background change",
    text: "The card stays put and everything behind it moves.",
  },
  {
    id: "micro",
    title: "Micro interactions",
    text: "Small enough that nobody mentions them. They'd notice if you took them out.",
  },
  {
    id: "linked",
    title: "Linked preview",
    text: "You point here, and it happens over there.",
  },
];

export function CardGallery({ fontClass }: { fontClass?: string }) {
  return (
    <DemoGallery
      demos={DEMOS}
      groups={GROUPS}
      pill="cards"
      noun="Card"
      heading="Cards that do something when you get there"
      intro="Eight kinds of card interaction, seventeen ways to use them: a bit of your app on top of a photo, a picture that opens where you point, a corner that comes off, a jar with its ingredients dropping in behind it. Phones have nothing to hover with, so every one of them answers to a tap as well, and to the keyboard."
      note="Businesses are made up. The photos and pictures are from Sam's trips and projects, and some were made with Higgsfield."
      endTitle="Want your cards to do this?"
      endText="Most sites have cards: services, products, people, places. Yours can have one of these, built around what people want to know next."
      endNote="I'd like cards like the ones on /card-interactions."
      idPrefix="cd"
      fontClass={fontClass}
    />
  );
}
