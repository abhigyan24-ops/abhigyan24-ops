// Four places along the river, one for each project. What moves in them is what the project decides.
import { bird, boulder, cloud, dice, fill, flags, forest, ground, heavens, hiker, house, jag, line, n, peak, picture, poly, river, scatter, sign, tent, train, viaduct, weather, words } from "./shapes.js";
import { drift } from "./valley.js";

const W = 720, H = 480;
const lamp = (x, y, colour, name = "") => `<circle cx="${x}" cy="${y}" r="7" fill="${colour}"${name ? ` class="${name}"` : ""}/>`;
const GO = "#3ddc78", STOP = "#ff4b30";

function back(m, seed, tops, ridge) {
  const { c } = m, busy = { clear: 1, cloudy: 2, overcast: 4, rain: 4, snow: 3, fog: 3 }[m.sky], out = [heavens(W, 330, m, dice(seed), { x0: 60, x1: W - 60, high: 54, floor: 250 })];
  [[120, 92, 130, 120], [470, 60, 110, 160], [300, 130, 170, 140], [600, 120, 180, 150]].slice(0, busy).forEach(([x, y, w, t], i) => out.push(drift(cloud(0, y, w, i % 2 ? c.cloud : c.cloud2), -w, W + 20, t, -t * ((x + w) / (W + w)))));
  tops.map(([x, y], i) => [x, y, i]).sort((a, b) => a[1] - b[1]).forEach(([x, y, i]) => out.push(peak("k" + i, x, y, 330, c, dice(seed + i + 1), m.lit, 0.9)));
  const l = jag(ridge, 0.08, dice(seed + 9));
  out.push(forest(l, [9, 18], 6, dice(seed + 10), c.mid, c.mid2), ground(l, 480, c.mid), scatter(l, 330, dice(seed + 11), c.mid2, 110, 13));
  return out;
}
function finish(m, out, name, question, title, css, seed) {
  const { c, white } = m;
  out.push(weather(W, H, m, dice(seed + 30)));
  out.push(sign(152, 468, 246, 118, c, [[name, 0.42, name.length > 10 ? 34 : 38, "name"], [question[0], 0.655, 19.5, "line"], [question[1], 0.86, 19.5, "line"]], { snow: white, top: false }));
  return picture([0, 0, W, H], title, out.join(""), css);
}

