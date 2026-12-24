// The sound for the radio, all made here: hiss, the whistle you get beside a
// station, and a small tune for each. Nothing is built until it's switched on.

export type Wireless = { tune: (station: number, off: number) => void; off: () => void };

// [beat, note, length]. Notes are MIDI numbers.
type Note = [number, number, number];
type Tune = { bpm: number; beats: number; lead: OscillatorType; notes: Note[]; bass: Note[]; swing?: boolean };
const TUNES: Tune[] = [
  // Opening hours: a tidy little waltz.
  { bpm: 168, beats: 12, lead: "triangle", notes: [[0, 76, 1.8], [2, 74, 0.9], [3, 72, 2.6], [6, 74, 0.9], [7, 76, 0.9], [8, 77, 0.9], [9, 79, 2.6]], bass: [[0, 48, 0.8], [1, 64, 0.4], [2, 64, 0.4], [3, 45, 0.8], [4, 60, 0.4], [5, 60, 0.4], [6, 50, 0.8], [7, 65, 0.4], [8, 65, 0.4], [9, 43, 0.8], [10, 62, 0.4], [11, 62, 0.4]] },
  // This week: something to dance to.
  { bpm: 132, beats: 8, lead: "square", notes: [[0, 67, 0.4], [0.75, 70, 0.4], [1.5, 72, 0.7], [3, 70, 0.4], [3.5, 67, 0.4], [4, 65, 0.4], [4.75, 67, 0.4], [5.5, 63, 1.2]], bass: [[0, 36, 0.6], [1.5, 43, 0.4], [2, 48, 0.6], [3, 43, 0.4], [4, 41, 0.6], [5.5, 48, 0.4], [6, 39, 0.6], [7, 46, 0.6]] },
  // Telephone: it's for you.
  { bpm: 120, beats: 12, lead: "sine", notes: [0, 1].flatMap((r) => Array.from({ length: 12 }, (_, i): Note => [r * 1.6 + i * 0.1, i % 2 ? 88 : 85, 0.09])), bass: [] },
  // Find us: pipes, over a drone.
  { bpm: 104, beats: 8, lead: "sawtooth", notes: [[0, 74, 0.9], [1, 76, 0.4], [1.5, 77, 0.4], [2, 79, 0.9], [3, 77, 0.4], [3.5, 76, 0.4], [4, 74, 0.9], [5, 72, 0.4], [5.5, 74, 0.4], [6, 76, 1.8]], bass: [[0, 50, 7.9], [0, 57, 7.9]] },
  // Prices: a cha-cha for the till.
  { bpm: 126, beats: 8, lead: "triangle", notes: [[0, 81, 0.3], [1, 77, 0.3], [2, 74, 0.25], [2.5, 74, 0.25], [3, 77, 0.6], [4, 79, 0.3], [5, 76, 0.3], [6, 72, 0.25], [6.5, 72, 0.25], [7, 76, 0.6]], bass: [[0, 38, 0.6], [1.5, 45, 0.4], [3, 50, 0.5], [4, 43, 0.6], [5.5, 48, 0.4], [7, 48, 0.5]] },
  // Write: morse for OLA.
  { bpm: 60, beats: 6, lead: "sine", notes: ((): Note[] => {
    let t = 0;
    const out: Note[] = [];
    for (const letter of ["---", ".-..", ".-"]) {
      for (const s of letter) {
        const l = s === "-" ? 0.3 : 0.1;
        out.push([t, 81, l]);
        t += l + 0.1;
      }
      t += 0.25;
    }
    return out;
  })(), bass: [] },
];

export function wireless(): Wireless | null {
  const AC = window.AudioContext;
  if (!AC) return null;
  const ac = new AC();
  const out = ac.createGain();
  out.gain.value = 0;
  out.gain.linearRampToValueAtTime(0.5, ac.currentTime + 0.4);
  out.connect(ac.destination);
  // A small speaker in a wooden box: no lows, no highs, a bit of a honk.
  const hp = ac.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 260;
  const pk = ac.createBiquadFilter();
  pk.type = "peaking";
  pk.frequency.value = 950;
  pk.gain.value = 5;
  const lp = ac.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 3300;
  hp.connect(pk).connect(lp).connect(out);

  const len = ac.sampleRate * 2;
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  let b = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    b = b * 0.92 + w * 0.08;
    d[i] = w * 0.35 + b * 2 + (Math.random() > 0.9996 ? (Math.random() - 0.5) * 4 : 0);
  }
  const hiss = ac.createBufferSource();
  hiss.buffer = buf;
  hiss.loop = true;
  const hissGain = ac.createGain();
  hissGain.gain.value = 0;
  hiss.connect(hissGain).connect(hp);
  hiss.start();
  const whistle = ac.createOscillator();
  const whistleGain = ac.createGain();
  whistleGain.gain.value = 0;
  whistle.connect(whistleGain).connect(hp);
  whistle.start();
  const music = ac.createGain();
  music.gain.value = 0;
  music.connect(hp);

  let on = -1;
  let from = 0;
  let done = 0;
  const play = (at: number, midi: number, long: number, type: OscillatorType, vol: number) => {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.012);
    g.gain.setTargetAtTime(vol * 0.55, at + 0.03, 0.12);
    g.gain.setTargetAtTime(0, at + long, 0.03);
    o.connect(g).connect(music);
    o.start(at);
    o.stop(at + long + 0.25);
  };
  const ahead = () => {
    if (on < 0) return;
    const t = TUNES[on];
    const beat = 60 / t.bpm;
    const loop = t.beats * beat;
    const until = ac.currentTime + 0.35;
    while (from + done * loop < until + loop) {
      const base = from + done * loop;
      if (base > until) break;
      for (const [b0, n, l] of t.notes) play(base + b0 * beat, n, l * beat, t.lead, t.lead === "square" || t.lead === "sawtooth" ? 0.09 : 0.2);
      for (const [b0, n, l] of t.bass) play(base + b0 * beat, n, l * beat, "triangle", 0.17);
      done++;
    }
  };
  const timer = window.setInterval(ahead, 120);
  return {
    tune(station, off) {
      const t = ac.currentTime;
      const clear = Math.max(0, 1 - off * 1.25);
      hissGain.gain.setTargetAtTime(0.03 + (1 - clear) * 0.34, t, 0.04);
      music.gain.setTargetAtTime(clear ** 1.6 * 0.9, t, 0.04);
      const near = off > 0.12 && off < 1 ? Math.sin((off - 0.12) / 0.88 * Math.PI) : 0;
      whistleGain.gain.setTargetAtTime(near * 0.05, t, 0.03);
      whistle.frequency.setTargetAtTime(180 + off * 1900, t, 0.02);
      const want = off < 1 ? station : -1;
      if (want !== on) {
        on = want;
        from = t + 0.05;
        done = 0;
        ahead();
      }
    },
    off() {
      window.clearInterval(timer);
      out.gain.setTargetAtTime(0, ac.currentTime, 0.05);
      window.setTimeout(() => void ac.close(), 300);
    },
  };
}
