"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { clamp, scrollToEased, seeded } from "../transitions/motion";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { mix, settled, smooth, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { bag, bean, BELT, DRUM, R, SCALE, STAMP, STEP, whereabouts } from "./line";
import { useScrollWatch } from "./stage";
import s from "./bean.module.css";

/* ------------------------------------------------------------------ */
/* H12. Follow the bean. One coffee bean goes through the whole works:   */
/* out of the sack, round the drum until it's brown, down past the fan,  */
/* onto the scales it tips, into a bag that's stamped with your name and  */
/* sent to your step. The scroll turns the handle, and it runs backwards  */
/* just as well.                                                        */
/* ------------------------------------------------------------------ */

const STEPS = [
  { at: 0, h: "You order a bag.", p: "Any time before ten at night. Nothing’s roasted until somebody wants it." },
  { at: 0.15, h: "Eleven minutes in the drum.", p: "In green, out brown. Paulo stops it by ear, just after the beans begin to crack." },
  { at: 0.335, h: "Cooled in a hurry.", p: "Straight past the big fan. Leave it hot and it goes on cooking itself." },
  { at: 0.495, h: "Weighed to the bean.", p: "250 grams. If this is the one that tips it, this is the one that goes in." },
  { at: 0.65, h: "Bagged, with your name on.", p: "Not a number. It’s harder to be careless with a name." },
  { at: 0.88, h: "On your step in two days.", p: "€9 a bag, post and all. Skip one, or stop, whenever you like." },
];
const GRINDS = ["Whole beans", "For filter", "For espresso"];

const ROAST = [[150, 176, 112], [190, 160, 84], [142, 82, 34], [84, 40, 16]];
const colour = (v: number) => {
  const x = clamp(v, 0, 0.999) * 3;
  const i = Math.floor(x);
  return `rgb(${ROAST[i].map((a, k) => Math.round(mix(a, ROAST[i + 1][k], x - i))).join(" ")})`;
};
const round = (v: number) => Math.round(v * 10) / 10;

/** A few extras, always in the same places. */
const pile = (n: number, seed: number, w: number, h: number) => {
  const r = seeded(seed);
  return Array.from({ length: n }, () => ({ x: round((r() - 0.5) * w), y: round((r() - 0.5) * h), a: Math.round(r() * 360) }));
};
const SACK = pile(26, 3, 170, 80);
const TUMBLE = pile(15, 8, 1, 1).map((p, i) => ({ a: i * 0.42 + p.x, r: 88 + ((i * 37) % 38) }));
const PAN = pile(17, 5, 130, 22);

function Bean({ fill }: { fill?: string }) {
  return (
    <>
      <ellipse rx="24" ry="17.5" fill={fill} />
      <path d="M-22 3C-10-7 6 8 22-3" fill="none" stroke="rgb(30 12 4 / .55)" strokeWidth="4" strokeLinecap="round" />
    </>
  );
}

