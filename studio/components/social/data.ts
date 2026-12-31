// Everything the social media page says. The café, its posts and its owner are
// made up. {name} and {town} fill in from what the visitor types.

export const demo = { name: "Nearly Eleven", town: "your town", followers: 24560, following: 2323 };

export type Trade = { id: string; label: string; for: string; soon?: string };
export const trades: Trade[] = [
  { id: "coffee", label: "Coffee shop", for: "coffee" },
  { id: "bakery", label: "Bakery", for: "other", soon: "bakery" },
  { id: "salon", label: "Salon", for: "hair", soon: "salon" },
  { id: "guesthouse", label: "Guesthouse", for: "other", soon: "guesthouse" },
  { id: "trades", label: "Trades", for: "trades", soon: "trades" },
];

export type Step = {
  id: string;
  /** What the phone centres on. */
  at: "top" | "bio" | "link" | "covers" | "row1" | "row2" | "row3" | "grid";
  /** Colour behind the phone. */
  paint: "stone" | "green" | "pink" | "tomato" | "cream";
  title: string;
  body: string[];
};

// Step 0 is the page's own heading, with the phone still empty.
export const steps: Step[] = [
  { id: "start", at: "top", paint: "stone", title: "", body: [] },
  {
    id: "name",
    at: "top",
    paint: "green",
    title: "Use the name over the door",
    body: [
      "The same name as your sign, with nothing added. If you can say it across the counter, people can find it.",
      "Make the picture one simple shape, because this is how small it usually gets:",
    ],
  },
  {
    id: "bio",
    at: "bio",
    paint: "green",
    title: "Say what, where and when",
    body: [
      "Four short lines. Put the word coffee and your town in the bold one, because that’s what people type when they’re looking for somewhere.",
      "Then what you’re good at, how to spot you, and when you’re open. Save the poetry for the menu.",
    ],
  },
  {
    id: "link",
    at: "link",
    paint: "green",
    title: "One link that answers everything",
    body: [
      "Someone standing on a pavement wants the menu, the hours and the way there. Send them to one page with all three, and make sure it opens quickly.",
      "That page happens to be my day job.",
    ],
  },
  {
    id: "covers",
    at: "covers",
    paint: "pink",
    title: "Answer what you get asked all day",
    body: [
      "The menu, the way in, what’s on today, which milks, whether the dog can come. Each one is a few stories saved under a cover.",
      "Some phones now keep these in a tab of their own, so pick covers that make sense without their label.",
    ],
  },
  {
    id: "row1",
    at: "row1",
    paint: "pink",
    title: "Pin three for strangers",
    body: [
      "You can fix three posts to the top. Use them for someone who’s never been: what to order, how to find you, and who’ll be behind the counter.",
    ],
  },
  {
    id: "row2",
    at: "row2",
    paint: "tomato",
    title: "Then show it’s real",
    body: ["Something from today, something in your own words, and ten seconds of hands doing the work."],
  },
  {
    id: "row3",
    at: "row3",
    paint: "cream",
    title: "Then give them a reason to come in",
    body: ["A small fact, an easy question, and the best time to get a seat."],
  },
  {
    id: "squint",
    at: "grid",
    paint: "green",
    title: "Now squint at it",
    body: [
      "Words, photo, words, photo, all the way down. Four colours and one typeface. That’s the whole system, so whoever’s on shift can make the next one.",
      "You can drag posts into order afterwards. It needn’t be perfect first time.",
    ],
  },
  {
    id: "after",
    at: "top",
    paint: "pink",
    title: "After that, keep it small",
    body: [
      "One good post a week, and a story whenever something changes. If you’re closing early, say so before people walk over.",
      "Those followers are made up, like the café. I can make the page good, but I can’t promise you a number. Be careful of anyone who does.",
    ],
  },
];

export const covers = [
  { label: "Menu", img: "cupx-flatwhite", paint: "green" },
  { label: "Find us", icon: "pin", paint: "tomato" },
  { label: "Today", img: "ig-tray-s", paint: "cream" },
  { label: "Milks", img: "cupx-iced", paint: "pink" },
  { label: "Dogs", icon: "paw", paint: "green" },
] as const;

export type PostId = "order" | "door" | "jean" | "tray" | "line" | "whisk" | "seconds" | "two" | "quiet";
export type Post = { id: PostId; plan: string; alt: string; why: string; shoot: string; caption: string };

