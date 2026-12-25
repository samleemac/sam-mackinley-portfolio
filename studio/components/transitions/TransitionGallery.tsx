"use client";

import { DemoGallery, type Demo, type DemoGroup } from "@/components/DemoGallery";
import { PixelXDemo } from "../tenx/PixelX";
import { BurnDemo } from "./BurnDemo";
import { ArchDemo, TiltStackDemo } from "./SectionDemos";
import { RiseTiltDemo, ShuffleDemo } from "./PageDemos";
import { CoverDemo, RevealDemo } from "./StudioPageDemos";
import { ExpandDemo } from "./ExpandDemo";
import { StackDemo } from "./StackDemo";
import { BlindsDemo, PageTurnDemo } from "./TurnDemos";
import { ApertureDemo, ZoomThroughDemo } from "./LensDemos";
import { BrushDemo, DoorsDemo } from "./PaintDemos";
import { ZoomOverviewDemo } from "../toolparts/ZoomOverview";
import { WordsDemo } from "./WordsDemo";
import { WrapDemo } from "../xmas/WrapDemo";

const DEMOS: Demo[] = [
  {
    id: "words",
    group: "lead",
    title: "Word for word",
    tags: ["Between pages", "Reversible"],
    desc: "A new page usually throws away what you just read and says it again somewhere else. Here the words you clicked are carried across: each one flies to its place in the next page's headline, plan and price, and only what's really new fades in. Go back and they all go home.",
    who: "Lonxe, five made-up places to stay",
    Component: WordsDemo,
    tryHint: { kind: "click", mouse: "Click a place, then go back", touch: "Tap a place, then go back" },
  },
  {
    id: "christmas",
    group: "lead-christmas",
    title: "Gift-wrapped",
    tags: ["Between pages", "Tears open"],
    desc: "Press a link and the page you're on gets wrapped: paper over from both sides, a ribbon, a bow, and a tag that says what's inside. Then it's torn off from the top, both halves curl away, and there's the next page. Every page has its own paper.",
    who: "Trasgo, a made-up toy shop",
    Component: WrapDemo,
    tryHint: { kind: "click", mouse: "Click any link or button", touch: "Tap any link or button" },
  },
  {
    id: "arch",
    group: "section",
    title: "Arch reveal",
    tags: ["Scroll", "SVG edge"],
    desc: "The next section rises with a soft hump in its top edge that widens and flattens as it lands, while the photo behind scrolls at half speed.",
    who: "Hollow Pine, cabins in the woods",
    Component: ArchDemo,
  },
  {
    id: "tilt-stack",
    group: "section",
    title: "Tilted card stack",
    tags: ["Scroll", "3D"],
    desc: "A rounded card slides over a pinned dark section, tipped back and turned a few degrees, and straightens out as it settles on top.",
    who: "Quest & Cup, a board game café",
    Component: TiltStackDemo,
  },
  {
    id: "pixel",
    group: "section",
    title: "Pixel dissolve",
    tags: ["Scroll", "Canvas", "Reversible"],
    desc: "Each section is a full photo. As you scroll past the line between two, the first photo breaks into square tiles that lift off in a sweep from the bottom, change colour in the air and land as the next photo. The tiles take their colours from the real pictures, and it's tied to the scroll, so it stops when you stop and runs backwards when you scroll back.",
    who: "Northline Physio, a clinic",
    Component: PixelXDemo,
  },
  {
    id: "glow",
    group: "section",
    title: "Burn through",
    tags: ["Scroll", "Canvas", "Reversible"],
    desc: "The page is paper, and scrolling sets fire to it. The edge scorches, catches and crawls through the fibres, throwing sparks, and tonight's menu is left glowing in the dark. Every pixel knows when it burns, so the fire stops when you stop and un-burns when you scroll back.",
    who: "Ember & Oak, a wood-fired kitchen",
    Component: BurnDemo,
    tryHint: { kind: "scroll", mouse: "Scroll slowly, then back up", touch: "Swipe slowly, then back" },
  },
  {
    id: "shuffle",
    group: "page",
    title: "Card shuffle",
    tags: ["Click", "0.9 s"],
    desc: "The page pulls in from the edges, slides sideways out of view as the next page follows it in, then grows back to full screen.",
    who: "Ferro & Lane, architects",
    Component: ShuffleDemo,
  },
  {
    id: "rise",
    group: "page",
    title: "Rise and reveal",
    tags: ["Click", "1 s"],
    desc: "Click a project and its picture grows into the next page's hero as that page rises underneath, rounded at the top, while the old page sinks back into the dark. The headline slides up line by line. Back reverses it into the same card.",
    who: "Sam's own work page",
    Component: RevealDemo,
    tryHint: { kind: "click", mouse: "Click a project, then try Next and All work", touch: "Tap a project, then try Next and All work" },
  },
  {
    id: "cover",
    group: "page",
    title: "Quick cover",
    tags: ["Click", "0.9 s"],
    desc: "The next page's colour bursts out from exactly where you clicked, its name flicks up in the middle, then the colour lifts away and the new page settles in.",
    who: "Sam's studio pages",
    Component: CoverDemo,
    tryHint: { kind: "click", mouse: "Click any link or button, anywhere", touch: "Tap any link or button" },
  },
  {
    id: "tilt-rise",
    group: "page",
    title: "Tilted rise",
    tags: ["Click", "0.67 s"],
    desc: "The angled one. The leading edge starts tilted, left side higher, and levels out three quarters of the way up, while the old page sinks hard into the dark.",
    who: "Larkspur, an interior design studio",
    Component: RiseTiltDemo,
  },
  {
    id: "expand",
    group: "page",
    title: "Card expand",
    tags: ["Click", "Shared element"],
    desc: "Click a card and it grows into the next page: its photo becomes the hero, the other cards fall away and the story rises underneath. Back shrinks it home to the same spot.",
    who: "Casa Lume, a farmhouse stay",
    Component: ExpandDemo,
    tryHint: { kind: "click", mouse: "Click a room, then All rooms", touch: "Tap a room, then All rooms" },
  },
  {
    id: "swipe-back",
    group: "page",
    title: "Swipe back",
    tags: ["Click", "Drag", "Like a phone"],
    desc: "The move everyone knows from their phone. The next page slides in from the right while the last one drifts a third of the way left and dims. Drag the page right from anywhere and it follows you; let go past a third, or flick it, and you're back.",
    who: "Sendero, a walking and kayak trips company",
    Component: StackDemo,
    tryHint: { kind: "click", mouse: "Click a trip, then drag the page to the right", touch: "Tap a trip, then swipe the page to the right" },
  },
  {
    id: "page-turn",
    group: "page",
    title: "Page turn",
    tags: ["Click", "Drag the corner"],
    desc: "A menu turned like a real one. The page lifts from the spine, catches the light as it bends over and lands on the other side, throwing a shadow on the page beneath. Grab a corner to turn it at your own speed: past halfway it falls over, short of it it settles back.",
    who: "Hoja, a made-up café's menu",
    Component: PageTurnDemo,
    tryHint: { kind: "click", mouse: "Click the arrows, or drag a page corner across", touch: "Tap the arrows, or drag a page across" },
  },
  {
    id: "blinds",
    group: "page",
    title: "Blinds",
    tags: ["Click", "1.3 s"],
    desc: "Like slatted blinds in a sunny room. Click a link and the slats tilt shut from the top down, catching the light, with the next page's name between them; then they tilt open onto it. Each slat lands a beat after the one above, so it reads as one sweep.",
    who: "Lattice, a made-up interiors studio",
    Component: BlindsDemo,
    tryHint: { kind: "click", mouse: "Click Projects or Studio in the bar", touch: "Tap Projects or Studio in the bar" },
  },
  {
    id: "aperture",
    group: "page",
    title: "Aperture",
    tags: ["Click", "1.25 s"],
    desc: "A camera's iris: eight metal blades swing in, twist shut to a point with a shadow at the edges, then swing open on the next page. Made for photographers and anyone whose work is pictures.",
    who: "Faro, a made-up photographer",
    Component: ApertureDemo,
    tryHint: { kind: "click", mouse: "Click the links in the bar", touch: "Tap the links in the bar" },
  },
  {
    id: "zoom",
    group: "page",
    title: "Zoom through",
    tags: ["Click", "Fly in"],
    desc: "Click a project and the camera flies into it: the page swells around exactly where you clicked until you pass through, and the project settles in from behind. Back flies you out to the same spot.",
    who: "Norte, a made-up architecture studio",
    Component: ZoomThroughDemo,
    tryHint: { kind: "click", mouse: "Click a project, then All work", touch: "Tap a project, then All work" },
  },
  {
    id: "brush",
    group: "page",
    title: "Brush stroke",
    tags: ["Click", "Hand-made"],
    desc: "A loaded brush sweeps back and forth across the screen in fat, rough strokes in the next page's colour, then wipes away the same way to show it. For anyone who works with their hands.",
    who: "Tinta, a made-up painting studio",
    Component: BrushDemo,
    tryHint: { kind: "click", mouse: "Click the links in the bar", touch: "Tap the links in the bar" },
  },
  {
    id: "doors",
    group: "page",
    title: "Lift doors",
    tags: ["Click", "Playful"],
    desc: "Each page is a floor. Press a button and the brushed-steel doors slide shut, the number above ticks over floor by floor with its little arrow, and the doors part on the new floor. A hotel with a rooftop bar was made for this.",
    who: "Hotel Faro, made up",
    Component: DoorsDemo,
    tryHint: { kind: "click", mouse: "Press a floor button", touch: "Tap a floor button" },
  },
  {
    id: "overview",
    group: "page",
    title: "Zoom out to the overview",
    tags: ["Click", "Pinch", "Big sites"],
    desc: "Every page sits on one table. Zoom out and the pages don't just shrink into text too small to read: each one swaps to a big label with what's in it. Pick one and it grows back into the full page; Next flies out, across and in, so you always know where you are.",
    who: "Arquivo, a made-up photo archive",
    Component: ZoomOverviewDemo,
    tryHint: { kind: "click", mouse: "Press All collections, pick one, then press Next", touch: "Tap All collections, pick one, then Next" },
  },
];

