"use client";

import { DemoGallery, type Demo, type DemoGroup } from "@/components/DemoGallery";
import { QuietDemo } from "./QuietDemo";
import { ClipRevealDemo, LogoSwitcherDemo, MaskedPanelsDemo } from "./TestDemos1";
import { BeforeAfterDemo, PostcardsDemo } from "./TestDemos2";
import { StatCardsDemo } from "./NumbersDemo";
import { TwoInOneDemo } from "./TestDemos3";
import { CounterDemo } from "./TestDemos4";
import { AskGuestsDemo } from "./AskGuestsDemo";
import { SameDemo } from "./SameDemo";
import { DenimDemo } from "./DenimDemo";
import { VineDemo } from "./VineDemo";
import { WhaleDemo } from "./WhaleDemo";
import { CapsuleDemo } from "./CapsuleDemo";
import { CastDemo } from "./CastDemo";
import { ClimbDemo } from "./ClimbDemo";
import { PullDemo } from "./PullDemo";
import { XrayDemo } from "./XrayDemo";
import { ChoirDemo } from "./ChoirDemo";
import { FlakesDemo } from "../xmas/FlakesDemo";

const DEMOS: Demo[] = [
  {
    id: "ask",
    group: "lead",
    title: "Ask the guests",
    tags: ["Type a worry", "Bad ones too"],
    desc: "Plenty of people come to reviews with one worry. Every review is on the wall, with a box to ask. The sentences that answer lift off it, word for word, with who said them. If anyone was unhappy, one of those is always included, and if nobody's mentioned it, it says so.",
    who: "Casa Mareira, a made-up guesthouse",
    Component: AskGuestsDemo,
    tryHint: { kind: "click", mouse: "Type a worry, like \"is it noisy?\"", touch: "Tap a question, or type your own" },
  },
  {
    id: "quiet",
    group: "lead-style",
    title: "The longer they stay",
    tags: ["Soft minimal", "Press", "Slow"],
    desc: "A house with no signal, and seven reviews from people who stayed longer and longer. The more nights they had, the less they wrote. By two weeks there’s a full moon, a nearly empty page and one word, if it is one.",
    who: "Casa Calada, a made-up house with no signal",
    Component: QuietDemo,
    tryHint: { kind: "click", mouse: "Stay a bit longer", touch: "Stay a bit longer", raised: true },
  },
  {
    id: "christmas",
    group: "lead-christmas",
    title: "No two the same",
    tags: ["Click", "Unfolds"],
    desc: "Every review's cut into its own paper snowflake, the way you did it at school: folded in twelve, snipped, and opened out with the words in the middle. The shape comes from what they said, so change a word and you'd get a different one. The bits fall on the floor.",
    who: "Refuxio Neve, a made-up mountain hut",
    Component: FlakesDemo,
    tryHint: { kind: "click", mouse: "Pick a snowflake off its thread", touch: "Tap a snowflake to open it" },
  },
  {
    id: "whale",
    group: "showpieces",
    title: "The whale in words",
    tags: ["Magnifying glass", "Drawn in type"],
    desc: "Fourteen people went out in a boat, and what they wrote afterwards is set into the whale they saw. From across the room it's a picture. Move the glass over it and it's all of them talking, one at a time.",
    who: "Marola Boat Trips, a made-up boat",
    Component: WhaleDemo,
    tryHint: { kind: "pointer", mouse: "Move the magnifying glass along the whale", touch: "Drag the magnifying glass along the whale" },
  },
  {
    id: "choir",
    group: "showpieces",
    title: "The choir",
    tags: ["Press", "Sound"],
    desc: "Nine people who swore they couldn't sing. Press one and they do, while you read what joining did for them. Press more and it's a chord. They watch where you point, and pointing higher makes them louder.",
    who: "Boca Abierta, a made-up choir",
    Component: ChoirDemo,
    tryHint: { kind: "click", mouse: "Turn the sound on, then press a few people", touch: "Turn the sound on, then tap a few people" },
  },
  {
    id: "denim",
    group: "showpieces",
    title: "Ten years on",
    tags: ["Slider", "Real cloth"],
    desc: "Five reviews from one person about one pair of jeans, across ten years. Drag the years and the cloth fades, creases, takes the shape of her keys and gets mended at the knee, with what she said worn into it.",
    who: "Dobladillo, made-up jeans",
    Component: DenimDemo,
    tryHint: { kind: "pointer", mouse: "Pull the copper rivet along the years", touch: "Pull the copper rivet along the years" },
  },
  {
    id: "same",
    group: "showpieces",
    title: "Same words",
    tags: ["Slider", "Weather"],
    desc: "The one-star review and the five-star review say exactly the same thing. Slide the stars and the weather turns to suit whoever's talking. It sells the hut to the right people and gently puts off the wrong ones.",
    who: "Casa Nada, a made-up hut",
    Component: SameDemo,
    tryHint: { kind: "pointer", mouse: "Slide the stars from one to five", touch: "Slide the stars from one to five" },
  },
  {
    id: "xray",
    group: "showpieces",
    title: "Hold it up to the light",
    tags: ["Drag", "Real light"],
    desc: "A vet's patients can't leave reviews, so here's the evidence. Pull an x-ray out of the rack and it only shows where there's light behind it. Then you see what they'd swallowed, with a word from whoever drove them in.",
    who: "Rabo, made-up vets",
    Component: XrayDemo,
    tryHint: { kind: "pointer", mouse: "Drag an x-ray up on to the light", touch: "Drag an x-ray up on to the light" },
  },
  {
    id: "vine",
    group: "showpieces",
    title: "The grapevine",
    tags: ["Press", "Drawn in code"],
    desc: "A plumber who's never advertised, and everyone who's ever told anyone about him, grown as a vine. Press a bunch and the word travels up from the root to that person, with exactly what they were told.",
    who: "Ramiro Pena, a made-up plumber",
    Component: VineDemo,
    tryHint: { kind: "click", mouse: "Press any bunch of grapes", touch: "Tap any bunch of grapes" },
  },
  {
    id: "cast",
    group: "showpieces",
    title: "Signed on the way out",
    tags: ["Press to read", "Draw on it"],
    desc: "A physio's reviews, written where people really write things: all over a plaster cast, in their own hands and at their own angles. Press a scribble and the leg swings round so you can read it. There's a pen if you want to sign it too.",
    who: "Buena Pata, a made-up physio",
    Component: CastDemo,
    tryHint: { kind: "click", mouse: "Press a scribble, or press Sign it yourself and draw", touch: "Tap a scribble, or tap Sign it yourself and draw" },
  },
  {
    id: "capsule",
    group: "showpieces",
    title: "The capsule machine",
    tags: ["Turn", "Real tumbling"],
    desc: "Turn the handle and a capsule rattles out with somebody's review folded up inside, along with what they ordered. You read every word because you won it, and you leave knowing what to have.",
    who: "Bola Bola, a made-up ice cream parlour",
    Component: CapsuleDemo,
    tryHint: { kind: "click", mouse: "Wind the handle round, or just press it", touch: "Wind the handle round, or just tap it" },
  },
  {
    id: "pull",
    group: "showpieces",
    title: "Pulled quotes",
    tags: ["Drag", "Folding paper"],
    desc: "Every theatre prints the one good word with three dots either side. Take hold of these and pull: they're folded like a concertina, and the rest of what was said is in the folds. Seeing what was left out is what makes you believe what was left in.",
    who: "Teatro Menudo, a made-up theatre",
    Component: PullDemo,
    tryHint: { kind: "pointer", mouse: "Get hold of a poster and pull it down", touch: "Get hold of a poster and pull it down" },
  },
  {
    id: "climb",
    group: "showpieces",
    title: "The way up",
    tags: ["Scroll", "Hand over foot"],
    desc: "Reviews of a climbing wall in the order you'd feel them, from somebody's first day to somebody's ninth year. Scroll and she climbs to the next one, hand over foot. Scroll back and they let her down on the rope.",
    who: "Magnesio, a made-up climbing wall",
    Component: ClimbDemo,
    tryHint: { kind: "scroll", mouse: "Scroll up the wall, then back down", touch: "Scroll up the wall, then back down" },
  },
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
  {
    id: "numbers",
    group: "proof",
    title: "The numbers say it",
    tags: ["Scroll", "Countable"],
    desc: "Percentages are easy to shrug off, so every number here is a crowd you can count. One set of dots tells three customers' stories: tables light up, no-shows drop away, hours of admin fall off the week. The big number is just how many dots are left.",
    who: "Mesa, a made-up booking app for small restaurants",
    Component: StatCardsDemo,
    tryHint: { kind: "scroll", mouse: "Scroll down through the cards", touch: "Swipe up through the cards" },
  },
  {
    id: "services",
    group: "proof",
    title: "What I do, and who says so",
    tags: ["Hover", "Real reviews"],
    desc: "Services and reviews in one section instead of two. Point at a service and it lights up with a line on what it is, a picture of that work glides level with it, and the review beside it changes to a client who hired Sam for exactly that. Arrows step through them too.",
    who: "Sam's own services, with his real clients' words",
    Component: TwoInOneDemo,
    tryHint: { kind: "pointer", mouse: "Point at a service, or use the arrows", touch: "Tap a service, or use the arrows" },
  },
  {
    id: "counter",
    group: "made",
    title: "Overheard at the counter",
    tags: ["Scroll", "Higgsfield", "Playful"],
    desc: "A ring of the drinks people actually ordered, shot from above with Higgsfield, turns as you scroll like a lazy Susan on the counter. The cup at the front grows, steams if it's hot and says its piece in a speech bubble, and the whole shop changes to that cup's colour. Tap the cup for a wiggle and a burst of beans.",
    who: "Pingo, a made-up coffee shop",
    Component: CounterDemo,
    tryHint: { kind: "scroll", mouse: "Scroll to turn the cups, then click the front one", touch: "Swipe up to turn the cups, then tap the front one" },
  },
];

