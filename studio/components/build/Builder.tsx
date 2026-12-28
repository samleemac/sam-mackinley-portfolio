"use client";

/* eslint-disable @next/next/no-img-element -- the visitor's own photos, from their device */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Bookmark, Check, Columns2, Copy, Dices, Eye, Lock, Monitor, Moon, Play, Redo2, RotateCcw, Smartphone, Sun, Tablet, Trash2, Undo2, Upload, Wand2, X } from "lucide-react";
import { cx } from "@/lib/cx";
import { brief, offer, pricing } from "@/content";
import { useCurrency } from "@/lib/money";
import { CurrencySwitch } from "@/components/Money";
import { HalfPrice } from "@/components/LaunchPartners";
import { FOOTERS as GALLERY_FOOTERS } from "@/components/footers/demos";
import { createStage, mountInto } from "@/components/footers/engine";
import type { DemoProps } from "@/components/DemoGallery";
import { FullMenuDemo, IslandNavDemo, StorefrontNavDemo } from "@/components/navs/NavDemos";
import { SearchNavDemo, SmartStickyDemo, ThumbBarDemo } from "@/components/navs/ConvertNavDemos";
import { HoverListDemo, StickerDemo } from "@/components/features/CursorDemos";
import { PhotoColumnDemo, ScatterDemo } from "@/components/features/MediaDemos";
import { LiveRoomDemo } from "@/components/features/HeroDemos";
import { CoverDemo, RevealDemo } from "@/components/transitions/StudioPageDemos";
import {
  BLANK,
  EXTRAS,
  FEATURES,
  FOOTERS,
  CONTACTS,
  HEROES,
  MOTIONS,
  NAVS,
  PAGE_OPTIONS,
  PALETTES,
  SIGNATURES,
  STEPS,
  TRADES,
  TYPE,
  contrast,
  customTokens,
  fixAccent,
  onColour,
  type Build,
  type Part,
  type StepId,
  type Tokens,
} from "./data";
import { Preview, type Media } from "./Preview";
import { logoColours } from "./logoColours";
import { Beat, Glide, HoldButton, Roll, SwapIcon, Tick } from "@/components/details";
import { collapse, stageBehind } from "@/components/details/motion";
import { pressPoint } from "@/components/details/press";
import s from "./builder.module.css";
import { NextSlotDemo } from "@/components/navs/NextSlotDemo";
import { OpenNowDemo, PictureMenuDemo, YouAreHereDemo } from "@/components/navs/MoreNavDemos";
import { BeforeAfterDemo } from "@/components/features/BeforeAfterDemo";
import { ChatDemo, FindUsDemo, ReviewWallDemo, VoucherDemo } from "@/components/features/ClientDemos";
import { ExpandDemo } from "@/components/transitions/ExpandDemo";
import { StackDemo } from "@/components/transitions/StackDemo";
import { BasketNavDemo } from "@/components/navs/BasketNavDemo";
import { CallbackNavDemo, WordmarkNavDemo } from "@/components/navs/MoreNavDemos2";
import { BlindsDemo, PageTurnDemo } from "@/components/transitions/TurnDemos";
import { ClassesDemo, MenuDemo } from "@/components/features/MoreClientDemos";
import { CafeHeroDemo, GroundHeroDemo, StayHeroDemo, StripHeroDemo, TonightHeroDemo, TripsHeroDemo } from "@/components/heroes/HeroDemos";
import { DockNavDemo, PushNavDemo } from "@/components/navs/MoreNavDemos3";
import { ApertureDemo, ZoomThroughDemo } from "@/components/transitions/LensDemos";
import { FaqDemo, LoyaltyDemo } from "@/components/features/MoreClientDemos2";
import { CallContactDemo, ChatContactDemo, MapContactDemo, QuestionContactDemo, WhatsAppContactDemo } from "@/components/contacts/ContactDemos";
import { LetterContactDemo } from "@/components/contacts/LetterDemo";
import { CommandNavDemo, StickyBookDemo } from "@/components/navs/MoreNavDemos4";
import { BrushDemo, DoorsDemo } from "@/components/transitions/PaintDemos";
import { ProjectsDemo } from "@/components/features/MoreClientDemos3";
import { PricingDemo } from "@/components/features/PricingDemo";

const STORE = "sm-build-v1";

// The real demos from the gallery pages, to watch before picking.
import { AnnounceXDemo } from "@/components/tenx/AnnounceX";
import { QuoteXDemo } from "@/components/tenx/QuoteX";
import { WindowXDemo } from "@/components/tenx/WindowX";
import { ReasonXDemo } from "@/components/tenx/ReasonX";
import { AimNavDemo } from "@/components/toolparts/AimNav";
import { LiveTickerDemo } from "@/components/toolparts/LiveTicker";
import { ZoomOverviewDemo } from "@/components/toolparts/ZoomOverview";
import { SentenceContactDemo } from "@/components/toolparts/SentenceContact";
import "@fontsource/young-serif/latin-400.css";

const PEEKS: Record<string, ComponentType<DemoProps>> = {
  storefront: StorefrontNavDemo,
  island: IslandNavDemo,
  fullmenu: FullMenuDemo,
  sticky: SmartStickyDemo,
  thumb: ThumbBarDemo,
  search: SearchNavDemo,
  hoverlist: HoverListDemo,
  sticker: StickerDemo,
  photocolumn: PhotoColumnDemo,
  scatter: ScatterDemo,
  liveroom: LiveRoomDemo,
  scatterhero: ScatterDemo,
  columnhero: PhotoColumnDemo,
  listhero: HoverListDemo,
  rise: RevealDemo,
  cover: CoverDemo,
  expand: ExpandDemo,
  swipe: StackDemo,
  basket: BasketNavDemo,
  wordmark: WordmarkNavDemo,
  callback: CallbackNavDemo,
  pageturn: PageTurnDemo,
  blinds: BlindsDemo,
  menu: MenuDemo,
  classes: ClassesDemo,
  archhero: CafeHeroDemo,
  wipehero: WindowXDemo,
  storyhero: TripsHeroDemo,
  checkhero: GroundHeroDemo,
  stayhero: StayHeroDemo,
  dock: DockNavDemo,
  push: PushNavDemo,
  aperture: ApertureDemo,
  zoom: ZoomThroughDemo,
  faq: FaqDemo,
  loyalty: LoyaltyDemo,
  "contact-chat": ChatContactDemo,
  "contact-reasons": ReasonXDemo,
  "contact-call": CallContactDemo,
  "contact-map": MapContactDemo,
  "contact-letter": LetterContactDemo,
  "contact-whatsapp": WhatsAppContactDemo,
  "contact-question": QuestionContactDemo,
  bookbar: StickyBookDemo,
  command: CommandNavDemo,
  aim: AimNavDemo,
  ticker: LiveTickerDemo,
  overview: ZoomOverviewDemo,
  "contact-sentence": SentenceContactDemo,
  brush: BrushDemo,
  doors: DoorsDemo,
  pricing: PricingDemo,
  projects: ProjectsDemo,
  tonighthero: TonightHeroDemo,
  striphero: StripHeroDemo,
  picture: PictureMenuDemo,
  opennow: OpenNowDemo,
  youarehere: YouAreHereDemo,
  nextslot: NextSlotDemo,
  announce: AnnounceXDemo,
  beforeafter: BeforeAfterDemo,
  reviewwall: ReviewWallDemo,
  quote: QuoteXDemo,
  voucher: VoucherDemo,
  findus: FindUsDemo,
  chat: ChatDemo,
};

