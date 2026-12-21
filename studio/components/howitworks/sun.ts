// Where the sun is, worked out from the date and the place (the standard
// low-precision solar formulas, good to about a minute). Santiago de
// Compostela, shown in Spanish time.

const LAT = 42.88;
const LON = -8.54;
const RAD = Math.PI / 180;
const DAY = 86400000;

function solar(ms: number) {
  const d = ms / DAY - 10957.5;
  const g = (357.529 + 0.98560028 * d) * RAD;
  const L = (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
  const e = (23.439 - 0.00000036 * d) * RAD;
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
  const gmst = (18.697374558 + 24.06570982441908 * d) * 15;
  const ha = (gmst + LON) * RAD - ra;
  return { dec, ha };
}

/** Height above the horizon, in degrees. */
export function height(ms: number) {
  const { dec, ha } = solar(ms);
  const lat = LAT * RAD;
  return Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(ha)) / RAD;
}

/** Compass direction in degrees, clockwise from north. */
export function bearing(ms: number) {
  const { dec, ha } = solar(ms);
  const lat = LAT * RAD;
  const az = Math.atan2(Math.sin(ha), Math.cos(ha) * Math.sin(lat) - Math.tan(dec) * Math.cos(lat));
  return (az / RAD + 180 + 360) % 360;
}

const POINTS = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];
export const point = (deg: number) => POINTS[Math.round(deg / 45) % 8];

/** When the afternoon sun drops to a given height, searched to the second. */
function dropsTo(deg: number, noon: number) {
  let lo = noon;
  let hi = noon + DAY / 2;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (height(mid) > deg) lo = mid;
    else hi = mid;
  }
  return lo;
}

export type Light = { noon: number; golden: number; set: number; dusk: number; west: string };

/** The evening light on a day. `day` is midnight UTC of that date. */
export function lightOn(day: number): Light {
  // Highest point: search the middle of the day.
  let noon = day + DAY / 2;
  for (let step = 3600000; step > 1000; step /= 2) {
    while (height(noon + step) > height(noon)) noon += step;
    while (height(noon - step) > height(noon)) noon -= step;
  }
  const set = dropsTo(-0.833, noon);
  return { noon, golden: dropsTo(6, noon), set, dusk: dropsTo(-6, noon), west: point(bearing(set)) };
}

const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });
export const hhmm = (ms: number) => time.format(ms);
const date = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
export const dayName = (ms: number) => date.format(ms).replace(",", "");
export { DAY };
