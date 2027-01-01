// The strip under the valley: today's sky there, hour by hour, and where in the day we are.
import { moment, PLACE, sun } from "./light.js";
import { dice, fill, jag, line, n, poly, wide, words } from "./shapes.js";

const HOUR = 36e5, SHIFT = 5.5 * HOUR; // India keeps one time all year
const midnight = (date) => Math.floor((+date + SHIFT) / 864e5) * 864e5 - SHIFT;
export const clock = (date) => new Intl.DateTimeFormat("en-US", { timeZone: PLACE.zone, hour: "numeric", minute: "2-digit" }).format(date);
/** The two moments today when the edge of the sun meets the horizon. */
export function riseAndSet(date) {
  const from = midnight(date), edge = (a, b) => { for (let i = 0; i < 20; i++) { const mid = (a + b) / 2; if (sun(mid).alt > -0.83 === sun(a).alt > -0.83) a = mid; else b = mid; } return new Date(a); };
  return [edge(from, from + 12.3 * HOUR), edge(from + 12.3 * HOUR, from + 24 * HOUR)];
}

export function today(x, y, w, h, m, k = 1) {
  const from = midnight(m.date), spot = (t) => x + ((t - from) / (24 * HOUR)) * w, parts = 120, r = dice(200), land = 46 * k, base = y + h - land, sky = base - y;
  const strips = [["sky1", 0, 0.5], ["sky2", 0.5, 0.78], ["sky3", 0.78, 1.1]], rows = ["", "", ""];
  for (let i = 0; i < parts; i++) {
    const { c } = moment(new Date(from + ((i + 0.5) / parts) * 24 * HOUR), { cloud: 10 });
    strips.forEach(([key, a, b], j) => { rows[j] += fill(c[key], `M${n(x + (i / parts) * w)} ${n(y + sky * a)}h${n(w / parts + 1)}V${n(y + sky * b)}h${n(-w / parts - 1)}z`); });
  }
  let out = `<g shape-rendering="crispEdges">${rows.join("")}</g>`, stars = "";
  const [up, down] = riseAndSet(m.date), dawn = spot(up), dusk = spot(down), now = spot(+m.date), light = m.sun.alt > -0.83;
  for (let i = 0; i < 90; i++) { const sx = r.in(x, x + w), sy = r.in(y + 6, base - 12); if (sx < dawn - w * 0.045 || sx > dusk + w * 0.045) stars += `M${n(sx)} ${n(sy)}h1.8v1.8h-1.8z`; }
  out += fill("#e9eefb", stars, 'opacity=".6"');
  // the height of the sun through the day
  const high = Math.sin((sun(from + 12.4 * HOUR).alt * Math.PI) / 180), level = (t) => base - Math.max(0, Math.sin((sun(t).alt * Math.PI) / 180) / high) * (sky - 20 * k);
  const arc = [...Array(49)].map((_, i) => +up + ((down - up) * i) / 48).map((t) => [spot(t), level(t)]);
  out += line("#ffffff", 2.4 * k, poly(arc, false), `opacity=".8" stroke-dasharray=".1 ${n(8 * k)}" stroke-linecap="round"`);
  const ridge = jag([[x, base], [x + w * 0.2, base - 5 * k], [x + w * 0.45, base + 3 * k], [x + w * 0.7, base - 5 * k], [x + w, base]], 0.07, dice(201), 6);
  out += fill("#0d1a2b", poly([...ridge, [x + w, y + h], [x, y + h]]));
  if (m.still) return out;
  const cy = light ? level(+m.date) : y + 20 * k, read = y + h - 13 * k, time = words(clock(m.date), 0, 0, 27 * k, "#ffffff", "head", "left"), deg = m.temperature == null ? "" : `${Math.round(m.temperature)}°C`;
  const gap = 12 * k, a = wide(clock(m.date), 27 * k, "head"), b = deg ? wide(deg, 27 * k, "text") + gap : 0, left = Math.max(x + 18 * k, Math.min(x + w - 18 * k - a - b, now - (a + b) / 2));
  out += line("#ffffff", 2.2 * k, `M${n(now)} ${n(cy)}V${n(y + h - 38 * k)}`) + `<circle class="lap" cx="${n(now)}" cy="${n(cy)}" r="${n(14 * k)}" fill="${light ? "#fff3c0" : "#8fa6cf"}" opacity=".5"/><circle cx="${n(now)}" cy="${n(cy)}" r="${n(8 * k)}" fill="${light ? "#ffc93c" : "#f4ecd0"}"/>`;
  out += `<g transform="translate(${n(left)} ${n(read)})">${time}${deg ? words(deg, a + gap, 0, 27 * k, "#a9c4e6", "text", "left") : ""}</g>`;
  for (const [t, at] of [[up, dawn], [down, dusk]]) if (at + 46 * k < left || at - 46 * k > left + a + b) out += words(clock(t), at, read - 1 * k, 17 * k, "#a9c4e6", "text");
  return out;
}
