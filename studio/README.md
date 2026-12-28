# Sam MacKinley — Studio

Services site (plans, templates, work, contact) served at `sammackinley.com/studio`.

Next.js App Router with `basePath: "/studio"` — the portfolio project rewrites `/studio/*` here, so all routes and assets must stay under that prefix. `next/link` and `next/image` handle this automatically; raw URLs (iframe `src`, `<video>` attributes, CSS `url()`) need the `/studio` prefix written out.

## Development

```bash
npm install
npm run dev
```

The site serves at `http://localhost:3000/studio` (the base path applies in dev too).

## Templates

`lib/templates.ts` scans the `Templates/` folder for `.html` files and lists them on `/templates`. Drop a new template folder in there and it appears automatically.

## Footers and Stack your homepage

- `/templates` opens with the homepage builder ("Make it yours"). Pills (`components/TemplatePills.tsx`) link it to `/navbars`, `/footers`, `/transitions` and `/features`. The old `/stack` address redirects here.
- `/build` (`components/build/`): Build your site, a step-by-step builder (start from a signature build or from scratch, then business, name and media, colours with live WCAG contrast checks, type, nav bar, hero, features, page changes, footer, extras, and an order with starting prices). `Preview.tsx` draws their site from their picks; "Watch it" opens the real demos from the gallery pages. Send goes to `/contact` with `?plan`, `?for` and `?note`. Uploaded files never leave the browser.
- `/navbars` (`components/navs/`): three live nav bars in the same gallery as `/features` (Replay, Try it yourself, Open full size): Storefront nav (with Make it yours, using `templateLooks`), Island nav and Full-screen menu, plus a "Built to convert" group in `ConvertNavDemos.tsx` (Smart sticky nav, Thumb bar, Search-first nav) based on sticky-header, thumb-zone and site-search research. Replays use `useGhostScript` in `components/features/pointer.ts`, a drawn pointer that sends real pointer events. The raw template from `Templates/` still opens at `/templates/nav-bar`.
- `/footers` (`components/footers/`): six interactive footers clients can test drive and pick.
- `/transitions` (`components/transitions/`): ten live section and page transitions (from a reference reel; Rise and reveal and Quick cover are reworked on Sam's own pages in `StudioPageDemos.tsx`), each a small made-up site in a card with Replay and Open full size. Section demos are scroll-linked; page demos play on click. Measurements are in the commit that added them.
- `/features` (`components/features/`): four small features copied from two reference reels, using my own projects: Cursor interactions (sticker cursor, hover list) and Media showcase (photo column, scatter entrance). Hero sections has the Live room (`HeroDemos.tsx`): named cursors at work on a homepage hero. Both galleries use `components/DemoGallery.tsx` for the cards, Replay, Try it yourself (any demo with a `tryHint`) and Open full size.
- The homepage builder (`components/stack/`): **Send this to Sam** posts the visitor's homepage, picks, note and photos to `/api/brief` in the portfolio project (Resend, like `/api/idea`), so it arrives in Sam's inbox with no email app. If that fails, it offers an email or the brief instead. Only works under sammackinley.com, because the studio is served there by a rewrite.
   `stack-app.js` is plain DOM code mounted by `StackBuilder.tsx` into the shell in `markup.ts`; its styles in `stack.css` are all scoped under `.sk`. Screenshots it uses live in `public/stack/`.
- `/landing-pages` (`components/landing/`): nine whole landing pages for made-up businesses (coffee, running, cars, flowers, lollies, horses, photography, stars, dogs), each at its own address (`/landing-pages/coffee` and so on) with real scrolling. The gallery and the "next one" links read the list in `pages.ts`; each page is one component plus one CSS module.
  - `scroll.ts` is the only scroll engine: `pin` (a tall section with something sticky in it), `pass` (a section going by), `tick` (every frame while awake) and `Film`, which plays a folder of numbered pictures from the scroll. Don't add another. With reduced motion nothing pins: each scene shows the moment given as its last argument.
  - `Shell.tsx` holds the page-to-page wipe (it lives in `app/landing-pages/layout.tsx` so it survives the change of page), the small bar at the bottom and the next-page block. `landing.css` hides the studio's own header and view picker while one of these pages is open.
  - Pictures are in `public/media/lp/<slug>/`: a plain name is the big file, `-s` or a leading `s` the small one. All were made with Nano Banana 3 through Higgsfield (27 December 2026), and the four clips (car, peony, horse, runner) from those pictures. The photography page's twelve prints are Sam's own photos.
  - `stars` (Unlit, 28 December 2026) follows six rules from a reel Sam sent: one number first, an eight-pixel grid, four text sizes, full-bleed pictures, layered glass, ambient light. **Keep every size in `unlit.module.css` a multiple of eight and use only its four text classes**; *Show me the grid* near the end lays the grid over the page. `sky.ts` draws the real sky (stars to magnitude 6.5, from 55 north, on 30 September 2027) and the big number is a true count of the stars that are up. The nights on offer are the real next new moons, worked out from today's date. The star data comes from d3-celestial (BSD licence, `STARS-LICENSE.txt` beside it: keep that file).
  - `dogs` (Fibber, 28 December 2026) follows four rules from a reel Sam sent: loud contrast, huge scale, no clutter, type that does the work. **Keep it to one product, one button per screen and the one typeface (Archivo, 62 to 125 wide, 100 to 900 heavy).** The dog is measured in ems: `front.webp`, a repeating `middle.webp` and `rear.webp` with a separate `tail.webp`, so adding a meal to `MEALS` in `Fibber.tsx` makes him longer. His pictures, the bag and the bowls are 3D renders (Blender), not photos or AI. The ingredient words are sized so each word's area matches its share, and grams a day come from the usual 1.6 x 70 x kg^0.75 sum. The before and after at the end uses this page's own poster, so retake the poster after changing the top of the page.
  - `poster.webp`, `poster-s.webp` and `preview.mp4` are photos and films of the real page. If a page's first screen changes, take them again or the wipe will show a join.
- The site footer (`components/Footer.tsx`, `components/site-footer.css`) is the curtain: the page lifts to show a wall of client sites, then the footer card slides up. On `/templates` it also shows the visitor's stacked homepage and sends it with the brief. Studio hours in the footer are weekdays 9 to 6, Spain time.

## Prices, currency and the shout-out offer

- Prices are stored in euros. `lib/money.ts` turns them into pounds at a fixed guide rate (`GBP_PER_EUR`, 0.834), rounded to the nearest £10 (nearest £1 under £50). The visitor's choice is kept in `localStorage` (`sm-currency`); on UK time the site starts in pounds. Use `<Money eur>`, `<MoneyLabel text>` and `<CurrencySwitch>` from `components/Money.tsx` for any new price. The `/contact` brief stays in euros and adds "(about £…)" when pounds are chosen.
- **Launch partners** (`offer` in `content.ts`, `components/LaunchPartners.tsx`): a two-way launch. The client shares one honest, clearly labelled post about how their site came together, Sam features their business on his site and socials, and the client pays half: half off a one-off build, or 50% off the Partner fee for the first 12 months. Two posts per project: one at launch, one six months later. It sits under the plans in both views, prices show the struck-through full price next to the half (`HalfPrice`), and `/build` has a toggle in the order. The rules follow UK ASA/CMA guidance on incentivised posts: label it as an ad, say what you really think, and never for Google or Trustpilot reviews.

## Build your site (`/build`) extras

- Pages step: visitors pick their inner pages (Services, About, Team, Gallery, Reviews, FAQ, Shop, News; Contact is always on). More than five links fold into a "More" menu.
- Hero: three more heroes from the galleries (Photo burst, Photo column, Service list), and an optional star rating and reviews badge by the buttons that opens the reviews.
- Footers: Watch it mounts the real footer from `/footers` (`createStage`/`mountInto`) with the visitor's name.
- Features that sell (also on /features): Review wall, Instant quote, Gift voucher, Find us and Chat button (`components/features/ClientDemos.tsx`). Photos are copied from Sam's other projects into `public/media/`; the businesses and reviewers in the demos are made up.
- Every option step ends with **Something else?**, a free-text box for their own font, feature, page or idea (`OTHER` in `Builder.tsx`). Notes show on the receipt and go in the brief note (trimmed to fit 600 characters; Copy my build has them all). Pick and mix has the same box.
- Partner is one monthly fee with nothing on top: the order shows the CMS and admin login as Included.
- Undo and redo (buttons, or Ctrl/⌘+Z and Shift+Ctrl/⌘+Z), and Save plus Compare: up to four saved versions side by side, each a working preview.

## Two views: Calm and Playful

Visitors choose how to see the site. **Playful** is the original (moving demos, the chat, the pick-and-mix plans). **Calm** is the same studio said quietly: one scrolling page with the work as image rails, reviews, three plans, the process, about and FAQ (`components/calm/`).

- The choice is the `studio_view` cookie (`lib/view.ts`), read on the server (`lib/view-server.ts`), so the right view renders first time. `DEFAULT_VIEW` is what a new visitor sees.
- One glass **view dock** in the bottom-left corner does the choosing in both views (`ViewDock` in `components/ViewSwitch.tsx`). On a first visit it opens with the question; after that it's a two-way switch with a sliding thumb. It leans and catches the light as the pointer comes near (not on touch or with reduced motion).
- Switching uses the View Transitions API: the new view rises over the old, which sinks back and dims (`html[data-vt="rise"]` in `globals.css`). Without support, or with reduced motion, the page fades.
- `?view=calm` or `?view=playful` on any URL opens that view and remembers it (`proxy.ts`).
- Playful uses Mushroom, Ink & Plum (tokens in `app/globals.css`: mushroom page, soft-black ink, dusky plum accent, rose and moss highlights). The old `--color-violet-*` and `--color-lime-400` names are kept but hold the new colours.
- Calm uses paper, ink, mist and lime, with Sam's New York photo darkened to about 20% under a deep plum-maroon tint behind the hero, scrolling at 40% speed, Satoshi, Inter and Instrument Serif. The tool pages (templates, nav bars, footers) keep their tools and take the Calm header, footer and page titles. The `/contact` brief keeps its own look in both views.
- A third view later means one more entry in `VIEWS`, plus its header, footer and home page.

## Deployment

Deployed on Vercel as the `sam-mackinley-studio` project with root directory `studio`. Pushing to `main` deploys automatically.

## Review wall and Find us (Dec 2026)

- Review wall (`components/features/ClientDemos.tsx`, builder `ReviewWall` in `components/build/Preview.tsx`): one summary bar (score, stars, how the ratings split, who left them, % who'd book again, Book and Write a review), filters including "With photos", and three columns drifting at different speeds that pause on hover. Each card picks out its key sentence with `<mark>`.
- Find us uses `components/features/CityMap.tsx`: a small seeded city (streets, a main avenue, bike lanes, a park with paths, a river with three bridges). Routes are found along the streets per mode (walking can cut through the park, cars prefer the main roads), the camera eases to fit the route, then the line draws along the streets with a puck at its tip and the time appears. `minutesTo()` gives the same minutes the map draws.

## Basket nav, Letterbox footer and Swipe back (Dec 2026)

- Basket nav (`components/navs/BasketNavDemo.tsx`, builder `BasketNav` in `Preview.tsx`, id `basket`): the added item's own photo arcs into the basket (two wrappers, two easings), the basket nudges, count and total tick up, the button says Added, and a short note offers the basket. The basket opens a mini basket with steppers and the pick-up time.
- Letterbox footer (`components/footers/demos.ts`, id `letterbox`; builder footer of the same id): the footer is a painted front door with a brass letterbox. One email field with a clear reason to join; on Join the address folds into a letter that drops through the slot, the flap claps and the count goes up by one.
- Swipe back (`components/transitions/StackDemo.tsx`, builder motion `swipe`): pages push in from the right while the last page parallaxes 30% left and dims. Drag right from anywhere to go back; past a third, or a flick, commits. The back button is named after the page it returns to. In the builder the visited pages are kept, so a drag goes back to the last one.

## Heroes page and more parts (Dec 2026)

- `/heroes` (`components/heroes/`): a new gallery for hero sections. Heroes that sell: Café (arch photo, floating bakes on pointer parallax, turning stamp, ticker, "ready in 6 min" button), Wipe-clean (a grimy window on a canvas that the pointer squeegees clean over the view, with a two-tap price card) and Story (full-screen trips with Ken Burns push-in, story progress bars, next departure and spots left by the Book button). Live room moved here from /features. In the builder they are `archhero`, `wipehero` and `storyhero`, made generic with the visitor's photos and services.
- Navs (`components/navs/MoreNavDemos2.tsx`): Wordmark (masthead name that scales into the bar on scroll; builder `wordmark` adds `mainMast` padding) and Call-back (number plus now or later right in the bar, then a countdown ring; builder `callback`).
- Footers (`components/footers/demos.ts`): Postcard (drops in and turns over to a handwritten note, stamp and postmark) and Photo wall (photos dealt in like prints, double-tap for a heart). Builder ids `postcard` and `insta`.
- Transitions (`components/transitions/TurnDemos.tsx`): Page turn (a menu book; the leaf turns in 3D with light and a cast shadow; drag a corner) and Blinds (slats tilt shut and open onto the next page). Builder motions `pageturn` and `blinds`.
- Features (`components/features/MoreClientDemos.tsx`): Menu with filters (diet and leave-out allergens; rows fold with the grid-rows trick) and Class timetable (spots as seats, "only 2 left", waitlist). Builder ids `menu` and `classes`.
- The ghost pointer (`features/pointer.ts`) has `down()` and `up()` for drags.

## Contact pages and two more of each (Dec 2026)

- `/contact-pages` (`components/contacts/`): five contact pages, Chat (one question at a time), Pick a reason (tiles, then a short form with its own reply time), Book a call (day and time, then a ticket), Map and hours (CityMap route, open now, big call/WhatsApp/email) and Write a letter (fill-the-gaps letter that folds into an envelope). In the builder they are the "Your contact page" choice in the Pages step (`b.contact`, default `classic`), rendered by `ContactPage` in `Preview.tsx`; peeks use ids `contact-<id>`.
- Navs (`navs/MoreNavDemos3.tsx`): Dock (icons swell by pointer distance) and Push-aside (the page slides aside and tilts; in the builder it transforms the scroller). Builder ids `dock`, `push`.
- Footers: Opening hours dial (`hours`, today's hours as an arc with a live hand) and Neon sign (`neon`).
- Transitions (`transitions/LensDemos.tsx`): Aperture (eight blades, `aperture`) and Zoom through (`zoom`, scales from the click point).
- Features (`features/MoreClientDemos2.tsx`): Answers as you type (`faq`) and Loyalty card (`loyalty`).
- Heroes: Do we cover you? (`checkhero`, town check and count-ups) and Book direct (`stayhero`, dates, guests and a live price).

## Contact page redo and two more of each (Dec 2026)

- Chat, Pick a reason, Book a call and Map and hours (`components/contacts`) were rebuilt on the letter's layout: a wide photo or map with a floating card and larger type. Answers as you type (`MoreClientDemos2`) is now a help-centre layout with a photo band, a big search, popular chips and a WhatsApp pill.
- New contact pages: WhatsApp first (topic chips write the message) and One big question (keyword hints, then the email field).
- Navs: Sticky book bar and Command menu (`navs/MoreNavDemos4.tsx`). Footers: Big marquee and Corkboard (`footers/demos.ts`). Transitions: Brush stroke and Lift doors (`transitions/PaintDemos.tsx`). Features: Pricing plans and Project gallery (`features/MoreClientDemos3.tsx`). Heroes: Tonight (restaurant) and Film strip (photographer).
- Every one is in Build your site too: ids `bookbar`, `command`, `marquee`, `corkboard`, `brush`, `doors`, `pricing`, `projects`, `tonighthero`, `striphero`, and contact pages `whatsapp`, `question`.

## Photography heroes (Dec 2026)

- Four heroes in `components/heroes/PhotoHeroDemos.tsx` (group "photo" on /heroes): Deep field (CSS 3D endless photo space, wheel flies only in the full-size view), Sticker book (drag or tap stickers into numbered spaces), Flying postcards (cards fly in along drawn routes, click to flip) and Look through the camera (turntable of SVG cameras, zoom into the lens or screen, shutter winds on).
- Darkroom (added later): a print develops in a red-lit tray as you move over it or press and hold (SVG turbulence wobble), then hangs on a line; click a print to open it. Deep field clicks now count a short press that barely moved, and the field stops drifting while you hover a photo.
- Photos are Sam's own travel shots: `public/media/ph-*.webp` (1400 px) and `ph-*-s.webp` (540 px thumbnails).

## Ten-times rebuilds (Dec 2026)

One part per category rebuilt in `components/tenx/` (footer in `footers/demos.ts`, id `stairs`), each reviewed against the old one before shipping:
- Announcement bar (`AnnounceX`): live messages (bake countdown, stock, delivery threshold, seats), actions done inside the bar, rolling letters, pause on hover, fold-away with a bell.
- Terraces footer (was Staircase): dry-stone vine terraces built on scroll, links on the walls, sunset with scroll, river, harvest-letter sign-up.
- Pixel dissolve (`PixelX`): photo-coloured tiles lift and land as the next photo, scrubbed by scroll and reversible.
- Instant quote (`QuoteX`): draw the job on a garden plan; size, soil, skips, days and price follow; books the site visit.
- Wipe-clean hero (`WindowX`): squeegee on a dirty four-pane window, drips, sparkles per pane, price card.
- Pick a reason (`ReasonX`): tailored forms per reason, self-answering questions, what-happens-next timeline.
Builder peeks point at the new versions; the builder's own preview versions are unchanged.

## Parts built with design tools (Dec 2026)

One more of each part, in `components/toolparts/`, each built on a tool from
Sam's list. Interface Lineage (interfacelineage.com) supplied the interaction
patterns; Open Foundry (open-foundry.com) supplied the typefaces, which load
from `@fontsource` packages (all OFL).

- **Nav: Mega menu that waits** (`AimNav.tsx`, `aim.ts`). Safe Triangle
  pattern; Archivo. Builder: nav `aim`.
- **Footer: Find-anything footer** (`finder` in `footers/demos.ts`). Filter in
  Place plus See-Also; Young Serif. Builder: footer `finder`.
- **Transition: Zoom out to the overview** (`ZoomOverview.tsx`). Semantic
  Zoom; EB Garamond. Builder: motion `overview`.
- **Feature: Live order status** (`LiveTicker.tsx`). Live-Status Ticker plus
  Honest Progress; Young Serif. Builder: feature `ticker`.
- **Hero: Your invitation, live** (`PrintHero.tsx`). Live Preview; four Open
  Foundry faces. Not in the builder: it suits made-to-order products only.
- **Contact: Just tell us** (`SentenceContact.tsx`, `sentence.ts`).
  Interpretation Preview, Inline Validation and Grace-Window Undo. Builder:
  contact `sentence`.

Not used: LS Graphics (device mockups, nothing here needed one), design.how
(design systems for apps), Libraries.dev (border-beam was tried and removed:
decoration, not help) and Fonteditors.com (font editing, not needed).

## How it works (`/how-it-works`)

Six process sections in `components/howitworks/`, one gallery
(`HowGallery.tsx`) with its own pill: the dial (`DialDemo`), photo stack
(`PileDemo`, Sam's real stages from `process` in `content.ts`), spotlight,
sticky list, tilted cards and every message you'll get. All but the dial are
driven by the scroll of their own frame (`useScrollP` in `shared.ts`).

### The Christmas ones

Every example gallery has one Christmas piece, and they all live in `components/xmas/`:
stockings (nav), a snow globe (hero), a toy train (footer), gift wrap (transition), an
advent calendar (feature), a snowman (how it works), paper snowflakes (testimonials),
jumpers (about), crackers (pricing), a nutcracker (FAQs) and a gift tag (contact). Their
typefaces are in `components/xmas/fonts.ts`; the train uses the footers' own. To take one
down, delete its entry (`id: "christmas"`) and its `lead-christmas` group from that
gallery. The train is one line in `components/footers/demos.ts`. Counts in each gallery's
intro and page description need changing with it.

## Card interactions (`/card-interactions`)

Sixteen cards in `components/cards/`, one gallery (`CardGallery.tsx`), in the
seven groups from Sam's reference reel (@kopp's round-up of card hovers; the
ideas are from there, the designs, words and pictures are ours). `useDeck` in
`deck.tsx` decides which card's awake: a mouse by arriving, a finger by tapping, a
keyboard by landing on it. It sets a class and `--px`/`--py` (where the pointer
is), and each effect is CSS from there, so any of them can be lifted out on its
own. On a phone the first card wakes itself, to show how it's done. The toys in
`CubeDemo` are CSS 3D. Businesses are made up; photos are from `public/media`.

## FAQs (`/faqs`)

Sixteen FAQ sections in `components/faqs/`, one gallery (`FaqGallery.tsx`): sandbags
you drop from a balloon (`BalloonDemo`, sky in a shader), the parrot
(`ParrotDemo`, feathers in `parrot.ts`), small print that swells into plain
English (`SmallDemo`, wording in `clauses.ts`), the paper fortune teller
(`FortuneDemo`, folding worked out in `origami.ts`), a crossword
(`CrossDemo`), a dachshund who digs (`DogDemo`, him in `dog.ts` and the campsite
in `camp.ts`), ice lollies with the answer on the stick (`LollyDemo`, painting
and bites in `lolly.ts`), a toaster whose dial sets how long the answer is
(`ToastDemo`, `toast.ts`), an eye test (`EyeDemo`, no canvas: two copies of the
chart, one inside the lens), an 8 ball (`BallDemo`, shader in `ball.ts`), a lawn
with the answer mown into it (`MowDemo`, grass and mower in `lawn.ts`), fridge
magnets that spell every answer out of one set (`FridgeDemo`, `magnets.ts`), a
funfair strength tester (`StrikerDemo`, `fair.ts`), a sardine tin whose lid rolls
back (`TinDemo`, labels and fish in `tin.ts`) and a lighthouse whose beam finds
the answer in the fog (`LightDemo`, shader and headland in `lamp.ts`).
Businesses, questions and answers are made up. A group whose id starts with
`lead` gets one wide card.

## About and team (`/about-pages`)

Six about and team sections in `components/abouts/`, one gallery
(`AboutGallery.tsx`): two sisters whose faces make a bottle (`BetweenDemo`,
profiles in `faces.ts`), a firm's history in the rings of a tree (`RingsDemo`,
wood in a shader), the team by their coats (`CoatsDemo`, cloth and drawings in
`coats.ts`), the team by their lunches (`LunchDemo`, drawings in `lunch.ts`) and
a life in cross-stitch (`SamplerDemo`, patterns in `sampler.ts`). Businesses and
people are made up.

## Pricing (`/pricing-sections`)

Six pricing sections in `components/pricing/`, one gallery
(`PricingGallery.tsx`): a hairdresser who charges by length (`HairDemo`, strands
in `hair.ts`), a year of prices as hills (`YearDemo`, prices, shader and drawings
in `year.ts`: change the prices in `BUMPS` and the hills follow), a chocolate bar
you snap to see where the money goes (`ChocDemo`, breaks and shader in
`choc.ts`), laundry on a scale (`LaundryDemo`, cloth in `laundry.ts`) and a dog
walker (`PackDemo`, dogs in `pack.ts`). Businesses and prices are made up.

## Logo

`components/Logo.tsx` draws "Sam." with a cursor cut out of the a, in the colour of the text around it. The icon is that a on its own: `app/icon.svg` for tabs (it turns light in a dark browser), `app/apple-icon.png` for phones. Files to send people, still and animated, are in `/brand` at the top of the repo.

How it moves is in `components/logo.css`, and the portfolio's `index.html` has the same rules, so change both.

- **In full** (about two seconds): once per visit, on whichever page comes first. A small script in the head (`LogoScript.tsx`, and the same one in `index.html`) decides before the page is painted and leaves a note in `sessionStorage` (`sm-logo`) that both sites share. The Playful footer's big logo also plays in full when it scrolls into view.
- **Tap** (half a second): on every page after that, and when somebody points at the logo.
- Nothing moves for visitors who ask for less motion. `--logo-cursor` sets the colour of the cursor while it plays.

## Interface details

Small shared behaviours in `components/details/`. Each has a still version for reduced motion.

| Detail | Where it's used |
| --- | --- |
| `Roll`: digits turn to the new price | Plans, hours, receipt, launch partners, Build your site total |
| `Glide`: the highlight slides between choices | Currency, plan tabs, page counts, process, device pickers, builder steps, example categories |
| `HoldButton` / `bindHold`: hold to delete | Start over and removing a saved version in the builder, Start again on Your homepage. A plain click from a screen reader asks once more instead |
| `growFrom`, `shrinkTo`, `stageBehind` | Full-size examples, footer test drives and templates open out of their card while the page steps back |
| `SwapIcon`, `Tick`, `Beat` | Copy, Save, Play; ticks that draw; counts that beat when they change |
| `collapse`, `shake` | Removed files and versions close their gap; the field that needs fixing shakes |
| `data-tip="..."` on any element | Tooltip: the first waits a moment, the next ones don't. Use it instead of `title` |

The Calm/Playful switch spreads from the button that was pressed (`html[data-vt="wipe"]` in `globals.css`).
