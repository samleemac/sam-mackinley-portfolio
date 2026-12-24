"use client";

import { useEffect, useRef, type RefObject } from "react";
import { program, texture } from "../navs/showpiece";

// One shader over the whole canvas, which is all several of these need.
// Puts itself back together if the browser throws the context away.

export type Quad = {
  gl: WebGLRenderingContext;
  u: (name: string) => WebGLUniformLocation | null;
  /** Hand a picture to the shader's sampler of this name. */
  put: (name: string, src: TexImageSource) => void;
  draw: () => void;
};

const VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

export function useQuad(ref: RefObject<HTMLCanvasElement | null>, fs: string, quadRef: RefObject<Quad | null>, ready: (q: Quad) => void) {
  const cb = useRef(ready);
  useEffect(() => {
    cb.current = ready;
  });
  useEffect(() => {
    const cv = ref.current;
    const gl = cv?.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!cv || !gl) return;
    const build = () => {
      const { p, u } = program(gl, VS, fs);
      gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(gl.getAttribLocation(p, "a"), 2, gl.FLOAT, false, 0, 0);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
      const units: Record<string, { n: number; tx: WebGLTexture | null }> = {};
      const put = (name: string, src: TexImageSource) => {
        const n = units[name]?.n ?? Object.keys(units).length;
        gl.activeTexture(gl.TEXTURE0 + n);
        if (units[name]) {
          gl.bindTexture(gl.TEXTURE_2D, units[name].tx);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
        } else units[name] = { n, tx: texture(gl, src) };
        gl.uniform1i(u(name), n);
      };
      const draw = () => {
        gl.viewport(0, 0, cv.width, cv.height);
        gl.uniform2f(u("res"), cv.width, cv.height);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      quadRef.current = { gl, u, put, draw };
      cb.current(quadRef.current);
    };
    build();
    const lost = (e: Event) => {
      e.preventDefault();
      quadRef.current = null;
    };
    cv.addEventListener("webglcontextlost", lost);
    cv.addEventListener("webglcontextrestored", build);
    return () => {
      cv.removeEventListener("webglcontextlost", lost);
      cv.removeEventListener("webglcontextrestored", build);
      quadRef.current = null;
    };
  }, [ref, fs, quadRef]);
}

/** Noise most of the shaders lean on. */
export const NOISE = `
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+17.;a*=.5;}return v;}
`;

/**
 * Paint something softly. Canvas has a blur of its own, but Safari doesn't, so
 * this paints small and scales up, which every browser smooths the same way.
 */
export function soft(g: CanvasRenderingContext2D, radius: number, paint: (g: CanvasRenderingContext2D) => void) {
  const { width: W, height: H } = g.canvas;
  const f = Math.max(1, radius / 0.9);
  const make = (w: number, h: number) => {
    const c = document.createElement("canvas");
    c.width = Math.max(2, Math.ceil(w));
    c.height = Math.max(2, Math.ceil(h));
    return c;
  };
  let at = make(W / f, H / f);
  const q = at.getContext("2d")!;
  q.setTransform(at.width / W, 0, 0, at.height / H, 0, 0);
  q.transform(g.getTransform().a, 0, 0, g.getTransform().d, 0, 0);
  paint(q);
  // Up in steps: one big jump shows the squares.
  while (at.width * 2 < W) {
    const next = make(at.width * 2, at.height * 2);
    const n = next.getContext("2d")!;
    n.imageSmoothingQuality = "high";
    n.drawImage(at, 0, 0, next.width, next.height);
    at = next;
  }
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.imageSmoothingQuality = "high";
  g.drawImage(at, 0, 0, W, H);
  g.restore();
}
