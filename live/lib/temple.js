// What stands by the river: a wooden temple in the manner of Hadimba's in the cedar forest, and wings in the air.
import { fill, line, n, poly } from "./shapes.js";

/** Three square roofs of cedar planks, one above the other, and a brass cone on top. `w` is the width of the wall. */
export function temple(x, y, w, c, dark, white) {
  const glow = dark > 0.15, out = [], q = (a, b, e, f, yy, hh) => poly([[x + a * w, yy], [x + b * w, yy - hh], [x + e * w, yy - hh], [x + f * w, yy]]);
  // steps and plinth
  for (let i = 0; i < 4; i++) { const ww = w * (1.5 - i * 0.1), yy = y - i * w * 0.045; out.push(fill(i % 2 ? c.stone : c.stone2, `M${n(x - ww / 2)} ${n(yy)}h${n(ww)}v${n(-w * 0.05)}h${n(-ww)}z`)); }
  const g = y - w * 0.18, wall = w * 0.5;
  out.push(fill(c.wall, `M${n(x - w / 2)} ${n(g)}h${n(w)}v${n(-wall)}h${n(-w)}z`));
  for (let i = 0; i < 5; i++) out.push(fill(c.timber2, `M${n(x - w * 0.52)} ${n(g - wall * (0.1 + i * 0.2))}h${n(w * 1.04)}v${n(-wall * 0.085)}h${n(-w * 1.04)}z`));
  for (const k of [-0.5, -0.27, 0.19, 0.42]) out.push(fill(c.timber, `M${n(x + k * w)} ${n(g)}h${n(w * 0.08)}v${n(-wall)}h${n(-w * 0.08)}z`));
  // carved door, lit from inside after dark
  out.push(fill(c.timber2, `M${n(x - w * 0.17)} ${n(g)}h${n(w * 0.34)}v${n(-wall * 0.82)}h${n(-w * 0.34)}z`) + fill(c.sign2, `M${n(x - w * 0.14)} ${n(g)}h${n(w * 0.28)}v${n(-wall * 0.74)}h${n(-w * 0.28)}z`) + fill(c.timber2, `M${n(x - w * 0.115)} ${n(g)}h${n(w * 0.23)}v${n(-wall * 0.67)}h${n(-w * 0.23)}z`) + fill(glow ? "#ffbf47" : c.ink, `M${n(x - w * 0.085)} ${n(g)}h${n(w * 0.17)}v${n(-wall * 0.6)}h${n(-w * 0.17)}z`));
  if (glow) out.push(fill("#ffcb52", poly([[x - w * 0.085, g], [x + w * 0.085, g], [x + w * 0.5, y + w * 0.14], [x - w * 0.5, y + w * 0.14]]), 'class="fire" opacity=".3"'));
  const roof = (yy, half, top, hh) => {
    const bits = [fill(c.slate, q(-half, -top, top, half, yy, hh)), fill(c.slate2, poly([[x + w * top * 0.25, yy - hh], [x + w * top, yy - hh], [x + w * half, yy], [x + w * half * 0.34, yy]]))];
    let planks = "";
    for (let i = 1; i < 12; i++) { const t = -1 + i / 6; planks += `M${n(x + w * top * t)} ${n(yy - hh)}L${n(x + w * half * t)} ${n(yy)}`; }
    bits.push(line(c.timber2, 1.3, planks, 'opacity=".55"'), fill(c.timber, `M${n(x - w * half)} ${n(yy)}h${n(w * half * 2)}v${n(w * 0.045)}h${n(-w * half * 2)}z`));
    let drops = "";
    for (let i = 0; i < Math.round(half * 22); i++) drops += `M${n(x - w * half + (i + 0.5) * (w / 11))} ${n(yy + w * 0.045)}v${n(w * 0.045)}`;
    bits.push(line(c.timber2, w * 0.02, drops));
    if (white > 0.2) bits.push(fill(c.snow, poly([[x - w * (half * 0.93), yy - hh * 0.07], [x - w * top, yy - hh], [x + w * top, yy - hh], [x + w * half * 0.9, yy - hh * 0.1], [x + w * half * 0.6, yy - hh * 0.3], [x + w * half * 0.3, yy - hh * 0.16], [x, yy - hh * 0.34], [x - w * half * 0.34, yy - hh * 0.14], [x - w * half * 0.62, yy - hh * 0.3]])));
    return bits.join("");
  };
  const drum = (yy, half, hh) => fill(c.timber, `M${n(x - w * half)} ${n(yy)}h${n(w * half * 2)}v${n(-hh)}h${n(-w * half * 2)}z`) + [-0.6, 0, 0.6].map((k) => fill(glow ? "#ffbf47" : c.timber2, `M${n(x + w * half * k - w * 0.035)} ${n(yy - hh * 0.25)}h${n(w * 0.07)}v${n(-hh * 0.5)}h${n(-w * 0.07)}z`)).join("");
  let yy = g - wall;
  out.push(roof(yy + w * 0.06, 0.92, 0.4, w * 0.3)); yy -= w * 0.24;
  out.push(drum(yy, 0.36, w * 0.14)); yy -= w * 0.12;
  out.push(roof(yy, 0.66, 0.27, w * 0.26)); yy -= w * 0.26;
  out.push(drum(yy, 0.24, w * 0.12)); yy -= w * 0.11;
  out.push(roof(yy, 0.44, 0.13, w * 0.22)); yy -= w * 0.22;
  out.push(fill(c.sign, poly([[x - w * 0.25, yy], [x, yy - w * 0.3], [x + w * 0.25, yy]])) + fill(c.sign2, poly([[x + w * 0.04, yy], [x, yy - w * 0.3], [x + w * 0.25, yy]])) + line(c.sign, w * 0.022, `M${n(x)} ${n(yy - w * 0.28)}v${n(-w * 0.14)}`) + `<circle cx="${n(x)}" cy="${n(yy - w * 0.35)}" r="${n(w * 0.03)}" fill="${c.sign}"/>`);
  return out.join("");
}

