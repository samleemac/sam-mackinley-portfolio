"use client";

import "@fontsource/young-serif/latin-400.css";
import "@fontsource/eb-garamond/latin-400.css";
import "@fontsource/eb-garamond/latin-400-italic.css";
import "@fontsource/league-gothic/latin-400.css";
import "@fontsource-variable/archivo/wdth.css";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import s from "./printhero.module.css";

/* ------------------------------------------------------------------ */
/* H. Your invitation, live. A letterpress studio's hero where the     */
/* product is the hero: type your names, pick a typeface and a paper,  */
/* and the card beside it is set as you type, pressed into thick paper.*/
/* The four typefaces are open-licence faces picked from Open Foundry, */
/* each with its own layout, the way a printer would set them.         */
/* ------------------------------------------------------------------ */

type Face = { id: string; name: string; note: string; cls: string };
const FACES: Face[] = [
  { id: "garamond", name: "Garamond", note: "Classic, italic names", cls: "fGaramond" },
  { id: "young", name: "Young Serif", note: "Warm and round", cls: "fYoung" },
  { id: "gothic", name: "League Gothic", note: "Tall poster capitals", cls: "fGothic" },
  { id: "archivo", name: "Archivo", note: "Wide and modern", cls: "fArchivo" },
];
const PAPERS: [string, string, string][] = [
  ["Cotton white", "#f7f3ea", "#2b2a28"],
  ["Blush", "#f3dcd3", "#6b2e2a"],
  ["Sage", "#dde3d2", "#2f4a34"],
  ["Ink blue", "#1f2c45", "#e9d9b0"],
];

export function PrintHeroDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const namesRef = useRef<HTMLInputElement>(null);
  const faceRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const paperRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const orderRef = useRef<HTMLButtonElement>(null);
  const [names, setNames] = useState("Uxía & Marcos");
  const [when, setWhen] = useState("Saturday 12 June 2027");
  const [where, setWhere] = useState("Pazo de Vilane, Galicia");
  const [face, setFace] = useState(0);
  const [paper, setPaper] = useState(0);
  const [qty, setQty] = useState(60);
  const [asked, setAsked] = useState(false);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setNames("Uxía & Marcos");
      setFace(0);
      setPaper(0);
      setAsked(false);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  // The card tilts a little towards the pointer, like holding it to the light.
  const tilt = (e: React.PointerEvent) => {
    const f = frameRef.current;
    const c = cardRef.current;
    if (!f || !c) return;
    const p = localPoint(f, e.clientX, e.clientY);
    const x = p.x / f.offsetWidth - 0.5;
    const y = p.y / f.offsetHeight - 0.5;
    c.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
    c.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(900);
    await g.move(namesRef.current, 800);
    await g.click();
    setNames("");
    const w = "Carmen & Iago";
    for (let i = 1; i <= w.length; i++) {
      setNames(w.slice(0, i));
      await g.wait(85);
    }
    await g.wait(600);
    for (const id of ["gothic", "young", "archivo"]) {
      await g.move(faceRefs.current[id], 650);
      await g.click();
      setFace(FACES.findIndex((f) => f.id === id));
      await g.wait(1100);
    }
    await g.move(paperRefs.current[3], 650);
    await g.click();
    setPaper(3);
    await g.wait(1100);
    await g.move(faceRefs.current.garamond, 650);
    await g.click();
    setFace(0);
    await g.wait(900);
    await g.move(orderRef.current, 700);
    await g.click();
    setAsked(true);
    await g.wait(1500);
  });

  const f = FACES[face];
  const [pName, pBg, pInk] = PAPERS[paper];
  const parts = (names.trim() || "Your names").split(/\s*&\s*|\s+and\s+/i);
  const price = Math.round(38 + qty * 1.35);

  return (
    <div ref={frameRef} className={cx(t.frame, s.ph)} onPointerMove={tilt}>
      <header className={s.top}>
        <b>Casa Tinta</b>
        <span>Wedding</span>
        <span>Stationery</span>
        <span>The press</span>
        <span className={s.pill}>Samples</span>
      </header>
      <section className={s.left}>
        <small>Letterpress invitations, printed by hand</small>
        <h3>See yours before we ink the press.</h3>
        <label className={s.field}>
          <span>Your names</span>
          <input ref={namesRef} value={names} maxLength={40} onChange={(e) => setNames(e.target.value)} />
        </label>
        <div className={s.two}>
          <label className={s.field}>
            <span>When</span>
            <input value={when} maxLength={40} onChange={(e) => setWhen(e.target.value)} />
          </label>
          <label className={s.field}>
            <span>Where</span>
            <input value={where} maxLength={40} onChange={(e) => setWhere(e.target.value)} />
          </label>
        </div>
        <div className={s.faces} role="radiogroup" aria-label="Typeface">
          {FACES.map((x, i) => (
            <button
              key={x.id}
              ref={(el) => {
                faceRefs.current[x.id] = el;
              }}
              type="button"
              role="radio"
              aria-checked={i === face}
              className={cx(s.face, s[x.cls], i === face && s.on)}
              onClick={() => setFace(i)}
            >
              <b>Aa</b>
              <span>{x.name}</span>
            </button>
          ))}
        </div>
        <div className={s.row}>
          <span className={s.papers} role="radiogroup" aria-label="Paper">
            {PAPERS.map(([n, bg], i) => (
              <button
                key={n}
                ref={(el) => {
                  paperRefs.current[i] = el;
                }}
                type="button"
                role="radio"
                aria-checked={i === paper}
                aria-label={n}
                title={n}
                className={cx(i === paper && s.on)}
                style={{ background: bg }}
                onClick={() => setPaper(i)}
              />
            ))}
          </span>
          <label className={s.qty}>
            <input type="range" min={30} max={150} step={10} value={qty} onChange={(e) => setQty(Number(e.target.value))} aria-label="How many" />
            <span>
              {qty} cards · €{price}
            </span>
          </label>
        </div>
        <button ref={orderRef} type="button" className={cx(s.cta, asked && s.done)} onClick={() => setAsked(true)}>
          {asked ? "✓ A printed proof is on its way" : "Post me a printed proof, free"}
        </button>
      </section>

      <section className={s.desk} aria-label="Your invitation, as it will print">
        <div ref={cardRef} className={cx(s.card, s[f.cls])} style={{ ["--paper" as string]: pBg, ["--ink" as string]: pInk }}>
          <div key={f.id} className={s.set}>
            <small className={s.kick}>Together with their families</small>
            <p className={s.names}>
              {parts.length > 1 ? (
                <>
                  <span>{parts[0]}</span>
                  <i>&amp;</i>
                  <span>{parts.slice(1).join(" & ")}</span>
                </>
              ) : (
                <span>{parts[0]}</span>
              )}
            </p>
            <small className={s.ask}>request the pleasure of your company</small>
            <p className={s.when}>{when || "The date"}</p>
            <p className={s.where}>{where || "The place"}</p>
          </div>
        </div>
        <p className={s.caption}>
          {f.name} on {pName.toLowerCase()} · 700 g cotton · {f.note.toLowerCase()}
        </p>
      </section>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
