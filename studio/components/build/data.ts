// "Build your site": everything a visitor can pick, in order. The parts are
// the same ones shown on /navbars, /features, /transitions and /footers, so
// what they build here is what Sam builds for real.

export type TradeId = "salon" | "trades" | "cafe" | "coach" | "creative" | "charity";

export type Trade = {
  id: TradeId;
  label: string;
  // The id the /contact brief uses for this kind of business (?for=).
  brief: string;
  name: string;
  kick: string;
  hero: [string, string, string]; // before, highlighted word, after
  lede: string;
  cta: string;
  cta2: string;
  services: [string, string, string][];
  hours: [string, string][];
  line: string;
  words: string[]; // for the Live room hero: what the site does
};

// Copy shared with the homepage builder on /templates.
export const TRADES: Trade[] = [
  {
    id: "salon",
    label: "Salon or barber",
    brief: "hair",
    name: "Lumen Hair",
    kick: "Hair and colour, Tuesday to Saturday",
    hero: ["Hair that still looks good on day ", "five", "."],
    lede: "Cuts, colour and blow-dries from a small team that takes its time.",
    cta: "Book an appointment",
    cta2: "See prices",
    services: [
      ["Cut and finish", "Wash, cut and blow-dry", "€48"],
      ["Colour", "Roots to full head", "from €85"],
      ["Balayage", "Hand-painted, soft grow-out", "from €140"],
      ["Blow-dry", "Smooth, waves or volume", "€30"],
    ],
    hours: [
      ["Tue to Fri", "9am to 6pm"],
      ["Saturday", "9am to 4pm"],
      ["Sun and Mon", "Closed"],
    ],
    line: "See you in the chair.",
    words: ["fills the diary.", "looks like you.", "gets found."],
  },
  {
    id: "trades",
    label: "Trades",
    brief: "trades",
    name: "Northline Home Services",
    kick: "Plumbing, heating and electrics",
    hero: ["Fixed properly, tidied up after, ", "same week", "."],
    lede: "Boilers, bathrooms, leaks and electrics, done properly and explained in plain words.",
    cta: "Get a quote",
    cta2: "Our services",
    services: [
      ["Boilers", "Fitted, serviced and repaired", "from €2,200"],
      ["Bathrooms", "Designed and fitted", "from €4,500"],
      ["Electrics", "Rewires, fuse boards, EV chargers", "from €450"],
      ["Callouts", "Leaks and faults found and fixed", "€60 an hour"],
    ],
    hours: [
      ["Mon to Fri", "7am to 6pm"],
      ["Saturday", "Emergencies only"],
      ["Sunday", "Closed"],
    ],
    line: "Job done. Properly.",
    words: ["brings in quotes.", "builds trust.", "gets found."],
  },
  {
    id: "cafe",
    label: "Café or restaurant",
    brief: "coffee",
    name: "Fold Coffee",
    kick: "Coffee, bakes and brunch",
    hero: ["Good coffee, slow mornings, buns out by ", "eight", "."],
    lede: "A small café with a big window, a short menu and a long table.",
    cta: "Order ahead",
    cta2: "See the menu",
    services: [
      ["Flat white", "Our house espresso", "€3.20"],
      ["Cardamom bun", "Baked every morning", "€3.50"],
      ["Brunch plate", "Eggs, greens, sourdough", "€11"],
      ["Batch brew", "Changes every week", "€2.40"],
    ],
    hours: [
      ["Mon to Fri", "7.30am to 4pm"],
      ["Weekends", "8.30am to 3pm"],
      ["Bank holidays", "9am to 2pm"],
    ],
    line: "Same time tomorrow?",
    words: ["fills tables.", "smells like coffee.", "gets found."],
  },
  {
    id: "coach",
    label: "Coach, club or gym",
    brief: "athletic",
    name: "Stride Club",
    kick: "Running coaching and group runs",
    hero: ["Run further without the sore ", "knees", "."],
    lede: "Plans built around your week, a coach who checks in, and a club to run with.",
    cta: "Book a free call",
    cta2: "How it works",
    services: [
      ["1:1 coaching", "A plan that fits your week", "€90 a month"],
      ["Group runs", "Tuesdays and Saturdays", "€8 a run"],
      ["Race plans", "5k to marathon", "€60"],
      ["Strength", "Twice a week, 30 minutes", "€45 a month"],
    ],
    hours: [
      ["Group runs", "Tue 7pm, Sat 8am"],
      ["Calls", "Mon to Fri"],
      ["Replies", "Within a day"],
    ],
    line: "See you at the start line.",
    words: ["signs people up.", "feels like a club.", "gets found."],
  },
  {
    id: "creative",
    label: "Creative studio",
    brief: "creatives",
    name: "Paper Moon Studio",
    kick: "Brand and print studio",
    hero: ["Brands for people who ", "make", " things."],
    lede: "Logos, packaging and print that look as good on the shelf as they do on screen.",
    cta: "See our work",
    cta2: "Start a project",
    services: [
      ["Brand identity", "Logo, colours, type", "from €1,800"],
      ["Packaging", "Boxes, labels, bags", "from €900"],
      ["Print", "Cards, menus, posters", "from €250"],
      ["Social kits", "Templates you can edit", "€400"],
    ],
    hours: [
      ["Studio", "Mon to Thu"],
      ["Calls", "By appointment"],
      ["Replies", "Within two days"],
    ],
    line: "Let us make something.",
    words: ["wins pitches.", "shows the work.", "gets found."],
  },
  {
    id: "charity",
    label: "Charity or community",
    brief: "community",
    name: "Riverside Pantry",
    kick: "Community food bank and warm space",
    hero: ["Food, warmth and a cup of tea for ", "anyone", "."],
    lede: "Run by volunteers, open four days a week, no questions asked.",
    cta: "Donate",
    cta2: "Volunteer",
    services: [
      ["Food bank", "Tuesday to Friday", "Free"],
      ["Warm space", "Tea, Wi-Fi and a seat", "Free"],
      ["Volunteer", "Two hours a week helps", "Join us"],
      ["Donate", "Food, time or money", "Give"],
    ],
    hours: [
      ["Tue to Fri", "10am to 3pm"],
      ["Donations", "Mon to Sat"],
      ["Warm space", "Tue to Fri"],
    ],
    line: "Thank you for being here.",
    words: ["brings in help.", "feels welcoming.", "gets found."],
  },
];

