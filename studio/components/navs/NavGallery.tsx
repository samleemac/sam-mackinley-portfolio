"use client";

import { DemoGallery, type Demo, type DemoGroup } from "@/components/DemoGallery";
import { FullMenuDemo, IslandNavDemo, StorefrontNavDemo } from "./NavDemos";
import { SearchNavDemo, SmartStickyDemo, ThumbBarDemo } from "./ConvertNavDemos";
import { BasketNavDemo } from "./BasketNavDemo";
import { CallbackNavDemo, WordmarkNavDemo } from "./MoreNavDemos2";
import { DockNavDemo, PushNavDemo } from "./MoreNavDemos3";
import { CommandNavDemo, StickyBookDemo } from "./MoreNavDemos4";
import { AnnounceXDemo } from "../tenx/AnnounceX";
import { NextSlotDemo } from "./NextSlotDemo";
import { OpenNowDemo, PictureMenuDemo, YouAreHereDemo } from "./MoreNavDemos";
import { AimNavDemo } from "../toolparts/AimNav";
import { ShortlistNavDemo } from "./ShortlistNavDemo";
import { LensNavDemo } from "./LensNavDemo";
import { FlickNavDemo } from "./FlickNavDemo";
import { LiftNavDemo } from "./LiftNavDemo";
import { MinimapNavDemo } from "./MinimapNavDemo";
import { PlanNavDemo } from "./PlanNavDemo";
import { TabsNavDemo } from "./TabsNavDemo";
import { StringsNavDemo } from "./StringsNavDemo";
import { BigTypeNavDemo } from "./BigTypeNavDemo";
import { OrbitNavDemo } from "./OrbitNavDemo";
import { DeparturesNavDemo } from "./DeparturesNavDemo";
import { UnfoldNavDemo } from "./UnfoldNavDemo";
import { StockingsDemo } from "../xmas/StockingsDemo";

