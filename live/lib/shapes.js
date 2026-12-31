// The things a Himalayan valley is made of, drawn as flat shapes like an old travel poster.
import LETTERS from "./letters.js";
import { mix } from "./light.js";

const { PI, sin, cos, hypot, max, min, round, floor } = Math;
export const n = (v) => String(round(v * 10) / 10);
export const fill = (colour, d, more = "") => `<path fill="${colour}" d="${d}"${more ? " " + more : ""}/>`;
export const poly = (p, close = true) => "M" + p.map(([x, y]) => n(x) + " " + n(y)).join("L") + (close ? "z" : "");
export const line = (colour, width, d, more = "") => `<path fill="none" stroke="${colour}" stroke-width="${n(width)}" d="${d}"${more ? " " + more : ""}/>`;

/** The same seed always gives the same land, so only the light changes between two visits. */
export function dice(seed) {
  let a = seed * 7919 + 17;
  const r = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.in = (lo, hi) => lo + (hi - lo) * r();
  return r;
}
export function jag(points, rough, r, depth = 4) {
  for (let k = 0; k < depth; k++) {
    const out = [points[0]];
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]], far = hypot(b[0] - a[0], b[1] - a[1]) * rough;
      out.push([(a[0] + b[0]) / 2 + r.in(-0.1, 0.1) * far, (a[1] + b[1]) / 2 + r.in(-0.5, 0.5) * far], b);
    }
    points = out;
  }
  return points;
}
export function at(l, x) {
  for (let i = 1; i < l.length; i++) if (x <= l[i][0]) { const [a, b] = [l[i - 1], l[i]]; return b[0] > a[0] ? a[1] + ((b[1] - a[1]) * max(0, x - a[0])) / (b[0] - a[0]) : a[1]; }
  return l[l.length - 1][1];
}
export const ground = (l, base, colour) => fill(colour, poly([...l, [l[l.length - 1][0], base], [l[0][0], base]]));

/** One snow mountain. The light falls on its left or its right face. */
export function peak(id, x, y, base, c, r, lit, reach = 0.95) {
  const h = base - y, L = jag([[x, y], [x - h * reach * 0.42, y + h * 0.36], [x - h * reach, base]], 0.16, r, 4), R = jag([[x, y], [x + h * reach * 0.46, y + h * 0.42], [x + h * reach, base]], 0.16, r, 4);
  const spine = [[x, y]];
  let [sx, sy, side] = [x, y, r() < 0.5 ? 1 : -1], step = 8 + h * 0.035;
  while (sy < base) { const s = step * r.in(0.7, 1.4); sy += s; sx += side * s * r.in(0.25, 0.75) + s * 0.05; side = -side; spine.push([sx, sy]); step *= 1.1; }
  const left = poly([...spine, ...[...L].reverse()]), right = poly([...spine, ...[...R].reverse()]);
  // ribs run down from the spine: dark ones on the bright face, bright ones on the dark face
  const rib = (dir) => {
    let d = "";
    for (let i = 1; i < spine.length - 1; i++) {
      if ((spine[i][0] - spine[i - 1][0]) * dir < 0) continue;
      const [px, py] = spine[i], len = min(h * 0.34, (base - py) * 0.9) * r.in(0.6, 1.05), [qx, qy] = spine[i + 1];
      const a = r.in(0.5, 0.75) * dir, mid = 0.45;
      d += poly([[px, py], [px + a * len * mid + dir * len * 0.07, py + len * mid], [px + a * len * 0.72, py + len * 0.62], [px + a * len * 1.1, py + len], [px + a * len * 0.6, py + len * 0.74], [px + a * len * 0.34, py + len * 0.58], [qx, min(qy, py + len * 0.5)]]);
    }
    return d;
  };
  const lr = rib(-1), rr = rib(1), bright = lit === "left";
  const faces = (a, b) => fill(bright ? a : b, left) + fill(bright ? b : a, right) + fill(bright ? b : a, lr) + fill(bright ? a : b, rr);
  const edge = [];
  for (let k = 0; k <= 16; k++) { const ex = x - h * reach + (2 * h * reach * k) / 16, line = y + h * 0.56 + r.in(-0.05, 0.05) * h; edge.push([ex, line + h * r.in(0.05, 0.16)], [ex + (h * reach) / 16, line - h * r.in(0, 0.07)]); }
  return `<clipPath id="${id}"><path d="${poly([[x - h * reach - 9, y - 20], ...edge, [x + h * reach + 40, y - 20]])}"/></clipPath>${faces(c.rock, c.rock2)}<g clip-path="url(#${id})">${faces(c.snow, c.snow2)}</g>`;
}