const GROUPS: DemoGroup[] = [
  {
    id: "lead",
    title: "Start with this one",
    text: "People get lost between pages. This keeps hold of what they chose the whole way to the booking button.",
  },
  {
    id: "lead-christmas",
    title: "For Christmas",
    text: "A second and a half of looking forward to the next page.",
  },
  {
    id: "section",
    title: "Section transitions",
    text: "Between one part of a page and the next. These follow the scroll, so try them with your own wheel or finger at full size.",
  },
  {
    id: "page",
    title: "Page transitions",
    text: "Between pages. Click a link inside the demo and the next page takes over. The last three come from one agency site in the reel: the same rising page, tuned three ways.",
  },
];

export function TransitionGallery({ fontClass }: { fontClass?: string }) {
  return (
    <DemoGallery
      demos={DEMOS}
      groups={GROUPS}
      pill="transitions"
      noun="Transition"
      heading="Transitions that carry you through"
      intro="Nineteen working transitions, between sections and between pages. Press the button inside each one, replay it, or open it full size and try it yourself."
      note="The businesses in these demos are made up. The narrowboat and the barn were made with Higgsfield."
      endTitle="Want one on your site?"
      endText="Tell me which one caught your eye and it gets built into your pages, in your colours, with a calm version for visitors who prefer less movement."
      endNote="I'd like page or section transitions like the ones on /transitions."
      idPrefix="tx"
      fontClass={fontClass}
    />
  );
}