const DEMOS: Demo[] = [
  {
    id: "shortlist",
    group: "lead",
    title: "Shortlist nav",
    tags: ["Notices", "Compares"],
    desc: "Hardly anyone presses the heart. This bar notices which things you slow down for and keeps them for you. Linger on two and it offers to compare them, showing only what's different, with one button to go and see both. It's all worked out in the page, and one press forgets it.",
    who: "Asento, a made-up chair maker",
    Component: ShortlistNavDemo,
    tryHint: { kind: "scroll", mouse: "Scroll, and stop on two chairs you like. Then press the pill", touch: "Scroll, stop on two chairs, then tap the pill" },
  },
  {
    id: "unfold",
    group: "lead-unfold",
    title: "Unfolding nav",
    tags: ["Click", "Nine switches"],
    desc: "A small glass bar that opens into the whole menu: wider first, taller a beat later, then the links rise in one by one. Point at one and the rest step back while its page shows behind the glass. Nine switches take it back to the stock menu it started as, and you can keep whichever ones you like.",
    who: "Verdín, a made-up glasshouse",
    Component: UnfoldNavDemo,
    tryHint: { kind: "click", mouse: "Open the menu, run down the links, then flick the switches", touch: "Tap Menu, then try the switches along the top", raised: true },
  },
  {
    id: "christmas",
    group: "lead-christmas",
    title: "Hung by the fire",
    tags: ["Click", "Swings"],
    desc: "The menu hangs off the mantelpiece. Every page is a stocking with its name on the cuff: brush one and it swings, with something poking out of the top to say what's in there. The fire underneath is really burning, and the wool catches the light.",
    who: "Calcetín, a made-up sock shop",
    Component: StockingsDemo,
    tryHint: { kind: "click", mouse: "Brush the stockings, then press one", touch: "Tap a stocking" },
  },
  {
    id: "lens",
    group: "showpieces",
    title: "Lens nav",
    tags: ["Click", "Drag"],
    desc: "The bar is glass and the drop inside it is a lens, so it truly bends the page behind. It stretches when it hurries and wobbles when it lands. Then it swells until the next page is all you can see.",
    who: "The Basin, a made-up lido",
    Component: LensNavDemo,
    tryHint: { kind: "click", mouse: "Click a link, or grab the drop and pull it along", touch: "Tap a link, or pull the drop along" },
  },
  {
    id: "departures",
    group: "showpieces",
    title: "Departures nav",
    tags: ["Click", "Live times"],
    desc: "A split-flap board as the menu, with the one fact people want beside every page: the next boat, the lowest fare, the gate. Press a row and it clatters round. The page underneath is one enormous flap.",
    who: "Illas Line, a made-up island ferry",
    Component: DeparturesNavDemo,
    tryHint: { kind: "click", mouse: "Run down the board, then press a row", touch: "Tap a row on the board" },
  },
  {
    id: "orbit",
    group: "showpieces",
    title: "Orbit nav",
    tags: ["Drag", "Many pages"],
    desc: "Twenty pages is too many for a bar, so here they're a fan of paint cards on a pin, half off the edge. Throw it and it runs on, clicking past the pointer until it settles. Whatever stops there gets rolled onto the wall.",
    who: "Tarry & Daughters, a made-up paint maker",
    Component: OrbitNavDemo,
    tryHint: { kind: "click", mouse: "Drag the fan and let go, or scroll", touch: "Swipe the fan and let go" },
  },
  {
    id: "big-type",
    group: "showpieces",
    title: "Big type nav",
    tags: ["Hover", "Photos"],
    desc: "The menu is the page: six words, each as wide as the screen. The one you point at takes all the height, with its city inside the letters. Press and the picture bursts out, the word becomes the title and the others wait as slivers.",
    who: "Onfoot, a made-up walking tour company",
    Component: BigTypeNavDemo,
    tryHint: { kind: "click", mouse: "Move over the words, then press one", touch: "Slide a finger over the words, then tap one" },
  },
  {
    id: "strings",
    group: "showpieces",
    title: "Strings nav",
    tags: ["Pluck", "Sound"],
    desc: "Five strings with a word standing on each. Brush one and it rings from where you touched it, out loud if you turn the sound on. Choose a word and it grows until its weight pulls the string down, and that line becomes the page.",
    who: "Cordal, a made-up chamber music hall",
    Component: StringsNavDemo,
    tryHint: { kind: "click", mouse: "Turn the sound on, run across the strings, press one", touch: "Turn the sound on, swipe the strings, tap one" },
  },
  {
    id: "tabs",
    group: "showpieces",
    title: "Tabs nav",
    tags: ["Pull", "WebGL"],
    desc: "A guesthouse book with index tabs cut into its pages. Press one, or take hold and pull, and the leaf really bends over the spine. Skip ahead and the pages in between riffle past, taking their tabs with them.",
    who: "Casa Marola, a made-up guesthouse",
    Component: TabsNavDemo,
    tryHint: { kind: "click", mouse: "Press a tab, or drag it across the book", touch: "Tap a tab, or pull it up" },
  },
  {
    id: "floor-plan",
    group: "showpieces",
    title: "Floor plan nav",
    tags: ["Click", "3D rooms"],
    desc: "The menu is the leaflet from the front desk. Press a room on the plan and you walk there, through the right doorways. It shows where you're standing, which way you're facing, and colours in the rooms you've seen.",
    who: "The Museum of Weather, made up",
    Component: PlanNavDemo,
    tryHint: { kind: "click", mouse: "Press a room on the plan, or drag to look around", touch: "Tap a room on the plan, or drag to look around" },
  },
  {
    id: "minimap",
    group: "showpieces",
    title: "Minimap nav",
    tags: ["Drag", "Long pages"],
    desc: "The whole page in miniature down the side. Hold it and it swells under your finger with the name of what's there; drag and the page runs with you. It's live, so what you change on the page changes there too.",
    who: "Halloran Mill, a made-up cloth maker",
    Component: MinimapNavDemo,
    tryHint: { kind: "click", mouse: "Hold the strip on the right and drag", touch: "Hold the strip on the right and slide" },
  },
  {
    id: "lift",
    group: "showpieces",
    title: "Lift nav",
    tags: ["Click", "Store floors"],
    desc: "A department store seen from its old lift. Press a floor and the gate rattles shut, the other floors go past and the counterweight comes by the other way. It settles on its rope and the gate opens on the page you asked for.",
    who: "Pomfret's, a made-up department store",
    Component: LiftNavDemo,
    tryHint: { kind: "click", mouse: "Press a floor, then change your mind", touch: "Tap a floor, then change your mind" },
  },
  {
    id: "flick",
    group: "showpieces",
    title: "Flick nav",
    tags: ["Hold", "Phones"],
    desc: "No bar at all. Hold anywhere and the menu opens round your finger; flick towards a page and the sky moves that way. Once you know the way, a quick flick gets there before the menu opens. There's a button and arrow keys too.",
    who: "Vento, a made-up kite maker",
    Component: FlickNavDemo,
    tryHint: { kind: "click", mouse: "Hold the mouse down anywhere, then flick", touch: "Hold a finger anywhere, then flick" },
  },
  {
    id: "storefront",
    group: "classic",
    title: "Storefront nav",
    tags: ["Hover", "Scroll", "Make it yours"],
    desc: "Clear over the hero, then a floating glass island once you scroll. One dropdown panel slides and resizes between menus, Add flies into the bag, and Make it yours swaps the name and the trade.",
    who: "a made-up shop in five trades",
    Component: StorefrontNavDemo,
    tryHint: {
      kind: "pointer",
      mouse: "Hover the links, scroll the page, then make it yours",
      touch: "Tap Menu, scroll the page, then make it yours",
    },
  },
  {
    id: "island",
    group: "new",
    title: "Island nav",
    tags: ["Hover", "Scroll", "Click"],
    desc: "One black pill that changes shape with what you're doing: a progress ring and the section you're in, a dot while you scroll down, links when you hover, and a contact card when you press Contact.",
    who: "Sam's studio site",
    Component: IslandNavDemo,
    tryHint: {
      kind: "click",
      mouse: "Scroll, hover the black pill, then press Contact",
      touch: "Scroll, tap the black pill, then Contact",
    },
  },
  {
    id: "full-menu",
    group: "new",
    title: "Full-screen menu",
    tags: ["Click", "Hover"],
    desc: "The Menu button opens a dark room that spills out of the button itself. Big links rise in, letters roll to italic as you hover and a picture wipes in beside them. Pick a page and it all folds back into the button.",
    who: "Sam's studio site",
    Component: FullMenuDemo,
    tryHint: {
      kind: "click",
      mouse: "Open the menu, hover the links, pick one",
      touch: "Open the menu and pick a page",
    },
  },
  {
    id: "smart-sticky",
    group: "convert",
    title: "Smart sticky nav",
    tags: ["Scroll", "Always-on CTA"],
    desc: "Hides while you read and comes back the moment you scroll up, with a reading line along its edge. When it slides away, Book a free call drops into a floating pill, so the main action is never off screen.",
    who: "Sam's studio site",
    Component: SmartStickyDemo,
    tryHint: { kind: "scroll", mouse: "Scroll down, then a little back up", touch: "Swipe up to read, then back down" },
  },
  {
    id: "thumb-bar",
    group: "convert",
    title: "Thumb bar",
    tags: ["Phones", "Tap"],
    desc: "A bottom tab bar where thumbs reach, with Book as a raised button that opens a time picker. It steps aside while you read and returns when you scroll up. Switch on the thumb zone to see why it sits there.",
    who: "Sam's studio site on a phone",
    Component: ThumbBarDemo,
    tryHint: { kind: "click", mouse: "Tap the tabs, press Book, show the thumb zone", touch: "Tap the tabs and press Book" },
  },
  {
    id: "search-first",
    group: "convert",
    title: "Search-first nav",
    tags: ["Type", "Keys"],
    desc: "The search box is open in the middle of the bar, not hidden behind an icon. Popular searches before you type, instant grouped results with the match highlighted, arrow keys and Enter, and / to jump in.",
    who: "Sam's studio site",
    Component: SearchNavDemo,
    tryHint: { kind: "click", mouse: "Click the search and type, or press /", touch: "Tap the search and type" },
  },
  {
    id: "picture-menu",
    group: "found",
    title: "Picture menu",
    tags: ["Hover", "Pictures"],
    desc: "A mega menu where every link has a picture, and the big preview on the right wipes to the page you're pointing at, so you see it before you click. It waits a beat before opening and stays open on the way down to it.",
    who: "Sam's studio site",
    Component: PictureMenuDemo,
    tryHint: { kind: "pointer", mouse: "Hover Work and Services, then point at the links", touch: "Tap Work or Services, then a link" },
  },
  {
    id: "open-now",
    group: "found",
    title: "Open-now bar",
    tags: ["Local", "Tap to call"],
    desc: "For shops, salons and cafés: a strip that says if you're open right now, worked out live from your hours, with Call, Find us and Book one tap away. It folds into a slim bar as you scroll.",
    who: "a made-up salon",
    Component: OpenNowDemo,
    tryHint: { kind: "click", mouse: "Click the opening hours, scroll, then Call", touch: "Tap the hours, scroll, then Call" },
  },
  {
    id: "you-are-here",
    group: "found",
    title: "You-are-here nav",
    tags: ["Scroll", "One-page sites"],
    desc: "Made for one-page sites. A dark pill slides to the section you're reading and each label fills in as you read it. Tap one to glide there. On a phone it folds into “2 of 5” with the section name.",
    who: "a made-up bakery",
    Component: YouAreHereDemo,
    tryHint: { kind: "scroll", mouse: "Scroll, then click a section", touch: "Swipe, then tap a section" },
  },
  {
    id: "next-slot",
    group: "found",
    title: "Next-slot nav",
    tags: ["Bookings", "Real diary"],
    desc: "The Book button tells people when, and there's a working diary behind it. Say where it hurts and the visit changes length, so it searches again for the first gap that fits and the time in the bar changes with it. Pick one and it lands in the day.",
    who: "a made-up physio clinic",
    Component: NextSlotDemo,
    tryHint: { kind: "click", mouse: "Click Book, pick a time, then Request it", touch: "Tap Book, pick a time, then Request it" },
  },
  {
    id: "announcement",
    group: "found",
    title: "Announcement bar",
    tags: ["Live news", "Act in the bar"],
    desc: "A slim bar above the nav where every message is live: a countdown to the next bake, stock that drops as people buy, how far you are from free delivery, seats left at the tasting. Each has one action that happens right there in the bar, like saving a slice under your name. Letters roll in, a thin line shows when the next message is due, hovering pauses it, and closing it folds the bar away and leaves a bell to bring it back.",
    who: "Colmado Luz, a made-up deli",
    Component: AnnounceXDemo,
    tryHint: { kind: "pointer", mouse: "Hover the bar, flick through, try an action, then close it", touch: "Flick through, try an action, then close the bar" },
  },
  {
    id: "basket",
    group: "found",
    title: "Basket nav",
    tags: ["Shops", "Order ahead"],
    desc: "Add something and its own photo arcs up into the basket in the nav. The basket nudges, the count and total tick up, the button says Added and a small note offers the basket without taking over the page. Open it to change amounts and see your pick-up time.",
    who: "a made-up bakery",
    Component: BasketNavDemo,
    tryHint: { kind: "click", mouse: "Add a few bakes, then open the basket", touch: "Tap Add on a few bakes, then the basket" },
  },
  {
    id: "wordmark",
    group: "found",
    title: "Wordmark nav",
    tags: ["Scroll", "Brand first"],
    desc: "Opens like a magazine: your name set huge across the top like a masthead. As people scroll it shrinks smoothly into the corner of a slim frosted bar instead of vanishing, so the brand is the first thing seen and never lost.",
    who: "a made-up florist",
    Component: WordmarkNavDemo,
    tryHint: { kind: "scroll", mouse: "Scroll down and back up", touch: "Swipe down and back up" },
  },
  {
    id: "callback",
    group: "found",
    title: "Call-back nav",
    tags: ["Leads", "Trades"],
    desc: "Lots of people would rather be rung than fill in a form. The nav's button opens one line right there: your number, and now or later. Out of hours it offers a time instead of pretending someone's in, then a ring counts down to the call.",
    who: "a made-up groundworks firm",
    Component: CallbackNavDemo,
    tryHint: { kind: "click", mouse: "Press Call me back, type a number, pick Now or Later", touch: "Tap Call me back, type a number, pick Now or Later" },
  },
  {
    id: "dock",
    group: "found",
    title: "Dock nav",
    tags: ["Pointer", "Playful"],
    desc: "The dock everyone knows from a Mac: a floating bar where the icons swell as the pointer passes, so the one you're about to click is the biggest, with a label popping up over it. It sits at the bottom, where thumbs reach on a phone.",
    who: "a made-up photographer",
    Component: DockNavDemo,
    tryHint: { kind: "pointer", mouse: "Move along the dock, then click an icon", touch: "Tap the icons in the dock" },
  },
  {
    id: "push",
    group: "found",
    title: "Push-aside menu",
    tags: ["Click", "Big links"],
    desc: "Open the menu and the page you're on slides aside and tilts back like a card, so you never lose your place. The menu fills the room it leaves, with big links and a picture for each that slides in as you point. Click the page to close.",
    who: "a made-up farmhouse stay",
    Component: PushNavDemo,
    tryHint: { kind: "click", mouse: "Open the menu, point at the links, click the page", touch: "Open the menu, tap the page to close" },
  },
  {
    id: "sticky-book",
    group: "found",
    title: "Sticky book bar",
    tags: ["Scroll", "Converts"],
    desc: "The moment the hero's Book button scrolls out of sight, a slim bar rises from the bottom with the offer, the next free class and the same button, so saying yes is never more than a thumb away. It hides when you're back at the top, and closes for good if you ask.",
    who: "a made-up yoga studio",
    Component: StickyBookDemo,
    tryHint: { kind: "scroll", mouse: "Scroll past the hero, then book", touch: "Swipe past the hero, then book" },
  },
  {
    id: "command",
    group: "found",
    title: "Command menu",
    tags: ["Search", "Keyboard"],
    desc: "One box that jumps anywhere: pages, the things people come to do (book, call, get directions) and short answers, all narrowing as you type. Arrow keys and Enter work too, the way people get around apps every day.",
    who: "a made-up bistro",
    Component: CommandNavDemo,
    tryHint: { kind: "click", mouse: "Open the search, type veg or parking, press Enter", touch: "Tap the search and type veg or parking" },
  },
  {
    id: "aim",
    group: "found",
    title: "Mega menu that waits",
    tags: ["Hover", "Big shops"],
    desc: "Six departments, each opening a panel beside the list. Head diagonally for something low in the panel and you cross the other departments on the way: a plain menu flips to each of them, which is why big menus feel broken. This one draws a safe triangle to the panel and waits, so the panel you aimed for is still there. Flip the switch to feel the difference.",
    who: "Bouza, a made-up hardware and garden shop",
    Component: AimNavDemo,
    tryHint: { kind: "pointer", mouse: "Open Shop departments, point at Garden, then head straight for Hedge trimmers", touch: "Tap Shop departments, then a department" },
  },
];

