export const site = {
  name: "Sam MacKinley",
  shortName: "Sam.",
  title: "Sam MacKinley — Web design, built to ship",
  description:
    "Websites for owner-operators and independent businesses that have outgrown a template. Designed and built by one person, from first sketch to launch.",
  portfolioUrl: "https://sammackinley.com",
  contactEmail: "samleemac@outlook.com",
  // Shown in both footers wherever concept work appears on the site.
  conceptNote: "Yoyogi is a concept site made as a design study. It isn’t affiliated with or endorsed by Yoyogi in Madrid.",
};

export const hero = {
  titleLine1: "Sites that look sharp.",
  titleLine2: "Built to work hard.",
  lede: "For owner-run businesses who have outgrown DIY. I build your site, then look after it every month: hosting, SEO and the changes you need. One designer, not a junior team.",
  // One tap answers the brief's first question (/contact?for=<id>).
  ask: "I run a…",
  starts: [
    { for: "hair", label: "Salon" },
    { for: "trades", label: "Trade business" },
    { for: "coffee", label: "Café" },
    { for: "athletic", label: "Gym or coaching" },
    { for: "community", label: "Charity or CIC" },
    { for: "creatives", label: "Creative studio" },
  ],
  ctaHref: "/contact",
  ctaLabel: "Start your brief",
  // Sits under the button, after the Launch price and time from `brief`
  ctaNote: "Four taps and a name, no blank box.",
  // The monthly plan first, the one-off as the cheaper alternative.
  offer: {
    monthly: "€250",
    monthlyText: "your site built in and looked after",
    once: "€500",
    onceText: "Or built once from",
  },
  workLink: "See the work",
  // The hero demo walks every audience in `audiences` and every example site
  // in each; `phrases` finishes "I run …" for each audience id.
  demo: {
    eyebrow: "Your brief",
    lead: "I run",
    need: "and I need a new site.",
    phrases: {
      hair: "a salon",
      trades: "a trades business",
      coffee: "a café",
      athletic: "a coaching business",
      creatives: "a creative studio",
      community: "a charity",
    } as Record<string, string>,
  },
  proof: "10+ years in tech designing processes, UI and UX. 2 years designing and building websites, one designer from first sketch to launch.",
};

// #process — a planner, not a list. Durations match the FAQ: Launch is
// typically 3–4 weeks, Site 6–10. `weeks` per stage drive the timeline bar
// (a typical project); `range` drives the "live between" dates.
export const process = {
  stages: [
    {
      id: "discover",
      title: "Discover",
      sam: "Learn the business, the customers and what the site has to win.",
      you: "One kickoff call, and any logins, logos or photos you already have.",
      get: "A one-page plan: pages, the one action each asks for, and the date.",
    },
    {
      id: "design",
      title: "Design",
      sam: "Design the key pages so you see the real thing, not a mood board.",
      you: "Look at the designs and send your notes.",
      get: "Designs you have signed off before any building starts.",
    },
    {
      id: "build",
      title: "Build",
      sam: "Build it for real: fast, works on phones, ready for search.",
      you: "Send final words and photos. Click around the preview link.",
      get: "A working site on a private link you can share with anyone.",
    },
    {
      id: "launch",
      title: "Launch",
      sam: "Put it live on your domain and check every page and form.",
      you: "Say go.",
      get: "Your site live, in your name, with a walkthrough of how to edit it.",
    },
  ],
  plans: {
    launch: {
      label: "Launch",
      weeks: [0.5, 1, 1.5, 0.5],
      range: [3, 4],
      what: "One page that says what you do and asks for the booking. Right if you need to look credible and get enquiries, fast.",
    },
    site: {
      label: "Site",
      weeks: [1, 2, 4, 1],
      range: [6, 10],
      what: "A full site: several pages, a look built for your brand, and room to add more later. Right for most businesses.",
    },
  },
  partnerNote: "On Partner? Your site is built first, and you see the homepage working before your first payment. Then 10 to 25 hours a month keep it growing.",
};

// Starting prices for Launch and Site — read by the Process planner.
export const plans = [
  { id: "launch", name: "Launch", price: "€500" },
  { id: "site", name: "Site", price: "€1,200" },
];

