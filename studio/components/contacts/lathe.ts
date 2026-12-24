// The sound side of Cut a record: a microphone that hands over raw sound, a
// deck that plays it at whatever speed the disc is being turned, and a mumble
// for people who'd rather type.

/** Groove points for each second of sound. */
export const RATE = 480;

// Runs on the audio thread. Sound comes in while recording; going out, the
// needle's speed is whatever the disc is doing, backwards included.
const DECK = `class Deck extends AudioWorkletProcessor{
constructor(){super();this.b=null;this.p=0;this.r=0;this.want=0;this.to=0;this.rec=false;
this.port.onmessage=({data:d})=>{if(d.buf){this.b=d.buf;this.p=0}if("rec"in d)this.rec=d.rec;if("rate"in d){this.want=d.rate;this.to=d.to;if(d.jump){this.p=d.to;this.r=d.rate}}}}
process(i,o){const m=i[0]&&i[0][0];if(this.rec&&m)this.port.postMessage(m.slice());
const out=o[0][0];if(this.b&&out){for(let k=0;k<out.length;k++){this.r+=(this.want-this.r)*0.004;this.p+=this.r;
const f=Math.floor(this.p),t=this.p-f,a=this.b[f]||0,c=this.b[f+1]||0;out[k]=(a+(c-a)*t)*Math.min(1,Math.abs(this.r)*4)}
this.p+=(this.to-this.p)*0.02}return true}}
registerProcessor("deck",Deck)`;

export type Deck = {
  sr: number;
  listen: () => Promise<void>;
  hush: () => void;
  load: (pcm: Float32Array) => void;
  /** Speed of the needle through the sound, and where it should be by now. */
  turn: (rate: number, at: number, jump?: boolean) => void;
  close: () => void;
};

export async function makeDeck(onSound: (chunk: Float32Array) => void): Promise<Deck> {
  const ac = new AudioContext();
  const url = URL.createObjectURL(new Blob([DECK], { type: "text/javascript" }));
  try {
    await ac.audioWorklet.addModule(url);
  } finally {
    URL.revokeObjectURL(url);
  }
  const node = new AudioWorkletNode(ac, "deck", { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1] });
  node.port.onmessage = (e) => onSound(e.data as Float32Array);
  node.connect(ac.destination);
  let mic: MediaStream | null = null;
  const hush = () => {
    node.port.postMessage({ rec: false });
    mic?.getTracks().forEach((t) => t.stop());
    mic = null;
  };
  return {
    sr: ac.sampleRate,
    async listen() {
      mic = await navigator.mediaDevices.getUserMedia({ audio: true });
      await ac.resume();
      ac.createMediaStreamSource(mic).connect(node);
      node.port.postMessage({ rec: true });
    },
    hush,
    load(pcm) {
      ac.resume();
      node.port.postMessage({ buf: pcm });
    },
    turn: (rate, at, jump) => node.port.postMessage({ rate, to: at, jump }),
    close() {
      hush();
      ac.close();
    },
  };
}

/** Typed words as a sort of talking: a blip for each letter, open for vowels, a breath at full stops. */
export function mumble(text: string, sr = 8000) {
  const beat = 0.062;
  const notes: { t: number; f: number; a: number }[] = [];
  let t = 0.1;
  [...text.toLowerCase()].forEach((ch, i) => {
    if (/[.!?]/.test(ch)) t += 0.34;
    else if (/[,;:]/.test(ch)) t += 0.18;
    else if (/\s/.test(ch)) t += 0.07;
    else {
      const c = ch.charCodeAt(0);
      const open = "aeiouáéíóú".includes(ch);
      notes.push({ t, f: 128 + ((c * 37) % 90) + Math.sin(i / 5) * 26, a: open ? 0.85 : 0.34 });
      t += open ? beat * 1.25 : beat;
    }
  });
  const out = new Float32Array(Math.ceil((t + 0.2) * sr));
  for (const n of notes) {
    const from = Math.floor(n.t * sr);
    const len = Math.floor(beat * 1.6 * sr);
    for (let k = 0; k < len && from + k < out.length; k++) {
      const env = Math.sin((Math.PI * k) / len);
      const p = (2 * Math.PI * n.f * k) / sr;
      out[from + k] += env * n.a * 0.5 * (Math.sin(p) + 0.5 * Math.sin(p * 2.02) + 0.28 * Math.sin(p * 5.1));
    }
  }
  return out;
}

/** The loudest moment in each slice of sound, sign and all: what the cutter does. */
export function peak(pcm: Float32Array, sr: number, i: number) {
  const a = Math.floor((i * sr) / RATE);
  const b = Math.min(pcm.length, Math.floor(((i + 1) * sr) / RATE));
  let best = 0;
  for (let k = a; k < b; k += 2) if (Math.abs(pcm[k]) > Math.abs(best)) best = pcm[k];
  return best;
}