export function fir(x, y, h, r, snow) {
  const tiers = max(4, floor(4 + h / 24)), a = [], b = [];
  for (let i = 0; i < tiers; i++) {
    const u = (i + 1) / tiers, w = h * 0.25 * u ** 0.85 * r.in(0.88, 1.1), yy = y - h * 0.97 + h * 0.9 * u, up = (h * 0.9) / tiers * 0.42;
    a.push([x - w * 0.42, yy - up], [x - w, yy]); b.push([x + w * 0.42, yy - up], [x + w, yy]);
  }
  const t = h * 0.026, foot = [[x + t, y - h * 0.07], [x + t, y], [x - t, y], [x - t, y - h * 0.07]];
  let caps = "";
  if (snow) for (let i = 1; i < a.length; i += 2) { const [lx, ly] = a[i], [rx, ry] = b[i], k = (h / tiers) * 0.34; caps += `M${n(lx)} ${n(ly)}Q${n(lx + (x - lx) * 0.5)} ${n(ly - k * 0.6)} ${n(x - (x - lx) * 0.2)} ${n(ly - k * 1.7)}L${n(x - (x - lx) * 0.36)} ${n(ly - k * 2.3)}z`; if (i % 4 === 1) caps += `M${n(rx)} ${n(ry)}L${n(x + (rx - x) * 0.5)} ${n(ry - k)}L${n(x + (rx - x) * 0.42)} ${n(ry - k * 2)}z`; }
  return [poly([[x, y - h], ...b, ...foot, ...[...a].reverse()]), poly([[x, y - h], ...b, [x, y - h * 0.07]]), caps];
}
export function forest(l, [lo, hi], gap, r, a, b, { from = l[0][0], to = l[l.length - 1][0], sink = 6, snow = "" } = {}) {
  let [w, h, s] = ["", "", ""];
  for (let x = from; x < to; x += gap * r.in(0.6, 1.5)) {
    const size = r.in(lo, hi);
    if (size < 30) { const y = at(l, x) + sink, k = size * 0.23; w += `M${n(x)} ${n(y - size)}l${n(k)} ${n(size)}h${n(-2 * k)}z`; h += `M${n(x)} ${n(y - size)}l${n(k)} ${n(size)}h${n(-k)}z`; continue; }
    const t = fir(x, at(l, x) + sink, size, r, snow); w += t[0]; h += t[1]; s += t[2];
  }
  return fill(a, w) + fill(b, h) + (s ? fill(snow, s) : "");
}
/** Loose trees all over a hillside. */
export function scatter(l, base, r, colour, count, size) {
  const d = [];
  for (let i = 0; i < count; i++) { const x = r.in(l[0][0], l[l.length - 1][0]), top = at(l, x), t = r() ** 0.8, h = size * (0.75 + 0.7 * t) * r.in(0.8, 1.25), y = top + 8 + (base - top) * t; d.push([y, `M${n(x)} ${n(y - h)}l${n(h * 0.2)} ${n(h)}h${n(-h * 0.4)}z`]); }
  return fill(colour, d.sort((a, b) => a[0] - b[0]).map((k) => k[1]).join(""));
}