/** Orchestrator: nobody crosses the gorge until the tests pass and a second reviewer agrees. */
export function orchestrator(m) {
  const { c, dark, white } = m, snow = white > 0.2 ? c.snow : "", out = back(m, 60, [[180, 120], [330, 74], [520, 104], [640, 150]], [[-10, 236], [150, 214], [330, 262], [500, 248], [730, 206]]);
  out.push(ground([[230, 330], [640, 330]], 480, c.hill2), river([[430, 322, 16], [418, 352, 34], [440, 392, 66], [420, 440, 120], [440, 500, 190]], c, dice(61), { streaks: 7 }));
  for (const [x, y, s] of [[430, 372, 7], [398, 420, 12], [462, 438, 10]]) out.push(boulder(x, y, s, c, dice(x), { snow: white }));
  const L = [[-10, 288], [236, 288], [262, 296], [270, 340], [296, 372], [302, 430], [334, 500]], R = [[506, 500], [540, 420], [546, 362], [566, 330], [572, 290], [600, 284], [730, 280]];
  const face = (p, r) => fill(c.stone2, poly(p)) + fill(c.stone, r);
  out.push(face([...L, [-10, 500]], "M-10 300H214L228 352 206 398 232 440 220 500H-10z"), face([...R, [730, 500]], "M730 300H612L600 346 626 392 606 440 616 500H730z"));
  out.push(fill(c.grass2, "M-10 284H238L264 297 240 304 206 300 170 310 130 301 60 309 -10 302z") + fill(c.grass2, "M730 276H598L570 291 604 302 640 298 684 308 730 300z"));
  out.push(forest([[-10, 288], [90, 288]], [84, 130], 34, dice(63), c.wood, c.wood2, { snow }), forest([[640, 282], [730, 282]], [70, 128], 27, dice(64), c.wood, c.wood2, { snow }));
  // the bridge
  const sag = (t, s) => 4 * s * t * (1 - t), deck = [], rope = [];
  for (let i = 0; i <= 30; i++) { const t = i / 30, x = 254 + 326 * t; deck.push([x, 291 + sag(t, 20)]); rope.push([x, 238 + sag(t, 60)]); }
  out.push(line(c.timber2, 2, deck.filter((_, i) => i % 2 === 0).map(([x, y], i) => `M${n(x)} ${n(y)}V${n(rope[i * 2][1])}`).join("")), line(c.timber2, 3.4, poly(rope, false)), line(c.timber, 7, poly(deck, false)), line(c.timber2, 2, deck.map(([x, y]) => `M${n(x)} ${n(y - 3)}v7`).join("")));
  const gate = (x, text, a) => line(c.timber2, 7, `M${x - 30} 290V206M${x + 30} 290V206`) + fill(c.timber, `M${x - 48} 196h96v11h-96z`) + fill(c.sign, `M${x - 42} 164h84v28h-84z`) + `<path fill="none" stroke="${c.ink}" stroke-width="1.6" d="M${x - 39} 167h78v22h-78z"/>` + words(text, x, 185, 19, c.ink, "stone") + `<circle cx="${x}" cy="219" r="10" fill="${c.ink}"/>` + lamp(x, 219, STOP, a) + `<g class="${a}b"><path d="M${x - 28} 262h56" stroke="${c.red}" stroke-width="6"/><path d="M${x - 14} 262h9m12 0h9" stroke="${c.white}" stroke-width="6"/></g>`;
  const back2 = line(c.timber2, 7, "M254 296V232M580 296V232");
  out.push(back2, gate(130, "TESTS", "g1"), gate(222, "REVIEW", "g2"));
  out.push(`<g class="ok"><g class="step">${hiker(0, 290, 46, c)}</g></g><g class="no"><g class="step">${hiker(0, 290, 46, { ...c, person: c.blue, sign: c.red })}</g></g>`);
  if (dark > 0.4) out.push(`<ellipse cx="176" cy="290" rx="120" ry="14" fill="#ffcb52" opacity=".16"/>`);
  const css = ".step{animation:step .42s ease-in-out infinite alternate}@keyframes step{to{transform:translateY(-2.5px)}}"
    + ".ok{animation:ok 20s linear infinite}@keyframes ok{0%{transform:translateX(-30px)}9%,13%{transform:translateX(88px)}20%,24%{transform:translateX(180px)}28%{transform:translateX(254px)}38%{transform:translate(417px,20px)}48%{transform:translate(580px,0)}58%,100%{transform:translateX(760px)}}"
    + ".no{animation:no 20s linear infinite}@keyframes no{0%,46%{transform:translateX(-40px)}56%,60%{transform:translateX(88px)}66%,76%{transform:translateX(180px)}76.1%{transform:translateX(180px) scaleX(-1)}92%,100%{transform:translateX(-50px) scaleX(-1)}}"
    + `.g1{animation:g1 20s step-end infinite}@keyframes g1{0%{fill:${STOP}}12%{fill:${GO}}20%{fill:${STOP}}59%{fill:${GO}}66%{fill:${STOP}}}.g2{animation:g2 20s step-end infinite}@keyframes g2{0%{fill:${STOP}}23%{fill:${GO}}29%{fill:${STOP}}}`
    + ".g1b,.g2b{transform-box:fill-box;transform-origin:0 50%}.g1b{animation:b1 20s infinite}.g2b{animation:b2 20s infinite}@keyframes b1{0%,12%{transform:none}13%,18%{transform:rotate(-80deg)}20%,59%{transform:none}60%,65%{transform:rotate(-80deg)}67%{transform:none}}@keyframes b2{0%,23%{transform:none}24%,27%{transform:rotate(-80deg)}29%{transform:none}}";
  return finish(m, out, "ORCHESTRATOR", ["CAN CODE WRITTEN BY", "FREE AI BE MERGED?"], "Orchestrator. Walkers reach a rope bridge through two gates, Tests and Review. One crosses, one is sent back.", css, 60);
}