export function BeanDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const part = useRef<Record<string, SVGElement | null>>({});
  const stopScroll = useRef<() => void>(() => {});
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [grind, setGrind] = useState(0);
  const [today, setToday] = useState("");
  const [ordered, setOrdered] = useState(false);
  const st = useRef({ w: 0, h: 0, p: 0, at: 0, x: { x: 300, v: 0 } as Spring, y: { x: 300, v: 0 } as Spring, k: 1, fresh: true });

  // Every moving piece is named in the drawing, and found once.
  useEffect(() => {
    svgRef.current?.querySelectorAll<SVGElement>("[data-p]").forEach((el) => {
      part.current[el.dataset.p ?? ""] = el;
    });
  }, []);
  const turn = (id: string, v: string) => part.current[id]?.setAttribute("transform", v);

  const pose = (dt: number) => {
    const c = st.current;
    const u = c.at;
    const { on, d } = whereabouts(u);
    const M = bean.marks;
    const B = bag.marks;
    const inBean = on === "bean" ? d : bean.length;
    const p = bean.at(inBean);

    // The bean itself: it rolls as far as it's travelled, and browns in the drum.
    const cook = clamp((inBean - M.drumIn) / (M.drumOut - M.drumIn));
    turn("bean", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${((inBean / R) * 40).toFixed(1)})`);
    if (part.current.bean) part.current.bean.style.visibility = on === "bag" ? "hidden" : "visible";
    part.current.beanSkin?.firstElementChild?.setAttribute("fill", colour(cook));
    turn("gate", `rotate(${(-78 * smooth(0.012, 0.045, u)).toFixed(1)} 262 262)`);
    const spin = u * 2300;
    turn("drum", `rotate(${spin.toFixed(1)} ${DRUM.x} ${DRUM.y})`);
    TUMBLE.forEach((q, i) => {
      // Carried up the side and dropped, over and over.
      const a = q.a + u * 52;
      turn(`t${i}`, `translate(${(DRUM.x + Math.cos(a) * q.r).toFixed(1)} ${(DRUM.y + Math.sin(a) * q.r).toFixed(1)}) rotate(${(a * 90).toFixed(0)}) scale(.86)`);
    });
    part.current.tumble?.setAttribute("fill", colour(cook));
    turn("needle", `rotate(${mix(-120, 104, smooth(0.1, 0.32, u)).toFixed(1)} 1130 392)`);
    [0, 1, 2, 3].forEach((i) => turn(`flame${i}`, `translate(${820 + i * 54} 748) scale(${(1 + 0.16 * Math.sin(u * 420 + i * 2)).toFixed(3)} ${((0.55 + 0.5 * smooth(0.1, 0.18, u) * (1 - smooth(0.31, 0.36, u))) * (1 + 0.22 * Math.sin(u * 510 + i * 1.7))).toFixed(3)})`));
    turn("fan", `rotate(${(u * 9200).toFixed(1)} 1206 936)`);
    const windy = smooth(0.335, 0.37, u) * (1 - smooth(0.47, 0.5, u));
    if (part.current.wind) {
      part.current.wind.style.opacity = windy.toFixed(2);
      part.current.wind.setAttribute("stroke-dashoffset", (u * 5200).toFixed(1));
    }
    // Steam comes off it until the fan's had its say.
    const hot = smooth(0.315, 0.345, u) * (1 - smooth(0.38, 0.47, u));
    if (part.current.steam) part.current.steam.style.opacity = hot.toFixed(2);
    turn("steam", `translate(${(p.x + 6).toFixed(1)} ${(p.y - 26).toFixed(1)}) rotate(${(Math.sin(u * 160) * 7 + windy * -24).toFixed(1)})`);

    // The scales go where the bean pushes them.
    const down = clamp((inBean - M.land) / (M.tip - M.land));
    const tilt = Math.asin(clamp((mix(1278, 1353, down) + R - SCALE.drop - SCALE.y) / SCALE.arm, -1, 1));
    turn("beam", `rotate(${((tilt * 180) / Math.PI).toFixed(2)} ${SCALE.x} ${SCALE.y})`);
    const end = (side: number) => ({ x: SCALE.x + side * SCALE.arm * Math.cos(tilt), y: SCALE.y + side * SCALE.arm * Math.sin(tilt) });
    const [l, r] = [end(-1), end(1)];
    turn("panL", `translate(${l.x.toFixed(1)} ${l.y.toFixed(1)})`);
    turn("panR", `translate(${r.x.toFixed(1)} ${r.y.toFixed(1)})`);
    if (part.current.grams) part.current.grams.textContent = down > 0.92 ? "250.0" : "249.8";

    // The bag: along the belt, stamped, down the slide and onto the step.
    const v = on === "bag" ? d : 0;
    const q = bag.at(v);
    const slope = v > B.edge ? smooth(B.edge, B.edge + 70, v) * (1 - smooth(B.home - 190, B.home - 20, v)) : 0;
    const press = smooth(0.752, 0.775, u) * (1 - smooth(0.785, 0.81, u));
    const land = smooth(0.944, 0.952, u) * (1 - smooth(0.952, 0.965, u));
    turn("bag", `translate(${q.x.toFixed(1)} ${(q.y + 105).toFixed(1)}) rotate(${(slope * 46).toFixed(1)}) scale(${(1 + press * 0.05 + land * 0.09).toFixed(3)} ${(1 - press * 0.07 - land * 0.12).toFixed(3)})`);
    const shut = smooth(0.665, 0.7, u);
    turn("lid", `translate(0 -206) scale(1 ${mix(1, -0.42, shut).toFixed(3)})`);
    turn("stamp", `translate(0 ${(press * 148).toFixed(1)})`);
    if (part.current.label) part.current.label.style.opacity = u > 0.772 ? "1" : "0";
    [0, 1, 2, 3, 4, 5].forEach((i) => turn(`w${i}`, `rotate(${((v / 26) * 57.3).toFixed(1)} ${1040 + i * 128} ${BELT + 30})`));
    // Somebody's heard it.
    const open = smooth(0.962, 0.995, u);
    turn("door", `translate(2130 0) scale(${(1 - open * 0.72).toFixed(3)} 1)`);

    // The camera keeps it off to one side, and a bit behind.
    const seen = on === "bean" ? p : { x: q.x, y: q.y };
    const tall = c.w < c.h;
    const wide = tall ? 640 : 1240;
    c.k = c.w / wide;
    const home = tall ? { x: 0.5, y: 0.3 } : { x: 0.68, y: 0.5 };
    const drift = on === "bag" && u > 0.9 ? smooth(0.9, 0.97, u) * (tall ? 60 : 90) : 0;
    // In the drum it's the drum we watch, not the bean going round and round.
    const calm = smooth(M.drumIn - 60, M.drumIn + 120, inBean) * (1 - smooth(M.drumOut - 200, M.drumOut + 40, inBean));
    const tx = mix(seen.x + drift, DRUM.x, calm);
    const ty = mix(seen.y - drift * 0.9, DRUM.y + 40, calm);
    if (c.fresh || !dt) {
      c.x = { x: tx, v: 0 };
      c.y = { x: ty, v: 0 };
      c.fresh = false;
    } else {
      spring(c.x, tx, 70, 15, dt);
      spring(c.y, ty, 70, 15, dt);
    }
    const ox = home.x * c.w - c.x.x * c.k;
    const oy = home.y * c.h - c.y.x * c.k;
    turn("world", `translate(${ox.toFixed(1)} ${oy.toFixed(1)}) scale(${c.k.toFixed(4)})`);
    turn("far", `translate(${(ox * 0.55).toFixed(1)} ${(oy * 0.55).toFixed(1)}) scale(${(c.k * 0.9).toFixed(4)})`);
    return !settled(c.x, tx, 0.1) || !settled(c.y, ty, 0.1);
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w) return false;
    c.at += (c.p - c.at) * (1 - Math.exp(-dt * 13));
    if (Math.abs(c.p - c.at) < 0.0001) c.at = c.p;
    return pose(dt) || c.at !== c.p;
  });

  const mark = (p: number) => {
    let n = 0;
    STEPS.forEach((x, i) => p >= x.at && (n = i));
    setStep(n);
  };
  useScrollWatch(scRef, (p) => {
    const c = st.current;
    c.p = p;
    mark(p);
    if (still()) {
      c.at = p;
      pose(0);
    } else wake();
  });
  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    c.w = w;
    c.h = h;
    c.fresh = true;
    pose(0);
  });
  useEffect(() => {
    const id = window.setTimeout(() => setToday(new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" })), 0);
    return () => window.clearTimeout(id);
  }, []);

  useReset(playKey, () => {
    const c = st.current;
    stopScroll.current();
    if (scRef.current) scRef.current.scrollTop = 0;
    c.p = c.at = 0;
    c.fresh = true;
    setName("");
    setGrind(0);
    setOrdered(false);
    setStep(0);
    pose(0);
  });
  useEffect(() => () => stopScroll.current(), []);

  const to = (v: number, ms: number) => {
    const sc = scRef.current;
    if (!sc) return;
    stopScroll.current();
    stopScroll.current = scrollToEased(sc, (sc.scrollHeight - sc.clientHeight) * v, ms);
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    const go = async (v: number, ms: number) => {
      to(v, ms);
      await g.wait(ms + 40);
    };
    await g.wait(600);
    await g.move(f.querySelector("[data-name]"), 700);
    for (const n of ["C", "Ca", "Car", "Carm", "Carme", "Carmen"]) {
      setName(n);
      await g.wait(85);
    }
    await g.wait(300);
    await go(0.33, 3000);
    await go(0.485, 1900);
    await go(0.6, 1500);
    await go(0.74, 1700);
    await go(0.83, 1300);
    await go(1, 2200);
    await g.wait(300);
    await g.move(f.querySelector("[data-order]"), 700);
    await g.click();
    await g.wait(1200);
  });

  const last = step === STEPS.length - 1;
  const who = name.trim() || "You";

  return (
    <div ref={frameRef} className={cx(t.frame, s.bn)}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <div className={s.track}>
          <div className={s.stage}>
            <svg ref={svgRef} role="img" aria-label="A coffee bean travelling through a roastery: sack, drum, cooling ramps, scales, bag and doorstep.">
              <g data-p="far" fill="#eebb2c">
                <circle cx="420" cy="620" r="230" />
                <circle cx="1420" cy="300" r="340" />
                <rect x="1540" y="820" width="330" height="1700" />
                <circle cx="120" cy="1500" r="380" />
                <rect x="780" y="1040" width="150" height="1500" />
                <circle cx="2450" cy="1500" r="420" />
              </g>
              <g data-p="world">
                {/* Sack and hopper */}
                <path d="M470 430V-400M640 470V-400" stroke="#fff3d6" strokeWidth="12" />
                <path d="M150-60H450L418 178C416 196 402 206 384 206H216C198 206 184 196 182 178Z" fill="#17696d" />
                <path d="M176-22H424L398 158H202Z" fill="#fff3d6" />
                <g fill="#96b070" transform="translate(300 104)">
                  {SACK.map((q, i) => (
                    <g key={i} transform={`translate(${q.x} ${q.y}) rotate(${q.a}) scale(.92)`}>
                      <Bean />
                    </g>
                  ))}
                </g>
                <path d="M176-22L188 62H412L424-22Z" fill="#fff3d6" />
                <text x="300" y="36" className={s.sign} fill="#17696d" fontSize="50">
                  Green
                </text>
                <path d="M244 204H356L336 262H264Z" fill="#0f4d51" />

                {/* First chute, and the pipework it hangs from */}
                <path d="M262 380L752 488" stroke="#d63c2a" strokeWidth="17" strokeLinecap="round" />

                {/* The drum */}
                <path d="M764 690L716 1000M1036 690L1084 742" stroke="#7d1c10" strokeWidth="26" strokeLinecap="round" />
                <path d="M1010 300V-400" stroke="#17696d" strokeWidth="54" />
                <circle cx={DRUM.x} cy={DRUM.y} r={DRUM.r + 34} fill="#a82a1c" />
                <circle cx={DRUM.x} cy={DRUM.y} r={DRUM.r + 20} fill="#d63c2a" />
                <circle cx={DRUM.x} cy={DRUM.y} r={DRUM.r - 14} fill="#33170b" />
                <g data-p="drum">
                  {[0, 60, 120, 180, 240, 300].map((a) => (
                    <g key={a} transform={`rotate(${a} ${DRUM.x} ${DRUM.y})`}>
                      <path d={`M${DRUM.x + 146} ${DRUM.y}L${DRUM.x + 104} ${DRUM.y - 16}`} stroke="#8a4a2a" strokeWidth="12" strokeLinecap="round" />
                      <circle cx={DRUM.x + 163} cy={DRUM.y} r="7" fill="#ffb59f" />
                    </g>
                  ))}
                </g>
                <g data-p="tumble">
                  {TUMBLE.map((_, i) => (
                    <g key={i} data-p={`t${i}`}>
                      <Bean />
                    </g>
                  ))}
                </g>
                {[0, 1, 2, 3].map((i) => (
                  <path key={i} data-p={`flame${i}`} d="M0 0C-26-14-18-46 0-74C18-46 26-14 0 0Z" fill={i % 2 ? "#fff3d6" : "#ff8f3c"} />
                ))}
                <rect x="780" y="744" width="222" height="16" rx="8" fill="#43200f" />
                <circle cx="1130" cy="392" r="62" fill="#fff3d6" stroke="#43200f" strokeWidth="9" />
                <path d="M1089 421A50 50 0 1 1 1171 421" fill="none" stroke="#d63c2a" strokeWidth="9" strokeDasharray="4 13" />
                <path data-p="needle" d="M1130 396V350" stroke="#43200f" strokeWidth="8" strokeLinecap="round" />
                <circle cx="1130" cy="392" r="9" fill="#43200f" />

                {/* Cooling ramps and the big fan */}
                <g strokeLinecap="round" strokeWidth="17" stroke="#17696d">
                  <path d="M1052 746L640 816" />
                  <path d="M548 882L992 956" />
                  <path d="M1066 1020L644 1092" />
                </g>
                <circle cx="1206" cy="936" r="134" fill="#fff3d6" />
                <circle cx="1206" cy="936" r="116" fill="#17696d" />
                <g data-p="fan" fill="#fff3d6">
                  {[0, 90, 180, 270].map((a) => (
                    <path key={a} transform={`rotate(${a} 1206 936)`} d="M1206 936C1200 890 1232 846 1272 850C1296 880 1262 926 1206 936Z" />
                  ))}
                </g>
                <circle cx="1206" cy="936" r="19" fill="#d63c2a" />
                <path d="M1206 1070V1800" stroke="#fff3d6" strokeWidth="22" />
                <g data-p="wind" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeDasharray="70 120">
                  <path d="M1060 872C940 850 820 890 560 852" />
                  <path d="M1050 930C900 960 800 900 520 940" />
                  <path d="M1060 984C930 990 800 1030 560 1004" />
                </g>

                {/* Scales */}
                <path d={`M${SCALE.x} ${SCALE.y}V1500`} stroke="#43200f" strokeWidth="24" />
                <path d="M300 1512H540L516 1476H324Z" fill="#43200f" />
                <g data-p="panL">
                  <path d="M0 0L-66 110M0 0L66 110" stroke="#43200f" strokeWidth="5" />
                  <path d="M-82 110H82C74 142 40 152 0 152S-74 142-82 110Z" fill="#d63c2a" />
                  <path d="M-40 108L-30 38H30L40 108Z" fill="#43200f" />
                  <rect x="-14" y="22" width="28" height="20" rx="7" fill="#43200f" />
                  <text x="0" y="92" className={s.sign} fill="#fff3d6" fontSize="30">
                    250
                  </text>
                </g>
                <g data-p="panR">
                  <path d="M0 0L-66 110M0 0L66 110" stroke="#43200f" strokeWidth="5" />
                  <g fill="#54280f">
                    {PAN.map((q, i) => (
                      <g key={i} transform={`translate(${q.x} ${103 + q.y * 0.5}) rotate(${q.a}) scale(.86)`}>
                        <Bean />
                      </g>
                    ))}
                  </g>
                  <path d="M-82 110H82C74 142 40 152 0 152S-74 142-82 110Z" fill="#d63c2a" />
                </g>
                <rect data-p="beam" x={SCALE.x - SCALE.arm - 12} y={SCALE.y - 10} width={SCALE.arm * 2 + 24} height="20" rx="10" fill="#43200f" />
                <circle cx={SCALE.x} cy={SCALE.y} r="24" fill="#d63c2a" />
                <rect x="352" y="1330" width="136" height="62" rx="10" fill="#fff3d6" />
                <text data-p="grams" x="420" y="1375" className={s.sign} fill="#43200f" fontSize="40">
                  249.8
                </text>

                {/* Chute to the bag */}
                <path d="M700 1408L1022 1480" stroke="#17696d" strokeWidth="17" strokeLinecap="round" />
                <path d="M780 1424V1760M960 1464V1700" stroke="#fff3d6" strokeWidth="12" />

                {/* The one we're following */}
                <g data-p="steam" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round">
                  <path d="M-12 0C-24-16 0-28-12-46M10-6C0-22 22-34 10-54" />
                </g>
                <g data-p="bean">
                  <circle r="32" fill="#fff" opacity=".55" />
                  <g data-p="beanSkin">
                    <Bean fill="#96b070" />
                  </g>
                </g>
                <rect data-p="gate" x="256" y="254" width="92" height="15" rx="7" fill="#d63c2a" />

                {/* The belt, the stamp and the slide */}
                <rect x="1000" y={BELT} width="730" height="60" rx="30" fill="#43200f" />
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <g key={i} data-p={`w${i}`}>
                    <circle cx={1040 + i * 128} cy={BELT + 30} r="21" fill="#fff3d6" />
                    <path d={`M${1040 + i * 128} ${BELT + 14}V${BELT + 46}`} stroke="#43200f" strokeWidth="7" />
                  </g>
                ))}
                <path d={`M1100 ${BELT + 60}V2300M1620 ${BELT + 60}V2300`} stroke="#fff3d6" strokeWidth="22" />
                <path d="M1722 1712C1768 1716 1776 1734 1800 1762L1964 1958" fill="none" stroke="#d63c2a" strokeWidth="17" strokeLinecap="round" />

                <path d={`M${STAMP - 104} 1200V${BELT}M${STAMP + 104} 1200V${BELT}`} stroke="#0f4d51" strokeWidth="16" />
                <g data-p="bag">
                  <path d="M-74-206H74L84-16C85-6 78 0 68 0H-68C-78 0-85-6-84-16Z" fill="#fff3d6" />
                  <path d="M42-206H74L84-16C85-6 78 0 68 0H44Z" fill="#ecd9ae" />
                  <path data-p="lid" d="M-74 0H74L68-46H-68Z" fill="#e2cc9b" />
                  <g data-p="label">
                    <rect x="-60" y="-158" width="120" height="118" rx="5" fill="#d63c2a" transform="rotate(-3)" />
                    <g transform="rotate(-3)" fill="#fff3d6">
                      <text y="-104" className={s.sign} fontSize="34" textLength={who.length > 6 ? 104 : undefined} lengthAdjust="spacingAndGlyphs">
                        {who}
                      </text>
                      <text y="-78" className={s.small}>
                        {GRINDS[grind]}
                      </text>
                      <text y="-58" className={s.small}>
                        Roasted {today}
                      </text>
                    </g>
                  </g>
                </g>
                <rect x={STAMP - 124} y="1186" width="248" height="44" rx="10" fill="#0f4d51" />
                <g data-p="stamp">
                  <rect x={STAMP - 13} y="1120" width="26" height="250" fill="#fff3d6" />
                  <rect x={STAMP - 74} y="1352" width="148" height="52" rx="9" fill="#17696d" />
                  <rect x={STAMP - 62} y="1402" width="124" height="16" fill="#d63c2a" />
                </g>

                {/* Your front door */}
                <rect x="1900" y={STEP.y} width="900" height="600" fill="#43200f" />
                <rect x="1960" y={STEP.y} width="390" height="26" fill="#fff3d6" />
                <rect x="2106" y="1590" width="268" height="510" fill="#fff3d6" />
                <rect x="2130" y="1614" width="220" height="486" fill="#ffb347" />
                <path d="M2296 2100V1986C2296 1964 2282 1950 2260 1950H2232C2210 1950 2196 1964 2196 1986V2100Z" fill="#a34f12" />
                <circle cx="2246" cy="1914" r="34" fill="#a34f12" />
                <g data-p="door">
                  <rect width="220" y="1614" height="486" fill="#17696d" />
                  <rect x="30" y="1644" width="160" height="150" rx="6" fill="#0f4d51" />
                  <rect x="30" y="1880" width="160" height="180" rx="6" fill="#0f4d51" />
                  <rect x="62" y="1826" width="96" height="22" rx="6" fill="#fff3d6" />
                  <circle cx="196" cy="1856" r="11" fill="#ffd45e" />
                  <text x="110" y="1744" className={s.sign} fill="#fff3d6" fontSize="64">
                    7
                  </text>
                </g>
                <circle cx="2412" cy="1840" r="17" fill="#d63c2a" stroke="#fff3d6" strokeWidth="7" />
              </g>
            </svg>

            <div className={s.slip}>
              <p className={s.brand}>
                <b>Tostado</b> Coffee, a bag at a time
              </p>
              <div key={step} className={s.step} aria-live="polite">
                <h3>{ordered && last ? `Thank you, ${who === "You" ? "whoever you are" : who}.` : STEPS[step].h}</h3>
                <p>{ordered && last ? "The drum’s warming up. You’ll get a photo of your bag when it’s stamped." : STEPS[step].p}</p>
              </div>
              {(step === 0 || last) && (
                <div className={s.order}>
                  <label>
                    Name for the bag
                    <input data-name value={name} maxLength={12} autoComplete="given-name" onChange={(e) => setName(e.target.value)} />
                  </label>
                  <div role="group" aria-label="How you’d like it">
                    {GRINDS.map((x, i) => (
                      <button key={x} type="button" aria-pressed={grind === i} onClick={() => setGrind(i)}>
                        {x}
                      </button>
                    ))}
                  </div>
                  {last && (
                    <button type="button" data-order className={s.go} onClick={() => setOrdered(true)}>
                      {ordered ? "Ordered" : "Send me one, €9"}
                    </button>
                  )}
                </div>
              )}
              <ol className={s.ticks} aria-hidden="true">
                {STEPS.map((x, i) => (
                  <li key={x.h} className={cx(i <= step && s.on)} />
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
