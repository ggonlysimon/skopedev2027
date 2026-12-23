/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    __render?: (t: number) => void;
  }
}

const SHEET_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261030_025250_100df7b8-31fd-4614-aa4a-c1b7d5b6b273.png&w=1600&q=85';

const SRC = {
  LA: [0, 0.06, 0.47, 0.4],
  RA: [0.53, 0.06, 0.47, 0.4],
  LB: [0, 0.55, 0.47, 0.4],
  RB: [0.53, 0.55, 0.47, 0.4],
} as const;

type TileKey = keyof typeof SRC;

const LOOP = 20;
const LEVELS = [0, 0.26, 0.52, 0.78, 1];
const SHEET_ASPECT = (0.4 * 1520) / (0.47 * 2688);

const clamp = (x: number, lo: number, hi: number): number =>
  x < lo ? lo : x > hi ? hi : x;
const fract = (x: number): number => x - Math.floor(x);
const hash = (a: number, b: number): number =>
  fract(Math.sin(a * 127.1 + b * 311.7) * 43758.5453);
const smooth = (a: number, b: number, x: number): number => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const mixAt = (t: number, on: number, off: number, dur: number): number =>
  smooth(on, on + dur, t) * (1 - smooth(off, off + dur, t));

export function DotMatrixCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const fA = document.createElement('canvas');
    const fB = document.createElement('canvas');
    const ctxA = fA.getContext('2d', { willReadFrequently: true });
    const ctxB = fB.getContext('2d', { willReadFrequently: true });
    if (!ctxA || !ctxB) return;

    let tiles: Record<TileKey, HTMLCanvasElement> | null = null;
    let W = 0;
    let H = 0;
    let step = 7;
    let rowStep = step * 2.05;
    let cols = 0;
    let rows = 0;
    let R = step * 0.46;
    let seeds = new Float32Array(0);
    let rafId = 0;
    let disposed = false;

    const resize = () => {
      const DPR = Math.min(2, window.devicePixelRatio || 1);
      W = canvas.clientWidth || window.innerWidth;
      H = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.max(1, Math.round(W * DPR));
      canvas.height = Math.max(1, Math.round(H * DPR));
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

      step = Math.max(5, W / 205);
      rowStep = step * 2.05;
      cols = Math.ceil(W / step);
      rows = Math.ceil(H / rowStep);
      R = step * 0.46;

      fA.width = cols;
      fA.height = rows;
      fB.width = cols;
      fB.height = rows;

      seeds = new Float32Array(cols * rows);
      for (let j = 0; j < rows; j++) {
        const rowBias = hash(j * 3.1, 7.7);
        const offset = j * cols;
        for (let i = 0; i < cols; i++) {
          seeds[offset + i] = 0.55 * hash(i, j) + 0.45 * rowBias;
        }
      }
    };

    const drawHand = (
      fctx: CanvasRenderingContext2D,
      tile: HTMLCanvasElement,
      isLeft: boolean,
      a: number,
      hw: number,
      hh: number,
      cy: number
    ) => {
      const ph = isLeft ? 0 : Math.PI;
      const reach =
        (0.035 * Math.sin(a + ph) + 0.012 * Math.sin(2 * a + 1.3 + ph)) * W;
      const scale = 1 + 0.07 * Math.sin(a + 0.9 + ph);
      const rot = (isLeft ? 1 : -1) * 0.045 * Math.sin(a + 2.1 + ph);
      const x = isLeft ? reach - W * 0.045 : W - hw + W * 0.045 - reach;
      const pivotX = isLeft ? 0 : W;

      fctx.save();
      fctx.scale(cols / W, rows / H);
      fctx.translate(pivotX, cy);
      fctx.rotate(rot);
      fctx.scale(scale, scale);
      fctx.translate(-pivotX, -cy);
      fctx.drawImage(tile, x, cy - hh / 2, hw, hh);
      fctx.restore();
    };

    const render = (rawT: number) => {
      if (disposed || !cols || !rows) return;
      const t = ((rawT % LOOP) + LOOP) % LOOP;
      ctx.clearRect(0, 0, W, H);

      if (!tiles) return;

      const portrait = H > W;
      const hw = W * (portrait ? 0.66 : 0.53);
      const hh = hw * SHEET_ASPECT;
      const cy = H * (portrait ? 0.66 : 0.54);
      const a = (Math.PI * 2 * t) / LOOP;

      // Pose A (pointing pair)
      ctxA.globalCompositeOperation = 'source-over';
      ctxA.fillStyle = '#ffffff';
      ctxA.fillRect(0, 0, cols, rows);
      ctxA.globalCompositeOperation = 'multiply';
      drawHand(ctxA, tiles.LA, true, a, hw, hh, cy);
      drawHand(ctxA, tiles.RA, false, a, hw, hh, cy);

      // Pose B (open pair)
      ctxB.globalCompositeOperation = 'source-over';
      ctxB.fillStyle = '#ffffff';
      ctxB.fillRect(0, 0, cols, rows);
      ctxB.globalCompositeOperation = 'multiply';
      drawHand(ctxB, tiles.LB, true, a, hw, hh, cy);
      drawHand(ctxB, tiles.RB, false, a, hw, hh, cy);

      const dA = ctxA.getImageData(0, 0, cols, rows).data;
      const dB = ctxB.getImageData(0, 0, cols, rows).data;

      const mL = mixAt(t, 6.2, 14.6, 1.6);
      const mR = mixAt(t, 2.4, 10.4, 1.6);
      const tick = Math.floor(t * 7);
      const halfCols = cols / 2;
      const quietW = portrait ? 0.44 : 0.22;
      const quietY = portrait ? 0.33 : 0.385;

      ctx.fillStyle = '#0d0d0d';
      ctx.beginPath();

      for (let j = 0; j < rows; j++) {
        let shift = 0;
        if (hash(j, tick) > 0.965) {
          shift = Math.round((hash(tick, j) - 0.5) * 8);
        }

        const y = (j + 0.5) * rowStep;
        const ey = (y / H - quietY) / 0.095;
        const rowOff = j * cols;

        for (let i = 0; i < cols; i++) {
          const si = clamp(i - shift, 0, cols - 1);
          const sIdx = rowOff + si;
          const seed = seeds[sIdx];
          const m = i < halfCols ? mL : mR;
          const useB = seed < m;
          const data = useB ? dB : dA;
          const lum = data[sIdx * 4] / 255;

          let v = clamp((1 - lum - 0.16) / 0.42, 0, 1);
          if (v <= 0) continue;

          if (m > 0.001 && m < 0.999) {
            const dist = Math.abs(seed - m);
            if (dist < 0.12) {
              v *= dist / 0.12;
              if (hash(i + tick, j) <= 0.4) {
                v *= 0.3;
              }
            }
          }

          v *= 0.86 + 0.14 * Math.sin(t * 3.2 + seed * 40);

          const cx = Math.abs((i + 0.5) / cols - 0.5);
          v *= smooth(0.035, 0.11, cx);

          const ex = cx / quietW;
          v *= smooth(0.85, 1.25, Math.hypot(ex, ey));

          let lvl = 0;
          for (let k = LEVELS.length - 1; k >= 1; k--) {
            if (v >= LEVELS[k] - 0.13) {
              lvl = LEVELS[k];
              break;
            }
          }
          if (lvl === 0) continue;

          const rad = lvl === 0.26 ? R * 0.38 : R * lvl;
          const x = (i + 0.5) * step;
          ctx.moveTo(x + rad, y);
          ctx.arc(x, y, rad, 0, Math.PI * 2);
        }
      }

      ctx.fill();
    };

    const sliceTiles = (img: HTMLImageElement) => {
      const out = {} as Record<TileKey, HTMLCanvasElement>;
      (Object.keys(SRC) as TileKey[]).forEach((key) => {
        const [rx, ry, rw, rh] = SRC[key];
        const sx = rx * img.naturalWidth;
        const sy = ry * img.naturalHeight;
        const sw = rw * img.naturalWidth;
        const sh = rh * img.naturalHeight;
        const tw = 420;
        const th = Math.max(1, Math.round((tw * sh) / sw));

        const tc = document.createElement('canvas');
        tc.width = tw;
        tc.height = th;
        const tctx = tc.getContext('2d');
        if (tctx) {
          tctx.fillStyle = '#ffffff';
          tctx.fillRect(0, 0, tw, th);
          tctx.imageSmoothingEnabled = true;
          tctx.imageSmoothingQuality = 'high';
          tctx.drawImage(img, sx, sy, sw, sh, 0, 0, tw, th);
        }
        out[key] = tc;
      });
      return out;
    };

    resize();
    window.addEventListener('resize', resize);
    window.__render = render;

    const t0 = performance.now();
    const tickFrame = (now: number) => {
      if (disposed) return;
      render((now - t0) / 1000);
      rafId = requestAnimationFrame(tickFrame);
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (disposed) return;
      tiles = sliceTiles(img);
      render((performance.now() - t0) / 1000);
    };
    img.onerror = () => {
      tiles = null;
    };
    img.src = SHEET_URL;

    rafId = requestAnimationFrame(tickFrame);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      if (window.__render === render) {
        delete window.__render;
      }
    };
  }, []);

  return <canvas id="dots" ref={canvasRef} aria-hidden="true" />;
}
