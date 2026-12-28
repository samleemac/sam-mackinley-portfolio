// The nine landing pages, in the order the gallery and the "next one" links
// show them. bg and ink colour the gallery card and the page-to-page wipe.

export type LandingPage = {
  slug: string;
  name: string;
  kind: string;
  /** The one thing scrolling does here. */
  idea: string;
  desc: string;
  tags: string[];
  bg: string;
  ink: string;
};

export const PAGES: LandingPage[] = [
  {
    slug: "coffee",
    name: "Second Crack",
    kind: "Coffee roaster",
    idea: "Scroll to roast a bean",
    desc: "Scrolling is the heat. One bean goes from green to nearly on fire while the temperature climbs behind it, then you fall into the roasting drum and out of its door into the shop.",
    tags: ["Product page", "Four matched photos", "Zoom through"],
    bg: "#c8752c",
    ink: "#1d0f0b",
  },
  {
    slug: "running",
    name: "Lark",
    kind: "Running shoes",
    idea: "Scroll to run",
    desc: "She runs at the speed you scroll, over a moor, past a wall, while it gets light. The shoe then comes apart so you can see what you're paying for, and a training plan redraws itself for the distance you pick.",
    tags: ["Side scroller", "Speed-aware", "Exploded view"],
    bg: "#e98a63",
    ink: "#17233f",
  },
  {
    slug: "cars",
    name: "Tarn 01",
    kind: "Electric coupe",
    idea: "Scroll to walk round it",
    desc: "The lights come on, then you walk round the car by scrolling. The tail light stretches into a line, the line opens into a bright studio, and a tube of light repaints the car as it passes.",
    tags: ["Walk-round", "Light wipe", "Range calculator"],
    bg: "#10291f",
    ink: "#f2efe8",
  },
  {
    slug: "flowers",
    name: "Nine Acre",
    kind: "Flower farm",
    idea: "Scroll to open a peony",
    desc: "Fourteen days of a peony opening, in about four seconds of scrolling, and then you go in through the middle of it and come out in the field. Further down you build your own bunch, stem by stem.",
    tags: ["Time-lapse", "Circle reveal", "Bunch builder"],
    bg: "#f8e7b6",
    ink: "#24402b",
  },
  {
    slug: "lollies",
    name: "Drip Dry",
    kind: "Ice lollies",
    idea: "Scroll to eat it",
    desc: "Every bit of scrolling takes a bite, and the lettering melts as you go. There's a joke on the stick, the flavours pour down over each other, and a slider tells you how long you've got.",
    tags: ["Bite by bite", "Melting type", "Drip wipe"],
    bg: "#ff8fab",
    ink: "#4a0d22",
  },
  {
    slug: "horses",
    name: "Long Rein",
    kind: "Riding holidays",
    idea: "Scroll to bring the horse over",
    desc: "A horse walks out of the mist, in front of the name, until it's looking straight at you. Then you go in through its eye and see what it's been looking at. Hoofprints lead you through the four days.",
    tags: ["Type behind the subject", "Eye zoom", "Hoofprint trail"],
    bg: "#d8d3c6",
    ink: "#33402f",
  },
  {
    slug: "photography",
    name: "Mara Quill",
    kind: "Photographer",
    idea: "Scroll into the next photo",
    desc: "Every photo has the next one hidden in it: in a frame, on a billboard, in somebody's hand. You fall through all five and end up back where you started. Then the shutter closes and the prints develop in the dark.",
    tags: ["Endless zoom", "Shutter wipe", "Darkroom gallery"],
    bg: "#161312",
    ink: "#f1e9dd",
  },
  {
    slug: "stars",
    name: "Unlit",
    kind: "Dark-sky cabin",
    idea: "Scroll to put the lights out",
    desc: "The number is how many stars you can see, and it's a real count of real stars. It starts at three. Scroll and the sky goes dark, the lamps go off, you look up from the bed, and you end with all four thousand of them over you.",
    tags: ["One big number", "Real star map", "Layered glass"],
    bg: "#0b1220",
    ink: "#f3ece2",
  },
  {
    slug: "dogs",
    name: "Fibber",
    kind: "Dog food",
    idea: "Scroll past the dog",
    desc: "He says he hasn't eaten all day. You scroll past him, and keep scrolling, and everything he's really had is written down his side. The tail knocks you into the shop, where the letters weigh as much as the dog.",
    tags: ["Very long dog", "Type as size chart", "Before and after"],
    bg: "#1b3be0",
    ink: "#ffd21f",
  },
];

export const page = (slug: string) => PAGES.find((p) => p.slug === slug)!;
export const after = (slug: string) => PAGES[(PAGES.findIndex((p) => p.slug === slug) + 1) % PAGES.length];
export const wantOne = (p: LandingPage) => `/contact?note=${encodeURIComponent(`I'd like a landing page like the ${p.name} one (${p.kind.toLowerCase()}): ${p.idea.toLowerCase()}.`)}`;