/* ------------------------------------------------------------------ */
/* Colour. Each palette is a 60-30-10 set (background, text and        */
/* surfaces, one accent) with a light and a dark version designed for  */
/* each, not just inverted. The builder checks every pair against the  */
/* WCAG 2.2 AA contrast ratios as you choose.                          */
/* ------------------------------------------------------------------ */

export type Tokens = { bg: string; surface: string; ink: string; muted: string; accent: string };
export type Palette = { id: string; name: string; mood: string; light: Tokens; dark: Tokens };

export const PALETTES: Palette[] = [
  {
    id: "chalk",
    name: "Chalk & pine",
    mood: "Calm, natural",
    light: { bg: "#f5f3ee", surface: "#e8e6dd", ink: "#1c1d19", muted: "#5b5e56", accent: "#2f5d46" },
    dark: { bg: "#121412", surface: "#1d201c", ink: "#eef1e8", muted: "#a3a89c", accent: "#8fd3a8" },
  },
  {
    id: "clay",
    name: "Clay",
    mood: "Warm, handmade",
    light: { bg: "#f7f0e7", surface: "#ecdfd0", ink: "#2a1d16", muted: "#6b5548", accent: "#b04f28" },
    dark: { bg: "#17110d", surface: "#241a14", ink: "#f5ebe1", muted: "#b9a597", accent: "#f08a5d" },
  },
  {
    id: "lilac",
    name: "Lilac",
    mood: "Soft, modern",
    light: { bg: "#ffffff", surface: "#f1edfb", ink: "#19171c", muted: "#5f5a68", accent: "#6a48d6" },
    dark: { bg: "#141218", surface: "#1f1b26", ink: "#efeaf7", muted: "#a9a1b8", accent: "#b8a1ff" },
  },
  {
    id: "ocean",
    name: "Ocean",
    mood: "Trusted, clear",
    light: { bg: "#f4f7fb", surface: "#e3ebf5", ink: "#0e1b2c", muted: "#4f5d70", accent: "#1f5fd6" },
    dark: { bg: "#0b1220", surface: "#141e31", ink: "#e8eef8", muted: "#9aa8bd", accent: "#7fa8ff" },
  },
  {
    id: "lime",
    name: "Night & lime",
    mood: "Bold, electric",
    light: { bg: "#f6f7f2", surface: "#e9ecdf", ink: "#151712", muted: "#585c50", accent: "#4a7400" },
    dark: { bg: "#121412", surface: "#1d211b", ink: "#eef1e8", muted: "#a2a898", accent: "#d7ff3d" },
  },
  {
    id: "rose",
    name: "Rose",
    mood: "Romantic, confident",
    light: { bg: "#fff7f6", surface: "#fbe7e5", ink: "#2b1416", muted: "#6e5153", accent: "#b8174f" },
    dark: { bg: "#1a0f11", surface: "#28181b", ink: "#f9e8e9", muted: "#bf9fa2", accent: "#ff7aa8" },
  },
  {
    id: "forest",
    name: "Forest & gold",
    mood: "Heritage, rich",
    light: { bg: "#f3f1e9", surface: "#e5e2d4", ink: "#1c2a1f", muted: "#56604f", accent: "#8a5a00" },
    dark: { bg: "#101712", surface: "#1a241c", ink: "#eef0e4", muted: "#a5ad9c", accent: "#e3b04b" },
  },
  {
    id: "coral",
    name: "Coral pop",
    mood: "Playful, sunny",
    light: { bg: "#fffaf3", surface: "#ffeedd", ink: "#1d1a17", muted: "#5f574f", accent: "#cc3a22" },
    dark: { bg: "#171310", surface: "#251f1a", ink: "#fbf1e6", muted: "#b5a99b", accent: "#ff7a5c" },
  },
  {
    id: "mono",
    name: "Sand & ink",
    mood: "Minimal, editorial",
    light: { bg: "#faf6ef", surface: "#efe6d6", ink: "#191919", muted: "#5f5a52", accent: "#191919" },
    dark: { bg: "#151413", surface: "#22201d", ink: "#f4efe6", muted: "#aba59b", accent: "#f4efe6" },
  },
  {
    id: "teal",
    name: "Teal & peach",
    mood: "Fresh, friendly",
    light: { bg: "#f4f8f6", surface: "#e2eee9", ink: "#10231e", muted: "#4d625b", accent: "#0f766e" },
    dark: { bg: "#0d1715", surface: "#16241f", ink: "#e7f3ef", muted: "#9db5ad", accent: "#ffb38a" },
  },
];

