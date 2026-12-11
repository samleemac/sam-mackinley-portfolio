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
- `/transitions` (`components/transitions/`): eight live section and page transitions (from a reference reel; Rise and reveal and Quick cover are reworked on Sam's own pages in `StudioPageDemos.tsx`), each a small made-up site in a card with Replay and Open full size. Section demos are scroll-linked; page demos play on click. Measurements are in the commit that added them.
- `/features` (`components/features/`): four small features copied from two reference reels, using my own projects: Cursor interactions (sticker cursor, hover list) and Media showcase (photo column, scatter entrance). Hero sections has the Live room (`HeroDemos.tsx`): named cursors at work on a homepage hero. Both galleries use `components/DemoGallery.tsx` for the cards, Replay, Try it yourself (any demo with a `tryHint`) and Open full size.
- The homepage builder (`components/stack/`): **Send this to Sam** posts the visitor's homepage, picks, note and photos to `/api/brief` in the portfolio project (Resend, like `/api/idea`), so it arrives in Sam's inbox with no email app. If that fails, it offers an email or the brief instead. Only works under sammackinley.com, because the studio is served there by a rewrite.
   `stack-app.js` is plain DOM code mounted by `StackBuilder.tsx` into the shell in `markup.ts`; its styles in `stack.css` are all scoped under `.sk`. Screenshots it uses live in `public/stack/`.
- The site footer (`components/Footer.tsx`, `components/site-footer.css`) is the curtain: the page lifts to show a wall of client sites, then the footer card slides up. On `/templates` it also shows the visitor's stacked homepage and sends it with the brief. Studio hours in the footer are weekdays 9 to 6, Spain time.

## Two views: Calm and Playful

Visitors choose how to see the site. **Playful** is the original (moving demos, the chat, the pick-and-mix plans). **Calm** is the same studio said quietly: one scrolling page with the work as image rails, reviews, three plans, the process, about and FAQ (`components/calm/`).

- The choice is the `studio_view` cookie (`lib/view.ts`), read on the server (`lib/view-server.ts`), so the right view renders first time. `DEFAULT_VIEW` is what a new visitor sees.
- One glass **view dock** in the bottom-left corner does the choosing in both views (`ViewDock` in `components/ViewSwitch.tsx`). On a first visit it opens with the question; after that it's a two-way switch with a sliding thumb. It leans and catches the light as the pointer comes near (not on touch or with reduced motion).
- Switching uses the View Transitions API: the new view rises over the old, which sinks back and dims (`html[data-vt="rise"]` in `globals.css`). Without support, or with reduced motion, the page fades.
- `?view=calm` or `?view=playful` on any URL opens that view and remembers it (`proxy.ts`).
- Calm uses paper, ink, mist and lime, with Sam's New York photo darkened to about 20% under a deep plum-maroon tint behind the hero, scrolling at 40% speed, Satoshi, Inter and Instrument Serif. The tool pages (templates, nav bars, footers) keep their tools and take the Calm header, footer and page titles. The `/contact` brief keeps its own look in both views.
- A third view later means one more entry in `VIEWS`, plus its header, footer and home page.

## Deployment

Deployed on Vercel as the `sam-mackinley-studio` project with root directory `studio`. Pushing to `main` deploys automatically.