export function curve(points, steps = 12) {
  const out = [], p = [points[0], ...points, points[points.length - 1]];
  for (let i = 1; i < p.length - 2; i++) for (let s = 0; s < steps; s++) {
    const t = s / steps;
    out.push(p[i].map((_, k) => 0.5 * (2 * p[i][k] + (p[i + 1][k] - p[i - 1][k]) * t + (2 * p[i - 1][k] - 5 * p[i][k] + 4 * p[i + 1][k] - p[i + 2][k]) * t * t + (3 * p[i][k] - p[i - 1][k] - 3 * p[i + 1][k] + p[i + 2][k]) * t ** 3)));
  }
  return [...out, points[points.length - 1]];
}
/** Water along points of [x, y, width]. The bright streaks run downstream without a visible restart. */
export function river(course, c, r, { bank = c.stone, streaks = 8, tones = [c.water, c.water2, c.shine, c.foam], speed = 1 } = {}) {
  const p = curve(course), side = (k) => p.map(([x, y, w]) => [x + (w * k) / 2, y]), last = p[p.length - 1][2];
  const rough = (l) => l.map(([x, y], i) => [x + r.in(-0.04, 0.04) * p[i][2], y]);
  let out = bank ? fill(bank, poly([...rough(side(-1.26)), ...rough(side(1.26)).reverse()])) : "";
  out += fill(tones[0], poly([...side(-1), ...side(1).reverse()])) + fill(tones[1], poly([...side(0.3), ...side(1).reverse()]));
  for (let i = 0; i < streaks; i++) {
    const k = -0.84 + (1.68 * (i + 0.5)) / streaks + r.in(-0.05, 0.05), dash = [18, 30, 52][i % 3], gap = dash * r.in(1.8, 3.2);
    const d = poly(p.map(([x, y, w], j) => [x + (w * (k + 0.03 * sin(j * 0.4 + i))) / 2, y]), false);
    out += line(tones[i % 3 ? 2 : 3], max(1.2, last * r.in(0.009, 0.016)), d, `class="run" style="--d:${n(-(dash + gap) * 3)};animation-duration:${n(r.in(5, 8) / speed)}s" stroke-linecap="round" stroke-dasharray="${dash} ${n(gap)}"`);
  }
  return out;
}
export function boulder(x, y, s, c, r, { foam = true, snow = 0 } = {}) {
  const ring = [];
  for (let a = 0; a < 9; a++) { const t = (a / 9) * 2 * PI; ring.push([x + cos(t) * s * r.in(0.87, 1.13), y + min(sin(t) * s * 0.68 * r.in(0.87, 1.13), s * 0.28)]); }
  const top = ring.filter((q) => q[1] < y + s * 0.05).map(([px, py]) => [px * 0.82 + (x - s * 0.28) * 0.18, py * 0.74 + (y - s * 0.5) * 0.26 - s * 0.03]);
  return (foam ? fill(c.foam, `M${n(x - s * 1.3)} ${n(y + s * 0.28)}q${n(s * 1.3)} ${n(s * 0.7)} ${n(s * 2.6)} 0q${n(-s * 0.5)} ${n(-s * 0.4)} ${n(-s * 1.3)} ${n(-s * 0.4)}t${n(-s * 1.3)} ${n(s * 0.4)}z`, 'class="lap"') : "") + fill(c.stone2, poly(ring)) + (top.length > 2 ? fill(snow > 0.2 ? c.snow : c.stone, poly(top)) : "");
}