// #plans — Partner (monthly, recommended) or pick and mix (one-off).
// The full Site (€1,200) is the sum of its parts for 1–10 pages: design €500,
// build €500, SEO setup €100 and copy advice €100. Pick and mix starts with
// those four ticked, so both show the same number. Keep them in step.
// All prices in euros and are starting points. Design and build are priced
// by site size: 1–10 pages, 10–50 pages (double), 50+ quoted.
export const pricing = {
  partner: {
    tiers: [
      { hours: 10, price: 250, example: "A new page plus a round of changes each month" },
      { hours: 15, price: 360, example: "A campaign or offer page every month, with room for tweaks" },
      { hours: 20, price: 460, example: "A whole new section of the site over a month or two" },
      { hours: 25, price: 550, example: "A steady stream of new pages, features and campaigns" },
    ],
    beyond: "More than 25 hours? Let’s talk.",
    terms: "One monthly fee and nothing on top: no build cost, no add-ons. Your homepage first, so you see it working before the first payment. Then a 3-month minimum, and month to month after that with 30 days’ notice.",
    includes: [
      { title: "Your site, built first", body: "Designed and built for you, the same as a one-off project. You see the homepage working before your first payment." },
      { title: "Hosting", body: "Fast, secure hosting on your own domain. Nothing for you to set up or renew." },
      { title: "SEO, every month", body: "Search terms checked, pages tuned, Google Business kept current." },
      { title: "All the technical stuff", body: "Updates, security, backups, forms and analytics. If it breaks, I fix it." },
      { title: "Design and build hours", body: "Once it’s live, your monthly hours go on new pages, changes and campaigns, or on your Instagram." },
      { title: "Nothing extra on top", body: "The build, a CMS, your own admin login: all in the monthly fee. No set-up costs, no add-ons." },
    ],
  },
  // How one-off work is paid. Shown under pick and mix and in the FAQ.
  oneOffTerms: "50% to book your start date, the other 50% when your site goes live.",
  pages: [
    { id: "small", label: "1–10 pages" },
    { id: "large", label: "10–50 pages" },
    { id: "more", label: "50+ pages" },
  ],
  items: [
    {
      id: "design",
      name: "Web design",
      what: "How your site looks and reads: layout, type, colour and every page designed before it’s built.",
      byPages: [500, 1000],
    },
    {
      id: "build",
      name: "Website build",
      what: "Your design turned into a fast, working site that’s great on phones and easy to find.",
      byPages: [500, 1000],
    },
    {
      id: "copy",
      name: "Website copy advice",
      what: "Help with the words: headlines, page structure and what to say so visitors take the next step.",
      price: 100,
    },
    {
      id: "seo",
      name: "SEO setup",
      what: "Set up to be found: search terms, page titles, Google Business profile and analytics.",
      price: 100,
    },
    {
      id: "cms",
      name: "Database / CMS",
      what: "Your services, products, team or posts stored as content, not hard-coded, so the site can grow without a rebuild.",
      price: 180,
    },
    {
      id: "admin",
      name: "Admin backend",
      what: "Your own private login to edit what’s in the CMS: add a treatment, change a price, post news. No code, no waiting for me.",
      price: 140,
      needs: "cms",
    },
    {
      id: "hosting",
      name: "Website hosting",
      what: "Fast, secure hosting on your domain, kept running for you.",
      monthly: 6,
    },
  ] as {
    id: string;
    name: string;
    what: string;
    price?: number;
    byPages?: [number, number]; // 1–10 pages, 10–50 pages (double)
    monthly?: number;
    needs?: string;
  }[],
};

// "Built as a practice" — the same request played out three ways.
// Sam's replies must stay true to the FAQ: revisions are included in the
// plan, and anything outside scope is quoted before it starts.
type PracticeMessage = { from: "you" | "them"; name?: string; text: string };
export const practice: {
  modes: { id: "diy" | "agency" | "sam"; label: string }[];
  scenarios: {
    id: string;
    label: string;
    threads: Record<"diy" | "agency" | "sam", PracticeMessage[]>;
    tally: Record<"diy" | "agency" | "sam", string>;
  }[];
} = {
  modes: [
    { id: "diy", label: "DIY builder" },
    { id: "agency", label: "Typical agency" },
    { id: "sam", label: "With me" },
  ],
  scenarios: [
    {
      id: "headline",
      label: "“Can the headline say what we actually do?”",
      threads: {
        diy: [
          { from: "you", text: "The headline needs to say what we actually do." },
          { from: "them", name: "Builder", text: "Text is locked to this template’s layout. Try a different template?" },
          { from: "you", text: "Changed it. Now the button’s fallen off the screen on my phone." },
          { from: "you", text: "…I’ll leave it for now." },
        ],
        agency: [
          { from: "you", text: "The headline needs to say what we actually do." },
          { from: "them", name: "Account manager", text: "Great note! I’ll pass it to the copy team." },
          { from: "them", name: "Account manager", text: "Copy has a new line. Design needs to check it fits." },
          { from: "them", name: "Account manager", text: "Design has adjusted the layout. It’s with development." },
          { from: "them", name: "Account manager", text: "Updated version in the next round of reviews." },
        ],
        sam: [
          { from: "you", text: "The headline needs to say what we actually do." },
          { from: "them", name: "Sam", text: "Agreed. Here are two options on the real page, phone and desktop. Which sounds like you?" },
          { from: "you", text: "The second one." },
          { from: "them", name: "Sam", text: "Done. It’s on the preview link." },
        ],
      },
      tally: {
        diy: "Just you, and a template that doesn’t bend.",
        agency: "4 people, 3 handoffs, wait for the next round.",
        sam: "1 person. You choose on the real page.",
      },
    },
    {
      id: "page",
      label: "“We’ve got a new offer. Can we add a page?”",
      threads: {
        diy: [
          { from: "you", text: "We need a page for our new offer." },
          { from: "them", name: "Builder", text: "Your plan includes 5 pages. Upgrade to Business to add more." },
          { from: "you", text: "Upgraded. Where does it go in the menu?" },
          { from: "you", text: "Why does this page look different from the others?" },
        ],
        agency: [
          { from: "you", text: "We need a page for our new offer." },
          { from: "them", name: "Account manager", text: "Love it. I’ll scope it with the team." },
          { from: "them", name: "Account manager", text: "Here’s a change request to sign." },
          { from: "them", name: "Account manager", text: "It’s booked in for when design and dev both have space." },
        ],
        sam: [
          { from: "you", text: "We need a page for our new offer." },
          { from: "them", name: "Sam", text: "Good idea. It’s outside the plan, so here’s the price before I start anything." },
          { from: "you", text: "Go for it." },
          { from: "them", name: "Sam", text: "It’s built from the same parts as the rest of the site, so it matches. Have a look." },
        ],
      },
      tally: {
        diy: "Just you, an upgrade, and a page that doesn’t match.",
        agency: "3 people, a change request and a queue.",
        sam: "1 person. Price first, no surprise invoices.",
      },
    },
    {
      id: "phone",
      label: "“It looks a bit off on my phone.”",
      threads: {
        diy: [
          { from: "you", text: "It looks a bit off on my phone." },
          { from: "them", name: "Help centre", text: "Mobile layout is generated automatically and can’t be edited separately." },
          { from: "you", text: "So… how do I fix it?" },
        ],
        agency: [
          { from: "you", text: "It looks a bit off on my phone." },
          { from: "them", name: "Account manager", text: "Could you send a screenshot, your phone model and browser?" },
          { from: "them", name: "Account manager", text: "Thanks — I’ve logged a ticket with QA." },
          { from: "them", name: "Account manager", text: "QA has passed it to development." },
        ],
        sam: [
          { from: "you", text: "It looks a bit off on my phone." },
          { from: "them", name: "Sam", text: "Good catch. I built it, so I know where to look. Fixed on the preview link — check again?" },
          { from: "you", text: "Sorted." },
        ],
      },
      tally: {
        diy: "Just you, and a help article.",
        agency: "3 people and a ticket number.",
        sam: "1 person, who built it.",
      },
    },
  ],
};

