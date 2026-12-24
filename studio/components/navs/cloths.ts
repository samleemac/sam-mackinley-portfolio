// The twelve cloths in the minimap nav, each drawn as a repeating tile so the
// page and its miniature print from the same block at any size.

export type Cloth = {
  name: string;
  year: number;
  line: string;
  price: number;
  /** Label colours: the patch and the ink on it. */
  patch: string;
  ink: string;
  /** Section height, in hundredths of the frame. */
  tall: number;
  side: "l" | "r";
  /** Tile size in px. */
  tile: number;
  paint: (g: CanvasRenderingContext2D, t: number) => void;
};

const fill = (g: CanvasRenderingContext2D, c: string, t: number) => {
  g.fillStyle = c;
  g.fillRect(-1, -1, t + 2, t + 2);
};
/** Draw something nine times, so what falls off one edge comes in at the other. */
const wrap = (g: CanvasRenderingContext2D, t: number, x: number, y: number, r: number, draw: () => void) => {
  for (const ox of [-t, 0, t])
    for (const oy of [-t, 0, t]) {
      g.save();
      g.translate(x + ox, y + oy);
      g.rotate(r);
      draw();
      g.restore();
    }
};
const ell = (g: CanvasRenderingContext2D, x: number, y: number, a: number, b: number, c: string, r = 0) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, Math.PI * 2);
  g.fill();
};

