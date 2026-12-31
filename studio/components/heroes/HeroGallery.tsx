"use client";

import { WindowXDemo } from "../tenx/WindowX";
import { DemoGallery, type Demo, type DemoGroup } from "@/components/DemoGallery";
import { LiveRoomDemo } from "../features/HeroDemos";
import { SteamHero } from "./SteamHero";
import { DarkroomHeroDemo } from "./Darkroom";
import { CamerasHeroDemo, DeepFieldHeroDemo, PostcardsHeroDemo, StickerBookHeroDemo } from "./PhotoHeroDemos";
import { CafeHeroDemo, GroundHeroDemo, StayHeroDemo, StripHeroDemo, TonightHeroDemo, TripsHeroDemo } from "./HeroDemos";
import { PrintHeroDemo } from "../toolparts/PrintHero";
import { DepthHeroDemo } from "./DepthHero";
import { SeasonHeroDemo } from "./SeasonHero";
import { MeasureHeroDemo } from "./MeasureHero";
import { GlobeDemo } from "../xmas/GlobeDemo";

const DEMOS: Demo[] = [
  {
    id: "measure",
    group: "lead",
    title: "Made to measure",
    tags: ["Drag to resize", "Live price"],
    desc: "The headline is the order form. Type your wall's size, or pull the bookcase by its corner, and it rebuilds to fit: another bay before a shelf would sag, books and all, priced from the boards it uses. By the time you'd be pressing Learn more, you've designed one.",
    who: "Estante, a made-up bookcase maker",
    Component: MeasureHeroDemo,
    tryHint: { kind: "pointer", mouse: "Pull the corner of the bookcase, or type in the headline", touch: "Drag the corner of the bookcase, or tap the numbers" },
  },
  {
    id: "steam",
    group: "lead-style",
    title: "The glass steams up",
    tags: ["Glass", "Drag", "Made with AI"],
    desc: "Say how hot you like your water. The hotter it gets, the more the panel steams up, until there are drops running down it. It works out which of the three pools you want, and books it, on the same bit of glass.",
    who: "Termas do Bico, made-up hot springs",
    Component: SteamHero,
    tryHint: { kind: "pointer", mouse: "Drag the temperature up", touch: "Drag the temperature up", raised: true },
  },
  {
    id: "christmas",
    group: "lead-christmas",
    title: "Give it a shake",
    tags: ["Drag", "Swirls"],
    desc: "Your place, in a snow globe. People pick it up and shake it because they can't not, and the snow swirls the way they shook it and takes its time coming down. The lights go on in the windows, and they've spent half a minute looking at your front door.",
    who: "Casa Acibro, a made-up guesthouse",
    Component: GlobeDemo,
    tryHint: { kind: "pointer", mouse: "Pick up the globe and shake it", touch: "Hold the globe and shake it" },
  },
  {
    id: "depth",
    group: "depth",
    title: "Step into the studio",
    tags: ["Scroll", "AI-made room", "Layers"],
    desc: "A room made with Higgsfield image generation, then cut into layers by hand: the plaster wall, the headline, the desk and monitor, and a plant and a still life right by the lens. Scroll and a camera moves into the room. Every layer comes closer at its own speed, so the plant and papers rush past you, the headline slides behind the monitor, and you end up inside the screen, where real sites play. On a phone the screen turns into the phone version of each site. Move the mouse and the room shifts with you.",
    who: "Sam's own studio",
    Component: DepthHeroDemo,
    tryHint: { kind: "scroll", mouse: "Scroll to walk into the room, and move the mouse", touch: "Swipe up to walk into the room" },
  },
  {
    id: "seasons",
    group: "depth",
    title: "A year at the winery",
    tags: ["Scroll", "AI-painted", "Seasons"],
    desc: "Four paintings of the same terraced vineyard, made with ElevenLabs: spring was painted from a prompt, then summer, autumn and winter were edited from it so only the season changes. Scroll and each new season is brushed over the last with a dry-brush stroke, while the weather changes on top: blossom, warm evening dust, falling leaves, then snow, all blowing faster while you scroll. Beside it, what you can come and do in that season, with its own price and button. Tap a season along the bottom to jump to it.",
    who: "Adega Socalco, a made-up winery in the Ribeira Sacra",
    Component: SeasonHeroDemo,
    tryHint: { kind: "scroll", mouse: "Scroll through the year, or click a season", touch: "Swipe up through the year, or tap a season" },
  },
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
    tags: ["Squeegee", "Instant price"],
    desc: "A real window: four panes in a painted frame, a view over the dunes outside, and glass that's properly dirty, with rain trails, water spots, dust at the bottom and \"wipe me\" written in it with a finger. Your pointer is a squeegee: the blade turns with your stroke and clears a clean band, water runs off its ends in drips, and each pane sparkles when it's done. Clean all four and the headline says this is what every visit looks like, next to a price you set in two taps.",
    who: "Brightside, a made-up window cleaner",
    Component: WindowXDemo,
    tryHint: { kind: "pointer", mouse: "Move over the glass to wipe it, pane by pane", touch: "Drag across the glass to wipe it" },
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
    id: "deep-field",
    group: "photo",
    title: "Deep field",
    tags: ["Drag", "3D", "Award-style"],
    desc: "The idea behind many of this year's award-winning portfolios: an endless space of photos you travel through. Drag to wander, scroll to fly forward (in the full-size view), and nearer photos grow and sharpen while far ones fade into the dark. Click one and it comes forward with its story and a booking button. Built with plain CSS 3D, so it runs on phones too.",
    who: "Atlas, a made-up travel photographer",
    Component: DeepFieldHeroDemo,
    tryHint: { kind: "pointer", mouse: "Drag the space, scroll to fly, click a photo", touch: "Drag the space, tap a photo" },
  },
  {
    id: "sticker-book",
    group: "photo",
    title: "Sticker book",
    tags: ["Drag", "Playful"],
    desc: "An album with numbered spaces and a sheet of photo stickers to peel. Drag one into its space, or just tap it and it flies there. Wrong space and it springs back. Fill the page and the album tells you so, with the booking button.",
    who: "Pegatina, a made-up photo club",
    Component: StickerBookHeroDemo,
    tryHint: { kind: "pointer", mouse: "Drag a sticker into its space, or click one", touch: "Drag a sticker, or tap one" },
  },
  {
    id: "postcards",
    group: "photo",
    title: "Flying postcards",
    tags: ["Auto-play", "Click to flip"],
    desc: "Postcards fly in from where each photo was taken, along a dashed route that draws behind them, and land on a loose pile. The front is an old-style card with the city's name cut out of the photo. Click the top one to turn it over and read the note, then sign up for one a month.",
    who: "Correo, a made-up travel photographer",
    Component: PostcardsHeroDemo,
    tryHint: { kind: "click", mouse: "Click the top postcard to turn it over", touch: "Tap the top postcard" },
  },
  {
    id: "cameras",
    group: "photo",
    title: "Look through the camera",
    tags: ["Flick", "Zoom"],
    desc: "Four cameras on a turntable: a rangefinder, a twin lens, an instant and a digital. Flick through them, then look through one and the view flies into its lens or screen. Press the shutter to wind on: blades close and open on the film cameras, a print slides out and develops on the instant, and the digital blinks to the next frame.",
    who: "Obturador, a made-up photographer",
    Component: CamerasHeroDemo,
    tryHint: { kind: "click", mouse: "Flick the cameras, Look through it, press the shutter", touch: "Swipe the cameras, tap Look through it, tap the shutter" },
  },
  {
    id: "darkroom",
    group: "photo",
    title: "Darkroom",
    tags: ["Stir to reveal", "Simulated"],
    desc: "A sheet of paper lies in the developer tray under a red safelight. The liquid is a real wave simulation: stir it and ripples spread, bend the picture and bounce off the sides. Where you stir, the photo comes up first, shadows before highlights, like a real print. Then it's pegged up to dry and a fresh sheet drops in.",
    who: "Plata, a made-up film photographer",
    Component: DarkroomHeroDemo,
    tryHint: { kind: "pointer", mouse: "Move over the tray, or press and hold on it", touch: "Press and hold on the tray" },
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
  {
    id: "print",
    group: "sell",
    title: "Your invitation, live",
    tags: ["Type", "Live preview"],
    desc: "When the product is made to order, show it being made. Type your names and the invitation beside you is set as you go, pressed into thick paper. Four typefaces, each laid out the way a printer would set it, four papers, and a price that follows the number of cards. The button asks for a printed proof, not a payment.",
    who: "Casa Tinta, a made-up letterpress studio",
    Component: PrintHeroDemo,
    tryHint: { kind: "click", mouse: "Type your names, then try the typefaces and papers", touch: "Type your names, then tap the typefaces" },
  },
];

