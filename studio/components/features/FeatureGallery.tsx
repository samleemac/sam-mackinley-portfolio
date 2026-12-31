"use client";

import { DemoGallery, type Demo, type DemoGroup } from "@/components/DemoGallery";
import { NoveDemo } from "./NoveDemo";
import { HoverListDemo, StickerDemo } from "./CursorDemos";
import { PhotoColumnDemo, ScatterDemo } from "./MediaDemos";
import { BeforeAfterDemo } from "./BeforeAfterDemo";
import { QuoteXDemo } from "../tenx/QuoteX";
import { ChatDemo, FindUsDemo, ReviewWallDemo, VoucherDemo } from "./ClientDemos";
import { ClassesDemo, MenuDemo } from "./MoreClientDemos";
import { FaqDemo, LoyaltyDemo } from "./MoreClientDemos2";
import { ProjectsDemo } from "./MoreClientDemos3";
import { PricingDemo } from "./PricingDemo";
import { LiveTickerDemo } from "../toolparts/LiveTicker";
import { BudgetDemo } from "./BudgetDemo";
import { AdventDemo } from "../xmas/AdventDemo";

// Rebuilt from two reels (cursor interactions, media showcase), in the same
// style, with Sam's own projects as the content.
const DEMOS: Demo[] = [
  {
    id: "budget",
    group: "lead",
    title: "Your budget, spent well",
    tags: ["Works it out", "Playful"],
    desc: "Quote forms ask for your budget and go quiet. This one spends it in front of you. Slide to what you've got, say what the garden's for, and it finds the best mix that fits and plants it. Tap something to keep it and the rest reshuffles. It'll even say what a little more would add.",
    who: "Iago, a made-up garden builder",
    Component: BudgetDemo,
    tryHint: { kind: "click", mouse: "Slide the budget, then click things in the list to keep them", touch: "Slide the budget, then tap things in the list to keep them" },
  },
  {
    id: "bento",
    group: "lead-style",
    title: "Six boxes that talk",
    tags: ["Bento grid", "Press", "All connected"],
    desc: "A cinema with nine seats, in six boxes. Each one’s a working piece of the site instead of a picture of one. Change the film and the seats, the ticket and the time you’ll be home all change with it, and so does the best moment to nip to the loo.",
    who: "Sala Nove, a made-up cinema with nine seats",
    Component: NoveDemo,
    tryHint: { kind: "click", mouse: "Change the film, then pick a seat", touch: "Change the film, then pick a seat" },
  },
  {
    id: "christmas",
    group: "lead-christmas",
    title: "Twenty-four doors",
    tags: ["Click", "Opens"],
    desc: "Got a lot to say? Put it behind doors. Every one of the twenty-four swings open on a different chocolate with a line of its own, the numbers are all over the place so you have to look, and if you press again it gets eaten. Nobody has ever stopped at one.",
    who: "Xocolates Nós, a made-up chocolatier",
    Component: AdventDemo,
    tryHint: { kind: "click", mouse: "Open a door, then press again to eat it", touch: "Tap a door, then tap again to eat it" },
  },
  {
    id: "sticker",
    group: "cursor",
    title: "Sticker cursor",
    tags: ["Hover", "Footer"],
    desc: "A pink star sticker follows your pointer on a spring, leaning into the turns. Letters lift as it passes, and over a link it turns into a label.",
    who: "Sam's own contact footer",
    Component: StickerDemo,
    tryHint: { kind: "pointer", mouse: "Move your mouse around, then click to stick a star", touch: "Drag your finger around, tap to stick a star" },
  },
  {
    id: "hover-list",
    group: "cursor",
    title: "Hover list",
    tags: ["Hover", "Preview"],
    desc: "Big grey words. The one under your pointer turns black and slides over, and the preview glides alongside and wipes to that project.",
    who: "Sam's projects by line of work",
    Component: HoverListDemo,
    tryHint: { kind: "pointer", mouse: "Run your mouse down the list", touch: "Drag your finger down the list" },
  },
  {
    id: "photo-column",
    group: "media",
    title: "Photo column",
    tags: ["Scroll", "Parallax"],
    desc: "On a dark section the words hold still while a column of pictures glides up past them, each one brightening as it crosses the middle.",
    who: "Sam's client sites",
    Component: PhotoColumnDemo,
    tryHint: { kind: "scroll", mouse: "Scroll down inside the page", touch: "Swipe up inside the page" },
  },
  {
    id: "scatter",
    group: "media",
    title: "Scatter entrance",
    tags: ["Scroll", "Entrance"],
    desc: "Pictures burst out from behind a centred title and untwist as they land. Each sits at its own depth, so they shift with your mouse.",
    who: "Sam's client sites",
    Component: ScatterDemo,
    tryHint: { kind: "scroll", mouse: "Scroll down, then move your mouse", touch: "Swipe up inside the page" },
  },
  {
    id: "before-after",
    group: "media",
    title: "Before and after",
    tags: ["Drag", "Proof"],
    desc: "Your work, proved in one drag: the same view before and after, split by a handle that follows the mouse, a finger or the arrow keys. Shown here as a window clean, grime on one side, the view on the other.",
    who: "a made-up window cleaner",
    Component: BeforeAfterDemo,
    tryHint: { kind: "pointer", mouse: "Move or drag across the window", touch: "Drag the handle across" },
  },
  {
    id: "reviews",
    group: "sell",
    title: "Review wall",
    tags: ["Trust", "Filter"],
    desc: "Your rating up top with how it splits, filters for what people care about, a date on every review and your replies underneath. It drifts slowly and stops when you point at it.",
    who: "a made-up walking-trip company",
    Component: ReviewWallDemo,
    tryHint: { kind: "click", mouse: "Click a filter, then hover the reviews", touch: "Tap a filter" },
  },
  {
    id: "quote",
    group: "sell",
    title: "Instant quote",
    tags: ["Drag", "Live price"],
    desc: "Instead of guessing a size from a list, you draw the job on a plan of a garden: drag the area, pull its corner, and the size, the soil to shift, the skips, the days on site and the price all move with your hand. The price shows what it's made of and the first start date, then books the free site visit in the same card.",
    who: "Terra, a made-up groundworks firm",
    Component: QuoteXDemo,
    tryHint: { kind: "pointer", mouse: "Drag the area and its corner, switch jobs, then book a visit", touch: "Drag the area and its corner, then book a visit" },
  },
  {
    id: "voucher",
    group: "sell",
    title: "Gift voucher",
    tags: ["Sales", "Gifts"],
    desc: "Choose an amount and a design, write a name and a message, and the card updates as you type. Tilt it with the pointer and tap it to see the code on the back.",
    who: "a made-up matcha café",
    Component: VoucherDemo,
    tryHint: { kind: "click", mouse: "Pick an amount and design, type a name, click the card", touch: "Pick, type, then tap the card" },
  },
  {
    id: "find-us",
    group: "sell",
    title: "Find us",
    tags: ["Local", "Live hours"],
    desc: "Open or closed right now, a photo of the place, a little map with the route drawn in, and walking, cycling or driving times. Switch between branches in one tap.",
    who: "a made-up café with two branches",
    Component: FindUsDemo,
    tryHint: { kind: "click", mouse: "Switch branch and travel mode", touch: "Tap a branch or a travel mode" },
  },
  {
    id: "chat",
    group: "sell",
    title: "Chat button",
    tags: ["WhatsApp", "Messages"],
    desc: "A friendly bubble with the questions people really ask and an instant answer, then one tap to carry on in WhatsApp with the message ready. After hours it says when you'll reply.",
    who: "a made-up walking-trip company",
    Component: ChatDemo,
    tryHint: { kind: "click", mouse: "Open the bubble and ask a question", touch: "Tap the bubble, then a question" },
  },
  {
    id: "menu",
    group: "sell",
    title: "Menu with filters",
    tags: ["Food", "Allergens"],
    desc: "The menu is the page food places get visited for. Pick a diet and tick what to leave out, and the dishes that don't suit fold neatly away, leaving only what you can eat. Tap a dish for its full allergen list.",
    who: "Miga, a made-up bakery and kitchen",
    Component: MenuDemo,
    tryHint: { kind: "click", mouse: "Pick Vegan, tick a couple to leave out, then open a dish", touch: "Tap Vegan, a couple to leave out, then a dish" },
  },
  {
    id: "classes",
    group: "sell",
    title: "Class timetable",
    tags: ["Bookings", "Spots left"],
    desc: "Every class shows its spots as a bar, who's teaching and the level. \"Only 2 left\" nudges people to book; full classes offer the waitlist instead of a dead end. Booking drops you into the bar and confirms the time.",
    who: "Raíz, a made-up yoga and pilates studio",
    Component: ClassesDemo,
    tryHint: { kind: "click", mouse: "Pick a day and book a class", touch: "Tap a day and book a class" },
  },
  {
    id: "faq",
    group: "sell",
    title: "Answers as you type",
    tags: ["Search", "Fewer calls"],
    desc: "Most people would rather find the answer than ask. One search box narrows the questions with every letter and highlights the words that matched; popular questions sit as chips, and if nothing fits there's WhatsApp with a real reply time.",
    who: "Brightside, a made-up window cleaner",
    Component: FaqDemo,
    tryHint: { kind: "click", mouse: "Type a word like dog or rain", touch: "Type a word like dog or rain" },
  },
  {
    id: "loyalty",
    group: "sell",
    title: "Loyalty card",
    tags: ["Repeat visits", "Wallet"],
    desc: "The paper stamp card without the paper to lose. Each visit thuds a stamp on, the bar says how close the free one is, and the last stamp turns the card over to a reward to show at the counter.",
    who: "Hoja, a made-up coffee house",
    Component: LoyaltyDemo,
    tryHint: { kind: "click", mouse: "Buy a few coffees", touch: "Tap Buy a coffee a few times" },
  },
  {
    id: "pricing",
    group: "sell",
    title: "Pricing plans",
    tags: ["Prices", "Works it out"],
    desc: "Instead of telling everyone to pick the middle plan, it asks how often you'd come. Slide, and it works out the cheapest plan for you, what each class costs and where the answer changes. It'll tell people to buy the small one, which is why they believe it.",
    who: "Raíz, a made-up yoga studio",
    Component: PricingDemo,
    tryHint: { kind: "click", mouse: "Switch to yearly, then pick a plan", touch: "Tap Yearly, then pick a plan" },
  },
  {
    id: "projects",
    group: "sell",
    title: "Project gallery",
    tags: ["Filters", "Lightbox"],
    desc: "People want to see work like theirs. Filter by kind of job and the photos rearrange smoothly instead of jumping. Open one and it fills the screen with where, how long it took and a button to price one like it.",
    who: "Terra, a made-up building firm",
    Component: ProjectsDemo,
    tryHint: { kind: "click", mouse: "Pick a kind of job, then open a photo", touch: "Tap a kind of job, then a photo" },
  },
  {
    id: "ticker",
    group: "sell",
    title: "Live order status",
    tags: ["Live", "Fewer calls"],
    desc: "Order for collection and one card pins itself to the bottom and updates in place: orders ahead of you, then a bar that only moves when something really happens, and a ready-by time. No pile of notifications and no phoning to check. It leaves when you collect, and you can stop following it any time.",
    who: "Forno Lúa, a made-up bakery",
    Component: LiveTickerDemo,
    tryHint: { kind: "click", mouse: "Order for collection, then keep browsing", touch: "Tap Order, then keep browsing" },
  },
];