/** A paraglider: a striped wing and someone under it. */
export function glider(x, y, s, c, tones) {
  const rib = (a) => [x + Math.sin(a) * s, y - Math.cos(a) * s * 0.62], A = 1.02, N = 7, cells = [];
  for (let i = 0; i < N; i++) {
    const a = -A + (2 * A * i) / N, b = -A + (2 * A * (i + 1)) / N, [x1, y1] = rib(a), [x2, y2] = rib(b), d1 = s * 0.2 * Math.cos(a * 0.9), d2 = s * 0.2 * Math.cos(b * 0.9);
    cells.push(fill(tones[i % tones.length], `M${n(x1)} ${n(y1)}Q${n((x1 + x2) / 2)} ${n((y1 + y2) / 2 - s * 0.03)} ${n(x2)} ${n(y2)}v${n(d2)}Q${n((x1 + x2) / 2)} ${n((y1 + y2) / 2 + (d1 + d2) / 2 - s * 0.05)} ${n(x1)} ${n(y1 + d1)}z`));
  }
  const px = x, py = y + s * 0.5, cords = [-0.95, -0.45, 0.45, 0.95].map((a) => { const [rx, ry] = rib(a); return `M${n(rx)} ${n(ry + s * 0.14)}L${n(px)} ${n(py)}`; }).join("");
  return `<g class="sway" style="transform-origin:${n(x)}px ${n(y - s * 0.6)}px">${line(c.ink, 0.7, cords, 'opacity=".7"')}${cells.join("")}${fill(c.person, `M${n(px - s * 0.06)} ${n(py)}h${n(s * 0.13)}l${n(s * 0.04)} ${n(s * 0.17)}h${n(-s * 0.16)}z`)}${line(c.wood2, s * 0.05, `M${n(px)} ${n(py + s * 0.16)}l${n(s * 0.18)} ${n(s * 0.04)}`, 'stroke-linecap="round"')}<circle cx="${n(px + s * 0.01)}" cy="${n(py - s * 0.04)}" r="${n(s * 0.055)}" fill="${c.sign}"/></g>`;
}