export const quote = {
  text: "The scroll-driven site genuinely feels alive — it captures the energy of my coaching perfectly. It has become my best tool for bringing new runners on board.",
  name: "Gijs de Jong",
  role: "Running Coach · Gijs Running",
  site: "Gijs Running", // title in `work`
};

// More client reviews, word for word from the portfolio's Testimonials view
// (index.html → TESTIMONIALS). `site` is a title in `work`.
export const reviews: { text: string; name: string; role: string; site: string }[] = [
  {
    text: "Before Sam created our new website we were managing with a website which was clunky, difficult to navigate, and expensive to run. The mobile phone version would frequently malfunction and events were difficult to post. We were in great need of professional advice and support. Sam saw the difficulty and gave us a website which was clean and fresh, and easy for us to upload blog posts and add events to. We really appreciate how he took this challenge on at such a low cost, and how he gave us a functional, modern ‘shop front’. Thank you Sam!",
    name: "Annette",
    role: "Ostara East CIC",
    site: "Ostara East",
  },
  {
    text: "Sam took our old website and made it much more professional and sleek. It looks great and our clients find it easy to use.",
    name: "Lyndi",
    role: "Owner · Elle Vie",
    site: "Elle Vie",
  },
  {
    text: "Professional from the first call to launch. Sam delivered a clean, trustworthy website that finally matches the quality of the work we do out in the field.",
    name: "James",
    role: "Owner · James Agro BV",
    site: "James Agro",
  },
  {
    text: "We handed over a rough idea and Sam turned it into a fast, beautiful app. The little design details are exactly what makes our home cooks keep coming back.",
    name: "Sara",
    role: "Founder · Recipy",
    site: "Recipy",
  },
];

export const testimonial = {
  name: "Paula Dawson",
  role: "Routes 2 Change CIC",
  site: "Routes2Change", // title in `work`
  // Each phrase must appear word-for-word in the paragraphs below; the
  // review is never edited, only highlighted.
  themes: [
    { id: "brand", label: "Got our brand fast", phrase: "He understood our brand so quickly, even though we only had a few ideas to start with." },
    { id: "spot", label: "Spot on first time", phrase: "pretty much spot on straight away." },
    { id: "trouble", label: "Nothing too much trouble", phrase: "He was really responsive to our ideas and changes, and nothing ever seemed too much trouble." },
    { id: "advice", label: "Helpful advice", phrase: "He was also able to give us helpful advice about current website practices" },
    { id: "calm", label: "Calm and patient", phrase: "What we appreciated most was Sam’s calm and patient approach." },
    { id: "recommend", label: "Would recommend", phrase: "I would happily recommend Sam to anyone looking for a website" },
  ],
  paragraphs: [
    "We absolutely loved working with Sam to create our website. He understood our brand so quickly, even though we only had a few ideas to start with. I showed him two websites that we liked the style of, and from those minimal ideas he was able to create a template that was pretty much spot on straight away.",
    "Sam was brilliant throughout the whole process. He was really responsive to our ideas and changes, and nothing ever seemed too much trouble. He was also able to give us helpful advice about current website practices, which was particularly useful as we didn’t always know what we should be asking for.",
    "What we appreciated most was Sam’s calm and patient approach. He made the whole process feel easy and never made us feel like we needed to know more than we did. I would happily recommend Sam to anyone looking for a website, especially if you’re someone who needs a bit of extra guidance and reassurance along the way. He really took the time to understand what we wanted and brought our ideas to life better than we could have done ourselves.",
  ],
};