/** Prayer flags always hang in this order: blue, white, red, green, yellow. */
export function flags(x1, y1, x2, y2, sag, c, size = 14) {
  const count = round(hypot(x2 - x1, y2 - y1) / (size * 1.22)), pos = (t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + sag * 4 * t * (1 - t)];
  let out = line(c.white, 1.3, poly([...Array(25)].map((_, i) => pos(i / 24)), false));
  for (let i = 0; i < count; i++) {
    const a = pos((i + 0.1) / count), b = pos((i + 0.9) / count), w = b[0] - a[0], s = b[1] - a[1];
    out += fill([c.blue, c.white, c.red, c.green, c.sign][i % 5], `M${n(a[0])} ${n(a[1])}l${n(w)} ${n(s)}v${n(size)}q${n(-w / 2)} ${n(size * 0.18 - s / 2)} ${n(-w)} ${n(-s)}z`, `class="wave" style="animation-delay:${n(-i * 0.21)}s;transform-origin:${n(a[0])}px ${n(a[1])}px"`);
  }
  return out;
}
export function cloud(x, y, w, colour) {
  const h = w * 0.13;
  return fill(colour, `M${n(x)} ${n(y)}q${n(w * 0.03)} ${n(-h * 0.75)} ${n(w * 0.16)} ${n(-h * 0.7)}q${n(w * 0.05)} ${n(-h * 0.95)} ${n(w * 0.2)} ${n(-h * 0.8)}q${n(w * 0.13)} ${n(-h * 0.75)} ${n(w * 0.25)} ${n(h * 0.25)}q${n(w * 0.11)} ${n(-h * 0.3)} ${n(w * 0.17)} ${n(h * 0.5)}q${n(w * 0.14)} ${n(-h * 0.1)} ${n(w * 0.22)} ${n(h * 0.75)}z`);
}
export const bird = (x, y, s, colour) => fill(colour, `M${n(x)} ${n(y)}q${n(-s * 0.5)} ${n(-s * 0.5)} ${n(-s)} ${n(-s * 0.12)}q${n(s * 0.5)} ${n(-s * 0.12)} ${n(s)} ${n(s * 0.32)}q${n(s * 0.5)} ${n(-s * 0.44)} ${n(s)} ${n(-s * 0.32)}q${n(-s * 0.5)} ${n(-s * 0.38)} ${n(-s)} ${n(s * 0.12)}z`);

export function words(text, x, y, size, colour, font = "line", align = "middle") {
  const { glyphs, kern } = LETTERS[font], k = size / 1000;
  let long = 0;
  const spots = [...text].map((ch, i) => { long += kern[text[i - 1] + ch] || 0; const p = long; long += glyphs[ch][0]; return [ch, p]; });
  const x0 = x - (align === "middle" ? (long * k) / 2 : align === "right" ? long * k : 0);
  return `<g fill="${colour}" transform="translate(${n(x0)} ${n(y)}) scale(${k.toFixed(4)})">${spots.filter(([ch]) => glyphs[ch][1]).map(([ch, p]) => `<path transform="translate(${p})" d="${glyphs[ch][1]}"/>`).join("")}</g>`;
}

/** The yellow stone the Border Roads Organisation puts along mountain highways. */
export function sign(x, y, w, h, c, texts, { snow = 0, top = true } = {}) {
  const d = w * 0.05, foot = h * 0.12, t = y - foot - h, L = x - w / 2, R = x + w / 2, ph = w * 0.27, pw = w * 0.26, box = (a, b, e, f) => poly([[a, b], [e, b], [e, f], [a, f]]);
  let out = fill(c.sign2, poly([[R + w * 0.07, y - foot], [R + w * 0.07 + d, y - foot - d * 0.5], [R + w * 0.07 + d, y - d * 0.5], [R + w * 0.07, y]]) + poly([[R, t], [R + d, t - d * 0.5], [R + d, y - foot], [R, y - foot]]));
  out += fill(c.sign, box(L - w * 0.07, y - foot, R + w * 0.07, y));
  if (top) {
    const e = w * 0.018;
    out += fill(c.sign2, poly([[x - pw - e * 1.4, t], [x, t - ph - e * 1.3], [x + pw + e * 1.4, t]])) + fill(c.blue, poly([[x - pw, t], [x, t - ph], [x + pw, t]]));
    out += fill(c.white, poly([[x, t - ph], [x + pw * 0.5, t - ph * 0.5], [x + pw * 0.27, t - ph * 0.6], [x + pw * 0.1, t - ph * 0.38], [x - pw * 0.08, t - ph * 0.58], [x - pw * 0.28, t - ph * 0.4], [x - pw * 0.5, t - ph * 0.5]]));
    out += fill(c.red, poly([[x - pw, t], [x - pw * 0.8, t - ph * 0.2], [x + pw * 0.8, t - ph * 0.2], [x + pw, t]]));
  }
  out += fill(c.sign, box(L, t, R, y - foot + 0.5)) + `<rect x="${n(L + w * 0.024)}" y="${n(t + w * 0.024)}" width="${n(w * 0.952)}" height="${n(h - w * 0.048)}" fill="none" stroke="${c.ink}" stroke-width="${n(w * 0.009)}"/>`;
  if (snow > 0.2) {
    const s = w * 0.03, cap = (a, b, yy) => fill(c.snow, `M${n(a - s * 0.3)} ${n(yy + s * 0.45)}q0 ${n(-s * 1.5)} ${n(s)} ${n(-s * 1.4)}H${n(b - s)}q${n(s * 1.3)} 0 ${n(s * 1.3)} ${n(s * 1.4)}q${n(-s)} ${n(s * 0.5)} ${n(-s * 2)} 0t${n(-s * 1.8)} 0t${n(-s * 1.6)} 0z`);
    out += top ? cap(L, x - pw - w * 0.02, t) + cap(x + pw + w * 0.02, R + d * 0.7, t) : cap(L, R + d * 0.7, t);
  }
  return out + texts.map(([text, at, size, font]) => words(text, x, t + h * at, size, c.ink, font)).join("");
}