const GROUPS: DemoGroup[] = [
  {
    id: "lead",
    title: "Start with this one",
    text: "\"How much will it cost?\" is what people most want to know and least like to ask. This turns the question round.",
  },
  {
    id: "lead-style",
    title: "In a bento grid",
    text: "Boxes of different sizes with one job each. These six do their jobs, and they talk to each other.",
  },
  {
    id: "lead-christmas",
    title: "For Christmas",
    text: "When there are twenty-four things to say, and only one a day would do.",
  },
  {
    id: "cursor",
    title: "Cursor interactions",
    text: "Parts of the page that answer your pointer. Press Replay to watch, or Try it yourself to have a go.",
  },
  {
    id: "media",
    title: "Media showcase",
    text: "Ways to give your photos and videos a proper entrance instead of a plain grid, and to prove your work at a glance.",
  },
  {
    id: "sell",
    title: "Features that sell",
    text: "The things customers look for before they buy or visit: reviews, a price, a gift to give, where you are, a quick way to ask, the menu, a class to book, answers, a reason to come back, clear prices, work like theirs and where their order is.",
  },
];

export function FeatureGallery({ fontClass }: { fontClass?: string }) {
  return (
    <DemoGallery
      demos={DEMOS}
      groups={GROUPS}
      pill="features"
      noun="Feature"
      heading="Little features that feel expensive"
      intro="Cursor touches, photo showcases and features that sell, shown with my own projects and some made-up businesses. Watch them play, or try each one yourself full size."
      note="A few use Sam's real projects. The other businesses are made up, and each card says which. The garden was made with Higgsfield."
      endTitle="Want one on your site?"
      endText="Pick the one you like and it gets built into your pages, with your photos and colours, and a calmer version for visitors who prefer less movement."
      endNote="I'd like a feature like the ones on /features."
      idPrefix="ft"
      fontClass={fontClass}
    />
  );
}