// "Who I'm good for": pick a line of business, the section takes on that
// trade's colours and shows sites built for businesses like it.
// `brief` is the /contact?for= id (omit to open the brief blank).
// `kind`: "Client site" for live client work, "New build" for concepts and
// sites waiting to launch.
export const audiences: {
  id: string;
  label: string;
  title: string;
  fit: string;
  brief?: string;
  cta: string;
  theme: { bg: string; ink: string; accent: string; accentInk: string };
  needs: [string, string, string];
  examples: {
    title: string;
    meta: string;
    kind: "Client site" | "New build";
    image: string;
    href: string;
  }[];
}[] = [
  {
    id: "hair",
    label: "Salons",
    title: "Salons & beauty",
    fit: "Hairdressers, barbers, beauty rooms",
    brief: "hair",
    cta: "Start a salon brief",
    theme: { bg: "#f1e8dd", ink: "#2b1d1a", accent: "#a8834a", accentInk: "#ffffff" },
    needs: [
      "Booking is the first thing anyone can do",
      "Treatments and prices that are easy to find",
      "Photos that look like your chair, not stock",
    ],
    examples: [
      {
        title: "Elle Vie",
        meta: "Hair & beauty salon, Belper",
        kind: "Client site",
        image: "/work/ellevie.jpg",
        href: "https://www.elleviebelper.co.uk",
      },
    ],
  },
  {
    id: "trades",
    label: "Trades",
    title: "Trades & contractors",
    fit: "Builders, plumbers, groundworks, transport",
    brief: "trades",
    cta: "Start a trades brief",
    theme: { bg: "#16191d", ink: "#f4f2ee", accent: "#f2b705", accentInk: "#16191d" },
    needs: [
      "A quote button on every screen",
      "Services and the areas you cover, clearly",
      "Proof up front: projects, years, reviews",
    ],
    examples: [
      {
        title: "James Agro",
        meta: "Earthworks & transport",
        kind: "Client site",
        image: "/work/james.jpg",
        href: "https://james-agro-website.vercel.app",
      },
    ],
  },
  {
    id: "coffee",
    label: "Cafés",
    title: "Cafés & food",
    fit: "Coffee shops, matcha bars, roasters",
    brief: "coffee",
    cta: "Start a café brief",
    theme: { bg: "#2c4426", ink: "#f3f1e4", accent: "#b9d36a", accentInk: "#1c2b18" },
    needs: [
      "Menu, hours and map in one tap",
      "Order ahead or shop beans online",
      "A look as distinctive as the counter",
    ],
    examples: [
      {
        title: "Yoyogi (concept)",
        meta: "Concept site for a Madrid matcha house. Not affiliated with Yoyogi.",
        kind: "New build",
        image: "/work/yoyogi.jpg",
        href: "https://yoyogimadrid.vercel.app",
      },
    ],
  },
  {
    id: "athletic",
    label: "Coaches",
    title: "Coaches, clubs & trips",
    fit: "Running coaches, gyms, outdoor guides",
    brief: "athletic",
    cta: "Start a coaching brief",
    theme: { bg: "#111311", ink: "#f2f0ea", accent: "#ff5a36", accentInk: "#111311" },
    needs: [
      "Sessions and dates people can book",
      "Stories that sell the feeling, not the kit",
      "A first session that’s easy to claim",
    ],
    examples: [
      {
        title: "Gijs Running",
        meta: "Running coach",
        kind: "Client site",
        image: "/work/gijs.jpg",
        href: "https://sammackinley.com",
      },
      {
        title: "TORC",
        meta: "Small-group hiking & trail trips",
        kind: "New build",
        image: "/work/torc.jpg",
        href: "https://torc-website-umber.vercel.app",
      },
    ],
  },
  {
    id: "creatives",
    label: "Creatives",
    title: "Creatives & freelancers",
    fit: "Photographers, coaches, makers",
    brief: "creatives",
    cta: "Start a creative brief",
    theme: { bg: "#f4ede4", ink: "#1e1b18", accent: "#1e1b18", accentInk: "#f4ede4" },
    needs: [
      "Work that loads fast and looks huge",
      "A clear route for each thing you offer",
      "Commissions without the back-and-forth",
    ],
    examples: [
      {
        title: "Wrangle & Bloom",
        meta: "Equine coaching & photography",
        kind: "New build",
        image: "/work/wrangle.jpg",
        href: "https://wrangle-and-bloom-website.vercel.app/index.html",
      },
    ],
  },
  {
    id: "community",
    label: "Charities",
    title: "Charities & community",
    fit: "CICs, sanctuaries, support services",
    brief: "community",
    cta: "Start a community brief",
    theme: { bg: "#e9ede3", ink: "#173a2a", accent: "#173a2a", accentInk: "#e9ede3" },
    needs: [
      "Your mission understood in one screen",
      "Donate, volunteer or get support, clearly signposted",
      "Easy for your team to keep up to date",
    ],
    examples: [
      {
        title: "Ostara East",
        meta: "Women’s community CIC, Lincolnshire",
        kind: "Client site",
        image: "/work/ostara.jpg",
        href: "https://www.ostaraeast.co.uk",
      },
      {
        title: "Routes2Change",
        meta: "Community wellbeing CIC",
        kind: "Client site",
        image: "/work/routes2change.jpg",
        href: "https://www.routes2change.co.uk",
      },
      {
        title: "Faye Ranch",
        meta: "Equine sanctuary & hoof care",
        kind: "New build",
        image: "/work/faye.jpg",
        href: "https://fayeranch.com",
      },
    ],
  },
];


