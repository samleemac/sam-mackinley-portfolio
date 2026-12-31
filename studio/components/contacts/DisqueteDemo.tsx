"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { still, useReset } from "../navs/showpiece";
import s from "./disquete.module.css";

/* Retro OS. A computer repair shop, so the contact form is the thing its     */
/* customers have been looking at all week: error boxes. Answer two and the   */
/* message has written itself. All that's left is a name and a number.        */

const WRONG = [
  { ask: "Nothing at all", say: "won’t do anything at all" },
  { ask: "A horrible noise", say: "is making a horrible noise" },
  { ask: "It’s very slow", say: "is very, very slow" },
  { ask: "Dripping", say: "got wet, and I’d rather not say how" },
];
const KEEP = [
  { ask: "Yes", say: "There are things on it I can’t lose." },
  { ask: "All of it", say: "I can’t lose any of it. I know. I know." },
  { ask: "No", say: "There’s nothing on it I’d miss." },
];

type Win = "wrong" | "keep" | "note" | "send" | "done" | "shut";
const HOME: Record<Win, [number, number]> = { wrong: [0.13, 0.09], keep: [0.24, 0.24], note: [0.4, 0.13], send: [0.34, 0.42], done: [0.3, 0.3], shut: [0.34, 0.34] };
const NAMES: Record<Win, string> = { wrong: "Problem", keep: "Another problem", note: "Message.txt", send: "Dialling", done: "Good news", shut: "Shut down" };

/** Seven-segment digits, for the counter that goes up while it dials. */
const SEG = ["1110111", "0010010", "1011101", "1011011", "0111010", "1101011", "1101111", "1010010", "1111111", "1111011"];
const Digit = ({ n }: { n: number }) => (
  <svg viewBox="0 0 24 40" aria-hidden="true">
    {["M5 3h14l-3 4H8z", "M3 5l4 3v9l-2 2-2-2z", "M21 5l-4 3v9l2 2 2-2z", "M6 20l2-2h8l2 2-2 2H8z", "M3 23l2-2 2 2v9l-4 3z", "M21 23l-2-2-2 2v9l4 3z", "M5 37h14l-3-4H8z"].map((d, i) => (
      <path key={d} d={d} opacity={SEG[n][i] === "1" ? 1 : 0.13} />
    ))}
  </svg>
);

const Pic = ({ kind }: { kind: "stop" | "ask" | "tick" | "file" | "bin" | "cat" }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
    {kind === "stop" ? (
      <>
        <path fill="#c4141c" d="M5 1h6v1h2v1h1v2h1v6h-1v2h-1v1h-2v1H5v-1H3v-1H2v-2H1V5h1V3h1V2h2z" />
        <path fill="#fff" d="M4 4h2v1h1v1h2V5h1V4h2v2h-1v1h-1v2h1v1h1v2h-2v-1H9v-1H7v1H6v1H4v-2h1V9h1V7H5V6H4z" />
      </>
    ) : kind === "ask" ? (
      <>
        <path fill="#1e3fb8" d="M4 1h8v1h2v2h1v6h-1v2h-2v1H8v1H7v1H6v-2H4v-1H2v-2H1V4h1V2h2z" />
        <path fill="#fff" d="M6 3h4v1h1v3h-1v1H9v1H7V7h1V6h1V5H7v1H5V4h1zM7 10h2v2H7z" />
      </>
    ) : kind === "tick" ? (
      <>
        <path fill="#1c7a38" d="M5 1h6v1h2v1h1v2h1v6h-1v2h-1v1h-2v1H5v-1H3v-1H2v-2H1V5h1V3h1V2h2z" />
        <path fill="#fff" d="M11 5h2v2h-1v1h-1v1h-1v1H9v1H7v-1H6V9H5V8H4V6h2v1h1v1h1V7h1V6h1V5z" />
      </>
    ) : kind === "file" ? (
      <>
        <path fill="#fff" stroke="#111" strokeWidth="1" d="M3.5 1.5h6l3 3v10h-9z" />
        <path fill="#1e3fb8" d="M5 6h6v1H5zM5 8h6v1H5zM5 10h4v1H5z" />
      </>
    ) : kind === "cat" ? (
      <>
        <path fill="#f3c33c" d="M1 3h5v1h9v10H1z" />
        <path fill="#111" d="M5 6h1v1h4V6h1v5h-1v1H6v-1H5z" />
        <path fill="#f3c33c" d="M6 8h1v1H6zM9 8h1v1H9z" />
      </>
    ) : (
      <>
        <path fill="#d8d8d8" stroke="#111" strokeWidth="1" d="M3.5 4.5h9v10h-9zM2.5 2.5h11v2h-11z" />
        <path fill="#777" d="M5 6h1v7H5zM8 6h1v7H8zM11 6h1v7h-1z" />
      </>
    )}
  </svg>
);