/** Kath-kuni: layers of timber and stone, a wooden balcony, a slate roof. */
export function house(x, y, w, c, dark, { tower = false, id = 0 } = {}) {
  const h = w * (tower ? 1.5 : 0.72), rows = max(3, floor(h / (w * 0.14))), t = y - h, bh = h * (tower ? 0.28 : 0.46), rh = w * (tower ? 0.42 : 0.38);
  let out = fill(c.wall, `M${n(x)} ${n(t)}h${n(w)}v${n(h)}h${n(-w)}z`), beams = "";
  for (let i = 0; i < rows; i++) beams += `M${n(x)} ${n(t + (h * (i + 0.55)) / rows)}h${n(w)}v${n((h / rows) * 0.4)}h${n(-w)}z`;
  out += fill(c.timber2, beams) + fill(c.timber, `M${n(x - w * 0.13)} ${n(t)}h${n(w * 1.26)}v${n(bh)}h${n(-w * 1.26)}z`);
  out += fill(c.timber2, `M${n(x - w * 0.13)} ${n(t + bh * 0.66)}h${n(w * 1.26)}v${n(bh * 0.09)}h${n(-w * 1.26)}zM${n(x - w * 0.13)} ${n(t + bh * 0.92)}h${n(w * 1.26)}v${n(bh * 0.12)}h${n(-w * 1.26)}z`);
  for (let i = 0; i < 3; i++) {
    const d = `M${n(x + (w * (i + 0.5)) / 3 - w * 0.075)} ${n(t + bh * 0.2)}h${n(w * 0.15)}v${n(bh * 0.4)}h${n(-w * 0.15)}z`;
    out += fill(c.timber2, d);
    if (dark > 0 && (i + id) % 4 !== 3) out += fill("#ffcb52", d, `opacity="${n(min(1, dark * 1.4))}"`);
  }
  const roof = (yy, o, inn, hh) => fill(c.slate, poly([[x - w * o, yy], [x + w * inn, yy - hh], [x + w * (1 - inn), yy - hh], [x + w * (1 + o), yy]])) + fill(c.slate2, poly([[x + w * 0.56, yy - hh], [x + w * (1 - inn), yy - hh], [x + w * (1 + o), yy], [x + w * 0.74, yy]]));
  out += roof(t + w * 0.03, 0.28, 0.24, rh);
  return tower ? out + roof(t - rh * 0.9, 0.06, 0.44, rh * 0.95) : out;
}
export function hiker(x, y, h, c) {
  const p = (q) => poly(q.map(([a, b]) => [x + a * h, y - b * h]));
  return fill(c.wood2, p([[-0.1, 0.45], [-0.12, 0], [-0.03, 0], [0, 0.36], [0.05, 0], [0.14, 0], [0.1, 0.45]])) + fill(c.person, p([[-0.13, 0.8], [0.13, 0.8], [0.17, 0.4], [-0.17, 0.4]])) + fill(c.sign, p([[-0.1, 0.84], [0.1, 0.84], [0.12, 0.47], [-0.12, 0.47]])) + fill(c.blue, p([[-0.13, 0.91], [0.13, 0.91], [0.13, 0.83], [-0.13, 0.83]]))
    + `<circle cx="${n(x)}" cy="${n(y - h * 0.97)}" r="${n(h * 0.075)}" fill="${c.timber}"/>` + fill(c.red, p([[-0.09, 0.98], [-0.06, 1.07], [0.06, 1.07], [0.09, 0.98]])) + line(c.timber2, h * 0.03, `M${n(x + h * 0.24)} ${n(y - h * 0.62)}L${n(x + h * 0.28)} ${n(y)}`);
}
export function tent(x, y, w, c, dark) {
  const h = w * 0.56, glow = dark > 0.3;
  return (glow ? `<ellipse class="fire" cx="${n(x)}" cy="${n(y)}" rx="${n(w * 0.95)}" ry="${n(w * 0.16)}" fill="#ffcb52" opacity=".22"/>` : "") + fill(glow ? "#ffb63f" : c.sign, poly([[x - w * 0.5, y], [x - w * 0.12, y - h], [x + w * 0.2, y]])) + fill(glow ? "#e07b2e" : c.red, poly([[x - w * 0.12, y - h], [x + w * 0.3, y - h * 0.94], [x + w * 0.56, y], [x + w * 0.2, y]])) + fill(c.timber2, poly([[x - w * 0.2, y], [x - w * 0.12, y - h * 0.62], [x - w * 0.02, y]]));
}