export const CLOTHS: Cloth[] = [
  {
    name: "Deckchair", year: 1961, line: "The first one. Still the one people bring back faded and ask for again.", price: 34, patch: "#f7f3e8", ink: "#152a5c", tall: 100, side: "l", tile: 300,
    paint: (g, t) => {
      fill(g, "#f7f3e8", t);
      for (const [x, w, c] of [[0, 62, "#152a5c"], [74, 10, "#d9382c"], [96, 40, "#f2b632"], [148, 10, "#d9382c"], [170, 62, "#152a5c"], [244, 44, "#5fa8c9"]] as const) {
        g.fillStyle = c;
        g.fillRect(x, -1, w, t + 2);
      }
    },
  },
  {
    name: "Sea Wall", year: 1965, line: "Drawn from the promenade in a gale. You can tell by the third row.", price: 36, patch: "#f3a7a0", ink: "#0a3c43", tall: 92, side: "r", tile: 240,
    paint: (g, t) => {
      fill(g, "#0f5b63", t);
      const r = t / 4;
      const rings = ["#0f5b63", "#f3a7a0", "#0f5b63", "#f7f0dc", "#e2543f"];
      for (let row = -1; row <= 9; row++)
        for (let i = -1; i <= 3; i++) {
          const x = i * r * 2 + (row % 2 ? r : 0);
          const y = row * (r / 2) + r;
          rings.forEach((c, k) => ell(g, x, y, r * (1 - k * 0.2), r * (1 - k * 0.2), c));
        }
    },
  },
  {
    name: "Quarter Moons", year: 1969, line: "Everyone was thinking about it. We finished ours in July.", price: 41, patch: "#f28a2e", ink: "#3a160c", tall: 112, side: "l", tile: 320,
    paint: (g, t) => {
      const q = t / 4;
      const bg = ["#f6dcb8", "#c8402a", "#f28a2e", "#5b2416"];
      const fg = ["#c8402a", "#f6dcb8", "#5b2416", "#f28a2e"];
      const turn = [0, 1, 3, 2, 2, 3, 1, 0, 1, 0, 2, 3, 3, 2, 0, 1];
      for (let i = 0; i < 16; i++) {
        const x = (i % 4) * q;
        const y = Math.floor(i / 4) * q;
        const k = (i + Math.floor(i / 4) * 3) % 4;
        g.fillStyle = bg[k];
        g.fillRect(x, y, q + 0.5, q + 0.5);
        g.save();
        g.beginPath();
        g.rect(x, y, q, q);
        g.clip();
        const cx = x + (turn[i] % 2 ? q : 0);
        const cy = y + (turn[i] > 1 ? q : 0);
        ell(g, cx, cy, q, q, fg[k]);
        ell(g, cx, cy, q * 0.52, q * 0.52, bg[(k + 1) % 4]);
        g.restore();
      }
    },
  },
  {
    name: "Lemon Grove", year: 1974, line: "Curtains, mostly. It has seen a great deal of washing up.", price: 38, patch: "#ffe14a", ink: "#123d25", tall: 100, side: "r", tile: 300,
    paint: (g, t) => {
      fill(g, "#17603a", t);
      const spots = [[60, 70, 0.5], [205, 45, -0.7], [140, 170, 1.2], [270, 190, 0.2], [45, 235, -0.4], [195, 265, 2.2]];
      for (const [x, y, r] of spots)
        wrap(g, t, x, y, r, () => {
          for (const s of [-1, 1]) {
            g.fillStyle = s > 0 ? "#7cc04f" : "#3f9a4b";
            g.beginPath();
            g.moveTo(-34, 0);
            g.quadraticCurveTo(-64, s * 34, -92, s * 16);
            g.quadraticCurveTo(-66, s * -4, -34, 0);
            g.fill();
          }
          ell(g, 0, 0, 43, 31, "#ffd21f");
          ell(g, 42, 0, 9, 8, "#ffd21f");
          ell(g, -6, -9, 26, 12, "#ffec8a");
          ell(g, 14, 14, 3, 3, "#e8a90c");
          ell(g, 2, 19, 3, 3, "#e8a90c");
        });
    },
  },
  {
    name: "Ring Road", year: 1978, line: "Four lanes of brown. Bus seats from here to Aberdeen.", price: 29, patch: "#4a2115", ink: "#ffd9a0", tall: 84, side: "l", tile: 280,
    paint: (g, t) => {
      fill(g, "#4a2115", t);
      const cs = ["#e8622a", "#f5a742", "#ffd9a0", "#a83a1f"];
      g.lineWidth = t / 14;
      for (const [cx, cy] of [[0, 0], [t, 0], [0, t], [t, t]])
        cs.forEach((c, i) => {
          g.strokeStyle = c;
          g.beginPath();
          g.arc(cx, cy, t * (0.12 + i * 0.105), 0, Math.PI * 2);
          g.stroke();
        });
      ell(g, t / 2, t / 2, t * 0.12, t * 0.12, "#e8622a");
      ell(g, t / 2, t / 2, t * 0.055, t * 0.055, "#ffd9a0");
    },
  },
  {
    name: "Static", year: 1983, line: "The designer had one good night and we printed all of it.", price: 33, patch: "#ff5f7e", ink: "#111", tall: 100, side: "r", tile: 320,
    paint: (g, t) => {
      fill(g, "#a9e5d6", t);
      const sq = (x: number, y: number, r: number, c: string) =>
        wrap(g, t, x, y, r, () => {
          g.strokeStyle = c;
          g.lineWidth = 9;
          g.lineCap = "round";
          g.lineJoin = "round";
          g.beginPath();
          g.moveTo(-36, 6);
          for (let i = 0; i < 5; i++) g.lineTo(-22 + i * 14, i % 2 ? 11 : -11);
          g.stroke();
        });
      const tri = (x: number, y: number, r: number, c: string) =>
        wrap(g, t, x, y, r, () => {
          g.fillStyle = c;
          g.beginPath();
          g.moveTo(-24, 20);
          g.lineTo(0, -24);
          g.lineTo(24, 20);
          g.fill();
        });
      sq(70, 50, 0.3, "#111");
      sq(230, 130, -0.9, "#ff5f7e");
      sq(90, 215, 1.4, "#111");
      sq(255, 285, 0.1, "#2b49d8");
      tri(170, 60, 0.4, "#ffd83a");
      tri(300, 40, 2.2, "#111");
      tri(30, 140, -0.5, "#2b49d8");
      tri(180, 240, 1.1, "#ff5f7e");
      for (const [x, y, c] of [[130, 130, "#ff5f7e"], [280, 205, "#ffd83a"], [35, 290, "#ffd83a"], [215, 20, "#2b49d8"]] as const) wrap(g, t, x, y, 0, () => ell(g, 0, 0, 13, 13, c));
      g.fillStyle = "#111";
      for (let i = 0; i < 34; i++) g.fillRect((i * 97) % t, (i * 61) % t, 5, 5);
    },
  },
  {
    name: "Power Lunch", year: 1987, line: "Linings only. Nobody knew until you took your jacket off.", price: 44, patch: "#1f3fd1", ink: "#fff", tall: 90, side: "l", tile: 240,
    paint: (g, t) => {
      fill(g, "#ff4fa0", t);
      const h = t / 2;
      const cs = [["#1f3fd1", "#ffd32e"], ["#ffd32e", "#0e1330"], ["#0e1330", "#ff4fa0"], ["#ff4fa0", "#1f3fd1"]];
      cs.forEach(([a, b], i) => {
        const x = (i % 2) * h;
        const y = Math.floor(i / 2) * h;
        g.fillStyle = a;
        g.fillRect(x, y, h + 0.5, h + 0.5);
        g.fillStyle = b;
        g.beginPath();
        g.moveTo(x, y + h);
        g.lineTo(x + h, y + h);
        g.lineTo(x + (i % 3 ? h : 0), y);
        g.fill();
        g.fillStyle = a;
        for (let k = 0; k < 3; k++) g.fillRect(x + h * 0.36, y + h * (0.66 + k * 0.1), h * 0.28, h * 0.045);
      });
    },
  },
  {
    name: "Oatmeal", year: 2002, line: "We were tired. It sold more than all the others put together.", price: 31, patch: "#7b6f60", ink: "#fff", tall: 64, side: "r", tile: 60,
    paint: (g, t) => {
      fill(g, "#d8ccb8", t);
      g.fillStyle = "#c6b8a1";
      for (let i = 0; i < t; i += 6) {
        g.fillRect(i, 0, 2, t);
        g.fillRect(0, i, t, 1.4);
      }
      ell(g, 15, 15, 3, 3, "#fbf6ea");
      ell(g, 45, 45, 3, 3, "#fbf6ea");
    },
  },
  {
    name: "Big Picnic", year: 2009, line: "Gingham, with the volume up. One check covers a chair.", price: 35, patch: "#fff", ink: "#b3121d", tall: 104, side: "l", tile: 260,
    paint: (g, t) => {
      fill(g, "#fff", t);
      const h = t / 2;
      g.fillStyle = "#ec7d80";
      g.fillRect(0, 0, h, h);
      g.fillRect(h, h, h + 1, h + 1);
      g.fillStyle = "#cf1f2b";
      g.fillRect(0, h, h, h + 1);
      g.strokeStyle = "rgb(255 255 255 / 0.55)";
      g.lineWidth = 3;
      for (let i = -t; i < t * 2; i += 11) {
        g.save();
        g.beginPath();
        g.rect(0, 0, h, h);
        g.rect(h, h, h + 1, h + 1);
        g.clip();
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i + t, t);
        g.stroke();
        g.restore();
      }
    },
  },
  {
    name: "Loud Tooth", year: 2016, line: "A houndstooth you can read from across a car park.", price: 46, patch: "#0c3b2e", ink: "#ffb3dc", tall: 96, side: "r", tile: 200,
    paint: (g, t) => {
      fill(g, "#ffb3dc", t);
      const u = t / 8;
      g.fillStyle = "#0c3b2e";
      const poly = (p: number[][]) => {
        for (const ox of [-t, 0, t])
          for (const oy of [-t, 0, t]) {
            g.beginPath();
            p.forEach(([x, y]) => g.lineTo(x * u + ox, y * u + oy));
            g.fill();
          }
      };
      poly([[0, 0], [4, 0], [4, 4], [0, 4]]);
      poly([[4, 0], [6, 0], [4, 2]]);
      poly([[8, 0], [8, 2], [6, 4], [4, 4]]);
      poly([[0, 4], [2, 4], [0, 6]]);
      poly([[4, 4], [4, 6], [2, 8], [0, 8]]);
    },
  },
  {
    name: "Tulip Strike", year: 2021, line: "Printed in the wrong order by mistake. The mistake was better.", price: 48, patch: "#ff6a3d", ink: "#1b1034", tall: 108, side: "l", tile: 260,
    paint: (g, t) => {
      fill(g, "#bfd4ff", t);
      const tulip = (x: number, y: number, c: string, d: string) =>
        wrap(g, t, x, y, 0, () => {
          g.fillStyle = "#1e7a4c";
          g.fillRect(-5, 20, 10, 82);
          for (const s of [-1, 1]) {
            g.beginPath();
            g.moveTo(0, 100);
            g.quadraticCurveTo(s * 50, 80, s * 44, 30);
            g.quadraticCurveTo(s * 14, 52, 0, 100);
            g.fill();
          }
          g.fillStyle = c;
          g.beginPath();
          g.moveTo(-40, -36);
          g.lineTo(-20, -14);
          g.lineTo(0, -42);
          g.lineTo(20, -14);
          g.lineTo(40, -36);
          g.bezierCurveTo(48, 44, -48, 44, -40, -36);
          g.fill();
          g.fillStyle = d;
          g.beginPath();
          g.moveTo(0, -42);
          g.quadraticCurveTo(26, 0, 0, 24);
          g.quadraticCurveTo(-26, 0, 0, -42);
          g.fill();
        });
      tulip(66, 58, "#ff6a3d", "#ffc2a8");
      tulip(196, 188, "#e0245e", "#ff9db8");
    },
  },
  {
    name: "Ordinary Fish", year: 2026, line: "This year’s. They all swim the same way, apart from the awkward ones.", price: 52, patch: "#fff3d6", ink: "#0a2a43", tall: 100, side: "r", tile: 360,
    paint: (g, t) => {
      fill(g, "#0f7fb5", t);
      const cs = ["#ff8a4c", "#fff3d6", "#ffd166", "#ff8a4c", "#fff3d6", "#ffd166", "#ff8a4c", "#fff3d6", "#ffd166"];
      for (let i = 0; i < 9; i++) {
        const x = (i % 3) * 120 + (Math.floor(i / 3) % 2 ? 60 : 0) + 50;
        const y = Math.floor(i / 3) * 120 + 60;
        wrap(g, t, x, y, i === 4 ? Math.PI : 0, () => {
          g.fillStyle = cs[i];
          g.beginPath();
          g.moveTo(-44, 0);
          g.quadraticCurveTo(0, -42, 34, 0);
          g.quadraticCurveTo(0, 42, -44, 0);
          g.fill();
          g.beginPath();
          g.moveTo(26, 0);
          g.lineTo(54, -22);
          g.lineTo(54, 22);
          g.fill();
          g.strokeStyle = "#0f7fb5";
          g.lineWidth = 5;
          for (const k of [-8, 6]) {
            g.beginPath();
            g.arc(k - 14, 0, 20, -0.8, 0.8);
            g.stroke();
          }
          ell(g, -26, -4, 4.5, 4.5, "#0a2a43");
        });
      }
    },
  },
];