// Client work. `live` sites are embedded and usable in the Work section;
// `for` is the audience id the "I want one like this" button pre-picks
// in the brief (omit for a plain /contact).
export const work: {
  title: string;
  meta: string;
  image: string;
  href: string;
  live: boolean;
  for?: string;
  note: string;
  // Extra shots for the Calm view's image rail: the site on a phone (shown on
  // a tinted tile) and a section further down the page.
  gallery?: { phone: string; inner: string; tint: "mist" | "lime" | "stone" };
}[] = [
  {
    title: "Elle Vie",
    meta: "Hair & beauty salon, Belper",
    image: "/work/ellevie.jpg",
    href: "https://www.elleviebelper.co.uk",
    live: true,
    for: "hair",
    note: "A calm, premium front door for a local salon. Make a reservation is the first thing you can do.",
    gallery: { phone: "/work/ellevie-phone.jpg", inner: "/work/ellevie-inner.jpg", tint: "mist" },
  },
  {
    title: "James Agro",
    meta: "Earthworks & transport",
    image: "/work/james.jpg",
    href: "https://james-agro-website.vercel.app",
    live: true,
    for: "trades",
    note: "Services, areas and a quote button within one scroll, in two languages.",
    gallery: { phone: "/work/james-phone.jpg", inner: "/work/james-inner.jpg", tint: "lime" },
  },
  {
    title: "Gijs Running",
    meta: "Running coach",
    image: "/work/gijs.jpg",
    href: "https://sammackinley.com",
    live: false,
    for: "athletic",
    note: "A scroll-driven site that feels like a run, built to bring new runners on board.",
  },
  {
    title: "Routes2Change",
    meta: "Community wellbeing",
    image: "/work/routes2change.jpg",
    href: "https://www.routes2change.co.uk",
    live: true,
    note: "A warm, clear multi-page site for a community interest company, built from two reference sites and a few ideas.",
    gallery: { phone: "/work/routes2change-phone.jpg", inner: "/work/routes2change-inner.jpg", tint: "mist" },
  },
  {
    title: "Ostara East",
    meta: "Women’s community CIC",
    image: "/work/ostara.jpg",
    href: "https://www.ostaraeast.co.uk",
    live: true,
    for: "community",
    note: "A clean, fresh home for a women’s community, off Wix, with circles the team posts themselves and bookings built in.",
    gallery: { phone: "/work/ostara-phone.jpg", inner: "/work/ostara-inner.jpg", tint: "lime" },
  },
  {
    title: "Recipy",
    meta: "Recipe app",
    image: "/work/recipy.jpg",
    href: "https://recipy-henna.vercel.app",
    live: true,
    note: "A recipe library you can search, filter and cook from, designed like a magazine.",
    gallery: { phone: "/work/recipy-phone.jpg", inner: "/work/recipy-inner.jpg", tint: "stone" },
  },
];

export const faqs = [
  {
    q: "How long does a project take?",
    a: "Launch is typically 3–4 weeks. Site is 6–10, depending on pages and content. On Partner your site is built on the same timeline, then 10 to 25 hours a month keep it growing.",
  },
  {
    q: "How do I pay?",
    a: "One-off projects: 50% to book your start date, the other 50% when your site goes live. Partner (monthly, with your site built in): I build your homepage first, so you see it working before your first payment. Then the monthly fee starts, with a 3-month minimum, and it’s month to month after that with 30 days’ notice. You get the price and terms in writing before anything starts.",
  },
  {
    q: "What’s included in revisions?",
    a: "Site includes two structured rounds after the first full pass. Extra rounds or scope changes are quoted before they start — no surprise invoices.",
  },
  {
    q: "Do you write the copy?",
    a: "I will shape structure and headlines with you. If you need full copywriting, we can include it or work with a writer you already trust.",
  },
  {
    q: "How do we start?",
    a: "Tap through the short brief on the Start a project page — it takes a minute — or email samleemac@outlook.com. If it looks like a fit, we book a call, agree the package, and I send a simple proposal with the price and how you pay. I reply within a day.",
  },
  {
    q: "Who owns the site when we finish?",
    a: "You do. The domain is in your name and the site is yours. On a one-off project, hosting sits in your account and I hand over the files. On Partner I host and look after it for you, and if you ever leave, it moves to your own hosting and stays yours.",
  },
  {
    q: "Will this rank on Google?",
    a: "I build for speed, clear structure, and the terms your clients actually search. I don’t promise page one overnight — I leave you with a site that can be found and improved.",
  },
];

