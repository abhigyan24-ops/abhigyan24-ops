// The opening picture. The snow range is the last twelve months on GitHub: the busier the month, the higher the peak.
import { at, bird, boulder, cloud, dice, fill, flags, forest, ground, heavens, hiker, house, jag, line, n, peak, picture, poly, river, scatter, tent, train, viaduct, weather } from "./shapes.js";
import { glider, temple } from "./temple.js";
import { clock, today } from "./today.js";

export function range(months, m, { x0 = 40, x1 = 1165, low = 470, tall = 330 } = {}) {
  const top = Math.max(...months, 1), gap = (x1 - x0) / (months.length - 1), { c } = m;
  const all = months.map((k, i) => { const r = dice(40 + i); return { i, r, x: x0 + i * gap + r.in(-0.12, 0.12) * gap, h: 118 + r.in(0, 26) + (tall - 118) * (k / top) ** 0.7 + (k ? 14 : 0) }; });
  return all.sort((a, b) => b.h - a.h).map((p) => peak("p" + p.i, p.x, low - p.h, low, c, p.r, m.lit, 0.86)).join("");
}
export const drift = (body, a, b, time, delay = 0) => `<g class="drift" style="--a:${a}px;--b:${b}px;animation-duration:${time}s;animation-delay:${delay}s">${body}</g>`;