/** A stone viaduct in the manner of the Kalka to Shimla line. */
export function viaduct(x0, x1, deck, l, c, { span = 46, rim = 9, snow = 0 } = {}) {
  let holes = "", shade = "", rims = "", piers = "";
  const foot = (x) => at(l, x) + 8, count = round((x1 - x0) / span), s = (x1 - x0) / count, w = s * 0.66;
  const low = max(...[...Array(count + 1)].map((_, i) => foot(x0 + i * s)));
  for (let i = 0; i < count; i++) {
    const a = x0 + i * s + (s - w) / 2, R = w / 2, spring = deck + rim + 7 + R, b = low + 30;
    holes += `M${n(a)} ${n(b)}V${n(spring)}a${n(R)} ${n(R)} 0 0 1 ${n(w)} 0V${n(b)}z`;
    shade += `M${n(a + w)} ${n(b)}V${n(spring)}a${n(R)} ${n(R)} 0 0 0 ${n(-R * 0.62)} ${n(-R * 0.785)}a${n(R * 1.02)} ${n(R)} 0 0 1 ${n(R * 0.36)} ${n(R * 0.785)}V${n(b)}z`;
    rims += `M${n(a)} ${n(spring)}a${n(R)} ${n(R)} 0 0 1 ${n(w)} 0`;
    piers += `M${n(a - (s - w) - 1.5)} ${n(spring - 2)}h${n(s - w + 3)}v3.5h${n(-(s - w) - 3)}z`;
  }
  return fill(c.stone, `M${n(x0)} ${n(deck)}H${n(x1)}V${n(low + 30)}H${n(x0)}z${holes}`, 'fill-rule="evenodd"') + fill(c.stone2, shade) + line(c.wall, 2.4, rims) + fill(c.stone2, piers + `M${n(x0)} ${n(deck + 2.5)}H${n(x1)}v2.6H${n(x0)}z`) + fill(snow > 0.2 ? c.snow : c.stone, `M${n(x0)} ${n(deck - 4)}H${n(x1)}v5H${n(x0)}z`);
}

