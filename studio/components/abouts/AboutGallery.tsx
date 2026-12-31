"use client";

import { DemoGallery, type Demo, type DemoGroup } from "@/components/DemoGallery";
import { ProfileDemo } from "./ProfileDemo";
import { BetweenDemo } from "./BetweenDemo";
import { RingsDemo } from "./RingsDemo";
import { CoatsDemo } from "./CoatsDemo";
import { LunchDemo } from "./LunchDemo";
import { SamplerDemo } from "./SamplerDemo";
import { JumpersDemo } from "../xmas/JumpersDemo";

const DEMOS: Demo[] = [
  {
    id: "between",
    group: "lead",
    title: "Between them",
    tags: ["Press", "Two voices"],
    desc: "Two sisters who've never agreed about anything tell the same story twice, nose to nose. The gap between their faces is the bottle they make, and it fills up as they argue. One voice sounds like a company. Two that contradict each other sound like people.",
    who: "Hermanas Quiroga, made-up vermouth",
    Component: BetweenDemo,
    tryHint: { kind: "click", mouse: "Ask them the next question", touch: "Ask them the next question" },
  },
  {
    id: "profile",
    group: "lead-style",
    title: "Checked by Marga",
    tags: ["Editorial", "Press", "Biro"],
    desc: "A lovely magazine profile, sent to the woman it’s about for checking. Press anything underlined and she crosses it out and puts it right in the margin. The true version’s shorter and a lot more likeable, which is the point of an about page.",
    who: "Xesta, a made-up cheesemaker",
    Component: ProfileDemo,
    tryHint: { kind: "click", mouse: "Press anything underlined", touch: "Tap anything underlined" },
  },
  {
    id: "christmas",
    group: "lead-christmas",
    title: "The jumper photo",
    tags: ["Click", "Knits"],
    desc: "Most firms have this photo. It's on somebody's phone. Here it's the about page: five serious people, deadpan, in terrible jumpers. Press one and the jumper's knitted again from the bottom up with what they do across the front, and you get nearly a smile.",
    who: "Abogados Souto, made-up solicitors",
    Component: JumpersDemo,
    tryHint: { kind: "click", mouse: "Press somebody's jumper", touch: "Tap somebody's jumper" },
  },
  {
    id: "rings",
    group: "showpieces",
    title: "A ring a year",
    tags: ["Touch", "Real wood"],
    desc: "The founder planted an oak the week he opened, and when a storm brought it down they kept a slice. Touch any ring for that year: thin for the bad ones, a scorch where the shed burned, a fat one for the summer it never stopped raining.",
    who: "Souto, a made-up family sawmill",
    Component: RingsDemo,
    tryHint: { kind: "pointer", mouse: "Move across the rings", touch: "Drag across the rings" },
  },
  {
    id: "coats",
    group: "showpieces",
    title: "Who's in",
    tags: ["Press", "Real cloth"],
    desc: "You learn who works somewhere from the pegs by the door before you've met any of them. If the coat's here, so are they. Take one down to find out whose it is and what to ask them. One peg's empty, which is a nicer way to say you're hiring.",
    who: "Estudio Lousa, made-up architects",
    Component: CoatsDemo,
    tryHint: { kind: "click", mouse: "Brush past the coats, then take one down", touch: "Brush past the coats, then tap one" },
  },
  {
    id: "lunch",
    group: "showpieces",
    title: "Six lunches",
    tags: ["Spin it", "Meet the team"],
    desc: "Accountants are hard to make look interesting, and six headshots in a row won't do it. So everybody's at the table at two o'clock, seen from the light fitting. Give it a push, and whoever stops in front of you is introduced by what they're eating.",
    who: "Vales e Fillas, made-up accountants",
    Component: LunchDemo,
    tryHint: { kind: "pointer", mouse: "Push the table round", touch: "Push the table round" },
  },
  {
    id: "sampler",
    group: "showpieces",
    title: "The bit I unpicked",
    tags: ["Scroll", "Cross-stitch"],
    desc: "An about page for one person, sewn by the person it's about. Scrolling moves the needle, so scrolling back unpicks it, and in the middle there's somebody she's already unpicked herself. You can still see the holes.",
    who: "Pilar, a made-up alterations shop",
    Component: SamplerDemo,
    tryHint: { kind: "scroll", mouse: "Scroll to sew, scroll back to unpick", touch: "Scroll to sew, scroll back to unpick" },
  },
];

const GROUPS: DemoGroup[] = [
  {
    id: "lead",
    title: "If you only have one",
    text: "People buy from people, and this is the page where they decide whether you're one of them.",
  },
  {
    id: "lead-style",
    title: "Editorial, with corrections",
    text: "A big serif headline, one strong photo and thin rules, like a magazine you’d keep.",
  },
  {
    id: "lead-christmas",
    title: "For Christmas",
    text: "The staff photo everybody actually wants to look at.",
  },
  {
    id: "showpieces",
    title: "Four more ways to say who you are",
    text: "A history, a team, another team and a person on their own. None of them has a row of heads in circles.",
  },
];

export function AboutGallery({ fontClass }: { fontClass?: string }) {
  return (
    <DemoGallery
      demos={DEMOS}
      groups={GROUPS}
      pill="abouts"
      noun="Section"
      heading="Who you'd be dealing with"
      intro="Seven about and team sections with no stock handshakes in them: two sisters whose faces make their bottle, a family firm told in the rings of a tree, a team you meet by their coats, another by their lunches, a third in terrible jumpers, a magazine profile with corrections, and a life sewn into a sampler. Watch them play, or try each one yourself full size."
      note="The businesses are made up, and so is everyone in them. The cow was made with Higgsfield."
      endTitle="Want one for your business?"
      endText="Tell me how it started, including the bit you usually leave out. I'll help you write it so it sounds like you, with a calmer version for visitors who prefer less movement."
      endNote="I'd like an about or team section like the ones on /about-pages."
      idPrefix="ab"
      fontClass={fontClass}
    />
  );
}
