"use client";

import { useRef, useState } from "react";
import { clamp, ease, mix, span, src, useScroller } from "./scroll";
import { Chip, Next } from "./Shell";
import s from "./fibber.module.css";

// Fibber: a dog who swears nobody's fed him, and is far too long for that to
// be true. Scrolling walks past him, and the day's meals go by on his side.
//
// Four rules hold the page together: two loud colours, one enormous line per
// screen, one thing to buy, and type that does the explaining. The dog, the
// bag and the kibble are 3D models. His middle is one short piece of coat
// that repeats, so he's as long as the list on him needs.

const MEALS = [
  ["07:00", "Breakfast"],
  ["07:20", "Breakfast, from Dad"],
  ["12:45", "Your crusts"],
  ["16:10", "The cat’s tea"],
  ["18:00", "Dinner"],
  ["18:15", "Dinner, from Mum"],
];

/** The letters weigh what the dog weighs, near enough: thin to black, narrow to wide. */
const DOGS = [
  { name: "Whippet", kg: 13, says: "Mostly legs.", wght: 160, wdth: 62, bag: 6 },
  { name: "Collie", kg: 20, says: "Has a job.", wght: 420, wdth: 74, bag: 9 },
  { name: "Labrador", kg: 30, says: "Would eat the bag.", wght: 680, wdth: 92, bag: 12 },
  { name: "Mastiff", kg: 75, says: "Is the sofa.", wght: 900, wdth: 125, bag: 24 },
];
/** The usual sum for a neutered adult: 1.6 × 70 × kg^0.75 calories a day, at 370 per 100g. */
const grams = (kg: number) => Math.round((1.6 * 70 * Math.pow(kg, 0.75)) / 3.7 / 5) * 5;
const price = (bag: number) => Math.round(bag * 3.4 + 6);

/** share: per cent of the bag. em: how wide the word is at size 1, so its size can be worked out from its share. */
const INSIDE = [
  { name: "Chicken", share: 50, em: 3.15 },
  { name: "Sweet potato", share: 24, em: 5.54 },
  { name: "Peas", share: 14, em: 1.87 },
  { name: "Salmon oil", share: 8, em: 4.37 },
  { name: "Vitamins", share: 4, em: 3.55 },
];
/** Area of the word is its share of the bag, with chicken filling the line. */
const size = (i: (typeof INSIDE)[number]) => Math.sqrt((i.share / i.em) * (INSIDE[0].em / INSIDE[0].share)) / INSIDE[0].em;

/** How long one piece of coat is, for one unit of dog. */
const COAT = (864 / 624) * 1.3;