export function DisqueteDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  // Windows in the order they're stacked: the last one is in front.
  const [stack, setStack] = useState<Win[]>(["wrong"]);
  const [moved, setMoved] = useState<Partial<Record<Win, [number, number]>>>({});
  const [wrong, setWrong] = useState(-1);
  const [keep, setKeep] = useState(-1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [miss, setMiss] = useState(false);
  const [pct, setPct] = useState(0);
  const [menu, setMenu] = useState(false);
  const [clock, setClock] = useState("--:--");
  const drag = useRef<{ w: Win; x: number; y: number } | null>(null);

  const top = stack[stack.length - 1];
  const open = (w: Win) => setStack((v) => [...v.filter((x) => x !== w), w]);
  const close = (w: Win) => setStack((v) => v.filter((x) => x !== w));

  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }));
    const a = window.setTimeout(tick, 0);
    const b = window.setInterval(tick, 10000);
    return () => {
      window.clearTimeout(a);
      window.clearInterval(b);
    };
  }, []);

  // Dialling: it goes up unevenly, the way they all did.
  const sending = stack.includes("send");
  useEffect(() => {
    if (!sending) return;
    if (pct >= 100) {
      const id = window.setTimeout(() => setStack(["done"]), 420);
      return () => window.clearTimeout(id);
    }
    const jump = still() ? 100 : [3, 9, 2, 14, 6, 1, 11][pct % 7];
    const id = window.setTimeout(() => setPct(Math.min(100, pct + jump)), still() ? 0 : [90, 60, 260, 80, 120, 300, 70][pct % 7]);
    return () => window.clearTimeout(id);
  }, [sending, pct]);

  const send = () => {
    if (!name.trim() || phone.replace(/\D/g, "").length < 6) {
      setMiss(true);
      return;
    }
    setMiss(false);
    setPct(0);
    open("send");
  };
  const again = () => {
    setStack(["wrong"]);
    setMoved({});
    setWrong(-1);
    setKeep(-1);
    setName("");
    setPhone("");
    setMiss(false);
    setPct(0);
    setMenu(false);
  };

  useReset(playKey, again);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const at = (k: string) => frameRef.current?.querySelector(`[data-k="${k}"]`) ?? null;
    const type = async (text: string, put: (v: string) => void) => {
      for (let i = 1; i <= text.length; i++) {
        put(text.slice(0, i));
        await g.wait(70);
      }
    };
    await g.wait(900);
    await g.move(at("w1"), 900);
    await g.click();
    await g.wait(700);
    await g.move(at("k1"), 700);
    await g.click();
    await g.wait(900);
    await g.move(at("name"), 700);
    await g.click();
    await type("Iria", setName);
    await g.move(at("phone"), 350);
    await g.click();
    await type("600 555 090", setPhone);
    await g.move(at("send"), 500);
    await g.click();
    await g.wait(4200);
  });

  const win = (w: Win, kind: ReactNode, body: ReactNode, shut?: () => void) => {
    if (!stack.includes(w)) return null;
    const p = moved[w] ?? HOME[w];
    return (
      <section
        key={w}
        className={cx(s.win, s[w], top !== w && s.back)}
        style={{ "--x": p[0], "--y": p[1], zIndex: stack.indexOf(w) + 1 } as React.CSSProperties}
        aria-label={NAMES[w]}
        onPointerDown={() => top !== w && w !== "send" && !sending && open(w)}
      >
        <header
          onPointerDown={(e) => {
            const f = frameRef.current;
            if (!f || (e.target as HTMLElement).closest("button")) return;
            const at = localPoint(f, e.clientX, e.clientY);
            drag.current = { w, x: at.x / f.offsetWidth - p[0], y: at.y / f.offsetHeight - p[1] };
          }}
        >
          <span>{NAMES[w]}</span>
          {shut ? (
            <button type="button" aria-label={`Close ${NAMES[w]}`} onClick={shut}>
              <svg viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden="true">
                <path d="M0 0h2v1h1v1h2V1h1V0h2v1H7v1H6v1H5v2h1v1h1v1h1v1H6V7H5V6H3v1H2v1H0V7h1V6h1V5h1V3H2V2H1V1H0z" />
              </svg>
            </button>
          ) : null}
        </header>
        <div className={s.in}>
          {kind}
          {body}
        </div>
      </section>
    );
  };

  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.dq, full && s.full)}
      onPointerMove={(e) => {
        const d = drag.current;
        const f = frameRef.current;
        if (!d || !f) return;
        const at = localPoint(f, e.clientX, e.clientY);
        setMoved((m) => ({ ...m, [d.w]: [Math.min(0.9, Math.max(-0.1, at.x / f.offsetWidth - d.x)), Math.min(0.86, Math.max(0, at.y / f.offsetHeight - d.y))] }));
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
      onPointerLeave={() => (drag.current = null)}
    >
      <h3 className={s.logo}>
        Disquete
        <span>We mend computers.</span>
      </h3>
      <ul className={s.icons} aria-hidden="true">
        <li>
          <Pic kind="cat" />
          Photos of the cat
        </li>
        <li>
          <Pic kind="file" />
          final_FINAL_2
        </li>
        <li>
          <Pic kind="bin" />
          Bin (full)
        </li>
      </ul>

      {win(
        "wrong",
        <Pic kind="stop" />,
        <div>
          <p>Something’s wrong with your computer. What’s it doing?</p>
          <div className={s.keys}>
            {WRONG.map((x, i) => (
              <button
                key={x.ask}
                data-k={`w${i}`}
                type="button"
                aria-pressed={wrong === i}
                onClick={() => {
                  setWrong(i);
                  open(keep >= 0 ? "note" : "keep");
                }}
              >
                {x.ask}
              </button>
            ))}
          </div>
        </div>,
      )}
      {win(
        "keep",
        <Pic kind="ask" />,
        <div>
          <p>Is there anything on it you can’t lose?</p>
          <div className={s.keys}>
            {KEEP.map((x, i) => (
              <button
                key={x.ask}
                data-k={`k${i}`}
                type="button"
                aria-pressed={keep === i}
                onClick={() => {
                  setKeep(i);
                  open("note");
                }}
              >
                {x.ask}
              </button>
            ))}
          </div>
        </div>,
      )}
      {win(
        "note",
        null,
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <p className={s.paper}>
            Hello. My computer {wrong >= 0 ? WRONG[wrong].say : "isn’t right"}. {keep >= 0 ? KEEP[keep].say : ""} Can you ring me?
          </p>
          <label>
            Name
            <input
              data-k="name"
              value={name}
              autoComplete="off"
              aria-invalid={miss && !name.trim()}
              onChange={(e) => {
                setName(e.target.value);
                setMiss(false);
              }}
            />
          </label>
          <label>
            Phone
            <input
              data-k="phone"
              value={phone}
              type="tel"
              autoComplete="off"
              aria-invalid={miss && phone.replace(/\D/g, "").length < 6}
              onChange={(e) => {
                setPhone(e.target.value);
                setMiss(false);
              }}
            />
          </label>
          <p className={s.miss} role="status">
            {miss ? "We need a name and a number to ring." : "We ring back within two hours, ten till seven."}
          </p>
          <div className={s.keys}>
            <button data-k="send" type="submit" className={s.main}>
              Send
            </button>
            <button type="button" onClick={() => open("wrong")}>
              Change it
            </button>
          </div>
        </form>,
        () => close("note"),
      )}
      {win(
        "send",
        null,
        <div className={s.dial}>
          <p className={s.led} aria-hidden="true">
            {String(pct)
              .padStart(3, "0")
              .split("")
              .map((d, i) => (
                <Digit key={i} n={Number(d)} />
              ))}
          </p>
          <p>Eeeee-kshhhh-bong-bong…</p>
          <div className={s.bar} role="progressbar" aria-label="Sending" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <i style={{ width: `${Math.floor(pct / 5) * 5}%` }} />
          </div>
        </div>,
      )}
      {win(
        "done",
        <Pic kind="tick" />,
        <div role="status">
          <p>
            Got it, {name.trim() || "thanks"}. Lolo will ring you within two hours. Until then, don’t touch it{wrong === 3 ? ", and put it in some rice" : ""}.
          </p>
          <div className={s.keys}>
            <button type="button" className={s.main} onClick={again}>
              OK
            </button>
          </div>
        </div>,
        again,
      )}
      {win(
        "shut",
        <Pic kind="ask" />,
        <div>
          <p>Shut down? That’s how a lot of these start.</p>
          <div className={s.keys}>
            <button type="button" className={s.main} onClick={() => close("shut")}>
              Better not
            </button>
          </div>
        </div>,
        () => close("shut"),
      )}

      <div className={s.task}>
        <button type="button" className={s.start} aria-expanded={menu} onClick={() => setMenu(!menu)}>
          Begin
        </button>
        {menu ? (
          <div className={s.menu}>
            <a href="tel:600555090" onClick={(e) => e.preventDefault()}>
              Ring 600 555 090
            </a>
            <button
              type="button"
              onClick={() => {
                again();
              }}
            >
              Start again
            </button>
            <button
              type="button"
              onClick={() => {
                setMenu(false);
                open("shut");
              }}
            >
              Shut down
            </button>
          </div>
        ) : null}
        <div className={s.tabs}>
          {stack
            .slice()
            .sort()
            .map((w) => (
              <button key={w} type="button" aria-pressed={top === w} onClick={() => !sending && open(w)}>
                {NAMES[w]}
              </button>
            ))}
        </div>
        <time className={s.clock}>{clock}</time>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