export const posts: Post[] = [
  {
    id: "order",
    plan: "What to order",
    alt: "What to order, by the clock. Three coffees seen from above with clock hands on them.",
    why: "New people freeze at a menu. Three drinks at three times of day is enough to get someone through the door.",
    shoot: "Put three cups on a plain table by a window and shoot straight down, from the same height each time.",
    caption: "Not sure what to have? Flat white at eight, cappuccino at eleven, something over ice at three. After that, you’re on your own.",
  },
  {
    id: "door",
    plan: "Where you are",
    alt: "Look for the green tiles. The café counter, with a coffee machine and cakes under glass.",
    why: "People walk straight past places they were looking for. Tell them the one thing they’ll see from the street.",
    shoot: "Shoot the counter before you open, lights on, with the phone held level. Get the thing people will recognise in the frame.",
    caption: "{name}, {town}. Look for the green tiles. If you’ve reached the bank, you’ve gone too far.",
  },
  {
    id: "jean",
    plan: "Who makes it",
    alt: "This is Jean. A barista with silver curls, holding a small white cup.",
    why: "People come back to a person. One face, a first name and nothing else.",
    shoot: "Stand them against a plain wall, facing a window. Take twenty. The good one is just after they thought you’d finished.",
    caption: "This is Jean. Tell her once and she’ll know your order next time. She also heard you say you were giving up sugar.",
  },
  {
    id: "tray",
    plan: "What’s left today",
    alt: "Four left. A tray with a croissant, a black sesame bun, a cookie and a melon pan.",
    why: "It’s about today, so there’s a reason to come today. Only post it when it’s true.",
    shoot: "The tray, by whatever window you’ve got, from the side a customer sees. Leave the crumbs.",
    caption: "Four left. The croissant goes first. It always goes first.",
  },
  {
    id: "line",
    plan: "Your own words",
    alt: "It’s nearly eleven somewhere.",
    why: "Nine photos in a row turn into wallpaper. One post of plain words gives the eye somewhere to stop.",
    shoot: "No photo needed. Two colours, one line, and stop there.",
    caption: "And if it isn’t, we won’t tell anyone.",
  },
  {
    id: "whisk",
    plan: "Hands at work",
    alt: "A video of matcha being whisked in a bowl.",
    why: "It’s a pleasure to watch someone do a small thing well. Nobody has to talk.",
    shoot: "Lean the phone on the sugar jar, press record and make a normal one. Ten seconds, ends trimmed.",
    caption: "Whisk until your arm asks you to stop. Then a bit more.",
  },
  {
    id: "seconds",
    plan: "A small fact",
    alt: "28 seconds. An espresso seen from above, with a ring counting round it.",
    why: "A little shop knowledge makes people feel let in. You know a hundred of these and think they’re boring.",
    shoot: "One cup, straight down, on plain paper.",
    caption: "About twenty-eight seconds. Much quicker and it’s sour, much slower and it’s bitter. Yes, we count.",
  },
  {
    id: "two",
    plan: "An easy question",
    alt: "This one, or this one? An orange and green drink beside a pink one.",
    why: "Anyone can answer in one word. Read what they say, because it’s next month’s menu.",
    shoot: "Two drinks in the same glass, on the same table, in the same light. Only the colour changes.",
    caption: "Orange or pink? The loser comes off the board on Friday.",
  },
  {
    id: "quiet",
    plan: "When to come",
    alt: "Quiet till ten. The empty café, with green steps to sit on.",
    why: "Some people want a busy café and some want a quiet one. Tell the second lot when to come and you fill your slow hours.",
    shoot: "Stand in the corner ten minutes before you open and shoot the room with nobody in it.",
    caption: "Quiet till ten, most days. Bring a book. We won’t ask how it’s going.",
  },
];

export const slug = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[^a-z0-9]/gi, "")
    .toLowerCase()
    .slice(0, 24) || "yourcafe";

export const fill = (text: string, name: string, town: string) => text.replaceAll("{name}", name).replaceAll("{town}", town);

/** The whole plan as plain text, for pasting into Notes. */
export function planText(name: string, town: string) {
  const lines = [
    `${name} on Instagram`,
    "",
    "THE PAGE",
    `Name: ${slug(name)}`,
    `Bold line: ${name} | Coffee in ${town}`,
    "Bio: what you’re good at. How to spot you. When you’re open.",
    "Link: one page with the menu, the hours and a map.",
    `Highlights: ${covers.map((c) => c.label).join(", ")}`,
    "",
    "THE FIRST NINE POSTS (pin 1, 2 and 3)",
  ];
  posts.forEach((p, i) => lines.push("", `${i + 1}. ${p.plan}`, `Why: ${p.why}`, `How to take it: ${p.shoot}`, `Caption: ${fill(p.caption, name, town)}`));
  lines.push("", "AFTER THAT", "One good post a week, and a story whenever something changes.", "", "The captions are samples for a made-up café. Swap in what’s true for yours.", "From sammackinley.com/studio/social");
  return lines.join("\n");
}