/** MetGo: the trains that are fit go out, the one with the expired certificate stays. */
export function metgo(m) {
  const { c, dark, white } = m, snow = white > 0.2 ? c.snow : "", out = back(m, 80, [[90, 130], [250, 96], [430, 122], [610, 70]], [[-10, 208], [160, 232], [340, 214], [540, 240], [730, 196]]);
  const floor = [[-10, 318], [200, 330], [420, 332], [730, 312]];
  out.push(ground([[-10, 262], [300, 276], [730, 258]], 480, c.hill), ground(floor, 480, c.grass2));
  const track = (y) => fill(c.stone2, `M-10 ${y - 1}H730v6H-10z`) + fill(c.timber2, [...Array(50)].map((_, i) => `M${i * 15 - 6} ${y - 2}h8v4h-8z`).join("")) + fill(c.stone, `M-10 ${y - 4}H730v2.4H-10z`);
  const post = (x, y, colour, name = "") => line(c.ink, 4, `M${x} ${y}v-58`) + fill(c.ink, `M${x - 11} ${y - 80}h22v24h-22z`) + (dark > 0.3 ? `<circle cx="${x}" cy="${y - 68}" r="20" fill="${colour}" opacity=".18"/>` : "") + lamp(x, y - 68, colour, name);
  const A = train(c, dark, 4, 1.3), B = train({ ...c, red: c.blue }, dark, 3, 1.55), C = train(c, dark, 2, 1.75);
  out.push(viaduct(-10, 730, 246, floor.map(([x, y]) => [x, y - 4]), c, { span: 58, snow: white }), `<g transform="translate(0 243)"><g class="a">${A.art}</g></g>`);
  out.push(forest([[-10, 326], [330, 336]], [26, 50], 26, dice(82), c.hill2, c.wood, { snow }));
  out.push(track(362), post(330, 362, GO), `<g transform="translate(0 358)"><g class="b">${B.art}</g></g>`);
  out.push(ground([[-10, 384], [730, 378]], 480, c.grass), track(444));
  const x = 640;
  out.push(`<g transform="translate(${x} 440)">${C.art}</g>`, fill(c.red, `M${x + 12} 412h9v32h-9z`) + fill(c.timber2, `M${x + 21} 430h16v14h-16z`), post(692, 444, STOP, "blink"));
  out.push(fill(c.sign, "M404 376h196v26H404z") + `<path fill="none" stroke="${c.ink}" stroke-width="1.6" d="M407 379h190v20H407z"/>` + words("CERTIFICATE EXPIRED", 502, 396, 17.5, c.ink, "stone"));
  const css = `.a{animation:a 19s linear infinite -4s}@keyframes a{from{transform:translateX(0)}80%,to{transform:translateX(${n(W + A.length)}px)}}.b{animation:b 23s cubic-bezier(.5,0,.6,1) infinite -9s}@keyframes b{from{transform:translateX(${n(W + 10)}px) scaleX(-1) translateX(0)}12%,24%{transform:translateX(${n(350)}px) scaleX(-1)}80%,to{transform:translateX(${n(-B.length - 20)}px) scaleX(-1)}}.blink{animation:blink 1.4s step-end infinite}@keyframes blink{50%{fill:#6b1a10}}`;
  return finish(m, out, "METGO", ["WHICH TRAINS ARE FIT", "TO RUN TOMORROW?"], "MetGo. Two hill trains run past green signals. A third, with an expired certificate, waits at a red one.", css, 80);
}