export function Fibber() {
  const root = useRef<HTMLElement>(null);
  const [dog, setDog] = useState(2);
  const [asked, setAsked] = useState(false);
  const d = DOGS[dog];

  useScroller(root, (sc, $) => {
    const run = $("[data-run]");
    const stage = $("[data-stage]");
    const words = $("[data-words]");
    const button = $("[data-words] > a");
    const hound = $("[data-hound]");
    const front = $("[data-front]");
    const middle = $("[data-middle]");
    const rear = $("[data-rear]");
    const tail = $("[data-tail]");
    const shop = $("[data-shop]");
    const bag = $("[data-bag]");
    let wag = 0;
    let inView = false;
    let long = 0;
    let wide = 0;

    // He's as long as his list (rounded up to whole pieces of coat, so the
    // pieces meet), and the scroll is as long as he is.
    const fit = () => {
      const em = parseFloat(getComputedStyle(hound).fontSize);
      if (stage.clientWidth !== wide) {
        wide = stage.clientWidth;
        middle.style.width = "";
        middle.style.width = `${(Math.ceil(middle.offsetWidth / (COAT * em)) * COAT).toFixed(3)}em`;
      }
      if (sc.still) return;
      const px = hound.offsetWidth + em * 0.3;
      if (Math.abs(px - long) < 2) return;
      long = px;
      run.style.height = `${Math.round(px + stage.clientWidth * 1.15 + stage.clientHeight)}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(hound);
    ro.observe(stage);

    sc.pin(
      run,
      (p) => {
        const w = stage.clientWidth;
        const h = stage.clientHeight;
        const em = parseFloat(getComputedStyle(hound).fontSize);
        const css = getComputedStyle(stage);
        const [start, nose, above] = ["--start", "--nose", "--from"].map((v) => parseFloat(css.getPropertyValue(v)));
        // On a tall screen he stands under the button, however much room that leaves.
        const k0 = above > 0 ? Math.min(start, (h - button.offsetTop - button.offsetHeight - 10) / (2.72 * em)) : start;
        // First he comes closer, then he goes by, and goes by, and goes by.
        // The camera steps back at the end to get all of the tail in.
        const all = hound.offsetWidth + em * 0.3;
        const k1 = Math.max(k0, 0.42) * 1.08;
        const k = mix(mix(k0, 1, ease(p, 0, 0.16)), k1, ease(p, 0.76, 0.88));
        const from = w * nose;
        const x = w / 2 - mix((w / 2 - from) / k0, all + w / 2 / k1, span(p, 0, 0.94)) * k;
        hound.style.transform = `translate3d(${x.toFixed(1)}px,0,0) scale(${k.toFixed(4)})`;
        front.style.visibility = x + front.offsetWidth * k < 0 ? "hidden" : "visible";
        words.style.transform = `translate3d(${(Math.min(0, x - from) * 0.9).toFixed(1)}px,0,0)`;
        words.style.visibility = x - from < -w * 1.3 ? "hidden" : "visible";
        // The shop is on the end of him.
        const edge = clamp((x + all * k) / w);
        shop.style.transform = `translate3d(${(edge * w).toFixed(1)}px,0,0)`;
        shop.style.visibility = edge > 0.999 ? "hidden" : "visible";
        shop.inert = edge > 0.5;
        const drop = ease(1 - edge, 0.45, 1);
        bag.style.transform = `translate3d(0,${((1 - drop) * h * above).toFixed(1)}px,0) rotate(${((1 - drop) * 9).toFixed(2)}deg)`;
        inView = x + hound.offsetWidth * k < w * 1.6 && edge > 0;
      },
      0,
    );
    // He's pleased about something.
    sc.tick((dt) => {
      if (!inView || sc.still) return false;
      wag += dt * 15;
      tail.style.rotate = `${(Math.sin(wag) * 17 - 4).toFixed(2)}deg`;
      return rear.isConnected;
    });

    // The dogs put the weight on as they come up the screen.
    const list = $("[data-dogs]");
    const names = [...list.querySelectorAll<HTMLElement>("[data-name]")];
    sc.pass(
      list,
      (p, x) =>
        names.forEach((e, i) => {
          const t = x.still ? 1 : ease(p, 0.1 + i * 0.05, 0.36 + i * 0.05);
          e.style.fontVariationSettings = `"wght" ${Math.round(mix(100, DOGS[i].wght, t))}, "wdth" ${mix(62, DOGS[i].wdth, t).toFixed(1)}`;
        }),
      0.5,
    );
    return () => ro.disconnect();
  });

  const pick = (i: number) => {
    setDog(i);
    setAsked(false);
  };

  return (
    <main id="main" data-landing="dogs" ref={root} className={s.root}>
      <section className={s.run} data-run id="top" aria-label="Fibber">
        <div className={s.stage} data-stage>
          <div className={s.words} data-words>
            <header className={s.bar}>
              <a href="#top" className={s.logo}>
                Fibber
              </a>
              <nav aria-label="Fibber">
                <a href="#dogs">How big&rsquo;s your dog?</a>
                <a href="#inside">What&rsquo;s in it</a>
              </nav>
            </header>
            <h1 className={s.lie}>
              <span>I haven&rsquo;t</span> <span>eaten</span> <span>all day.</span>
            </h1>
            <a href="#dogs" className={s.buy}>
              Feed him, from £{price(DOGS[0].bag)} a month
            </a>
          </div>

          <div className={s.hound} data-hound>
            {/* eslint-disable @next/next/no-img-element */}
            <img className={s.front} data-front src={src("dogs/front")} alt="A ginger sausage dog in a yellow collar, looking at you as if nobody has ever fed him" fetchPriority="high" />
            <div className={s.middle} data-middle>
              <h2 className={s.sr}>What he&rsquo;s had today</h2>
              <ol>
                {MEALS.map(([at, what]) => (
                  <li key={at}>
                    <time>{at}</time>
                    <span>{what}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className={s.rear} data-rear>
              <img className={s.tail} data-tail src={src("dogs/tail")} alt="" />
              <img src={src("dogs/rear")} alt="" />
            </div>
          </div>

          {/* For anyone who's asked for less movement: the same list, standing still. */}
          <ol className={s.flat} aria-hidden="true">
            {MEALS.map(([at, what]) => (
              <li key={at}>
                {at}
                <span>{what}</span>
              </li>
            ))}
          </ol>

          <div className={s.shop} data-shop>
            <div className={s.deal}>
              <h2 className={s.huge}>
                <span>One bag.</span> <span>Every</span> <span>month.</span>
              </h2>
              <p className={s.line}>From £{price(DOGS[0].bag)}, postage included.</p>
              <a href="#dogs" className={s.buy}>
                Find his bag
              </a>
              <p className={s.note}>Skip or stop any month.</p>
            </div>
            <img className={s.bag} data-bag src={src("dogs/bag")} alt="A blue sack of Fibber dog food with bone-shaped kibble spilled in front of it" />
          </div>
        </div>
      </section>

      <section className={s.dogs} id="dogs" aria-labelledby="which">
        <h2 id="which" className={s.line}>
          How big is he?
        </h2>
        <div className={s.names} data-dogs role="radiogroup" aria-labelledby="which">
          {DOGS.map((x, i) => (
            <label key={x.name} className={s.name} data-on={i === dog || undefined}>
              <input type="radio" name="dog" checked={i === dog} onChange={() => pick(i)} />
              <span data-name>{x.name}</span>
              <small>
                {x.kg}kg. {x.says}
              </small>
            </label>
          ))}
        </div>
        <div className={s.order}>
          <button type="button" className={s.buy} onClick={() => setAsked(true)}>
            Get {d.bag}kg a month, £{price(d.bag)}
          </button>
          <p className={s.note} aria-live="polite">
            {asked ? "Fibber's made up, so nothing's on its way. Don't tell him." : `That's ${grams(d.kg)}g a day for a neutered adult. Puppies need a different sum, so ask your vet.`}
          </p>
        </div>
        <div className={s.bowl} aria-hidden="true">
          {DOGS.map((x, i) => (
            <img key={x.name} src={src(`dogs/bowl-${i}`)} alt="" loading="lazy" data-on={i === dog || undefined} />
          ))}
        </div>
      </section>

      <section className={s.inside} id="inside" aria-labelledby="what">
        <h2 id="what" className={s.line}>
          What&rsquo;s in it. The bigger the word, the more there is.
        </h2>
        <ul className={s.parts}>
          {INSIDE.map((i) => (
            <li key={i.name} style={{ ["--k" as string]: size(i).toFixed(4) }}>
              <span>{i.name}</span>
              <small>{i.share}%</small>
            </li>
          ))}
        </ul>
      </section>

      <Before />
      <Next slug="dogs" />
      <Chip slug="dogs" />
    </main>
  );
}

/* ---------- The same page, without the four rules ---------- */

const RULES = [
  ["Turn the colour up", "Blue and yellow, because they're the two a dog sees best. No beige."],
  ["Make one thing huge", "One line fills each screen. The dog doesn't fit on his."],
  ["Take things away", "One food, one bag, one button. No banner, no badges, no six flavours."],
  ["Let the type explain", "Heavy dog, heavy letters. More chicken, bigger chicken. No icons needed."],
];

function Before() {
  const [at, setAt] = useState(50);
  return (
    <section className={s.before} aria-labelledby="four">
      <div className={s.wipe} style={{ ["--at" as string]: `${at}%` }}>
        <picture>
          <source media="(max-width: 699px)" srcSet={src("dogs/poster-s")} />
          <img src={src("dogs/poster")} alt="After: the top of this page" loading="lazy" />
        </picture>
        <div className={s.dull} role="img" aria-label="Before: the same page in cream, with a small serif heading, five links, two buttons and a photo in a rounded box">
          <div aria-hidden="true">
            <p className={s.dBanner}>Subscribe and save 10% · Free delivery over £30 · New: Puppy</p>
            <div className={s.dBar}>
              <b>Fibber</b>
              <span>Shop</span>
              <span>Our story</span>
              <span>Recipes</span>
              <span>Journal</span>
              <i>Basket (0)</i>
            </div>
            <div className={s.dMain}>
              <div>
                <em>Natural nutrition</em>
                <h3>Wholesome dog food, delivered to your door.</h3>
                <p>Thoughtfully crafted recipes made with real ingredients, for happier, healthier dogs.</p>
                <i>Shop now</i> <u>Learn more</u>
              </div>
              <span className={s.dPic}>
                <img src={src("dogs/bowl-1")} alt="" loading="lazy" />
              </span>
            </div>
          </div>
        </div>
        <span className={s.seam} aria-hidden="true" />
        <input type="range" min={0} max={100} value={at} onChange={(e) => setAt(Number(e.target.value))} aria-label="Compare before and after" />
      </div>
      <div className={s.four}>
        <h2 id="four" className={s.huge}>
          Same food. Four rules.
        </h2>
        <ol>
          {RULES.map(([a, b]) => (
            <li key={a}>
              <h3>{a}</h3>
              <p>{b}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