/* ---------- Contrast, as WCAG works it out ---------- */

const channel = (c: number) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
};

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((x) => x + x).join("") : h.padEnd(6, "0").slice(0, 6);
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) || 0) as [number, number, number];
}

const toHex = (rgb: number[]) => `#${rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("")}`;

export function luminance(hex: string) {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrast(a: string, b: string) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export function mix(a: string, b: string, t: number) {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  return toHex(x.map((v, i) => v + (y[i] - v) * t));
}

/** The text colour that reads best on a fill: near-black or white. */
export const onColour = (fill: string) => (contrast(fill, "#111111") >= contrast(fill, "#ffffff") ? "#111111" : "#ffffff");

/** Nudge an accent toward the text colour until it stands out from the background (3:1). */
export function fixAccent(t: Tokens): string {
  let a = t.accent;
  for (let i = 1; i <= 20 && contrast(a, t.bg) < 3; i++) a = mix(t.accent, t.ink, i * 0.05);
  return a;
}

/** A full set of tokens from a chosen accent and base. */
export function customTokens(accent: string, base: "light" | "warm" | "dark"): Tokens {
  if (base === "dark")
    return { bg: "#121214", surface: mix("#121214", accent, 0.1), ink: "#f1f1f3", muted: "#a4a4ad", accent };
  if (base === "warm")
    return { bg: "#f8f2e9", surface: mix("#f8f2e9", accent, 0.12), ink: "#211a14", muted: "#655a50", accent };
  return { bg: "#ffffff", surface: mix("#ffffff", accent, 0.1), ink: "#141416", muted: "#5b5b63", accent };
}

/* ---------- Type ---------- */

export type TypeSet = { id: string; name: string; note: string; display: string; body: string; weight: number; upper?: boolean; tight: string };

export const TYPE: TypeSet[] = [
  { id: "modern", name: "Modern", note: "Clean and confident", display: "var(--tx-sans)", body: "var(--tx-sans)", weight: 700, tight: "-0.045em" },
  { id: "editorial", name: "Editorial", note: "A serif with character", display: "var(--tx-serif)", body: "var(--tx-sans)", weight: 400, tight: "-0.025em" },
  { id: "bold", name: "Loud", note: "Tall, strong capitals", display: "var(--ft-display)", body: "var(--tx-sans)", weight: 400, upper: true, tight: "-0.01em" },
  { id: "friendly", name: "Friendly", note: "Round and warm", display: "var(--b-manrope)", body: "var(--b-manrope)", weight: 800, tight: "-0.04em" },
  { id: "classic", name: "Classic", note: "High-contrast and elegant", display: "var(--b-bodoni)", body: "var(--b-manrope)", weight: 500, tight: "-0.02em" },
  { id: "swiss", name: "Swiss", note: "Neutral and very easy to read", display: "var(--b-intertight)", body: "var(--b-inter)", weight: 700, tight: "-0.04em" },
  { id: "soft", name: "Soft serif", note: "Warm serif headings, clean text", display: "var(--b-fraunces)", body: "var(--b-inter)", weight: 600, tight: "-0.03em" },
  { id: "grotesk", name: "Techy", note: "A quirky modern grotesk", display: "var(--b-spacegrotesk)", body: "var(--b-inter)", weight: 600, tight: "-0.04em" },
  { id: "elegant", name: "Elegant", note: "Fine serif headings for calm brands", display: "var(--b-cormorant)", body: "var(--b-worksans)", weight: 600, tight: "-0.01em" },
  { id: "rounded", name: "Rounded", note: "Soft, friendly and clear", display: "var(--b-nunito)", body: "var(--b-nunito)", weight: 800, tight: "-0.03em" },
  { id: "studio", name: "Studio", note: "Wide and expressive", display: "var(--b-syne)", body: "var(--b-inter)", weight: 700, tight: "-0.03em" },
  { id: "bookish", name: "Bookish", note: "Calm and literary", display: "var(--b-lora)", body: "var(--b-sourcesans)", weight: 600, tight: "-0.02em" },
];

/* ---------- The parts ---------- */

export type Part = { id: string; name: string; note: string; tags?: string[] };

export const NAVS: Part[] = [
  { id: "storefront", name: "Storefront", note: "Clear over the hero, a floating glass bar once you scroll.", tags: ["Classic"] },
  { id: "island", name: "Island", note: "A black pill that opens into links when you hover.", tags: ["Memorable"] },
  { id: "fullmenu", name: "Full-screen menu", note: "Menu opens a room of big links.", tags: ["Memorable"] },
  { id: "sticky", name: "Smart sticky", note: "Hides while you read. Your main button never does.", tags: ["Converts"] },
  { id: "thumb", name: "Thumb bar", note: "Tabs at the bottom on phones, where thumbs reach.", tags: ["Converts", "Phones"] },
  { id: "search", name: "Search-first", note: "A search box in the bar that answers as you type.", tags: ["Converts"] },
  { id: "picture", name: "Picture menu", note: "Hover your services and a picture of each one shows.", tags: ["New"] },
  { id: "opennow", name: "Open-now bar", note: "Says if you're open right now, with Call and Find us.", tags: ["New", "Local"] },
  { id: "youarehere", name: "You-are-here", note: "A pill slides to the page people are on.", tags: ["New"] },
  { id: "nextslot", name: "Next-slot", note: "The Book button shows your next free time.", tags: ["New", "Bookings"] },
  { id: "announce", name: "Announcement bar", note: "Short news above the nav, taking turns. Closable.", tags: ["New"] },
  { id: "basket", name: "Basket nav", note: "Add something and it flies into the basket, which shows the total.", tags: ["New", "Shops"] },
  { id: "wordmark", name: "Wordmark nav", note: "Your name huge across the top, shrinking into the bar as people scroll.", tags: ["New"] },
  { id: "callback", name: "Call-back nav", note: "A Call me back button that opens a number field right in the bar.", tags: ["New", "Leads"] },
  { id: "dock", name: "Dock nav", note: "A floating dock whose icons swell under the pointer.", tags: ["New", "Playful"] },
  { id: "push", name: "Push-aside menu", note: "The page slides aside and tilts back; big links fill the room.", tags: ["New"] },
  { id: "bookbar", name: "Sticky book bar", note: "Scroll past the hero and a slim bar rises with your offer and Book button.", tags: ["New", "Converts"] },
  { id: "aim", name: "Mega menu that waits", note: "Your pages in a big menu that stays open while you head for it, instead of flipping on the way.", tags: ["New", "Big sites"] },
  { id: "command", name: "Command menu", note: "One search box that jumps to pages, Book, Call and answers. Arrow keys work.", tags: ["New", "Search"] },
];

export const HEROES: Part[] = [
  { id: "video", name: "Video", note: "Your own video, full width, with your words over it.", tags: ["Add your video"] },
  { id: "split", name: "Split", note: "Words on one side, your photo or video on the other." },
  { id: "bigtype", name: "Big name", note: "Your name, as big as the screen allows." },
  { id: "liveroom", name: "Live room", note: "Named cursors at work on your page.", tags: ["Playful"] },
  { id: "stack", name: "Photo stack", note: "Your photos fanned out like prints on a table." },
  { id: "scatterhero", name: "Photo burst", note: "Your photos burst out around your headline, from the Scatter feature.", tags: ["From the gallery"] },
  { id: "columnhero", name: "Photo column", note: "Words on one side, your photos gliding past on the other.", tags: ["From the gallery"] },
  { id: "listhero", name: "Service list", note: "Your services as giant words. Hover one and its photo wipes in.", tags: ["From the gallery"] },
  { id: "archhero", name: "Arch and ticker", note: "Your place in an arch, a photo floating in front and your services ticking past.", tags: ["New", "Cafés and shops"] },
  { id: "wipehero", name: "Wipe to reveal", note: "Your photo under misted glass that visitors wipe clean, with a price beside it.", tags: ["New", "Trades"] },
  { id: "storyhero", name: "Story slides", note: "Your photos full screen one after another, with big titles and a Book button.", tags: ["New", "Trips and events"] },
  { id: "checkhero", name: "Do we cover you?", note: "Visitors type their town and see at once if you cover them, with your numbers counting up.", tags: ["New", "Trades"] },
  { id: "tonighthero", name: "Tonight", note: "How many of you, today's free times with full ones struck out, and one Book button.", tags: ["New", "Restaurants"] },
  { id: "striphero", name: "Film strip", note: "Your photos on a strip people drag; the middle one comes forward with its name.", tags: ["New", "Photographers"] },
  { id: "stayhero", name: "Book direct", note: "Dates and guests right on your photo, with the price as they pick.", tags: ["New", "Stays"] },
];

/* ---------- Pages ---------- */

export const PAGE_OPTIONS: (Part & { es: string; always?: boolean })[] = [
  { id: "services", name: "Services", es: "Servicios", note: "What you do, with prices if you like." },
  { id: "about", name: "About", es: "Nosotros", note: "Your story and why people pick you." },
  { id: "team", name: "Team", es: "Equipo", note: "The faces behind the business." },
  { id: "gallery", name: "Gallery", es: "Galería", note: "Your work or your place, big." },
  { id: "reviews", name: "Reviews", es: "Opiniones", note: "Every review in one place, with your rating." },
  { id: "faq", name: "FAQ", es: "Preguntas", note: "Answers before people have to ask." },
  { id: "shop", name: "Shop", es: "Tienda", note: "Sell gift cards or products." },
  { id: "news", name: "News", es: "Noticias", note: "Posts and updates you write." },
  { id: "contact", name: "Contact", es: "Contacto", note: "How to reach you. Every site has one.", always: true },
];

export const FEATURES: Part[] = [
  { id: "hoverlist", name: "Hover list", note: "Big service names. Hover one and its picture wipes in." },
  { id: "photocolumn", name: "Photo column", note: "Your photos glide past as people scroll." },
  { id: "scatter", name: "Scatter", note: "Photos burst out from a title as it comes into view." },
  { id: "sticker", name: "Sticker cursor", note: "A star sticker follows the pointer around your site." },
  { id: "beforeafter", name: "Before and after", note: "Drag a line across your work to show the difference.", tags: ["New"] },
  { id: "reviewwall", name: "Review wall", note: "Your rating, filters and recent reviews with your replies.", tags: ["New", "Sells"] },
  { id: "quote", name: "Instant quote", note: "Pick a job and a size, and a price range counts up.", tags: ["New", "Sells"] },
  { id: "voucher", name: "Gift voucher", note: "Design a voucher with a name and message, ready to buy.", tags: ["New", "Sells"] },
  { id: "findus", name: "Find us", note: "Open now, a little map with the route, and directions.", tags: ["New", "Sells"] },
  { id: "chat", name: "Chat button", note: "A bubble with common questions that carries on in WhatsApp.", tags: ["New", "Sells"] },
  { id: "menu", name: "Menu with filters", note: "Pick a diet, tick what to leave out, and only the dishes that suit stay.", tags: ["New", "Food"] },
  { id: "classes", name: "Class timetable", note: "Classes by day with spots left, Book and a waitlist when full.", tags: ["New", "Bookings"] },
  { id: "faq", name: "Answers as you type", note: "A search box that finds the answer as people type, then WhatsApp.", tags: ["New", "Fewer calls"] },
  { id: "loyalty", name: "Loyalty card", note: "A stamp card on the phone; the last stamp unlocks a reward.", tags: ["New", "Repeat visits"] },
  { id: "pricing", name: "Pricing plans", note: "Three plans, the middle one lifted. Switch to yearly and the prices roll over.", tags: ["New", "Sells"] },
  { id: "ticker", name: "Live status", note: "One card that updates in place: received, on the way, ready. It goes when it's done.", tags: ["New", "Fewer calls"] },
  { id: "projects", name: "Project gallery", note: "Filter your work by kind of job, open one big, and ask for a price like it.", tags: ["New", "Sells"] },
];

export const MOTIONS: Part[] = [
  { id: "rise", name: "Rise and reveal", note: "The next page rises over the last, rounded at the top." },
  { id: "cover", name: "Quick cover", note: "Your colour bursts from where you clicked." },
  { id: "fade", name: "Soft fade", note: "A calm cross-fade with the text lifting in." },
  { id: "slide", name: "Slide", note: "Pages slide sideways, like turning a card." },
  { id: "expand", name: "Card expand", note: "What you click grows into the next page.", tags: ["New"] },
  { id: "swipe", name: "Swipe back", note: "Pages slide in like on a phone. Drag one right to go back.", tags: ["New"] },
  { id: "pageturn", name: "Page turn", note: "The page lifts from its edge and turns over like a book.", tags: ["New"] },
  { id: "blinds", name: "Blinds", note: "Slats tilt shut and open again onto the next page.", tags: ["New"] },
  { id: "aperture", name: "Aperture", note: "A camera iris closes and opens onto the next page.", tags: ["New"] },
  { id: "brush", name: "Brush stroke", note: "Fat painted strokes sweep across, then wipe away onto the next page.", tags: ["New", "Hand-made"] },
  { id: "doors", name: "Lift doors", note: "Steel doors close, the floor number ticks over, and they open on the next page.", tags: ["New", "Playful"] },
  { id: "zoom", name: "Zoom through", note: "The page flies past from where you clicked; the next settles in.", tags: ["New"] },
  { id: "overview", name: "Zoom out to the overview", note: "Every page on one table with a big label, then the next one grows in.", tags: ["New", "Big sites"] },
  { id: "none", name: "Straight cut", note: "No animation. Instant, and kind to slow phones." },
];

export const FOOTERS: Part[] = [
  { id: "reveal", name: "Background reveal", note: "The page lifts like a curtain to show the footer." },
  { id: "stretch", name: "Stretching letters", note: "Your name, letters stretching under the pointer." },
  { id: "parallax", name: "Parallax", note: "Layers that drift at different speeds." },
  { id: "blur", name: "Blurred logo", note: "A huge soft name that sharpens as you arrive." },
  { id: "stairs", name: "Staircase", note: "Links that step in one after another." },
  { id: "hover", name: "Hover image", note: "Hover a link and its picture follows the pointer." },
  { id: "sign", name: "Signature", note: "Your name writes itself as people arrive.", tags: ["New"] },
  { id: "ticket", name: "Ticket stub", note: "A ticket prints out, with a stub to tear.", tags: ["New"] },
  { id: "tiles", name: "Tile wave", note: "Painted tiles flip away to show the footer.", tags: ["New"] },
  { id: "letterbox", name: "Letterbox", note: "Your front door, with a sign-up that posts itself through the slot.", tags: ["New", "Sign-ups"] },
  { id: "postcard", name: "Postcard", note: "A postcard drops in and turns over to your note and address.", tags: ["New"] },
  { id: "insta", name: "Photo wall", note: "Your latest photos dealt in like prints, with a Follow button.", tags: ["New", "Social"] },
  { id: "hours", name: "Opening hours dial", note: "Today's hours drawn on a clock, with how long you're open.", tags: ["New", "Local"] },
  { id: "neon", name: "Neon sign", note: "Your name as a neon sign that flickers on.", tags: ["New", "Bars"] },
  { id: "marquee", name: "Big marquee", note: "Your name and your offer gliding past, huge. Hover to stop it.", tags: ["New", "Bold"] },
  { id: "finder", name: "Find-anything footer", note: "Every page and answer under one search box; parking or price point to where they live.", tags: ["New", "Big sites"] },
  { id: "corkboard", name: "Corkboard", note: "Hours and contact on pinned notes, and visitors can pin one of their own.", tags: ["New", "Playful"] },
];

/* ---------- Contact page ---------- */

export const CONTACTS: Part[] = [
  { id: "classic", name: "Simple form", note: "Your details beside a short form." },
  { id: "chat", name: "Chat", note: "One question at a time, like a conversation.", tags: ["New"] },
  { id: "reasons", name: "Pick a reason", note: "Choose why first, then a short form with a reply time.", tags: ["New"] },
  { id: "call", name: "Book a call", note: "Pick a day and a time instead of a form.", tags: ["New"] },
  { id: "map", name: "Map and hours", note: "The route, open or closed, and big call and WhatsApp buttons.", tags: ["New", "Visit us"] },
  { id: "letter", name: "Write a letter", note: "A letter with gaps to fill, that folds into an envelope.", tags: ["New", "Playful"] },
  { id: "whatsapp", name: "WhatsApp first", note: "Pick what it's about and the message is written for them; one tap to send.", tags: ["New", "Quick replies"] },
  { id: "sentence", name: "Just tell us", note: "Write it in a sentence; we show how we read it before it's sent, with Undo after.", tags: ["New", "Bookings"] },
  { id: "question", name: "One big question", note: "What are you hoping for? Asked huge over a photo, with the email after.", tags: ["New", "More enquiries"] },
];

export const EXTRAS: (Part & { cms?: boolean; admin?: boolean })[] = [
  { id: "booking", name: "Online booking", note: "Pick a time without a phone call." },
  { id: "reviews", name: "Reviews", note: "Your best reviews where people decide." },
  { id: "prices", name: "Price list or menu", note: "Clear prices, easy to update.", cms: true },
  { id: "gallery", name: "Gallery", note: "Your photos in a tidy grid." },
  { id: "hours", name: "Map and hours", note: "Where you are and when you're open." },
  { id: "quote", name: "Quote form", note: "Three questions and a send button." },
  { id: "news", name: "News or blog", note: "Posts you write yourself.", cms: true },
  { id: "instagram", name: "Instagram strip", note: "Your latest posts on the page." },
  { id: "whatsapp", name: "WhatsApp button", note: "A chat button that's always there." },
  { id: "newsletter", name: "Newsletter sign-up", note: "One field, one button." },
  { id: "languages", name: "Two languages", note: "An English and Spanish switch." },
  { id: "editor", name: "Edit it yourself", note: "Your own login to change prices, posts and photos.", cms: true, admin: true },
];

/* ---------- Signature builds: start from a favourite ---------- */

export type Build = {
  trade: TradeId;
  name: string;
  tagline: string;
  palette: string;
  dark: boolean;
  custom: { on: boolean; accent: string; base: "light" | "warm" | "dark" };
  type: string;
  nav: string;
  hero: string;
  features: string[];
  motion: string;
  footer: string;
  contact: string;
  extras: string[];
  plan: string;
  pages: string[];
  rating: { on: boolean; score: string; count: string; source: string };
  shout: boolean;
  /** "Something else?" notes, per step: their own font, feature, idea. */
  other: Record<string, string>;
};

export const BLANK: Build = {
  trade: "salon",
  name: "",
  tagline: "",
  palette: "chalk",
  dark: false,
  custom: { on: false, accent: "#e8452c", base: "light" },
  type: "modern",
  nav: "storefront",
  hero: "split",
  features: [],
  motion: "fade",
  footer: "reveal",
  contact: "classic",
  extras: [],
  plan: "site",
  pages: ["services", "about", "contact"],
  rating: { on: false, score: "4.9", count: "120", source: "Google" },
  shout: false,
  other: {},
};

export const SIGNATURES: { id: string; name: string; for: string; note: string; build: Partial<Build> }[] = [
  {
    id: "booker",
    name: "The Booker",
    for: "Salons and studios",
    note: "Your video up top, services you can hover, booking that's never more than a tap away.",
    build: { pages: ["services", "about", "team", "reviews", "contact"], rating: { on: true, score: "4.9", count: "120", source: "Google" }, trade: "salon", palette: "lilac", type: "editorial", nav: "island", hero: "video", features: ["hoverlist", "sticker"], motion: "rise", footer: "hover", extras: ["booking", "reviews", "prices", "gallery"], plan: "site" },
  },
  {
    id: "local",
    name: "The Local",
    for: "Cafés and shops",
    note: "Warm colours, a menu people can read, and photos that burst onto the page.",
    build: { pages: ["services", "about", "gallery", "shop", "contact"], trade: "cafe", palette: "clay", type: "friendly", nav: "storefront", hero: "stack", features: ["scatter"], motion: "cover", footer: "stretch", extras: ["prices", "hours", "instagram"], plan: "launch" },
  },
  {
    id: "quote",
    name: "The Quote Machine",
    for: "Trades and services",
    note: "A bar that keeps Get a quote on screen, proof that you're good, and a form that's quick to send.",
    build: { pages: ["services", "about", "reviews", "faq", "contact"], rating: { on: true, score: "4.8", count: "86", source: "Google" }, trade: "trades", palette: "ocean", type: "modern", nav: "sticky", hero: "split", features: ["photocolumn"], motion: "fade", footer: "stairs", extras: ["quote", "reviews", "whatsapp", "hours"], plan: "partner" },
  },
  {
    id: "show",
    name: "The Showstopper",
    for: "Creatives and brands",
    note: "Dark, loud and alive: a full-screen menu, a hero with live cursors and every trick in the box.",
    build: { pages: ["services", "about", "gallery", "news", "contact"], trade: "creative", palette: "lime", dark: true, type: "bold", nav: "fullmenu", hero: "liveroom", features: ["scatter", "photocolumn", "sticker"], motion: "cover", footer: "blur", extras: ["gallery", "news"], plan: "site" },
  },
];

/* ---------- The steps ---------- */

export const STEPS = [
  { id: "start", label: "Start", title: "How do you want to start?", kicker: "Welcome to the counter" },
  { id: "trade", label: "Business", title: "First up: what do you do?", kicker: "The base" },
  { id: "you", label: "You", title: "Make it yours", kicker: "Your name, your media" },
  { id: "colour", label: "Colour", title: "Pick your colours", kicker: "The flavour" },
  { id: "type", label: "Type", title: "Choose your type", kicker: "The voice" },
  { id: "nav", label: "Nav bar", title: "How do people get around?", kicker: "The top layer" },
  { id: "pages", label: "Pages", title: "Which pages do you need?", kicker: "The layers in between" },
  { id: "hero", label: "Hero", title: "The first thing they see", kicker: "The filling" },
  { id: "features", label: "Features", title: "Add some features", kicker: "Toppings, as many as you like" },
  { id: "motion", label: "Motion", title: "How pages change", kicker: "The finishing touch" },
  { id: "footer", label: "Footer", title: "End on a high", kicker: "The bottom layer" },
  { id: "extras", label: "Extras", title: "Anything else?", kicker: "Sides" },
  { id: "order", label: "Your order", title: "Here's your site", kicker: "Ready to go" },
] as const;

export type StepId = (typeof STEPS)[number]["id"];
