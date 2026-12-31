// What a trade's page is made of. Each trade has its own file (coffee.ts,
// salon.ts, trades.ts) and its own posts to draw (Posts.tsx, SalonPosts.tsx,
// TradesPosts.tsx).

export type Paint = "stone" | "main" | "soft" | "bright" | "pale";

export type Step = {
  id: "start" | "name" | "bio" | "link" | "covers" | "row1" | "row2" | "row3" | "squint" | "after";
  /** What the phone centres on. */
  at: "top" | "bio" | "link" | "covers" | "row1" | "row2" | "row3" | "grid";
  /** Colour behind the phone. */
  paint: Paint;
  title: string;
  body: string[];
};

export type Post = { id: string; plan: string; alt: string; why: string; shoot: string; caption: string };
export type CoverIcon = "pin" | "paw" | "tag" | "clock" | "park" | "calendar" | "shield";
export type Cover = { label: string; paint: Paint } & ({ img: string } | { icon: CoverIcon });

export type Trade = {
  id: "coffee" | "salon" | "trades";
  href: string;
  /** The matching answer in the brief at /contact. */
  brief: string;
  title: string;
  yours: string;
  name: string;
  followers: number;
  following: number;
  /** Goes in the bold line of the bio: "<is> in <town>". */
  is: string;
  bio: [string, string, string];
  /** The same three lines as advice, for the copied plan. */
  bioPlan: string;
  link: string;
  linkPlan: string;
  /** The third button on the profile. */
  third: string;
  comment: string;
  /** Said when the story ends. */
  finish: string;
  small: string;
  covers: Cover[];
  /** Always the same ten ids in the same order. Step 0 is the page's own heading, with the phone still empty. */
  steps: Step[];
  posts: Post[];
};

export const TOWN = "your town";

/** The picker at the top. The ones with no page yet say so. */
export const picker: { id: string; label: string; href?: string; brief: string; ask?: string }[] = [
  { id: "coffee", label: "Coffee shop", href: "/social", brief: "coffee" },
  { id: "salon", label: "Salon", href: "/social/salon", brief: "hair" },
  { id: "trades", label: "Trades", href: "/social/trades", brief: "trades" },
  { id: "bakery", label: "Bakery", brief: "other", ask: "a bakery" },
  { id: "guesthouse", label: "Guesthouse", brief: "other", ask: "a guesthouse" },
];

export const slug = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[^a-z0-9]/gi, "")
    .toLowerCase()
    .slice(0, 24) || "yourname";

export const fill = (text: string, name: string, town: string) => text.replaceAll("{name}", name).replaceAll("{town}", town);

/** The whole plan as plain text, for pasting into Notes. */
export function planText(t: Trade, name: string, town: string) {
  const lines = [
    `${name} on Instagram`,
    "",
    "THE PAGE",
    `Name: ${slug(name)}`,
    `Bold line: ${name} | ${t.is} in ${town}`,
    `Bio: ${t.bioPlan}`,
    `Link: ${t.linkPlan}.`,
    `Highlights: ${t.covers.map((c) => c.label).join(", ")}`,
    "",
    "THE FIRST NINE POSTS (pin 1, 2 and 3)",
  ];
  t.posts.forEach((p, i) => lines.push("", `${i + 1}. ${p.plan}`, `Why: ${p.why}`, `How to take it: ${p.shoot}`, `Caption: ${fill(p.caption, name, town)}`));
  lines.push(
    "",
    "AFTER THAT",
    "One good post a week, and a story whenever something changes.",
    "",
    `The captions are samples for a made-up business. Swap in what’s true for yours.`,
    `From sammackinley.com/studio${t.href}`,
  );
  return lines.join("\n");
}