export function valley(m, months, phone = false) {
  const { c, dark, white } = m, W = 1200, H = 680, snow = white > 0.2 ? c.snow : "", busy = { clear: 0, cloudy: 2, overcast: 5, rain: 5, snow: 4, fog: 3 }[m.sky];
  const box = phone ? [500, 40, 660, 850] : [0, 0, W, H + 128];
  const out = [heavens(W, 430, m, dice(3), { high: phone ? 110 : 84, floor: 345 })];
  // clouds cross the whole sky and come round again
  [[150, 118, 190, 150], [560, 82, 150, 210], [900, 150, 230, 180], [340, 196, 250, 160], [700, 210, 280, 190], [80, 70, 260, 230], [1000, 90, 300, 240]].slice(0, 2 + busy).forEach(([x, y, w, t], i) => out.push(drift(cloud(0, y, w, i % 2 ? c.cloud : c.cloud2), -w, W + 20, t, -t * ((x + w) / (W + w)))));
  out.push(range(months, m));
  if (m.sun.alt > -2 && m.sky !== "rain" && m.sky !== "snow") out.push(drift(bird(0, 214, 15, c.rock2) + bird(38, 196, 11, c.rock2) + bird(70, 222, 9, c.rock2), 380, 1260, 70, -14));
  if (m.sun.alt > 0 && m.sky !== "rain" && m.sky !== "snow" && m.sky !== "fog") [[258, 26, [c.red, c.sign], 118, -50], [150, 19, [c.blue, c.white], 150, -92], [322, 15, [c.green, c.sign2], 176, -30]].forEach(([y, s, tones, t, late]) => out.push(drift(glider(0, y, s, c, tones), -60, W + 60, t, late)));
  const far = jag([[-10, 340], [90, 322], [240, 378], [360, 364], [520, 416], [660, 442], [790, 456]], 0.11, dice(5)), farR = jag([[690, 458], [830, 430], [940, 406], [1050, 360], [1130, 342], [1210, 318]], 0.11, dice(6));
  out.push(ground(far, 640, c.far), ground(farR, 640, c.far2));
  out.push(drift(cloud(0, 426, 230, c.cloud), 120, 700, 190, -110));
  const a = jag([[-10, 380], [110, 374], [270, 422], [430, 436], [600, 470], [760, 500]], 0.07, dice(7)), b = jag([[680, 502], [800, 474], [920, 446], [1060, 404], [1210, 362]], 0.07, dice(8));
  out.push(forest(a, [12, 22], 6, dice(9), c.mid, c.mid2), ground(a, 660, c.mid), scatter(a, 530, dice(10), c.mid2, 210, 15));
  out.push(forest(b, [13, 24], 6, dice(11), c.mid2, c.hill), ground(b, 660, c.mid2), scatter(b, 540, dice(12), c.hill, 210, 16));
  // valley floor and the viaduct across it
  const floor = [[-10, 500], [300, 506], [480, 520], [620, 556], [760, 566], [900, 552], [1000, 508], [1210, 470]];
  out.push(ground(floor, 1010, c.grass2));
  const deck = 474, T = train(c, dark, 4, 1.12), start = 420, end = 1006, go = end - start + T.length;
  out.push(river([[741, 512, 22], [741, 540, 34], [744, 572, 48]], c, dice(20), { streaks: 4, bank: "" }));
  out.push(`<clipPath id="line"><path d="M${start + 52} 380H${end}V${deck}H${start + 52}z"/></clipPath><g clip-path="url(#line)"><g transform="translate(${start} ${deck - 3})"><g class="train">${T.art}</g></g></g>`);
  out.push(`<clipPath id="feet"><path d="${poly([[start, 380], [1015, 380], ...floor.filter((q) => q[0] > 400 && q[0] < 1100).map(([x, y]) => [x, y + 12]).reverse()])}"/></clipPath><g clip-path="url(#feet)">${viaduct(start, 1010, deck, floor, c, { span: 49, snow: white })}</g>`);
  const right = jag([[960, 560], [985, 470], [1010, 430], [1090, 416], [1210, 384]], 0.05, dice(13));
  out.push(ground(right, 1010, c.hill), scatter(right.slice(14), 560, dice(14), c.hill2, 70, 26));
  out.push(fill(c.stone, "M981 474v-22a17 17 0 0 1 34 0v22z") + fill(c.ink, "M986 474v-20a12 12 0 0 1 24 0v20z"));
  const terrace = [[985, 548], [1080, 524], [1210, 502]];
  out.push(house(1064, 536, 40, c, dark, { id: 1 }), house(1026, 526, 26, c, dark, { tower: true, id: 2 }), house(1120, 524, 46, c, dark, { id: 4 }));
  out.push([0, 1, 2, 3].map((i) => `<circle class="puff" style="animation-delay:${-i * 1.5}s" cx="1152" cy="476" r="${4 + (i % 2)}" fill="${c.cloud}"/>`).join(""));
  out.push(ground(terrace, 1010, c.grass2), fill(c.grass3, "M990 566Q1090 536 1210 520v8Q1090 546 984 576z") + fill(c.grass, "M970 586Q1090 552 1210 538v10Q1090 564 960 600z"));
  out.push(forest([[470, 548], [640, 578]], [34, 62], 17, dice(15), c.hill, c.hill2, { snow }));
  // the river comes to you
  out.push(river([[743, 558, 44], [786, 578, 80], [826, 606, 124], [790, 640, 190], [744, 690, 262], [760, 780, 380], [840, 920, 560]], c, dice(16), { streaks: 11, bank: white > 0.3 ? c.snow2 : c.stone }));
  for (const [x, y, s] of [[766, 588, 8], [842, 600, 10], [772, 634, 15], [872, 646, 21], [676, 676, 18], [812, 668, 10], [690, 780, 30], [930, 812, 36], [800, 742, 17]]) out.push(boulder(x, y, s, c, dice(x), { snow: white }));
  const nearR = jag([[902, 700], [950, 660], [1050, 626], [1210, 592]], 0.05, dice(17));
  out.push(forest([[930, 616], [1210, 590]], [48, 80], 25, dice(18), c.hill2, c.wood, { snow }), ground([...nearR.slice(0, 1).map(() => [1010, 1010]), ...nearR], 1010, c.grass), forest([[1000, 690], [1210, 650]], [150, 232], 50, dice(19), c.wood, c.wood2, { snow }));
  const nearL = jag([[-10, 580], [160, 570], [380, 592], [520, 616], [600, 654], [650, 700], [700, 1010]], 0.03, dice(21));
  out.push(ground(nearL, 1010, c.grass));
  if (!snow) { const r = dice(22); let d = ""; for (let i = 0; i < 34; i++) { const left = i < 16, x = left ? r.in(505, 590) : r.in(960, 1190), y = left ? r.in(640, 674) : r.in(662, 678); d += `M${n(x)} ${n(y)}l3-11 2 8 4-10 1 13z`; } out.push(fill(c.grass2, d)); }
  // the temple among the cedars, and a path of flat stones to its steps
  if (!phone) {
    out.push(forest([[-20, 612], [500, 622]], [120, 205], 34, dice(25), c.hill2, c.wood, { snow }), forest([[20, 630], [150, 628]], [250, 330], 62, dice(26), c.wood, c.wood2, { snow }), forest([[392, 634], [470, 640]], [210, 268], 64, dice(27), c.wood, c.wood2, { snow }));
    out.push(ground(jag([[-10, 622], [150, 614], [330, 618], [480, 634], [600, 668], [650, 700]], 0.02, dice(28)), 1010, c.grass));
    const r = dice(29);
    out.push([...Array(15)].map((_, i) => { const t = i / 14, w = 17 + 24 * t; return fill(i % 3 ? c.stone : c.stone2, `M${n(272 + 190 * t * t + r.in(-9, 9))} ${n(641 + 40 * t)}q${n(w / 2)} ${n(-w * 0.16)} ${n(w)} 0q${n(-w * 0.1)} ${n(w * 0.24)} ${n(-w / 2)} ${n(w * 0.22)}t${n(-w / 2)} ${n(-w * 0.22)}z`); }).join(""));
    out.push(temple(272, 642, 178, c, dark, white));
    out.push(forest([[-26, 672], [60, 676]], [300, 372], 58, dice(23), c.wood, c.wood2, { snow }));
  }
  out.push(line(c.timber2, 5, `M622 680V528`), flags(622, 532, 1003, 500, 40, c, 17));
  out.push(dark > 0.55 ? tent(566, 668, 86, c, dark) : hiker(566, 672, 72, c));
  out.push(weather(W, H + 20, m, dice(24)));
  out.push(phone ? today(500, 700, 660, 190, m, 1.6) : today(0, H, W, 128, m));
  const now = [m.temperature == null ? "" : Math.round(m.temperature) + "°C", m.still ? "" : clock(m.date)].filter(Boolean).join(", ");
  return picture(box, `A Himalayan valley ${m.still ? "" : `as it looks right now, ${now}, `}with a river, a wooden temple, a stone viaduct and a toy train. Under it, today's sky there hour by hour.`, out.join(""), `.train{animation:train 26s linear -7s infinite}@keyframes train{from{transform:none}78%,to{transform:translateX(${n(go)}px)}}.sway{animation:sway 4.5s ease-in-out infinite alternate}@keyframes sway{from{transform:rotate(-5deg)}to{transform:rotate(6deg) translateY(8px)}}`);
}
