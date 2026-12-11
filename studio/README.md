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

- `/templates` opens with the homepage builder ("Make it yours"). Pills (`components/TemplatePills.tsx`) link it to `/navbars`, `/footers` and `/transitions`. The old `/stack` address redirects here.
- `/navbars` (`components/TemplateLibrary.tsx`): the nav bar templates from `Templates/`, with a name box and looks to re-skin them.
- `/footers` (`components/footers/`): six interactive footers clients can test drive and pick.
- `/transitions` (`components/transitions/`): eight live section and page transitions (copied from a reference reel), each a small made-up site in a card with Replay and Open full size. Section demos are scroll-linked; page demos play on click. Measurements are in the commit that added them.
- The homepage builder (`components/stack/`): **Send this to Sam** posts the visitor's homepage, picks, note and photos to `/api/brief` in the portfolio project (Resend, like `/api/idea`), so it arrives in Sam's inbox with no email app. If that fails, it offers an email or the brief instead. Only works under sammackinley.com, because the studio is served there by a rewrite.
   `stack-app.js` is plain DOM code mounted by `StackBuilder.tsx` into the shell in `markup.ts`; its styles in `stack.css` are all scoped under `.sk`. Screenshots it uses live in `public/stack/`.
- The site footer (`components/Footer.tsx`, `components/site-footer.css`) is the curtain: the page lifts to show a wall of client sites, then the footer card slides up. On `/templates` it also shows the visitor's stacked homepage and sends it with the brief. Studio hours in the footer are weekdays 9 to 6, Spain time.

## Two views: Calm and Playful

Visitors choose how to see the site. **Playful** is the original (moving demos, the chat, the pick-and-mix plans). **Calm** is the same studio said quietly: one scrolling page with the work as image rails, reviews, three plans, the process, about and FAQ (`components/calm/`).

- The choice is the `studio_view` cookie (`lib/view.ts`), read on the server (`lib/view-server.ts`), so the right view renders first time. `DEFAULT_VIEW` is what a new visitor sees.
- First visit: a small card asks which they'd like (`ViewChooser`). After that, the **View** switch sits in the Calm header and footer and in the Playful menu.
- `?view=calm` or `?view=playful` on any URL opens that view and remembers it (`proxy.ts`).
- Calm uses Sam's own colours (paper, ink, lilac, lime), Satoshi, Inter and Instrument Serif. The tool pages (templates, nav bars, footers) keep their tools and take the Calm header, footer and page titles. The `/contact` brief keeps its own look in both views.
- A third view later means one more entry in `VIEWS`, plus its header, footer and home page.

## Deployment

Deployed on Vercel as the `sam-mackinley-studio` project with root directory `studio`. Pushing to `main` deploys automatically.
