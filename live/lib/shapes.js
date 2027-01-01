// Small drawing helpers, and words as outlines so they look the same everywhere.
import LETTERS from "./letters.js";

export const n = (v) => String(Math.round(v * 10) / 10);
export const fill = (colour, d, more = "") => `<path fill="${colour}" d="${d}"${more ? " " + more : ""}/>`;
export const line = (colour, width, d, more = "") => `<path fill="none" stroke="${colour}" stroke-width="${n(width)}" d="${d}"${more ? " " + more : ""}/>`;

/** The same seed always gives the same numbers. */
export function dice(seed) {
  let a = seed * 7919 + 17;
  const r = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.in = (lo, hi) => lo + (hi - lo) * r();
  return r;
}

export function words(text, x, y, size, colour, font = "text", align = "middle") {
  const { glyphs, kern } = LETTERS[font], k = size / 1000;
  let long = 0;
  const spots = [...text].map((ch, i) => { long += kern[text[i - 1] + ch] || 0; const p = long; long += glyphs[ch][0]; return [ch, p]; });
  const x0 = x - (align === "middle" ? (long * k) / 2 : align === "right" ? long * k : 0);
  return `<g fill="${colour}" transform="translate(${n(x0)} ${n(y)}) scale(${k.toFixed(4)})">${spots.filter(([ch]) => glyphs[ch][1]).map(([ch, p]) => `<path transform="translate(${p})" d="${glyphs[ch][1]}"/>`).join("")}</g>`;
}

/** How wide a text will be. */
export const wide = (text, size, font = "text") => [...text].reduce((sum, ch, i) => sum + LETTERS[font].glyphs[ch][0] + (LETTERS[font].kern[text[i - 1] + ch] || 0), 0) * (size / 1000);