/** CaseNexus: two offices, two rivers, and one case where they meet. */
export function casenexus(m) {
  const { c, dark, white } = m, snow = white > 0.2 ? c.snow : "", out = back(m, 100, [[110, 96], [300, 132], [470, 82], [650, 128]], [[-10, 206], [130, 222], [360, 240], [560, 226], [730, 200]]);
  const milk = { ...c, water: c.snow2, water2: c.stone, shine: c.foam };
  out.push(ground([[-10, 244], [360, 262], [730, 240]], 480, c.grass2), scatter([[-10, 226], [730, 226]], 262, dice(101), c.hill, 90, 24));
  const one = [[176, 250, 10], [226, 266, 20], [288, 290, 38], [356, 326, 66], [404, 380, 106], [440, 436, 150], [470, 510, 200]], two = [[676, 250, 12], [610, 266, 22], [552, 288, 38], [510, 326, 66], [508, 380, 106], [560, 436, 150], [620, 510, 210]];
  out.push(river(one, c, dice(102), { streaks: 0 }), river(two, c, dice(103), { streaks: 0 }));
  out.push(river(two, milk, dice(105), { bank: "", streaks: 6, tones: [milk.water, milk.water2, c.white, c.white] }), river(one, c, dice(104), { bank: "", streaks: 6 }));
  // the point between the two rivers, with its steps
  out.push(fill(c.stone2, "M330 288L432 262 540 284 496 306 456 344 410 316z") + fill(c.stone, "M352 286L432 266 520 284 482 300 454 328 418 306z") + line(c.stone2, 2, "M400 296h84M412 304h62M424 313h42"));
  out.push(house(408, 288, 40, c, dark, { tower: true, id: 1 }), house(456, 292, 34, c, dark, { id: 2 }), forest([[338, 288], [402, 280]], [30, 48], 18, dice(106), c.hill2, c.wood, { snow }));
  const office = (x, y, text) => house(x, y, 74, c, dark, { id: 3 }) + fill(c.sign, `M${x - 4} ${y - 12}h82v24h-82z`) + `<path fill="none" stroke="${c.ink}" stroke-width="1.5" d="M${x - 1.5} ${y - 9.5}h77v19h-77z"/>` + words(text, x + 37, y + 6.5, 17, c.ink, "stone");
  out.push(forest([[-10, 318], [40, 326]], [60, 92], 26, dice(107), c.hill2, c.wood, { snow }), office(78, 316, "OFFICE 1"), office(592, 336, "OFFICE 2"));
  out.push(forest([[704, 376], [730, 376]], [96, 130], 28, dice(109), c.wood, c.wood2, { snow }));
  const boat = (k) => fill(c.white, "M-22 0h44l-10 13h-24z") + fill(c.snow2, "M0 0h22l-10 13H0z") + fill(k, "M-1 -24L14 -3H-1z") + fill(c.white, "M-3 -20V-3h-10z") + line(c.ink, 1.6, "M-2 0v-26");
  out.push(`<g class="tie"><ellipse cx="500" cy="424" rx="66" ry="30" fill="none" stroke="${c.sign}" stroke-width="5"/></g><g class="one"><g class="bob">${boat(c.red)}</g></g><g class="two"><g class="bob">${boat(c.red)}</g></g>`);
  out.push(`<g class="tie">${fill(c.sign, "M446 360h108v26h-37l-17 14-17-14h-37z")}${words("SAME CASE", 500, 379, 18, c.ink, "stone")}</g>`);
  const css = ".bob{animation:bob 1.3s ease-in-out infinite alternate}@keyframes bob{from{transform:rotate(-4deg)}to{transform:rotate(4deg) translateY(2px)}}"
    + ".one{animation:one 13s linear infinite}@keyframes one{0%{transform:translate(222px,262px) scale(.45);opacity:0}4%{opacity:1}14%{transform:translate(286px,286px) scale(.58)}26%{transform:translate(350px,322px) scale(.75)}40%,82%{transform:translate(474px,424px)}94%{opacity:1}100%{transform:translate(510px,530px) scale(1.2);opacity:1}}"
    + ".two{animation:two 13s linear infinite}@keyframes two{0%{transform:translate(610px,260px) scale(.45);opacity:0}4%{opacity:1}14%{transform:translate(552px,284px) scale(.58)}26%{transform:translate(512px,322px) scale(.75)}40%,82%{transform:translate(526px,424px)}94%{opacity:1}100%{transform:translate(566px,530px) scale(1.2);opacity:1}}"
    + ".tie{opacity:0;animation:tie 13s infinite}@keyframes tie{0%,42%{opacity:0}46%,80%{opacity:1}84%,100%{opacity:0}}@media (prefers-reduced-motion:reduce){.one{transform:translate(474px,424px)}.two{transform:translate(526px,424px)}.tie{opacity:1}}";
  return finish(m, out, "CASENEXUS", ["ARE TWO OFFICES ON", "THE SAME CASE?"], "CaseNexus. Two rivers carry a paper boat from two offices. Where the rivers meet, the boats turn out to be the same case.", css, 100);
}