/** The toy train: a red and cream engine and its coaches, heading right. `x` is its nose. */
export function train(c, dark, coaches = 4, s = 1) {
  const L = 44 * s, H = 17 * s, lamp = dark > 0.15 ? "#ffd566" : c.sky1;
  let out = "";
  const wheel = (x) => `<circle cx="${n(x)}" cy="${n(-2 * s)}" r="${n(2.6 * s)}" fill="${c.ink}"/>`;
  for (let i = 0; i <= coaches; i++) {
    const x = -L * (i + 1) - i * 3 * s, nose = i === 0;
    out += fill(c.ink, `M${n(x - 3 * s)} ${n(-6 * s)}h${n(L + 3 * s)}v${n(2 * s)}h${n(-L - 3 * s)}z`) + wheel(x + 8 * s) + wheel(x + L - 8 * s) + wheel(x + 14 * s) + wheel(x + L - 14 * s);
    out += fill(nose ? c.sign : c.red, nose ? `M${n(x)} ${n(-5 * s)}V${n(-5 * s - H * 0.9)}H${n(x + L - 7 * s)}L${n(x + L)} ${n(-5 * s - H * 0.42)}V${n(-5 * s)}z` : `M${n(x)} ${n(-5 * s)}v${n(-H)}h${n(L)}v${n(H)}z`);
    if (nose) out += fill(c.red, `M${n(x)} ${n(-5 * s - H * 0.32)}H${n(x + L)}V${n(-5 * s)}H${n(x)}z`) + fill(lamp, `M${n(x + L - 16 * s)} ${n(-5 * s - H * 0.8)}h${n(8 * s)}l${n(4 * s)} ${n(5 * s)}h${n(-12 * s)}z`) + `<circle cx="${n(x + L - 1.4 * s)}" cy="${n(-8 * s)}" r="${n(1.7 * s)}" fill="#fff3c4"/>` + (dark > 0.3 ? fill("#fff3c4", poly([[x + L, -9 * s], [x + L + 74 * s, -17 * s], [x + L + 74 * s, 0], [x + L, -7 * s]]), 'opacity=".2"') : "");
    else {
      let win = "";
      for (let k = 0; k < 5; k++) win += `M${n(x + (3.2 + k * 8) * s)} ${n(-5 * s - H * 0.78)}h${n(5.4 * s)}v${n(H * 0.36)}h${n(-5.4 * s)}z`;
      out += fill(c.white, `M${n(x)} ${n(-5 * s - H * 0.88)}h${n(L)}v${n(H * 0.56)}h${n(-L)}z`) + fill(lamp, win) + fill(c.slate2, `M${n(x - s)} ${n(-5 * s - H)}h${n(L + 2 * s)}v${n(2.4 * s)}h${n(-L - 2 * s)}z`);
    }
  }
  return { art: out, length: (L + 3 * s) * (coaches + 1) };
}

/** Sun, moon in its true phase, stars, clouds. */
export function heavens(W, h, m, r, { x0 = 90, x1 = W - 90, floor: low = 400, high = 80 } = {}) {
  const { c } = m;
  let out = fill(c.sky0, `M0 -200H${W}V${h}H0z`);
  [c.sky1, c.sky2, c.sky3].forEach((k, i) => { const y = h * (0.3 + i * 0.23), p = []; for (let x = 0; x <= W; x += 40) p.push([x, y + sin((x / W) * 5 + i * 1.9) * h * 0.035]); out += ground(p, h, k); });
  let stars = "";
  for (let i = 0; i < (W * h) / 4600; i++) {
    const x = r.in(0, W), y = r.in(0, h * 0.85) * r.in(0.25, 1), s = [0.8, 0.8, 1.1, 1.1, 1.6, 2.1][floor(r() * 6)], late = n(-r.in(0, 6));
    stars += `<circle${s > 1.2 ? ` class="star" style="animation-delay:${late}s"` : ""} cx="${n(x)}" cy="${n(y)}" r="${s}"/>`;
  }
  if (m.stars > 0.02) out += `<g fill="#f3f1e2" opacity="${n(m.stars)}">${stars}</g>` + (m.stars > 0.5 ? `<path class="shoot" fill="#fff" d="M0 0l-74 1.4 74 1z"/>` : "");
  const spot = (body) => [(x0 + x1) / 2 - (body.east * (x1 - x0)) / 2, low - Math.max(0, min(1, body.alt / 55)) ** 0.7 * (low - high)];
  const open = m.sky === "clear" || m.sky === "cloudy";
  if (open && m.sun.alt > -4) { const [x, y] = spot(m.sun), k = m.sun.alt < 0 ? 1 + m.sun.alt / 4 : 1; out += `<circle cx="${n(x)}" cy="${n(y + (1 - k) * 60)}" r="37" fill="${m.sun.alt < 9 ? "#fff0b8" : "#ffe7a3"}"/>`; }
  if (open && m.moon.alt > 2 && m.dark > 0.2) {
    const [x, y] = spot(m.moon), R = 30, wax = m.moon.gap < 180, e = R * cos((m.moon.gap * PI) / 180), side = wax ? 1 : 0;
    out += `<g opacity="${n(min(1, m.dark))}" transform="translate(${n(x)} ${n(y)}) rotate(${wax ? 24 : -24})"><circle r="${R}" fill="${c.sky2}"/><path fill="#fdf0c4" d="M0 ${-R}A${R} ${R} 0 0 ${side} 0 ${R}A${n(Math.abs(e))} ${R} 0 0 ${(e > 0) === wax ? 0 : 1} 0 ${-R}z"/></g>`;
  }
  return out;
}