const GROUPS: DemoGroup[] = [
  {
    id: "lead",
    title: "Start with this one",
    text: "The first screen usually promises something. This one lets people make the thing they came for.",
  },
  {
    id: "lead-style",
    title: "In glass",
    text: "One frosted panel over one good photo. This one’s got a reason to be frosted.",
  },
  {
    id: "lead-christmas",
    title: "For Christmas",
    text: "One thing on the page that everybody's hands already know what to do with.",
  },
  {
    id: "depth",
    title: "Made with AI, built by hand",
    text: "The pictures are generated; the movement is built by hand. A room becomes five layers you walk into, and one painted vineyard becomes a whole year you scroll through.",
  },
  {
    id: "sell",
    title: "Heroes that sell",
    text: "Each one follows what the research keeps finding: one headline about the benefit, one short line, one main button, the proof right beside it and a picture of the real thing. Then one moment of play that's about the business itself.",
  },
  {
    id: "photo",
    title: "Heroes for photographers",
    text: "Five ways to put the photos first, all made from the same set of real travel photos: Madrid, Lisbon, Sofia, Paris, Copenhagen, New York, Boston and the Galician coast.",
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
      intro="Hero sections made to stop the scroll and start the booking: a room made with AI that you walk into as you scroll, a painted vineyard that turns through the seasons, then one each for a café, a window cleaner, a trips company, a groundworks firm, a guesthouse, a restaurant, some hot springs, a photographer and a letterpress studio, plus five more just for photographers. Watch them play, or try each one yourself full size."
      note="Businesses and reviews are made up. The bookcase and the hot springs were made with Higgsfield; other photos are from Sam's projects unless the card says so."
      endTitle="Want one for your business?"
      endText="Your hero gets built around what your customers need to see first, with your photos, your words and your colours, and a calmer version for visitors who prefer less movement."
      endNote="I'd like a hero like the ones on /heroes."
      idPrefix="hr"
      fontClass={fontClass}
    />
  );
}
