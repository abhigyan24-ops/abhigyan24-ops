// The opening film: one whole day over the Solang valley, above Manali, starting at the hour it is there now.
import { readFileSync } from "node:fs";
import { clock, midnight, PLACE } from "./light.js";
import { n, wide, words } from "./shapes.js";

const GROUP = 24, H = 640, HOUR = 36e5;
const file = (name) => readFileSync(new URL(`../films/${name}`, import.meta.url)), kept = new Map();
const keep = (key, make) => kept.get(key) ?? (kept.set(key, make()), kept.get(key));

/** The film of the season. Snow comes down to the cedars in winter and leaves the lower ridges in summer. */
export function season(date) {
  const month = Number(new Intl.DateTimeFormat("en-US", { timeZone: PLACE.zone, month: "numeric" }).format(date));
  return month === 12 || month < 4 ? "winter" : month < 6 ? "spring" : month < 10 ? "summer" : "autumn";
}
/** The hour shown in every frame. Nights pass faster, sunrise and sunset slower. */
export const hours = (name) => keep(name + ".json", () => JSON.parse(file(name + ".json")));
/** Which of the film's key frames is nearest to an hour of the day. */
export function opening(name, hour) {
  const h = hours(name), gap = (k) => { const d = Math.abs(h[k * GROUP] - hour); return Math.min(d, 24 - d); };
  return [...Array(h.length / GROUP).keys()].reduce((a, b) => (gap(b) < gap(a) ? b : a));
}
/** The same film, starting at key frame k. The pictures stay where they are in the file: only the order they are played in changes. */
export function turn(film, k) {
  const out = Buffer.from(film), read = (at) => film.readUInt32BE(at), spot = (name) => film.indexOf(name, 0, "latin1") + 4;
  const chunks = spot("stco") + 8, sizes = spot("stsz") + 12, groups = read(chunks - 4), frames = read(sizes - 4);
  for (let i = 0; i < groups; i++) out.writeUInt32BE(read(chunks + 4 * ((i + k) % groups)), chunks + 4 * i);
  for (let i = 0; i < frames; i++) out.writeUInt32BE(read(sizes + 4 * ((i + k * GROUP) % frames)), sizes + 4 * i);
  const cover = spot("iloc") - 8 + read(spot("iloc") - 8) - 8; // the still that stands for the whole film
  out.writeUInt32BE(out.readUInt32BE(chunks), cover);
  out.writeUInt32BE(out.readUInt32BE(sizes), cover + 4);
  return out;
}

/** Where things stand in the bar. The clock, the line of the day and the dot are in the film itself (film/bar.mjs, film/bar.py). */
export function bar(phone) {
  const w = phone ? 700 : 1200, left = phone ? 34 : 32, a = phone ? left : 400, b = w - left;
  return { w, h: phone ? 136 : 84, left, a, b, y: phone ? 88 : 34, under: phone ? 120 : 63, read: phone ? 56 : 54, big: phone ? 42 : 34, small: phone ? 21 : 16, note: left + (phone ? 220 : 184), spot: (t) => a + ((b - a) * t) / 24 };
}

export function film(m, phone = false) {
  const name = season(m.date), hour = (m.date - midnight(m.date)) / HOUR, k = opening(name, hour), size = phone ? "phone" : "wide", b = bar(phone), h = H + b.h;
  const shot = (type, data, more = "") => `<image ${more} width="${b.w}" height="${h}" href="data:image/${type};base64,${data}"/>`;
  let out = shot("webp", keep(`${name}${size}${k}`, () => file(`${name}-${size}-${String(k + 1).padStart(2, "0")}.webp`).toString("base64")));
  if (m.still) return frame(out, b.w, h);
  out += shot("avif", keep(`${name}${size}${k}film`, () => turn(keep(name + size, () => file(`${name}-${size}.avif`)), k).toString("base64")), 'class="film"');
  const dull = { overcast: 0.2, fog: 0.24, rain: 0.34, snow: 0.26 }[m.sky];
  if (dull) out += `<path fill="#33404f" opacity="${dull}" d="M0 0H${b.w}V${H}H0z"/>`;

  // what is true there now: a ring on the line of the day, and the same ring beside the time and temperature
  const ring = (x, y, r) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="none" stroke="#6fd3ff" stroke-width="3"/>`;
  const now = "Now " + clock(m.date), deg = m.temperature == null ? "" : `${Math.round(m.temperature)}°C`, blue = "#a9c4e6";
  out += ring(b.spot(hour), H + b.y, phone ? 14 : 13);
  if (phone) {
    const text = now + (deg ? ", " + deg : ""), x = b.b - wide(text, 26);
    out += words(text, x, H + b.read - 4, 26, blue, "text", "left") + ring(x - 20, H + b.read - 13, 8);
  } else {
    out += ring(b.note + 8, H + (deg ? 32 : 43), 6) + words(now, b.note + 24, H + (deg ? 38 : 49), 17, blue, "text", "left");
    if (deg) out += words(deg, b.note + 24, H + 60, 17, blue, "text", "left");
  }
  return frame(out, b.w, h);
}
const frame = (body, w, h) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img"><title>A day in the Solang valley, above Manali: a river between forests, and two snow ranges behind it, from night to sunrise, daylight, dusk and night again. A clock shows the hour of each picture.</title><style>@media (prefers-reduced-motion:reduce){.film{display:none}}</style><clipPath id="card"><rect width="${w}" height="${h}" rx="14"/></clipPath><g clip-path="url(#card)">${body}</g></svg>\n`;