// The /contact brief: every tap writes one line of the enquiry.
// Plan cards link to /contact?plan=<id>, audience cards to /contact?for=<id>.
export const brief = {
  title: "Start a project",
  lede: "Four taps and a name. Your brief writes itself as you go — no blank box, no jargon.",
  questions: {
    business: {
      label: "What kind of business?",
      options: [
        { id: "trades", label: "Trades", phrase: "a trades business" },
        { id: "creatives", label: "Creative studio", phrase: "a creative studio" },
        { id: "finance", label: "Finance or consulting", phrase: "a finance or consulting firm" },
        { id: "athletic", label: "Coach, club or gym", phrase: "a coaching or fitness business" },
        { id: "coffee", label: "Café or roaster", phrase: "a café" },
        { id: "hair", label: "Salon or barber", phrase: "a salon" },
        { id: "community", label: "Charity or CIC", phrase: "a charity or community group" },
        { id: "other", label: "Something else", phrase: "an independent business" },
      ],
    },
    plan: {
      label: "What do you need?",
      options: [
        { id: "launch", label: "One sharp page", phrase: "one sharp page that asks for the action", price: "€500", time: "typically 3–4 weeks" },
        { id: "site", label: "A full site", phrase: "a full marketing site with room to grow", price: "€1,200", time: "typically 6–10 weeks" },
        { id: "partner", label: "Built and looked after", phrase: "my site built and then looked after every month", price: "€250/mo", time: "site built first, then 10–25 hours a month" },
        { id: "unsure", label: "Not sure yet", phrase: "help working out what I need", price: "", time: "" },
      ],
    },
    current: {
      label: "Where’s your site now?",
      options: [
        { id: "none", label: "No site yet", phrase: "Right now I don’t have a site." },
        { id: "diy", label: "DIY builder", phrase: "Right now it’s on a DIY builder I’ve outgrown." },
        { id: "tired", label: "Have one, it’s tired", phrase: "Right now I have a site, but it’s tired." },
      ],
    },
    timing: {
      label: "When do you want to start?",
      options: [
        { id: "asap", label: "As soon as possible", phrase: "as soon as possible" },
        { id: "soon", label: "In the next few months", phrase: "in the next few months" },
        { id: "exploring", label: "Just exploring", phrase: "whenever it makes sense — I’m exploring" },
      ],
    },
  },
  next: [
    "I read every brief myself.",
    "If it’s a fit, we book a short call.",
    "You get a simple proposal with a fixed scope.",
  ],
};

// "Who you'll work with" on the home page, taken from the portfolio
// (sammackinley.com): its about line, the career timeline and the
// reply-within-a-day promise. Location stays at "Galicia, Spain".
export const about = {
  tag: "Who you’ll work with",
  title: "Hi, I’m Sam.",
  intro:
    "I design and build websites that look sharp and work hard: clear messaging, smooth experiences and results you can measure. Always shipping, always learning, always finishing what I start.",
  story:
    "I studied design and UX, then spent 10+ years in tech, from engineer to Service Delivery Manager, designing processes, UI and UX that make systems easier for the people who use them. For the last two years I’ve designed and built websites for businesses in the UK and Europe.",
  facts: [
    { label: "Based in", value: "Galicia, Spain, working with clients in the UK and Europe" },
    { label: "Clients include", value: "Elle Vie in Belper, Routes 2 Change CIC and James Agro" },
    { label: "Replies", value: "Within a day, from me, not a team" },
  ],
  portrait: "/sam-portrait.jpg",
  linkedin: "https://www.linkedin.com/in/sam-mackinley-955166b3",
};

// The Calm view (see lib/view.ts): the same studio, said quietly. Plans,
// process, FAQ, reviews and work all come from the sections above.
export const calm = {
  status: "Taking on new projects",
  // Sam's own photo (New York), shown at about 20% brightness behind the hero.
  heroPhoto: "/calm-hero.jpg",
  nav: [
    { label: "Work", href: "#work" },
    { label: "Plans", href: "#plans" },
    { label: "Make it yours", href: "/templates" },
    { label: "Social media", href: "/social" },
    { label: "Contact", href: "/contact" },
  ],
  strip: [
    { src: "/work/james.jpg", alt: "James Agro website", ratio: 1.3 },
    { src: "/work/ellevie.jpg", alt: "Elle Vie salon website", ratio: 1.8 },
    { src: "/work/wrangle.jpg", alt: "Wrangle & Bloom website", ratio: 1.4 },
    { src: "/work/recipy-inner.jpg", alt: "Recipy recipe search", ratio: 1.6 },
    { src: "/work/torc.jpg", alt: "TORC trips website", ratio: 1.9 },
    { src: "/work/faye.jpg", alt: "Faye Ranch website", ratio: 1.4 },
  ],
  intro: "One designer, from first sketch to launch.",
  makeYours: {
    title: "Want to see yours?",
    body: "Stack your own homepage from parts: a menu, a hero, your sections. Try your business name on it, then send it straight to me.",
    cta: "Make it yours",
  },
  ways: [
    {
      plan: "partner",
      when: "Monthly, your site built in · recommended",
      name: "Partner",
      body: "Your site built first, then hosting, SEO, upkeep and 10 to 25 design hours a month. You see your homepage working before the first payment.",
      price: "From €250 a month",
      amount: "€250",
      cta: "Start with Partner",
    },
    {
      plan: "launch",
      when: "One page, 3–4 weeks",
      name: "Launch",
      body: "One page that says what you do and asks for the booking. Right if you need to look credible and get enquiries, fast.",
      price: "From €500, one-off",
      amount: "€500",
      cta: "Start a Launch brief",
    },
    {
      plan: "site",
      when: "Several pages, 6–10 weeks",
      name: "Site",
      body: "A full site: several pages, a look built for your brand, and room to add more later. Right for most businesses.",
      price: "From €1,200, one-off",
      amount: "€1,200",
      cta: "Start a Site brief",
    },
  ],
  terms: "Partner: you see your homepage working before the first payment, then a 3-month minimum and month to month with 30 days’ notice. One-off projects: 50% to book your start date, 50% when your site goes live.",
  cta: "Have something to build? Let’s talk.",
  hours: "Weekdays 9 to 6, Spain time",
};