// Which part of the site each step is about, so the preview can point at it.
const FOCUS: Partial<Record<StepId, string>> = { nav: "nav", pages: "nav", hero: "hero", features: "features", footer: "footer", extras: "extras" };

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

function tokensFor(b: Build): Tokens {
  if (b.custom.on) return customTokens(b.custom.accent, b.custom.base);
  const pal = PALETTES.find((x) => x.id === b.palette) ?? PALETTES[0];
  return b.dark ? pal.dark : pal.light;
}

/* ------------------------------------------------------------------ */

function Check4({ label, ratio, need }: { label: string; ratio: number; need: number }) {
  const ok = ratio >= need;
  return (
    <li className={ok ? s.pass : s.fail}>
      <span>{label}</span>
      <b>{ratio.toFixed(1)}:1</b>
      <em>{ok ? "Pass" : `Needs ${need}:1`}</em>
    </li>
  );
}

function Swatch({ t }: { t: Tokens }) {
  return (
    <span className={s.swatch} aria-hidden="true">
      <i style={{ background: t.bg, flex: 6 }} />
      <i style={{ background: t.ink, flex: 3 }} />
      <i style={{ background: t.accent, flex: 1 }} />
    </span>
  );
}

/** One of the real footers from /footers, running full size with their name on it. */
function FooterLive({ id, brand }: { id: string; brand: string }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current;
    const footer = GALLERY_FOOTERS.find((f) => f.id === id);
    if (!el || !footer) return;
    const stage = createStage(el, "live");
    mountInto(stage, footer, brand, 0);
    return () => stage.dispose();
  }, [id, brand]);
  return <div ref={host} className={s.footerHost} />;
}

function Peek({ id, name, onClose, fontClass, footer, brand }: { id: string; name: string; onClose: () => void; fontClass?: string; footer?: boolean; brand: string }) {
  const [key, setKey] = useState(1);
  const Demo = footer ? null : PEEKS[id];
  const box = useRef<HTMLDivElement>(null);
  // Opens out of the Watch it button that was pressed; the page steps back.
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const from = pressPoint();
    const r = el.getBoundingClientRect();
    el.style.transformOrigin = `${from.x - r.left}px ${from.y - r.top}px`;
    return stageBehind();
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [onClose]);
  if (!Demo && !footer) return null;
  return createPortal(
    <div className={cx(s.peek, fontClass)} role="dialog" aria-modal="true" aria-label={`${name}, playing`} onClick={onClose}>
      <div ref={box} className={s.peekBox} onClick={(e) => e.stopPropagation()}>
        <div className={s.peekBar}>
          <b>{name}</b>
          <span>{footer ? "The original, with your name. Scroll to the bottom." : "Watch it, then have a go"}</span>
          <button type="button" onClick={() => setKey((k) => k + 1)}>
            <RotateCcw aria-hidden="true" /> Replay
          </button>
          <button type="button" className={s.peekClose} onClick={onClose} aria-label="Close">
            <X aria-hidden="true" />
          </button>
        </div>
        <div className={s.peekStage}>{footer ? <FooterLive key={key} id={id} brand={brand} /> : Demo ? <Demo key={key} playKey={key} full /> : null}</div>
      </div>
    </div>,
    document.body,
  );
}

