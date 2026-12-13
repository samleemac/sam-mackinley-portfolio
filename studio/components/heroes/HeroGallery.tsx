"use client";

import { DemoGallery, type Demo, type DemoGroup } from "@/components/DemoGallery";
import { LiveRoomDemo } from "../features/HeroDemos";
import { CafeHeroDemo, GroundHeroDemo, StayHeroDemo, StripHeroDemo, TonightHeroDemo, TripsHeroDemo, WindowHeroDemo } from "./HeroDemos";

const DEMOS: Demo[] = [
  {
    id: "cafe",
    group: "sell",
    title: "Café hero",
    tags: ["Pointer", "Order ahead"],
    desc: "Warm and layered: the room in an arch, today's bakes floating in front and shifting with the pointer, a slowly turning stamp and a ticker of what's out of the oven. The button promises a time, ready in 6 minutes, with the stars right beside it.",
    who: "Hoja, a made-up coffee and matcha house",
    Component: CafeHeroDemo,
    tryHint: { kind: "pointer", mouse: "Move around the hero, then press Order ahead", touch: "Drag across the hero, then tap Order ahead" },
  },
  {
    id: "window",
    group: "sell",
    title: "Wipe-clean hero",
    tags: ["Pointer", "Instant price"],
    desc: "The whole hero is a grimy window. Move over it and a squeegee wipes it clean to show the view behind, with a meter of how clean it is. Beside the glass: a price in two taps, insured, with the stars by the button.",
    who: "Brightside, a made-up window cleaner",
    Component: WindowHeroDemo,
    tryHint: { kind: "pointer", mouse: "Wipe the glass with your pointer, then set your windows", touch: "Drag across the glass, then set your windows" },
  },
  {
    id: "trips",
    group: "sell",
    title: "Story hero",
    tags: ["Click", "Bookings"],
    desc: "Cinematic, like the stories people tap through on their phones. Each trip fills the screen with a slow push-in and its name rises in big type, with bars showing what's next. The next departure and the spots left sit right by the Book button.",
    who: "Sendero, a made-up walking and kayak trips company",
    Component: TripsHeroDemo,
    tryHint: { kind: "click", mouse: "Pick a trip on the right, hover to pause, then Book", touch: "Tap a trip, then Book" },
  },
  {
    id: "ground",
    group: "sell",
    title: "Do-we-cover-you hero",
    tags: ["Area check", "Count-up"],
    desc: "For trades, three questions decide it: do you cover me, have you done this before, what next. Type a town and it answers at once with jobs done nearby and the next free site visit, while the numbers count up beside the work.",
    who: "Terra, a made-up groundworks firm",
    Component: GroundHeroDemo,
    tryHint: { kind: "click", mouse: "Type a town like Lugo or Betanzos and press Check", touch: "Type a town and tap Check" },
  },
  {
    id: "stay",
    group: "sell",
    title: "Book-direct hero",
    tags: ["Dates", "Price as you pick"],
    desc: "For a guesthouse the hero is the booking: dates and guests right on the photo, the price for those nights worked out as you choose, booked nights struck through and rooms left shown honestly.",
    who: "Casa Lume, a made-up farmhouse stay",
    Component: StayHeroDemo,
    tryHint: { kind: "click", mouse: "Open the dates, pick two days, then Book direct", touch: "Tap the dates, pick two days, then Book direct" },
  },
  {
    id: "tonight",
    group: "sell",
    title: "Tonight hero",
    tags: ["Tables", "One tap"],
    desc: "For a restaurant the question is \"can we eat there tonight?\" The hero answers it: how many of you, then tonight's free times with the full ones struck through, and a button that says exactly what you're booking. Tonight's special sits beside it.",
    who: "Lúa, a made-up bistro",
    Component: TonightHeroDemo,
    tryHint: { kind: "click", mouse: "Pick how many and a time, then book", touch: "Tap how many and a time, then book" },
  },
  {
    id: "strip",
    group: "sell",
    title: "Film strip hero",
    tags: ["Drag", "Photographers"],
    desc: "The work is the hero, big. Photos sit on a strip you drag sideways with a flick that coasts to a stop; the one in the middle comes forward and its story shows. The booking button and next free date never move.",
    who: "Faro, a made-up photographer",
    Component: StripHeroDemo,
    tryHint: { kind: "pointer", mouse: "Drag the photos sideways and let go", touch: "Swipe the photos sideways" },
  },
  {
    id: "live-room",
    group: "play",
    title: "Live room",
    tags: ["Hover", "Playful"],
    desc: "A hero where named cursors are at work: Sam rewrites the coloured words, a customer books a call, Google reads the headline. Join in as You, and they say hi.",
    who: "Sam's own homepage",
    Component: LiveRoomDemo,
    tryHint: { kind: "pointer", mouse: "Move near the cursors, click the coloured words or the lights", touch: "Drag near the cursors, tap the coloured words" },
  },
];

const GROUPS: DemoGroup[] = [
  {
    id: "sell",
    title: "Heroes that sell",
    text: "Each one follows what the research keeps finding: one headline about the benefit, one short line, one main button, the proof right beside it and a picture of the real thing. Then one moment of play that's about the business itself.",
  },
  {
    id: "play",
    title: "Just for fun",
    text: "A hero that's mostly a smile. Good for a studio or a brand with a sense of humour.",
  },
];

export function HeroGallery({ fontClass }: { fontClass?: string }) {
  return (
    <DemoGallery
      demos={DEMOS}
      groups={GROUPS}
      pill="heroes"
      noun="Hero"
      heading="The first screen, done properly"
      intro="Hero sections made to stop the scroll and start the booking, one each for a café, a window cleaner, a trips company, a groundworks firm, a guesthouse, a restaurant and a photographer. Watch them play, or try each one yourself full size."
      note="Businesses and reviews are made up; photos are from Sam's projects."
      endTitle="Want one for your business?"
      endText="Your hero gets built around what your customers need to see first, with your photos, your words and your colours, and a calmer version for visitors who prefer less movement."
      endNote="I'd like a hero like the ones on /heroes."
      idPrefix="hr"
      fontClass={fontClass}
    />
  );
}