export const nav = [
  { label: "Work", href: "#work" },
  { label: "Plans", href: "#plans" },
  { label: "Process", href: "#process" },
  { label: "Make it yours", href: "/templates" },
  { label: "Social media", href: "/social" },
  { label: "Portfolio", href: site.portfolioUrl },
];

export const templateKinds = [
  { id: "all", label: "All" },
  { id: "nav", label: "Nav bars" },
  { id: "hero", label: "Hero sections" },
  { id: "footer", label: "Footers" },
] as const;

export const templateNotes: Record<
  string,
  { title?: string; kind?: "nav" | "hero" | "footer"; summary?: string }
> = {
  "nav-bar": {
    title: "Storefront nav",
    kind: "nav",
    summary:
      "Transparent over the hero, solid on scroll. Mega menus on desktop, a drawer on the phone.",
  },
};

// "Make it yours" on /templates: each look re-skins the live template via its
// CSS variables and rewrites the nav in that trade's voice. `for` matches an
// audience id so "Build my site from this" pre-fills the brief.
export type TemplateLook = {
  id: string;
  label: string;
  for?: string;
  sample: string;
  swatch: [string, string, string];
  vars: Record<string, string>;
  fonts?: string; // Google Fonts css2 family query
  logoFont?: string;
  nav?: [string, string, string, string];
  announce?: [string, string, string];
  action?: string;
  hero?: string; // CSS background for the demo hero (kept dark: the nav sits light over it)
  headline?: string;
};

export const templateLooks: TemplateLook[] = [
  {
    id: "original",
    label: "Original",
    sample: "Brand",
    swatch: ["#ffffff", "#f4f2ee", "#1c1c1a"],
    vars: {},
  },
  {
    id: "salon",
    label: "Salon",
    for: "hair",
    sample: "Lumen Hair",
    swatch: ["#fbf6f3", "#f1e2da", "#2b1d1a"],
    vars: {
      "--c-ink": "#2b1d1a",
      "--c-ink-soft": "#7d655d",
      "--c-paper": "#fbf6f3",
      "--c-cream": "#f1e2da",
      "--c-bar": "#2b1d1a",
      "--c-bar-text": "#f1e2da",
      "--c-rule": "rgba(43,29,26,0.12)",
      "--c-placeholder": "#e6d1c6",
      "--font-sans": '"DM Sans", system-ui, sans-serif',
    },
    fonts: "family=Fraunces:opsz,wght@9..144,500&family=DM+Sans:wght@400;500",
    logoFont: '"Fraunces", Georgia, serif',
    nav: ["Book.", "Treatments.", "Our team.", "About."],
    announce: [
      "New clients: 20% off your first cut.",
      "Late opening Thursdays until 8pm.",
      "Gift vouchers, sent by email.",
    ],
    action: "Book a chair",
    hero: "radial-gradient(120% 90% at 80% 10%, #9a6553 0%, #4a2c25 48%, #2b1d1a 100%)",
    headline: "Hair that still looks good on Monday morning.",
  },
  {
    id: "trades",
    label: "Trades",
    for: "trades",
    sample: "Hartley & Sons",
    swatch: ["#ffffff", "#ffcc00", "#0f1b2d"],
    vars: {
      "--c-ink": "#0f1b2d",
      "--c-ink-soft": "#566274",
      "--c-paper": "#ffffff",
      "--c-cream": "#eef1f5",
      "--c-bar": "#ffcc00",
      "--c-bar-text": "#0f1b2d",
      "--c-rule": "rgba(15,27,45,0.14)",
      "--c-placeholder": "#dde3ea",
      "--font-sans": '"Archivo", system-ui, sans-serif',
    },
    fonts: "family=Archivo:wght@400;500;800",
    logoFont: '"Archivo", system-ui, sans-serif',
    nav: ["Services.", "Areas.", "Reviews.", "About."],
    announce: [
      "Free quotes within 24 hours.",
      "Fully insured. Every job guaranteed.",
      "Emergency call-outs, 7 days a week.",
    ],
    action: "Get a quote",
    hero: "radial-gradient(110% 90% at 85% 10%, #2c4a74 0%, #0f1b2d 60%)",
    headline: "Fixed right, first time. Quoted before we start.",
  },
  {
    id: "cafe",
    label: "Café",
    for: "coffee",
    sample: "Ember Coffee",
    swatch: ["#f7f1e8", "#ede3d3", "#2a1a12"],
    vars: {
      "--c-ink": "#2a1a12",
      "--c-ink-soft": "#7a6250",
      "--c-paper": "#f7f1e8",
      "--c-cream": "#ede3d3",
      "--c-bar": "#b4552d",
      "--c-bar-text": "#f7f1e8",
      "--c-rule": "rgba(42,26,18,0.14)",
      "--c-placeholder": "#e0d2bd",
    },
    fonts: "family=DM+Serif+Display",
    logoFont: '"DM Serif Display", Georgia, serif',
    nav: ["Menu.", "Beans.", "Visit us.", "Story."],
    announce: [
      "This week's single origin: Huila, Colombia.",
      "Open from 7am, every day.",
      "Subscriptions ship on Mondays.",
    ],
    action: "Order ahead",
    hero: "radial-gradient(120% 90% at 15% 10%, #b4552d 0%, #5a2e1b 50%, #2a1a12 100%)",
    headline: "Slow mornings, served fast.",
  },
  {
    id: "coach",
    label: "Coach",
    for: "athletic",
    sample: "Northline Coaching",
    swatch: ["#ffffff", "#d7ff3a", "#0b0b0b"],
    vars: {
      "--c-ink": "#0b0b0b",
      "--c-ink-soft": "#5c5c5c",
      "--c-paper": "#ffffff",
      "--c-cream": "#f2f2ee",
      "--c-bar": "#0b0b0b",
      "--c-bar-text": "#d7ff3a",
      "--c-rule": "rgba(11,11,11,0.12)",
      "--c-placeholder": "#e4e4de",
      "--font-sans": '"Space Grotesk", system-ui, sans-serif',
    },
    fonts: "family=Space+Grotesk:wght@400;500;700",
    logoFont: '"Space Grotesk", system-ui, sans-serif',
    nav: ["Programmes.", "Results.", "Coaches.", "About."],
    announce: [
      "Spring 10k block starts 3 March.",
      "First session free, no catch.",
      "Small groups. Max eight per coach.",
    ],
    action: "Book a session",
    hero: "radial-gradient(90% 70% at 85% 15%, #5f7012 0%, #1a1a1a 55%, #0b0b0b 100%)",
    headline: "Run further than you think you can.",
  },
  {
    id: "advisor",
    label: "Advisor",
    for: "finance",
    sample: "Calder Advisory",
    swatch: ["#fbfaf6", "#e7ece5", "#13322b"],
    vars: {
      "--c-ink": "#13322b",
      "--c-ink-soft": "#5d6f69",
      "--c-paper": "#fbfaf6",
      "--c-cream": "#e7ece5",
      "--c-bar": "#13322b",
      "--c-bar-text": "#e7ece5",
      "--c-rule": "rgba(19,50,43,0.12)",
      "--c-placeholder": "#d9e1d8",
    },
    fonts: "family=Newsreader:opsz,wght@6..72,500",
    logoFont: '"Newsreader", Georgia, serif',
    nav: ["Services.", "Who we help.", "Insights.", "About."],
    announce: [
      "Self-assessment deadline: 31 January.",
      "Fixed fees, agreed up front.",
      "Chartered and regulated.",
    ],
    action: "Book a call",
    hero: "radial-gradient(120% 90% at 80% 0%, #2d5a4e 0%, #13322b 60%, #0c211c 100%)",
    headline: "Your numbers, made calm.",
  },
];