function Options({
  parts,
  value,
  onPick,
  onPeek,
  multi,
  peekAll,
}: {
  parts: Part[];
  value: string | string[];
  onPick: (id: string) => void;
  onPeek: (p: Part) => void;
  multi?: boolean;
  peekAll?: boolean;
}) {
  return (
    <div className={s.opts}>
      {parts.map((p, i) => {
        const on = Array.isArray(value) ? value.includes(p.id) : value === p.id;
        return (
          <div key={p.id} className={cx(s.opt, on && s.on)} style={{ ["--i" as string]: i }}>
            <button type="button" className={s.optMain} aria-pressed={on} onClick={() => onPick(p.id)}>
              <span className={s.optTick} aria-hidden="true">
                {on ? <Check /> : multi ? "+" : ""}
              </span>
              <b>{p.name}</b>
              <span>{p.note}</span>
              {p.tags && (
                <span className={s.tags}>
                  {p.tags.map((t) => (
                    <i key={t}>{t}</i>
                  ))}
                </span>
              )}
            </button>
            {(peekAll || PEEKS[p.id]) && (
              <button type="button" className={s.peekBtn} onClick={() => onPeek(p)}>
                <Play aria-hidden="true" /> Watch it
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Drop({
  label,
  hint,
  accept,
  multiple,
  onFiles,
  children,
}: {
  label: string;
  hint: string;
  accept: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  children?: React.ReactNode;
}) {
  const [over, setOver] = useState(false);
  return (
    <div
      className={cx(s.drop, over && s.dropOver)}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        onFiles(Array.from(e.dataTransfer.files));
      }}
    >
      <label className={s.dropLabel}>
        <Upload aria-hidden="true" />
        <b>{label}</b>
        <span>{hint}</span>
        <input type="file" accept={accept} multiple={multiple} onChange={(e) => onFiles(Array.from(e.target.files ?? []))} />
      </label>
      {children}
    </div>
  );
}

/** Every choice is a starting point: what each step's "Something else?" box asks for. */
const OTHER: Partial<Record<StepId, { label: string; hint: string }>> = {
  trade: { label: "What you do", hint: "Not listed? Tell me what your business does." },
  colour: { label: "Colours", hint: "Your brand colours, a hex code, or a site whose colours you love." },
  type: { label: "Fonts", hint: "A font you already use or love, like the one on your logo." },
  nav: { label: "Nav bar", hint: "A menu you've seen somewhere else, or how you'd like it to work." },
  pages: { label: "Pages", hint: "Any other page: Events, Courses, Careers, a members' area..." },
  hero: { label: "Hero", hint: "Describe the first screen you picture, or link one you like." },
  features: { label: "Features", hint: "Anything else it should do: bookings, quizzes, a map, a calculator..." },
  motion: { label: "Motion", hint: "An effect you've seen on another site." },
  footer: { label: "Footer", hint: "What you'd like at the bottom: a newsletter, opening hours, a big sign-off..." },
  extras: { label: "Extras", hint: "Any other tool or service: shop, payments, a booking system you already use..." },
};

/** "Not seeing it? Add your own": a note that goes to Sam with the build. */
function Other({ label, hint, value, onChange }: { label: string; hint: string; value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(Boolean(value));
  return (
    <div className={cx(s.other, (open || value) && s.on)}>
      {!open && !value ? (
        <button type="button" className={s.otherBtn} onClick={() => setOpen(true)}>
          <span aria-hidden="true">+</span>
          <span>
            <b>Something else?</b> These are starting points, not limits. Add your own.
          </span>
        </button>
      ) : (
        <label className={s.otherField}>
          <span>
            <b>Something else? </b>
            {hint}
          </span>
          <textarea
            value={value}
            rows={2}
            maxLength={240}
            autoFocus={!value}
            placeholder={`Your own ${label.toLowerCase()}, in your words`}
            onChange={(e) => onChange(e.target.value)}
          />
          <small>{value ? "Saved with your build. Sam reads it when you send it." : "Sam reads this with your build."}</small>
        </label>
      )}
    </div>
  );
}

/** Saved versions side by side, each a working copy of the site. */
function Compare({
  current,
  versions,
  media,
  fontClass,
  onUse,
  onRemove,
  onRename,
  onClose,
}: {
  current: Build;
  versions: { id: number; name: string; b: Build }[];
  media: Media;
  fontClass?: string;
  onUse: (b: Build) => void;
  onRemove: (id: number) => void;
  onRename: (id: number, name: string) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [onClose]);
  const list = [{ id: 0, name: "Now", b: current }, ...versions];
  return createPortal(
    <div className={cx(s.compare, fontClass)} role="dialog" aria-modal="true" aria-label="Compare versions">
      <div className={s.compareBar}>
        <b>Compare versions</b>
        <span>Every one works: click around, then keep the one you like.</span>
        <button type="button" className={s.peekClose} onClick={onClose} aria-label="Close">
          <X aria-hidden="true" />
        </button>
      </div>
      <div className={s.compareGrid} style={{ ["--n" as string]: Math.min(list.length, 3) }}>
        {list.map((v) => {
          const tr = TRADES.find((t) => t.id === v.b.trade) ?? TRADES[0];
          const ty = TYPE.find((t) => t.id === v.b.type) ?? TYPE[0];
          return (
            <div key={v.id} className={s.compareCard} data-version={v.id}>
              <div className={s.compareHead}>
                {v.id ? (
                  <input value={v.name} maxLength={24} aria-label="Version name" onChange={(e) => onRename(v.id, e.target.value)} />
                ) : (
                  <b>Now</b>
                )}
                <span>
                  {NAVS.find((x) => x.id === v.b.nav)?.name} · {HEROES.find((x) => x.id === v.b.hero)?.name} · {ty.name}
                </span>
              </div>
              <div className={s.compareScreen}>
                <Preview b={v.b} tokens={tokensFor(v.b)} trade={tr} type={ty} media={media} device="desktop" focus={null} />
              </div>
              {v.id ? (
                <div className={s.compareActs}>
                  <button type="button" className={s.useBtn} onClick={() => onUse(v.b)}>
                    <Check aria-hidden="true" /> Use this one
                  </button>
                  <HoldButton
                    label
                    className={s.ghostBtn}
                    icon={<Trash2 aria-hidden="true" />}
                    rest={`Hold to remove ${v.name}`}
                    again={`Press again to remove ${v.name}`}
                    onDone={(btn) => collapse(btn.closest<HTMLElement>("[data-version]"), () => onRemove(v.id))}
                  />
                </div>
              ) : (
                <p className={s.small}>What you have now. Using a version replaces it, and Undo brings it back.</p>
              )}
            </div>
          );
        })}
      </div>
    </div>,
    document.body,
  );
}

/* ------------------------------------------------------------------ */

export function Builder({ fontClass }: { fontClass?: string }) {
  const [b, setBuild] = useState<Build>(BLANK);
  // Undo and redo: every change keeps the build before it. Quick changes in
  // a row (typing a name) count as one.
  const bRef = useRef(b);
  const past = useRef<Build[]>([]);
  const future = useRef<Build[]>([]);
  const lastPush = useRef(0);
  const [hist, setHist] = useState({ undo: 0, redo: 0 });
  const setB = useCallback((next: Build | ((x: Build) => Build), record = true) => {
    const cur = bRef.current;
    const n = typeof next === "function" ? next(cur) : next;
    if (n === cur) return;
    if (record) {
      const now = Date.now();
      if (now - lastPush.current > 700) {
        past.current.push(cur);
        if (past.current.length > 80) past.current.shift();
      }
      lastPush.current = now;
      future.current = [];
      setHist({ undo: past.current.length, redo: 0 });
    }
    bRef.current = n;
    setBuild(n);
  }, []);
  const undo = useCallback(() => {
    const prev = past.current.pop();
    if (!prev) return;
    future.current.push(bRef.current);
    bRef.current = prev;
    lastPush.current = 0;
    setBuild(prev);
    setHist({ undo: past.current.length, redo: future.current.length });
  }, []);
  const redo = useCallback(() => {
    const next = future.current.pop();
    if (!next) return;
    past.current.push(bRef.current);
    bRef.current = next;
    lastPush.current = 0;
    setBuild(next);
    setHist({ undo: past.current.length, redo: future.current.length });
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "z") return;
      e.preventDefault();
      if (e.shiftKey) redo();
      else undo();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  // Saved versions to compare side by side.
  const [versions, setVersions] = useState<{ id: number; name: string; b: Build }[]>([]);
  const [comparing, setComparing] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [seen, setSeen] = useState(0);
  const [media, setMedia] = useState<Media>({ logo: null, video: null, photos: [] });
  const [device, setDevice] = useState<"desktop" | "tablet" | "phone">("desktop");
  const [peek, setPeek] = useState<Part | null>(null);
  const [sheet, setSheet] = useState(false);
  const [copied, setCopied] = useState(false);
  const [order] = useState(() => 1000 + Math.floor(Math.random() * 9000));
  const loaded = useRef(false);
  const [logoCols, setLogoCols] = useState<string[]>([]);

  // Read the logo's colours on the device, only when there's a logo.
  useEffect(() => {
    let live = true;
    const url = media.logo;
    (url ? logoColours(url).catch(() => []) : Promise.resolve([] as string[])).then((cols) => {
      if (live) setLogoCols(cols);
    });
    return () => {
      live = false;
    };
  }, [media.logo]);

  /** Use one of the logo's colours, nudged if needed so text stays readable. */
  const applyLogoColour = (col: string) => {
    const baseTone = b.custom.on ? b.custom.base : b.dark ? "dark" : "light";
    const tuned = fixAccent(customTokens(col, baseTone));
    set({ custom: { on: true, accent: tuned, base: baseTone } });
  };

  const current = STEPS[step];
  const trade = TRADES.find((t) => t.id === b.trade) ?? TRADES[0];
  const type = TYPE.find((t) => t.id === b.type) ?? TYPE[0];
  const tokens = useMemo(() => tokensFor(b), [b]);
  const set = useCallback((patch: Partial<Build>) => setB((x) => ({ ...x, ...patch })), [setB]);

  // Pick up where they left off (not their files: those stay with the page).
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const raw = localStorage.getItem(STORE);
        if (raw) {
          const saved = JSON.parse(raw) as { b?: Partial<Build>; step?: number; seen?: number; versions?: { id: number; name: string; b: Build }[] };
          if (saved.b) setB({ ...BLANK, ...saved.b, custom: { ...BLANK.custom, ...(saved.b.custom ?? {}) }, rating: { ...BLANK.rating, ...(saved.b.rating ?? {}) }, other: { ...(saved.b.other ?? {}) } }, false);
          if (Array.isArray(saved.versions)) setVersions(saved.versions.slice(0, 4).map((v) => ({ ...v, b: { ...BLANK, ...v.b } })));
          if (typeof saved.step === "number") setStep(Math.min(STEPS.length - 1, saved.step));
          if (typeof saved.seen === "number") setSeen(saved.seen);
        }
      } catch {}
      loaded.current = true;
    }, 0);
    return () => window.clearTimeout(id);
  }, [setB]);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem(STORE, JSON.stringify({ b, step, seen, versions }));
    } catch {}
  }, [b, step, seen, versions]);

  // What the preview should show next: a whole area when a step opens,
  // or the exact part when something is picked.
  const [focus, setFocus] = useState<{ sec: string | null; part?: string; n: number }>({ sec: null, n: 0 });
  const show = useCallback((sec: string | null, part?: string) => setFocus((f) => ({ sec, part, n: f.n + 1 })), []);

  const goStep = useCallback(
    (i: number) => {
      const next = Math.max(0, Math.min(STEPS.length - 1, i));
      setDir(next >= step ? 1 : -1);
      setStep(next);
      setSeen((v) => Math.max(v, next));
      show(FOCUS[STEPS[next].id] ?? null);
      // Each step starts at the top, with the step rail in view.
      if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [step, show],
  );

  const toggle = (key: "features" | "extras", id: string) => {
    const adding = !b[key].includes(id);
    setB((x) => ({ ...x, [key]: x[key].includes(id) ? x[key].filter((v) => v !== id) : [...x[key], id] }));
    if (adding) show(key, id === "sticker" ? undefined : id === "editor" ? undefined : id);
  };

  const surprise = () => {
    const id = current.id;
    if (id === "start" || id === "order") {
      setB((x) => ({
        ...x,
        trade: pick(TRADES).id,
        palette: pick(PALETTES).id,
        dark: Math.random() < 0.3,
        custom: { ...x.custom, on: false },
        type: pick(TYPE).id,
        nav: pick(NAVS).id,
        hero: pick(HEROES).id,
        features: FEATURES.filter(() => Math.random() < 0.5).map((f) => f.id),
        motion: pick(MOTIONS).id,
        footer: pick(FOOTERS).id,
        extras: EXTRAS.filter(() => Math.random() < 0.3).map((e) => e.id),
      }));
      if (id === "start") goStep(1);
      return;
    }
    if (id === "trade") set({ trade: pick(TRADES).id });
    if (id === "colour") set({ palette: pick(PALETTES).id, dark: pick([true, false, false]), custom: { ...b.custom, on: false } });
    if (id === "type") set({ type: pick(TYPE).id });
    if (id === "nav") set({ nav: pick(NAVS).id });
    if (id === "hero") set({ hero: pick(HEROES).id });
    if (id === "features") set({ features: FEATURES.filter(() => Math.random() < 0.55).map((f) => f.id) });
    if (id === "motion") set({ motion: pick(MOTIONS).id });
    if (id === "footer") set({ footer: pick(FOOTERS).id });
    if (id === "extras") set({ extras: EXTRAS.filter(() => Math.random() < 0.35).map((e) => e.id) });
    if (id === "you") set({ name: pick(["Lumen & Co", "Northline", "Fold", "Stride Club", "Paper Moon", "Riverside"]) });
  };

  const addFiles = (kind: "logo" | "video" | "photos", files: File[]) => {
    setMedia((m) => {
      if (kind === "photos") {
        const urls = files.filter((f) => f.type.startsWith("image/")).slice(0, 8 - m.photos.length).map((f) => URL.createObjectURL(f));
        return { ...m, photos: [...m.photos, ...urls] };
      }
      const f = files.find((x) => x.type.startsWith(kind === "video" ? "video/" : "image/"));
      if (!f) return m;
      if (m[kind]) URL.revokeObjectURL(m[kind]!);
      return { ...m, [kind]: URL.createObjectURL(f) };
    });
    if (kind === "video" && b.hero !== "video" && b.hero !== "split") set({ hero: "video" });
  };

  const startOver = () => {
    setB(BLANK);
    media.photos.forEach((u) => URL.revokeObjectURL(u));
    if (media.logo) URL.revokeObjectURL(media.logo);
    if (media.video) URL.revokeObjectURL(media.video);
    setMedia({ logo: null, video: null, photos: [] });
    setSeen(0);
    goStep(0);
  };

  /* ---------- The order ---------- */

  const { money, label: moneyLabel, currency } = useCurrency();
  const at = (id: StepId) => STEPS.findIndex((x) => x.id === id);
  const pageNames = ["Home", ...PAGE_OPTIONS.filter((x) => x.id !== "contact" && b.pages.includes(x.id)).map((x) => x.name), "Contact"];

  const name = b.name.trim() || trade.name;
  const planOpt = brief.questions.plan.options.find((o) => o.id === b.plan) ?? brief.questions.plan.options[1];
  const needsCms = b.extras.some((id) => EXTRAS.find((e) => e.id === id)?.cms);
  const needsAdmin = b.extras.includes("editor");
  const cms = pricing.items.find((i) => i.id === "cms");
  const admin = pricing.items.find((i) => i.id === "admin");
  const hosting = pricing.items.find((i) => i.id === "hosting");
  const base = b.plan === "launch" ? 500 : b.plan === "site" ? 1200 : 0;
  const addOns = (needsCms ? cms?.price ?? 0 : 0) + (needsAdmin ? admin?.price ?? 0 : 0);
  const lab = (list: Part[], id: string) => list.find((x) => x.id === id)?.name ?? id;
  const palName = b.custom.on ? `Custom ${b.custom.accent}` : `${PALETTES.find((x) => x.id === b.palette)?.name}${b.dark ? " (dark)" : ""}`;

  const fullSummary = [
    `Built on /build: a ${trade.label.toLowerCase()} site for "${name}".`,
    b.shout ? offer.claimNote : "",
    `Colours: ${palName}. Type: ${type.name}.`,
    `Nav: ${lab(NAVS, b.nav)}. Pages: ${pageNames.join(", ")}. Hero: ${lab(HEROES, b.hero)}${b.rating.on ? " with stars" : ""}.`,
    b.features.length ? `Features: ${b.features.map((f) => lab(FEATURES, f)).join(", ")}.` : "",
    `Pages change with: ${lab(MOTIONS, b.motion)}. Footer: ${lab(FOOTERS, b.footer)}. Contact page: ${lab(CONTACTS, b.contact)}.`,
    b.extras.length ? `Extras: ${b.extras.map((e) => lab(EXTRAS, e)).join(", ")}.` : "",
    media.video || media.photos.length ? "I have my own video/photos to send." : "",
    ...Object.entries(OTHER)
      .filter(([id]) => b.other[id]?.trim())
      .map(([id, o]) => `${o!.label}, my own idea: ${b.other[id].trim()}`),
  ]
    .filter(Boolean)
    .join(" ");
  // The brief's note holds 600 characters; Copy my build has everything.
  const summary = fullSummary.length > 600 ? `${fullSummary.slice(0, 560).trimEnd()}… (more to follow)` : fullSummary;

  const sendHref = `/contact?${new URLSearchParams({
    ...(b.plan !== "unsure" ? { plan: b.plan } : {}),
    for: trade.brief,
    note: summary,
  }).toString()}`;

  /* ---------- Colour checks ---------- */

  const checks = [
    { label: "Body text", ratio: contrast(tokens.ink, tokens.bg), need: 4.5 },
    { label: "Small grey text", ratio: contrast(tokens.muted, tokens.bg), need: 4.5 },
    { label: "Button label", ratio: contrast(onColour(tokens.accent), tokens.accent), need: 4.5 },
    { label: "Accent against the page", ratio: contrast(tokens.accent, tokens.bg), need: 3 },
  ];
  const colourOk = checks.every((c) => c.ratio >= c.need);

  /* ---------- Step content ---------- */

  const body = (() => {
    switch (current.id) {
      case "start":
        return (
          <>
            <p className={s.lede}>
              Pick a signature build to start from, or build your own from scratch. You can change every layer as you go, and your site builds itself on the
              right.
            </p>
            <div className={s.sigs}>
              {SIGNATURES.map((sig, i) => {
                const pal = PALETTES.find((x) => x.id === sig.build.palette)!;
                return (
                  <button
                    key={sig.id}
                    type="button"
                    className={s.sig}
                    style={{ ["--i" as string]: i, ["--sa" as string]: pal.light.accent, ["--sb" as string]: pal.light.bg }}
                    onClick={() => {
                      setB({ ...BLANK, ...sig.build, name: b.name, tagline: b.tagline, custom: BLANK.custom, dark: sig.build.dark ?? false });
                      setSeen(STEPS.length - 2);
                      goStep(2);
                    }}
                  >
                    <Swatch t={sig.build.dark ? pal.dark : pal.light} />
                    <b>{sig.name}</b>
                    <small>{sig.for}</small>
                    <span>{sig.note}</span>
                    <em>Start with this →</em>
                  </button>
                );
              })}
              <button type="button" className={cx(s.sig, s.sigOwn)} style={{ ["--i" as string]: 4 }} onClick={() => goStep(1)}>
                <Wand2 aria-hidden="true" />
                <b>Build my own</b>
                <span>Every layer, your way, one step at a time.</span>
                <em>Let&rsquo;s go →</em>
              </button>
            </div>
          </>
        );
      case "trade":
        return (
          <div className={s.trades}>
            {TRADES.map((t, i) => (
              <button key={t.id} type="button" className={cx(s.trade, b.trade === t.id && s.on)} style={{ ["--i" as string]: i }} aria-pressed={b.trade === t.id} onClick={() => set({ trade: t.id })}>
                <b>{t.label}</b>
                <span>
                  e.g. {t.name}: {t.kick.toLowerCase()}
                </span>
              </button>
            ))}
          </div>
        );
      case "you":
        return (
          <div className={s.you}>
            <label className={s.field}>
              <span>Business name</span>
              <input value={b.name} maxLength={40} placeholder={trade.name} onChange={(e) => set({ name: e.target.value })} />
            </label>
            <label className={s.field}>
              <span>Your headline (optional)</span>
              <input value={b.tagline} maxLength={90} placeholder={trade.hero.join("")} onChange={(e) => set({ tagline: e.target.value })} />
            </label>
            <div className={s.drops}>
              <Drop label="Your logo" hint="PNG, JPG or SVG" accept="image/*" onFiles={(f) => addFiles("logo", f)}>
                {media.logo && (
                  <span className={s.thumbs}>
                    <span className={s.thumb}>
                      <img src={media.logo} alt="Your logo" />
                      <button type="button" aria-label="Remove logo" onClick={(e) => collapse(e.currentTarget.parentElement, () => setMedia((m) => ({ ...m, logo: null })))}>
                        <X />
                      </button>
                    </span>
                  </span>
                )}
              </Drop>
              <Drop label="Your video" hint="A short clip for the top of your page" accept="video/*" onFiles={(f) => addFiles("video", f)}>
                {media.video && (
                  <span className={s.thumbs}>
                    <span className={s.thumb}>
                      <video src={media.video} muted autoPlay loop playsInline />
                      <button type="button" aria-label="Remove video" onClick={(e) => collapse(e.currentTarget.parentElement, () => setMedia((m) => ({ ...m, video: null })))}>
                        <X />
                      </button>
                    </span>
                  </span>
                )}
              </Drop>
              <Drop label="Your photos" hint="Up to 8: work, place, people" accept="image/*" multiple onFiles={(f) => addFiles("photos", f)}>
                {media.photos.length > 0 && (
                  <span className={s.thumbs}>
                    {media.photos.map((u, i) => (
                      <span key={u} className={s.thumb}>
                        <img src={u} alt={`Photo ${i + 1}`} />
                        <button type="button" aria-label={`Remove photo ${i + 1}`} onClick={(e) => collapse(e.currentTarget.parentElement, () => setMedia((m) => ({ ...m, photos: m.photos.filter((x) => x !== u) })))}>
                          <X />
                        </button>
                      </span>
                    ))}
                  </span>
                )}
              </Drop>
            </div>
            {media.logo && logoCols.length > 0 && (
              <div className={s.logoHint}>
                <span className={s.logoCols}>
                  {logoCols.slice(0, 3).map((col) => (
                    <i key={col} style={{ background: col }} />
                  ))}
                </span>
                <span>Want your site in your logo&rsquo;s colours?</span>
                <button type="button" className={s.inline} onClick={() => applyLogoColour(logoCols[0])}>
                  Use them
                </button>
              </div>
            )}
            <p className={s.small}>Your files stay on your device: nothing is uploaded. Send them to Sam once you&rsquo;ve talked.</p>
          </div>
        );
      case "colour":
        return (
          <div className={s.colour}>
            {media.logo && logoCols.length > 0 && (
              <div className={s.fromLogo}>
                <img src={media.logo} alt="Your logo" />
                <div>
                  <b>Match my logo</b>
                  <span>Colours found in your logo. Pick one and the rest of the site is built around it.</span>
                </div>
                <span className={s.logoCols}>
                  {logoCols.map((col) => {
                    const on = b.custom.on && fixAccent(customTokens(col, b.custom.base)) === b.custom.accent;
                    return (
                      <button key={col} type="button" aria-pressed={on} className={on ? s.on : undefined} style={{ background: col }} title={col} aria-label={`Use ${col}`} onClick={() => applyLogoColour(col)} />
                    );
                  })}
                </span>
              </div>
            )}
            <div className={s.modeRow}>
              <Glide />
              <button type="button" aria-pressed={!b.dark} className={cx(!b.dark && s.on)} onClick={() => set({ dark: false })} disabled={b.custom.on}>
                <Sun aria-hidden="true" /> Light
              </button>
              <button type="button" aria-pressed={b.dark} className={cx(b.dark && s.on)} onClick={() => set({ dark: true })} disabled={b.custom.on}>
                <Moon aria-hidden="true" /> Dark
              </button>
              <span>Each palette has a light and a dark version, designed separately.</span>
            </div>
            <div className={s.pals}>
              {PALETTES.map((pal, i) => {
                const on = !b.custom.on && b.palette === pal.id;
                return (
                  <button
                    key={pal.id}
                    type="button"
                    className={cx(s.pal, on && s.on)}
                    style={{ ["--i" as string]: i }}
                    aria-pressed={on}
                    onClick={() => set({ palette: pal.id, custom: { ...b.custom, on: false } })}
                  >
                    <Swatch t={b.dark ? pal.dark : pal.light} />
                    <b>{pal.name}</b>
                    <span>{pal.mood}</span>
                  </button>
                );
              })}
            </div>
            <div className={cx(s.custom, b.custom.on && s.on)}>
              <div className={s.customHead}>
                <b>Or use your own brand colour</b>
                <button type="button" className={s.switch} aria-pressed={b.custom.on} onClick={() => set({ custom: { ...b.custom, on: !b.custom.on } })}>
                  <i />
                </button>
              </div>
              {b.custom.on && (
                <div className={s.customRow}>
                  <label className={s.colourPick}>
                    <input type="color" value={b.custom.accent} onChange={(e) => set({ custom: { ...b.custom, accent: e.target.value } })} />
                    <span>{b.custom.accent}</span>
                  </label>
                  {(["light", "warm", "dark"] as const).map((base) => (
                    <button key={base} type="button" className={cx(s.chip, b.custom.base === base && s.on)} aria-pressed={b.custom.base === base} onClick={() => set({ custom: { ...b.custom, base } })}>
                      {base === "light" ? "White base" : base === "warm" ? "Warm base" : "Dark base"}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className={s.checks}>
              <div className={s.checksHead}>
                <b>{colourOk ? "Easy to read for everyone" : "Some text may be hard to read"}</b>
                <span>Checked against the WCAG 2.2 AA contrast ratios as you choose.</span>
              </div>
              <ul>
                {checks.map((c) => (
                  <Check4 key={c.label} {...c} />
                ))}
              </ul>
              {b.custom.on && contrast(b.custom.accent, tokens.bg) < 3 && (
                <button type="button" className={s.fix} onClick={() => set({ custom: { ...b.custom, accent: fixAccent(tokens) } })}>
                  <Wand2 aria-hidden="true" /> Fix my colour so it stands out
                </button>
              )}
              <div className={s.ratio}>
                <i style={{ flex: 6, background: tokens.bg }}>60% background</i>
                <i style={{ flex: 3, background: tokens.ink, color: tokens.bg }}>30% text</i>
                <i style={{ flex: 1.4, background: tokens.accent, color: onColour(tokens.accent) }}>10%</i>
              </div>
            </div>
          </div>
        );
      case "type":
        return (
          <div className={s.types}>
            {TYPE.map((ty, i) => (
              <button key={ty.id} type="button" className={cx(s.typeCard, b.type === ty.id && s.on)} style={{ ["--i" as string]: i }} aria-pressed={b.type === ty.id} onClick={() => set({ type: ty.id })}>
                <span
                  className={s.typeSample}
                  style={{ fontFamily: ty.display, fontWeight: ty.weight, textTransform: ty.upper ? "uppercase" : "none", letterSpacing: ty.tight }}
                >
                  {name}
                </span>
                <span className={s.typeBody} style={{ fontFamily: ty.body }}>
                  {trade.lede}
                </span>
                <b>{ty.name}</b>
                <span>{ty.note}</span>
              </button>
            ))}
          </div>
        );
      case "nav":
        return <Options parts={NAVS} value={b.nav} onPick={(id) => {
                  set({ nav: id });
                  show("nav", "nav");
                }} onPeek={setPeek} />;
      case "pages":
        return (
          <>
            <div className={s.extras}>
              {PAGE_OPTIONS.map((pg, i) => {
                const on = pg.always || b.pages.includes(pg.id);
                return (
                  <button
                    key={pg.id}
                    type="button"
                    className={cx(s.extra, on && s.on, pg.always && s.locked)}
                    style={{ ["--i" as string]: i }}
                    aria-pressed={on}
                    disabled={pg.always}
                    onClick={() => {
                      const adding = !b.pages.includes(pg.id);
                      set({ pages: adding ? [...b.pages, pg.id] : b.pages.filter((x) => x !== pg.id) });
                      show("nav", adding ? `page:${pg.id}` : "nav");
                    }}
                  >
                    <span className={s.optTick} aria-hidden="true">
                      {pg.always ? <Lock /> : on ? <Tick /> : "+"}
                    </span>
                    <b>{pg.name}</b>
                    <span>{pg.note}</span>
                  </button>
                );
              })}
            </div>
            <p className={s.small}>
              {1 + b.pages.filter((x) => x !== "contact").length + 1} pages, with Home first and Contact last. Add one and your site opens it.
            </p>
            <p className={s.small}>
              <b>Your contact page.</b> Pick how people get in touch; your site opens it.
            </p>
            <Options
              parts={CONTACTS.map((x) => ({ ...x, id: `contact-${x.id}` }))}
              value={`contact-${b.contact}`}
              onPick={(id) => {
                set({ contact: id.replace("contact-", "") });
                show("nav", "page:contact");
              }}
              onPeek={setPeek}
            />
          </>
        );
      case "hero":
        return (
          <>
            <Options parts={HEROES} value={b.hero} onPick={(id) => {
                set({ hero: id });
                show("hero", "hero");
              }} onPeek={setPeek} />
            <div className={cx(s.custom, b.rating.on && s.on)}>
              <div className={s.customHead}>
                <span>
                  <b>Stars and reviews by your buttons</b>
                  <small className={s.subtle}>Proof right where people decide. Clicking it opens your reviews.</small>
                </span>
                <button
                  type="button"
                  className={s.switch}
                  aria-pressed={b.rating.on}
                  aria-label="Stars and reviews in the hero"
                  onClick={() => {
                    set({ rating: { ...b.rating, on: !b.rating.on } });
                    if (!b.rating.on) show("hero", "rating");
                  }}
                >
                  <i />
                </button>
              </div>
              {b.rating.on && (
                <div className={s.ratingRow}>
                  <label className={s.field}>
                    <span>Your rating</span>
                    <input value={b.rating.score} inputMode="decimal" maxLength={3} onChange={(e) => set({ rating: { ...b.rating, score: e.target.value } })} />
                  </label>
                  <label className={s.field}>
                    <span>Number of reviews</span>
                    <input value={b.rating.count} inputMode="numeric" maxLength={6} onChange={(e) => set({ rating: { ...b.rating, count: e.target.value } })} />
                  </label>
                  <label className={s.field}>
                    <span>Where they&rsquo;re from</span>
                    <input value={b.rating.source} maxLength={20} onChange={(e) => set({ rating: { ...b.rating, source: e.target.value } })} />
                  </label>
                  <p className={s.small}>Use your real numbers: shoppers check, and made-up ratings break advertising rules.</p>
                </div>
              )}
            </div>
            {(b.hero === "video" || b.hero === "split") && !media.video && (
              <p className={s.small}>
                Tip: <button type="button" className={s.inline} onClick={() => goStep(2)}>add your own video</button> and it plays here.
              </p>
            )}
          </>
        );
      case "features":
        return (
          <>
            <Options parts={FEATURES} value={b.features} multi onPick={(id) => toggle("features", id)} onPeek={setPeek} />
            <p className={s.small}>{b.features.length ? `${b.features.length} added. Scroll your site to see them.` : "Add as many as you like, or none for a calmer site."}</p>
          </>
        );
      case "motion":
        return (
          <>
            <Options parts={MOTIONS} value={b.motion} onPick={(id) => set({ motion: id })} onPeek={setPeek} />
            <p className={s.small}>Try it: click a link in your site on the right.</p>
          </>
        );
      case "footer":
        return (
          <>
            <Options parts={FOOTERS} value={b.footer} peekAll onPick={(id) => {
                set({ footer: id });
                show("footer", "footer");
              }} onPeek={setPeek} />
            <p className={s.small}>Watch it opens the original footer with your name on it. Your site shows it in your colours.</p>
          </>
        );
      case "extras":
        return (
          <div className={s.extras}>
            {EXTRAS.map((x, i) => {
              const on = b.extras.includes(x.id);
              return (
                <button key={x.id} type="button" className={cx(s.extra, on && s.on)} style={{ ["--i" as string]: i }} aria-pressed={on} onClick={() => toggle("extras", x.id)}>
                  <span className={s.optTick} aria-hidden="true">
                    {on ? <Tick /> : "+"}
                  </span>
                  <b>{x.name}</b>
                  <span>{x.note}</span>
                </button>
              );
            })}
          </div>
        );
      case "order":
        return (
          <div className={s.order}>
            <div className={s.orderTop}>
              <span>Prices in</span>
              <CurrencySwitch />
            </div>
            <div className={s.plans}>
              {brief.questions.plan.options.map((o) => (
                <button key={o.id} type="button" className={cx(s.planCard, b.plan === o.id && s.on)} aria-pressed={b.plan === o.id} onClick={() => set({ plan: o.id })}>
                  <b>{o.label}</b>
                  {o.price && <em>{moneyLabel(o.price)}</em>}
                  {o.time && <span>{o.time}</span>}
                </button>
              ))}
            </div>
            <button type="button" className={cx(s.shout, b.shout && s.on)} aria-pressed={b.shout} onClick={() => set({ shout: !b.shout })}>
              <span className={s.shoutSticker} aria-hidden="true">
                50%
              </span>
              <span className={s.shoutText}>
                <b>{offer.name}: half price</b>
                <span>
                  {offer.short}{" "}
                  <Link href="/#launch-partners" target="_blank" className={s.inline} onClick={(e) => e.stopPropagation()}>
                    How it works ↗
                  </Link>
                </span>
              </span>
              <span className={s.switch} aria-hidden="true" data-on={b.shout || undefined}>
                <i />
              </span>
            </button>
            <div className={s.receipt} key={`${b.plan}-${b.extras.length}`}>
              <div className={s.receiptTop}>
                <b>Order #{order}</b>
                <span>{name}</span>
              </div>
              <ul>
                {[
                  ["Business", trade.label],
                  ["Colours", palName],
                  ["Type", type.name],
                  ["Nav bar", lab(NAVS, b.nav)],
                  ["Hero", `${lab(HEROES, b.hero)}${b.rating.on ? ", with stars and reviews" : ""}`],
                  ["Features", b.features.length ? b.features.map((f) => lab(FEATURES, f)).join(", ") : "None"],
                  ["Page changes", lab(MOTIONS, b.motion)],
                  ["Pages", pageNames.join(", ")],
                  ["Footer", lab(FOOTERS, b.footer)],
                  ["Extras", b.extras.length ? b.extras.map((e) => lab(EXTRAS, e)).join(", ") : "None"],
                  ...Object.entries(OTHER)
                    .filter(([id]) => b.other[id]?.trim())
                    .map(([id, o]) => [`Your ${o!.label.toLowerCase()}`, b.other[id].trim()]),
                ].map(([k, v], i) => (
                  <li key={k} style={{ ["--i" as string]: i }}>
                    <span>{k}</span>
                    <b>{v}</b>
                  </li>
                ))}
              </ul>
              <div className={s.sums}>
                <p>
                  <span>{planOpt.label}</span>
                  <b>{planOpt.price ? moneyLabel(planOpt.price) : "We'll work it out together"}</b>
                </p>
                {needsCms && cms && (
                  <p>
                    <span>{cms.name} (for prices and posts)</span>
                    <b>{b.plan === "partner" ? "Included" : `+${money(cms.price ?? 0)}`}</b>
                  </p>
                )}
                {needsAdmin && admin && (
                  <p>
                    <span>{admin.name}</span>
                    <b>{b.plan === "partner" ? "Included" : `+${money(admin.price ?? 0)}`}</b>
                  </p>
                )}
                {(b.plan === "launch" || b.plan === "site") && hosting && (
                  <p>
                    <span>{hosting.name}</span>
                    <b>{money(hosting.monthly ?? 0)}/month</b>
                  </p>
                )}
                {b.shout && (base > 0 || b.plan === "partner") && (
                  <p className={s.shoutLine}>
                    <span>{offer.name}</span>
                    <b>{b.plan === "partner" ? "50% off for 12 months" : "Half price"}</b>
                  </p>
                )}
                {base > 0 && (
                  <p className={s.total}>
                    <span>From</span>
                    {b.shout ? <HalfPrice eur={base + addOns} /> : <b><Roll>{money(base + addOns)}</Roll></b>}
                  </p>
                )}
                {b.plan === "partner" && (
                  <p className={s.total}>
                    <span>From</span>
                    {b.shout ? <HalfPrice eur={250} suffix="/month" /> : <b>{money(250)}/month</b>}
                  </p>
                )}
                {b.plan === "partner" && (
                  <p className={s.fineLine}>
                    {b.shout ? "Half price for your first 12 months, then " + money(250) + "/month. " : ""}Your build, hosting, CMS and admin login are all in the monthly fee: nothing on top.
                  </p>
                )}
              </div>
              <p className={s.fine}>
                Starting prices{currency === "gbp" ? ", shown in pounds as a rough guide from euros" : ""}. Sam reads every build himself and confirms the scope on a short call.
              </p>
            </div>
            <div className={s.sendRow}>
              <Link className={s.send} href={sendHref}>
                Send my build to Sam <ArrowRight aria-hidden="true" />
              </Link>
              <button
                type="button"
                className={s.ghostBtn}
                onClick={() => {
                  navigator.clipboard?.writeText(fullSummary).catch(() => {});
                  setCopied(true);
                  window.setTimeout(() => setCopied(false), 1600);
                }}
              >
                <SwapIcon on={copied} from={<Copy />} to={<Check />} /> {copied ? "Copied" : "Copy my build"}
              </button>
              <HoldButton
                className={s.ghostBtn}
                icon={<RotateCcw aria-hidden="true" />}
                rest="Hold to start over"
                again="Press again to clear your build and files"
                onDone={startOver}
              />
            </div>
          </div>
        );
    }
  })();

  // The layers of the build, stacked like the order on the counter.
  const layers = [
    { k: "nav", v: lab(NAVS, b.nav), from: at("nav") },
    { k: "pages", v: `${pageNames.length} pages`, from: at("pages") },
    { k: "hero", v: lab(HEROES, b.hero), from: at("hero") },
    ...b.features.map((f) => ({ k: `f-${f}`, v: lab(FEATURES, f), from: at("features") })),
    ...b.extras.slice(0, 3).map((e) => ({ k: `x-${e}`, v: lab(EXTRAS, e), from: at("extras") })),
    ...(b.extras.length > 3 ? [{ k: "x-more", v: `+${b.extras.length - 3} more`, from: at("extras") }] : []),
    { k: "footer", v: lab(FOOTERS, b.footer), from: at("footer") },
  ].filter((l) => seen >= l.from || step >= l.from);

  const isLast = step === STEPS.length - 1;

  const stage = (
    <>
      <div className={s.stageBar}>
        <span className={s.devices} role="group" aria-label="Preview size">
          <Glide />
          <button type="button" aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")}>
            <Monitor aria-hidden="true" /> <span>Desktop</span>
          </button>
          <button type="button" aria-pressed={device === "tablet"} onClick={() => setDevice("tablet")}>
            <Tablet aria-hidden="true" /> <span>Tablet</span>
          </button>
          <button type="button" aria-pressed={device === "phone"} onClick={() => setDevice("phone")}>
            <Smartphone aria-hidden="true" /> <span>Phone</span>
          </button>
        </span>
        <span className={s.layers} aria-label="Your build so far">
          {layers.map((l) => (
            <i key={l.k}>{l.v}</i>
          ))}
        </span>
        <span className={s.versionBtns}>
          <button
            type="button"
            onClick={() => {
              setVersions((v) => [...v, { id: Date.now(), name: `Version ${v.length ? Math.max(...v.map((x) => Number(x.name.replace(/\D/g, "")) || 0)) + 1 : 1}`, b }].slice(-4));
              setSavedFlash(true);
              window.setTimeout(() => setSavedFlash(false), 1400);
            }}
            data-tip="Save this version to compare later"
          >
            <SwapIcon on={savedFlash} from={<Bookmark />} to={<Check />} /> <span>{savedFlash ? "Saved" : "Save"}</span>
          </button>
          <button type="button" onClick={() => setComparing(true)} disabled={!versions.length} data-tip="Compare your saved versions">
            <Columns2 aria-hidden="true" /> <span>
              Compare{versions.length ? <Beat value={versions.length}>{`\u00a0(${versions.length})`}</Beat> : null}
            </span>
          </button>
        </span>
        <button type="button" className={s.sheetClose} onClick={() => setSheet(false)} aria-label="Close preview">
          <X aria-hidden="true" />
        </button>
      </div>
      <div className={s.screen} style={{ background: tokens.bg === "#ffffff" ? "#ececea" : undefined }}>
        <Preview b={b} tokens={tokens} trade={trade} type={type} media={media} device={device} focus={focus} />
      </div>
    </>
  );

  return (
    <div className={cx(s.root, fontClass)} data-builder>
      <nav className={s.rail} aria-label="Steps">
        <Glide pick="[aria-current]" />
        {STEPS.map((st, i) => (
          <button
            key={st.id}
            type="button"
            className={cx(s.railStep, i === step && s.on, i <= seen && s.done)}
            aria-current={i === step ? "step" : undefined}
            disabled={i > seen + 1 && i > step}
            onClick={() => goStep(i)}
          >
            <i>{i < step || (i <= seen && i !== step) ? <Check aria-hidden="true" /> : i + 1}</i>
            <span>{st.label}</span>
          </button>
        ))}
      </nav>

      <div className={s.body}>
        <section className={s.counter}>
          <div key={current.id} className={s.stepIn} style={{ ["--dir" as string]: dir }}>
            <p className={s.kicker}>
              Step {step + 1} of {STEPS.length} · {current.kicker}
            </p>
            <h1 className={s.title}>{current.title}</h1>
            {body}
            {OTHER[current.id] && (
              <Other
                key={current.id}
                {...OTHER[current.id]!}
                value={b.other[current.id] ?? ""}
                onChange={(v) => set({ other: { ...b.other, [current.id]: v } })}
              />
            )}
          </div>

          <div className={s.actions}>
            <span className={s.history}>
              <button type="button" onClick={undo} disabled={!hist.undo} aria-label="Undo" data-tip="Undo (Ctrl or ⌘ + Z)">
                <Undo2 aria-hidden="true" />
              </button>
              <button type="button" onClick={redo} disabled={!hist.redo} aria-label="Redo" data-tip="Redo (Shift + Ctrl or ⌘ + Z)">
                <Redo2 aria-hidden="true" />
              </button>
            </span>
            <button type="button" className={s.back} onClick={() => goStep(step - 1)} disabled={step === 0}>
              <ArrowLeft aria-hidden="true" /> <span>Back</span>
            </button>
            {current.id !== "order" && (
              <button type="button" className={s.dice} onClick={surprise} data-tip={current.id === "start" ? undefined : "Try something else for this step"}>
                <Dices aria-hidden="true" /> <span>{current.id === "start" ? "Surprise me" : "Shuffle"}</span>
              </button>
            )}
            <button type="button" className={s.peekSite} onClick={() => setSheet(true)}>
              <Eye aria-hidden="true" /> My site
            </button>
            {!isLast && (
              <button type="button" className={s.next} onClick={() => goStep(step + 1)}>
                {step === STEPS.length - 2 ? "See my order" : current.id === "start" ? "Skip" : "Next"} <ArrowRight aria-hidden="true" />
              </button>
            )}
          </div>
        </section>

        <aside className={cx(s.stage, sheet && s.stageOpen)}>{stage}</aside>
      </div>

      {comparing && (
        <Compare
          current={b}
          versions={versions}
          media={media}
          fontClass={fontClass}
          onUse={(v) => {
            setB(v);
            setComparing(false);
          }}
          onRemove={(id) => setVersions((list) => list.filter((x) => x.id !== id))}
          onRename={(id, nm) => setVersions((list) => list.map((x) => (x.id === id ? { ...x, name: nm } : x)))}
          onClose={() => setComparing(false)}
        />
      )}
      {peek && <Peek id={peek.id} name={peek.name} fontClass={fontClass} footer={current.id === "footer"} brand={name} onClose={() => setPeek(null)} />}
    </div>
  );
}
