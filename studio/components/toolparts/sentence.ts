// Reads a booking request written as one sentence ("table for 4 on Friday
// at 9, one vegetarian") into the fields a restaurant needs. Each field
// remembers the words it came from, and whether it's what the person said
// or a guess (9 could be 9am; "Friday" needs a date).

export type Kind = "people" | "day" | "time" | "note" | "contact";
export type Field = {
  kind: Kind;
  value: string;
  from: [number, number];
  guessed?: string; // why it's a guess, shown beside it
  alt?: string; // the other way to read it
  date?: Date;
};

const NUM: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  a: 2, couple: 2,
};
const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const dayLabel = (d: Date) => `${SHORT[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;

const NOTES: [RegExp, string][] = [
  [/\b(?:one|two|three|\d+)?\s*(?:of us (?:is|are) )?vegetarians?\b/i, "Vegetarian"],
  [/\bvegans?\b/i, "Vegan"],
  [/\b(?:coeliac|celiac|gluten[- ]free|no gluten)\b/i, "Gluten-free"],
  [/\bbirthday\b/i, "Birthday"],
  [/\bhigh ?chair\b/i, "High chair"],
  [/\b(?:terrace|outside)\b/i, "Terrace"],
  [/\bdogs?\b/i, "Dog"],
  [/\b(?:wheelchair|step[- ]free)\b/i, "Step-free"],
  [/\banniversary\b/i, "Anniversary"],
];

export function readSentence(text: string, today: Date | null): Field[] {
  const out: Field[] = [];
  let m: RegExpExecArray | null;

  // People: "for 4", "table for four", "4 people", "two of us", "a couple"
  const ppl =
    /\b(?:for|table for|party of)\s+(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b(?!\s*(?:pm|am|:|\.\d|o'?clock))/i.exec(text) ||
    /\b(\d{1,2}|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+(?:people|of us|adults|guests|persons)\b/i.exec(text) ||
    /\b(a couple)\b/i.exec(text);
  if (ppl) {
    const w = ppl[1].toLowerCase();
    const n = /\d/.test(w) ? Number(w) : NUM[w.replace("a couple", "couple")] ?? 2;
    const start = ppl.index + ppl[0].indexOf(ppl[1]);
    out.push({ kind: "people", value: `${n} ${n === 1 ? "person" : "people"}`, from: [start, start + ppl[1].length] });
  }

  // Day: today, tonight, tomorrow, or a weekday.
  const dm = /\b(today|tonight|tomorrow|(?:this |next )?(?:sun|mon|tues?|wed(?:nes)?|thu(?:rs)?|fri|sat(?:ur)?)(?:day)?)\b/i.exec(text);
  if (dm) {
    const w = dm[1].toLowerCase();
    let value = "";
    let guessed: string | undefined;
    let date: Date | undefined;
    if (today) {
      const d = new Date(today);
      if (w === "tomorrow") d.setDate(d.getDate() + 1);
      else if (w !== "today" && w !== "tonight") {
        const bare = w.replace(/^(?:this|next) /, "");
        const idx = DAYS.findIndex((x) => x.startsWith(bare.slice(0, 3)));
        let add = (idx - d.getDay() + 7) % 7;
        if (w.startsWith("next ") && add === 0) add = 7;
        d.setDate(d.getDate() + add);
        guessed = add === 0 ? "today" : add < 7 ? "the coming one" : "next week";
      }
      value = dayLabel(d);
      date = d;
    } else value = w;
    out.push({ kind: "day", value, from: [dm.index, dm.index + dm[0].length], guessed, date });
  }

  // Time: 21:30, 9pm, at 9, half eight.
  const tm =
    /\b(\d{1,2})[:.](\d{2})\s*(am|pm)?\b/i.exec(text) ||
    /\b(\d{1,2})\s*(am|pm)\b/i.exec(text) ||
    /\bat\s+(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b(?!\s*(?:people|of us))/i.exec(text) ||
    /\bhalf (one|two|three|four|five|six|seven|eight|nine|ten|eleven)\b/i.exec(text);
  if (tm) {
    let h = 0;
    let min = 0;
    let ampm = "";
    const g1 = tm[1].toLowerCase();
    h = /\d/.test(g1) ? Number(g1) : NUM[g1];
    if (/half/i.test(tm[0])) min = 30;
    if (tm[2] && /\d/.test(tm[2])) min = Number(tm[2]);
    ampm = (tm[3] || (tm[2] && !/\d/.test(tm[2]) ? tm[2] : "") || "").toLowerCase();
    let guessed: string | undefined;
    let alt: string | undefined;
    const fmt = (hh: number) => `${String(hh).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
    if (ampm === "pm" && h < 12) h += 12;
    else if (ampm === "am" && h === 12) h = 0;
    else if (!ampm && h < 12 && h > 0 && !/:/.test(tm[0])) {
      // "at 9": a restaurant reads that as the evening unless it's lunchtime.
      alt = fmt(h);
      guessed = h <= 6 ? "we read it as the afternoon" : "we read it as the evening";
      h += 12;
    }
    out.push({ kind: "time", value: fmt(h % 24), from: [tm.index, tm.index + tm[0].length], guessed, alt });
  }

  // Notes for the kitchen.
  for (const [re, label] of NOTES) {
    const nm = re.exec(text);
    if (nm) out.push({ kind: "note", value: label, from: [nm.index, nm.index + nm[0].length] });
  }

  // A way to reply: a phone number or an email.
  if ((m = /[\w.+-]+@[\w-]+\.[\w.]+/.exec(text))) out.push({ kind: "contact", value: m[0], from: [m.index, m.index + m[0].length] });
  else if ((m = /(?:\+?\d[\d ]{7,}\d)/.exec(text))) out.push({ kind: "contact", value: m[0].replace(/\s+/g, " "), from: [m.index, m.index + m[0].length] });

  return out;
}

// Kitchen hours: lunch 13:00 to 15:30, dinner 20:00 to 23:00, closed Mondays.
export function checkSlot(day: Date | null, time: string | null, people: number | null) {
  const out: { kind: Kind; msg: string; fix?: string }[] = [];
  if (day && day.getDay() === 1) out.push({ kind: "day", msg: "We're closed on Mondays.", fix: "tuesday" });
  if (time) {
    const [h, m] = time.split(":").map(Number);
    const t = h * 60 + m;
    const lunch = t >= 13 * 60 && t <= 15 * 60 + 30;
    const dinner = t >= 20 * 60 && t <= 23 * 60;
    if (!lunch && !dinner) {
      const fix = t < 13 * 60 || (t > 15 * 60 + 30 && t < 17 * 60 + 45) ? (t < 13 * 60 ? "13:00" : "15:30") : t < 20 * 60 ? "20:00" : "23:00";
      out.push({ kind: "time", msg: `The kitchen's open 13:00 to 15:30 and 20:00 to 23:00.`, fix });
    }
  }
  if (people && people > 10) out.push({ kind: "people", msg: "For 11 or more it's the private room. We'll call you to arrange it." });
  return out;
}