/** Hunch: birds wait on the wire. Only the one with real news comes to the tent now. */
export function hunch(m) {
  const { c, dark, white } = m, snow = white > 0.2 ? c.snow : "", out = back(m, 120, [[70, 140], [230, 80], [400, 118], [580, 90]], [[-10, 226], [170, 206], [350, 240], [540, 232], [730, 190]]);
  out.push(ground([[-10, 268], [730, 268]], 480, c.water), fill(c.water2, "M-10 268H730v10Q500 292 330 280T-10 286z"));
  const r = dice(121);
  let glint = "";
  for (let i = 0; i < 26; i++) { const y = r.in(284, 372), k = (y - 270) / 100; glint += `M${n(r.in(0, 700))} ${n(y)}h${n(14 + 60 * k * r())}`; }
  out.push(line(c.shine, 2.2, glint, 'class="lap" stroke-linecap="round"'));
  out.push(forest([[-10, 272], [150, 270]], [30, 62], 14, dice(122), c.hill, c.hill2, { snow }), forest([[600, 272], [730, 272]], [26, 54], 13, dice(123), c.hill, c.hill2, { snow }));
  const shore = jag([[-10, 344], [180, 362], [360, 396], [470, 388], [600, 364], [730, 350]], 0.04, dice(124));
  out.push(ground(shore.map(([x, y]) => [x, y - 7]), 480, c.stone), ground(shore, 480, c.grass));
  out.push(forest([[668, 372], [730, 366]], [150, 200], 36, dice(125), c.wood, c.wood2, { snow }));
  const wire = (t) => [40 + 420 * t, 176 + 4 * 26 * t * (1 - t) - 8 * t];
  out.push(line(c.timber2, 7, "M40 352V160M460 392V152") + line(c.timber2, 5, "M24 172h32M444 164h32") + line(c.ink, 2, poly([...Array(21)].map((_, i) => wire(i / 20)), false)));
  // a bird sits, then flies: two drawings that swap
  const sit = (k) => fill(k, "M-11 -3Q-9 -19 3 -21Q4 -29 11 -28Q17 -27 16 -21L22 -19 15 -17Q14 -3 0 -1L-16 7z") + fill(c.ink, "M10.5 -24.500a1.600 1.600 0 1 0 .1 0z") + line(c.ink, 1.6, "M0 -2v4M4 -2v4");
  const wing = (k) => fill(k, "M-24 -4L-8 -10Q6 -14 14 -9L22 -6 13 -4Q2 4 -10 -2z") + `<g class="flap">${fill(k, "M-8 -8L-14 -30Q4 -26 8 -8z")}</g>`;
  const land = [506, 416], birds = [[0.14, c.blue], [0.28, c.sign], [0.42, c.green], [0.7, c.blue], [0.84, c.timber]];
  out.push(tent(590, 418, 136, c, dark));
  out.push(birds.map(([t, k], i) => { const [x, y] = wire(t), dx = 352 + i * 30 - x, dy = 436 + (i % 2) * 14 - y; return `<g transform="translate(${n(x)} ${n(y)})"><g class="stay" style="animation-delay:${n(i * 0.12)}s">${sit(k)}</g><g class="late" style="--x:${n(dx)}px;--y:${n(dy)}px;animation-delay:${n(i * 0.12)}s">${wing(k)}</g><g class="down" style="--x:${n(dx)}px;--y:${n(dy)}px;animation-delay:${n(i * 0.12)}s">${sit(k)}</g></g>`; }).join(""));
  const [ux, uy] = wire(0.56);
  out.push(`<g transform="translate(${n(ux)} ${n(uy)})"><g class="s1">${sit(c.red)}</g><g class="s2">${wing(c.red)}</g><g class="s3">${sit(c.red)}</g></g>`);
  const tag = (x, y, text, cls) => `<g class="${cls}">${fill(c.sign, `M${x - 48} ${y - 20}h96v26h-39l-9 11-9-11h-39z`)}${words(text, x, y - 1, 18, c.ink, "stone")}</g>`;
  const X = n(land[0] - ux + 10), Y = n(land[1] - uy - 12);
  out.push(tag(land[0] + 14, 358, "OTP: NOW", "t1"), tag(200, 150, "LATER", "t2"));
  const css = `.flap{transform-box:fill-box;transform-origin:50% 100%;animation:flap .22s ease-in-out infinite alternate}@keyframes flap{to{transform:scaleY(-.7)}}`
    + `.s1{animation:s1 16s step-end infinite}@keyframes s1{0%{opacity:1}12%{opacity:0}97%{opacity:1}}.s2{opacity:0;animation:s2 16s linear infinite}@keyframes s2{0%,12%{opacity:0;transform:none}12.1%{opacity:1}15%{transform:translate(30px,-26px)}23%{opacity:1;transform:translate(${X}px,${Y}px)}23.1%,100%{opacity:0;transform:translate(${X}px,${Y}px)}}.s3{opacity:0;transform:translate(${X}px,${Y}px);animation:s3 16s step-end infinite}@keyframes s3{0%{opacity:0}23%{opacity:1}94%{opacity:0}}`
    + `.t1{opacity:0;animation:t1 16s infinite}@keyframes t1{0%,23%{opacity:0}25%,55%{opacity:1}58%,100%{opacity:0}}.t2{animation:t2 16s infinite}@keyframes t2{0%,60%{opacity:1}63%,95%{opacity:0}98%,100%{opacity:1}}`
    + `.stay{animation:stay 16s step-end infinite}@keyframes stay{0%{opacity:1}64%{opacity:0}97%{opacity:1}}.late{opacity:0;animation:late 16s linear infinite}@keyframes late{0%,64%{opacity:0;transform:none}64.1%{opacity:1}67%{transform:translate(20px,-24px)}76%{opacity:1;transform:translate(var(--x),var(--y))}76.1%,100%{opacity:0;transform:translate(var(--x),var(--y))}}.down{opacity:0;transform:translate(var(--x),var(--y));animation:down 16s step-end infinite}@keyframes down{0%{opacity:0}76%{opacity:1}94%{opacity:0}}`;
  return finish(m, out, "HUNCH", ["CAN THIS NOTIFICATION", "WAIT UNTIL LATER?"], "Hunch. Birds wait on a wire by a lake. The one carrying a one-time code flies to the tent at once, the rest come together later.", css, 120);
}