/** What is falling. Two copies make the loop seamless. */
export function weather(W, H, m, r, y0 = 0) {
  if (m.sky !== "snow" && m.sky !== "rain") return "";
  const snow = m.sky === "snow", tall = H + 40;
  return [0, 1, 2].map((layer) => {
    let d = "";
    for (let i = 0; i < (snow ? 120 : 130) - layer * 30; i++) {
      const x = r.in(-60, W + 60), y = r.in(0, tall), s = 1.1 + layer * 0.8 + r.in(0, 0.9);
      for (const k of [0, -tall]) d += snow ? `M${n(x - s)} ${n(y + k)}a${n(s)} ${n(s)} 0 1 0 ${n(2 * s)} 0a${n(s)} ${n(s)} 0 1 0 ${n(-2 * s)} 0` : `M${n(x)} ${n(y + k)}l-2.8 ${13 + layer * 7}`;
    }
    const time = snow ? 17 - layer * 4 : 1.5 - layer * 0.3, move = `class="fall" style="--f:${tall}px;--s:${snow ? 34 : -n(tall * 0.12)}px;animation-duration:${n(time)}s"`;
    return `<g transform="translate(0 ${y0})">${snow ? fill("#ffffff", d, `opacity=".85" ${move}`) : line(mix(m.c.rock, "#ffffff", 0.55), 1.4 + layer * 0.4, d, `opacity=".6" ${move}`)}</g>`;
  }).join("");
}

const CSS = ".run{animation:run 6s linear infinite}@keyframes run{to{stroke-dashoffset:var(--d)}}"
  + ".wave{animation:wave 1.7s ease-in-out infinite alternate}@keyframes wave{from{transform:skewX(10deg)}to{transform:skewX(-9deg) scaleY(.9)}}"
  + ".star{animation:star 3.6s ease-in-out infinite alternate}@keyframes star{to{opacity:.2}}"
  + ".shoot{opacity:0;animation:shoot 17s linear 4s infinite}@keyframes shoot{0%{opacity:0;transform:translate(420px,40px) rotate(18deg)}.6%{opacity:.9}4%{opacity:0;transform:translate(840px,176px) rotate(18deg)}100%{opacity:0}}"
  + ".fall{animation:fall 12s linear infinite}@keyframes fall{to{transform:translate(var(--s),var(--f))}}"
  + ".drift{animation:drift 80s linear infinite}@keyframes drift{from{transform:translateX(var(--a))}to{transform:translateX(var(--b))}}"
  + ".puff{animation:puff 6s linear infinite}@keyframes puff{from{opacity:.85;transform:none}to{opacity:0;transform:translate(24px,-56px)}}"
  + ".lap{animation:lap 1.6s ease-in-out infinite alternate}@keyframes lap{from{opacity:1}to{opacity:.55}}"
  + ".fire{animation:fire .7s ease-in-out infinite alternate}@keyframes fire{from{opacity:.3}to{opacity:.16}}";
export function picture([x, y, w, h], title, body, css = "") {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}" role="img"><title>${title}</title><style>${CSS}${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style><clipPath id="card"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14"/></clipPath><g clip-path="url(#card)">${body}</g></svg>\n`;
}