const GROUPS: DemoGroup[] = [
  {
    id: "lead",
    title: "Start with this one",
    text: "Reviews that answer the question someone actually has, honestly enough to be believed.",
  },
  {
    id: "lead-style",
    title: "In soft minimal",
    text: "Warm white, one quiet line at a time and room to breathe. It suits people who sell peace and quiet.",
  },
  {
    id: "lead-christmas",
    title: "For Christmas",
    text: "Reviews are like snowflakes, in that the good ones aren't all the same shape.",
  },
  {
    id: "showpieces",
    title: "Showpieces",
    text: "One idea each, taken all the way. Each finds its own reason for you to read the next review, instead of asking you to scroll past a wall of them.",
  },
  {
    id: "classic",
    title: "Three that move well",
    text: "Each one keeps a single review in focus and gives it room, with movement that follows your scroll or your click instead of sliding on its own.",
  },
  {
    id: "proof",
    title: "Proof that sells",
    text: "Reviews that do more than praise: one puts a hard number next to every quote, the other pairs each service with the client who bought it.",
  },
  {
    id: "made",
    title: "Made with AI, built by hand",
    text: "Pictures made with ElevenLabs and Higgsfield, so the reviews come with something to look at: a guest's postcard, the proof of the work itself, or the cups people actually ordered.",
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
      intro="Twenty-one ways to show what customers say without a grid of grey quote boxes. Ten of them go a bit further: a whale made of the words of the people who saw it, a choir that sings its reviews, jeans that fade as ten years of them go by, a hut with one review and five opinions of it, x-rays you hold up to the light, a grapevine, a plaster cast, a capsule machine, posters you unfold and a climbing wall. Watch them play, or try each one yourself full size."
      note="The businesses here are made up, and so are their customers and what they say. The two exceptions are Pick a client and What I do, which use Sam's real clients and their own words. Postcards and garden photos were made with ElevenLabs, the hut, the coffee cups and the guesthouse with Higgsfield."
      endTitle="Want one for your business?"
      endText="Your customers' words and your photos, given the room they deserve, with a calmer version for visitors who prefer less movement."
      endNote="I'd like a testimonials section like the ones on /testimonials."
      idPrefix="ts"
      fontClass={fontClass}
    />
  );
}
