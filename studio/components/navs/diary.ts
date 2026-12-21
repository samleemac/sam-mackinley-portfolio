// A small working diary for the next-slot nav: who's in, what's already
// booked, and a search for the first gap long enough for the visit you want.
// Times are minutes from midnight.

export type Person = "Ana" | "Bruno";
export const PEOPLE: Person[] = ["Ana", "Bruno"];
export const OPEN = 9 * 60;
export const CLOSE = 18 * 60;
const STEP = 15;

export type Block = { from: number; to: number };
export type Day = { key: string; label: string; short: string; date: number; from: number; busy: Record<Person, Block[]> };
export type Slot = { day: string; label: string; who: Person; from: number; to: number };

// Three made-up days per person. Lunch is just another booking.
const BOOKED: Record<Person, [number, number][][]> = {
  Ana: [
    [[9, 10.5], [11, 13.75], [14.25, 15.25], [16, 17.5]],
    [[9, 9.75], [10.5, 12], [12.5, 14], [14.5, 18]],
    [[9.5, 11.5], [12, 14], [15.25, 16], [16.5, 17.5]],
  ],
  Bruno: [
    [[9, 12.25], [13, 15], [15.5, 18]],
    [[9, 11], [11.5, 14.25], [15.25, 16.5], [17, 18]],
    [[9, 10], [11, 13.5], [14, 15.5], [15.75, 18]],
  ],
};

export const hm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/** The next three weekdays, starting today if there's still time to come in. */
export function makeDays(now: Date): Day[] {
  const mins = now.getHours() * 60 + now.getMinutes();
  const out: Day[] = [];
  for (let k = 0; out.length < 3; k++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + k);
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    // An hour's notice today, so nobody books a time they can't make.
    const from = k === 0 ? Math.ceil((mins + 60) / STEP) * STEP : OPEN;
    if (from > CLOSE - 60) continue;
    const i = out.length;
    const name = d.toLocaleDateString("en-GB", { weekday: "short" });
    out.push({
      key: String(k),
      label: k === 0 ? "Today" : k === 1 ? "Tomorrow" : name,
      short: name,
      date: d.getDate(),
      from: Math.max(OPEN, from),
      busy: {
        Ana: BOOKED.Ana[i].map(([a, b]) => ({ from: a * 60, to: b * 60 })),
        Bruno: BOOKED.Bruno[i].map(([a, b]) => ({ from: a * 60, to: b * 60 })),
      },
    });
  }
  return out;
}

/** Every start that fits, soonest first. One per gap edge, so times don't leave dead gaps. */
export function findSlots(days: Day[], len: number, who: Person | null): Slot[] {
  const out: Slot[] = [];
  for (const d of days) {
    for (const person of PEOPLE) {
      if (who && person !== who) continue;
      let at = OPEN;
      for (const b of [...d.busy[person], { from: CLOSE, to: CLOSE }]) {
        const a = Math.max(at, d.from);
        const last = b.from - len;
        if (last >= a) {
          out.push({ day: d.key, label: d.label, who: person, from: a, to: a + len });
          if (last - a >= len) out.push({ day: d.key, label: d.label, who: person, from: last, to: last + len });
        }
        at = Math.max(at, b.to);
      }
    }
  }
  const order = new Map(days.map((d, i) => [d.key, i]));
  return out.sort((a, b) => (order.get(a.day) ?? 0) - (order.get(b.day) ?? 0) || a.from - b.from);
}
