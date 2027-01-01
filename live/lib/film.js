// The opening film: one whole day over the Solang valley, above Manali, starting at the hour it is there now.
import { readFileSync } from "node:fs";
import { clock, midnight, PLACE, riseAndSet } from "./light.js";
import { fill, line, n, wide, words } from "./shapes.js";

const GROUP = 24, RATE = 15, W = 1200, H = 640, HOUR = 36e5;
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

export function film(m, phone = false) {
  const name = season(m.date), from = midnight(m.date), hour = (m.date - from) / HOUR, k = opening(name, hour), h = hours(name), length = h.length / RATE;
  const x = phone ? 340 : 0, w = phone ? 700 : W, bar = phone ? 136 : 84, L = x + (phone ? 34 : 32), R = x + w - (phone ? 34 : 32);
  const shot = (type, data, more = "") => `<image ${more} width="${W}" height="${H}" href="data:image/${type};base64,${data}"/>`;
  let out = shot("webp", keep(`${name}${k}`, () => file(`${name}-${String(k + 1).padStart(2, "0")}.webp`).toString("base64")));
  if (!m.still) out += shot("avif", keep(`${name}${k}film`, () => turn(keep(name, () => file(name + ".avif")), k).toString("base64")), 'class="film"');
  const dull = { overcast: 0.2, fog: 0.24, rain: 0.34, snow: 0.26 }[m.sky];
  if (dull && !m.still) out += `<path fill="#33404f" opacity="${dull}" d="M0 0H${W}V${H}H0z"/>`;

  // the bar: the time there, the temperature, and the day from midnight to midnight
  const big = phone ? 42 : 34, small = phone ? 21 : 16, read = H + (phone ? 56 : 54), time = "Now " + clock(m.date), deg = m.temperature == null ? "" : `${Math.round(m.temperature)}°C`;
  out += fill("#0b1524", `M${x} ${H}h${w}v${bar}h${-w}z`);
  if (!m.still) out += words(time, L, read, big, "#ffffff", "head", "left") + (deg ? words(deg, phone ? R - wide(deg, big, "text") : L + wide(time, big, "head") + 14, read, big, "#a9c4e6", "text", "left") : "");
  const a = phone ? L : x + 400, b = R, y = H + (phone ? 88 : 34), spot = (t) => a + ((b - a) * t) / 24, [up, down] = riseAndSet(m.date).map((t) => (t - from) / HOUR);
  out += line("#3a4d68", 4, `M${n(a)} ${y}H${n(b)}`, 'stroke-linecap="round"') + line("#ffc861", 4, `M${n(spot(up))} ${y}H${n(spot(down))}`, 'stroke-linecap="round"');
  for (const t of [up, down]) out += words(clock(new Date(from + t * HOUR)), spot(t), y + (phone ? 32 : 29), small, "#a9c4e6", "text");
  if (m.still) return frame(out, x, w, bar, "");
  // the dot runs along with the film, and comes back to now when the film does
  const N = h.length, steps = [], first = k * GROUP;
  for (let i = 0; i <= N; i += 4) {
    const j = (first + i) % N, pass = j === 0 && i ? 1 : 0, at = (i / N) * 100;
    if (pass) steps.push(`${n100(at - 0.02)}%{transform:translateX(${n(spot(24))}px)}`);
    steps.push(`${n100(at)}%{transform:translateX(${n(spot(h[j]))}px)}`);
  }
  out += `<circle cx="${n(spot(hour))}" cy="${y}" r="7" fill="#0b1524" stroke="#ffffff" stroke-width="3"/><circle class="dot" style="transform:translateX(${n(spot(hour))}px)" cy="${y}" r="9" fill="#ffffff"/>`;
  return frame(out, x, w, bar, `.dot{animation:dot ${length}s linear infinite}@keyframes dot{${steps.join("")}}`);
}
const n100 = (v) => String(Math.round(v * 100) / 100);
const frame = (body, x, w, bar, css) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} 0 ${w} ${H + bar}" width="${w}" height="${H + bar}" role="img"><title>A day in the Solang valley, above Manali: a river between forests, and two snow ranges behind it, from night to sunrise, daylight, dusk and night again.</title><style>${css}@media (prefers-reduced-motion:reduce){.dot{animation:none}.film{display:none}}</style><clipPath id="card"><rect x="${x}" width="${w}" height="${H + bar}" rx="14"/></clipPath><g clip-path="url(#card)">${body}</g></svg>\n`;