export const notFound = {
  ledeLine1: "This URL took a wrong turn.",
  ledeLine2: "The studio did not.",
  lookedFor: "Looked for",
  home: "Take me home",
  work: "See the work",
};

// Launch partners: a two-way launch at half price. Shown on the homepage
// (both views), on the plans, in Build your site and on /contact's notes.
// The rules follow the UK ASA/CMA guidance on incentivised posts (label it as
// an ad, keep it honest) and keep it off review sites, where incentivised
// reviews aren't allowed.
export const offer = {
  id: "launch-partners",
  name: "Launch partners",
  kicker: "Better together",
  sticker: "Half price",
  tag: "as launch partners",
  short: "We launch your site together: you share it with your people at launch and again six months on, I spotlight your business to mine, and you pay half.",
  lede: "A new site deserves more than one audience. Share the story of yours at launch and again six months on, I'll put your business in front of mine, and you pay half.",
  steps: [
    { title: "Team up", body: "Say you'd like to be launch partners when you get in touch." },
    { title: "Launch together", body: "When your site goes live, I feature your business on my site and socials, and you share it with your people on Instagram, LinkedIn, TikTok, Facebook or your blog." },
    { title: "Six months on", body: "One more post on how the site is working for you. I'll share your business again too." },
    { title: "You pay half", body: "Half off a one-off build, or 50% off your Partner fee for the whole first year." },
  ],
  you: "You share your new site at launch, then again six months on.",
  me: "I spotlight your business on my site and socials, both times.",
  partner: "On the Partner plan, it's 50% off your monthly fee for the first 12 months.",
  rules: [
    { title: "Label it as an ad", body: "Start each post with “Ad” or #ad, so people know you got a discount." },
    { title: "Say what you really think", body: "It doesn't have to be glowing, and I won't ask to edit it." },
    { title: "Posts, not reviews", body: "Not for Google or Trustpilot reviews: discounted reviews aren't allowed there." },
    { title: "Two posts per project", body: "One within 30 days of launch, one six months later. Keep each up for 3 months." },
  ],
  cta: "Let's launch together",
  claimNote: "I'd like to be launch partners (half price).",
};