const GROUPS: DemoGroup[] = [
  {
    id: "lead",
    title: "Start with this one",
    text: "Most people leave a shop torn between two things. This one notices, and helps them choose.",
  },
  {
    id: "lead-unfold",
    title: "One menu, nine fixes",
    text: "The menu every website seems to come with, and the nine changes that make it feel like yours. Flick any of them off to see what it was doing.",
  },
  {
    id: "lead-christmas",
    title: "For Christmas",
    text: "A menu nobody will mistake for the one you have in March. It swaps back in a minute on the 7th.",
  },
  {
    id: "showpieces",
    title: "Showpieces",
    text: "Ten navs people will remember you by. Each is one idea taken all the way, and each still gets you where you're going.",
  },
  {
    id: "classic",
    title: "The classic, made better",
    text: "The shop nav most sites need, with the details that make it feel finished. Make it yours to see it in your trade.",
  },
  {
    id: "new",
    title: "Two that people remember",
    text: "Popular on studio and agency sites: a nav that changes shape, and a menu that takes over the screen.",
  },
  {
    id: "convert",
    title: "Built to convert",
    text: "Three patterns the research backs: a header that gets out of the way but keeps the main button on screen, tabs where thumbs reach, and search you can see.",
  },
  {
    id: "found",
    title: "Easy to find, easy to reach",
    text: "Menus with pictures beat plain dropdowns, local customers want your hours and a number to tap, and people like knowing where they are on the page.",
  },
];

export function NavGallery({ fontClass }: { fontClass?: string }) {
  return (
    <DemoGallery
      demos={DEMOS}
      groups={GROUPS}
      pill="navbars"
      noun="Nav bar"
      heading="Nav bars, made yours"
      intro="Thirty-two working nav bars: ten showpieces to be remembered by, one you can take apart, one for Christmas, and thirteen built around what research says helps people find things and get in touch. Watch them play, or try each one yourself."
      note="Hover, scroll and click: they all really work. The chairs, the glasshouse, the department store’s shelves, the paint shop’s wall and the pool were made with AI. The city and museum photos are real."
      endTitle="Want one on your site?"
      endText="Pick the one you like and it gets built into your pages, with your name, colours and links, and a calmer version for visitors who prefer less movement."
      endNote="I'd like a nav bar like the ones on /navbars."
      idPrefix="nv"
      fontClass={fontClass}
    />
  );
}
