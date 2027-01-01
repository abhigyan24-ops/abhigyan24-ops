// Four projects, four small machines. Each card runs its project's own rule on made-up data that changes by itself.
import { clock } from "./today.js";
import { dice, fill, line, n, wide, words } from "./shapes.js";

const W = 720, H = 600, L = 44, R = W - L;
const DAY = 864e5, SHIFT = 5.5 * 36e5, dayOf = (date) => Math.floor((+date + SHIFT) / DAY);
const box = (x, y, w, h, r, colour, more = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${colour}"${more ? " " + more : ""}/>`;
const short = (day) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" }).format(new Date(day * DAY)).replace(",", "");
/** Visible only between two moments of the loop, given in percent. */
const during = (name, a, b) => `.${name}{opacity:0;animation:${name} var(--t) infinite}@keyframes ${name}{0%,${a}%{opacity:0}${a + 1.2}%,${b}%{opacity:1}${Math.min(100, b + 1.2)}%,100%{opacity:0}}`;

function card(back, ink, name, question, alt, body, css, loop) {
  const head = words(name, L - 2, 88, 58, ink, "head", "left") + words(question, L, 132, 29, ink, "text", "left");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img"><title>${alt}</title><style>svg{--t:${loop}s}${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}.end{opacity:1!important}}</style>${box(0, 0, W, H, 20, back)}${head}${body}</svg>\n`;
}

/** Orchestrator: a change goes round the team until the tests pass and a model from another family agrees. */
export function orchestrator(m) {
  const back = "#2b1b40", ink = "#fff6e0", coral = "#ff7d5c", lime = "#c9ee6b", sky = "#8fd0f0", sun = "#ffc94a", dim = "#7158a0", failsReview = dayOf(m.date) % 2 === 1;
  const X = { write: 104, test: 275, review: 446, merge: 616 }, Y = 300, fix = [failsReview ? X.review : X.test, 462], out = [];
  const arrow = (d, tip, turn) => line(dim, 5, d, 'stroke-linecap="round"') + `<path transform="translate(${tip}) rotate(${turn})" fill="${dim}" d="M3 0L-13 -10V10z"/>`;
  out.push(arrow(`M${X.write + 50} ${Y}H${X.test - 62}`, `${X.test - 54} ${Y}`, 0), arrow(`M${X.test + 50} ${Y}H${X.review - 62}`, `${X.review - 54} ${Y}`, 0), arrow(`M${X.review + 50} ${Y}H${X.merge - 62}`, `${X.merge - 54} ${Y}`, 0));
  out.push(failsReview ? arrow(`M${fix[0]} ${Y + 78}V${fix[1] - 58}`, `${fix[0]} ${fix[1] - 50}`, 90) + arrow(`M${fix[0] - 52} ${fix[1]}H${X.test + 24}Q${X.test} ${fix[1]} ${X.test} ${fix[1] - 24}V${Y + 92}`, `${X.test} ${Y + 84}`, -90) : arrow(`M${X.test - 16} ${Y + 78}V${fix[1] - 58}`, `${X.test - 16} ${fix[1] - 50}`, 90) + arrow(`M${X.test + 16} ${fix[1] - 52}V${Y + 92}`, `${X.test + 16} ${Y + 84}`, -90));
  // every model family has its own shape
  const eyes = (x, y) => `<g class="eyes" style="animation-delay:${n(-x / 90)}s;transform-origin:${x}px ${y}px"><circle cx="${x - 11}" cy="${y}" r="5" fill="${back}"/><circle cx="${x + 11}" cy="${y}" r="5" fill="${back}"/></g>`;
  const body = { circle: (x, y, k) => `<circle cx="${x}" cy="${y}" r="42" fill="${k}"/>`, square: (x, y, k) => box(x - 39, y - 39, 78, 78, 14, k), hexagon: (x, y, k) => fill(k, `M${x - 24} ${y - 41}h48l23 41-23 41h-48l-23-41z`), flower: (x, y, k) => [0, 1, 2, 3].map((i) => `<circle cx="${x + [-17, 17, 17, -17][i]}" cy="${y + [-17, -17, 17, 17][i]}" r="25" fill="${k}"/>`).join(""), drop: (x, y, k) => fill(k, `M${x - 42} ${y}a42 42 0 0 1 84 0v42h-42a42 42 0 0 1-42-42z`) };
  const mate = (shape, x, y, k, name, side) => `<g class="hop" style="animation-delay:${n(-x / 200)}s">${body[shape](x, y, k)}${eyes(x, y - 4)}</g>` + (side ? words(name, x + 62, y + 9, 27, ink, "bold", "left") : words(name, x, y + 72, 27, ink, "bold"));
  out.push(mate("circle", X.write, Y, sky, "Write"), mate("square", X.test, Y, ink, "Test"), mate("hexagon", X.review, Y, sun, "Review"), mate("flower", X.merge, Y, lime, "Merge"), mate("drop", fix[0], fix[1], coral, "Repair", true));
  // the change itself, a small sheet that travels above their heads
  const top = Y - 76, low = fix[1] - 8, sheet = (mark) => box(-21, -27, 42, 54, 6, "#ffffff") + line("#b9adc9", 4, "M-12 -14H12M-12 -4H6", 'stroke-linecap="round"') + mark;
  const path = failsReview ? [[0, X.write], [12, X.write], [18, X.test], [28, X.test], [34, X.review], [44, X.review], [47, fix[0] - 86, Y], [51, fix[0] - 92, low], [60, fix[0] - 92, low], [66, X.test], [72, X.test], [77, X.review], [84, X.review], [89, X.merge], [100, X.merge]]
    : [[0, X.write], [12, X.write], [19, X.test], [30, X.test], [33, fix[0] - 86, Y], [38, fix[0] - 92, low], [49, fix[0] - 92, low], [56, X.test], [65, X.test], [71, X.review], [82, X.review], [88, X.merge], [100, X.merge]];
  const no = (k) => line(coral, 6, "M-8 8l14 12M6 8l-14 12", `class="${k}" stroke-linecap="round"`), yes = (k) => line("#2f9e57", 6, "M-9 14l6 7 12-14", `class="${k}" stroke-linecap="round" stroke-linejoin="round"`);
  out.push(`<g class="go">${sheet(no("bad") + yes("good"))}</g>`);
  const steps = failsReview ? [[0, 17, "A model writes the change and its tests."], [18, 33, "The tests pass."], [34, 49, "Another model family reviews it: not yet."], [50, 65, "Repair: fix what the review found."], [66, 76, "The tests run again and pass."], [77, 88, "The review says yes."], [89, 98.5, "Merged."]]
    : [[0, 18, "A model writes the change and its tests."], [19, 36, "A test fails."], [37, 55, "Repair: find the cause, then fix it."], [56, 70, "The tests pass now."], [71, 87, "Another model family reviews it: yes."], [88, 98.5, "Merged."]];
  out.push(steps.map(([, , text], i) => `<g class="s${i}${i === steps.length - 1 ? " end" : ""}">${words(text, L, 556, 30, [ink, ink, ink, ink, ink, ink, lime][i === steps.length - 1 ? 6 : i], "text", "left")}</g>`).join(""));
  const [badA, badB, goodA] = failsReview ? [35, 60, 79] : [20, 49, 58];
  const css = `.go{transform:translate(${X.merge}px,${top}px);animation:go var(--t) cubic-bezier(.45,0,.3,1) infinite}@keyframes go{${path.map(([t, x, y = top]) => `${t}%{transform:translate(${x}px,${y}px)}`).join("")}}` + steps.map(([a, b], i) => during("s" + i, a, b)).join("") + during("bad", badA, badB) + `.good{animation:good var(--t) step-end infinite}@keyframes good{0%{opacity:0}${goodA}%{opacity:1}}`
    + ".hop{animation:hop 2.4s ease-in-out infinite}@keyframes hop{50%{transform:translateY(-5px)}}.eyes{animation:eyes 4.6s infinite}@keyframes eyes{0%,94%,100%{transform:none}97%{transform:scaleY(.1)}}@media (prefers-reduced-motion:reduce){.bad{opacity:0}}";
  return card(back, ink, "Orchestrator", "Can code written by free AI be merged?", "Orchestrator. A change goes from writing to tests, review and repair, and is merged only when the tests pass and a model from another family agrees.", out.join(""), css, 16);
}

/** Hunch's own formula: what showing it costs your focus, against what waiting would cost you. All in minutes. */
export function decide({ show, miss, weight }, release, digest) {
  const wait = miss + 3 * weight ** 2 * (digest / 60);
  const cost = { "Show now": show, "At your break": miss + 3 * weight ** 2 * (release / 60) + 0.25 * show, "In the digest": wait + 0.8, "Silently": wait + 5 * weight };
  const least = Math.min(...Object.values(cost)), pick = Object.keys(cost).find((k) => cost[k] - least < 1e-9);
  const later = Math.min(...Object.entries(cost).filter(([k]) => k !== "Show now").map(([, v]) => v));
  return { pick, show, later };
}
const RULES = ["Bank code", "Alarm", "Incoming call"];
const NEWS = [["Build failed", 3, 6, 0.8], ["Meeting moved", 3, 5, 0.7], ["Friend's message", 7, 1.2, 0.5], ["Parcel on its way", 9, 1.6, 0.45], ["Group chat", 13, 0.6, 0.25], ["Shop sale", 11, 0.2, 0.05], ["Newsletter", 9, 0.2, 0.1], ["Reply to your post", 8, 0.5, 0.2]];
export function hunch(m) {
  const back = "#d8ea86", ink = "#1c2a10", soft = "#c5d96e", red = "#e4572e", green = "#2f7d3b", hour = Math.floor((+m.date + SHIFT) / 36e5), r = dice(hour), digest = Math.max(1, 120 - (Math.floor((+m.date + SHIFT) / 6e4) % 120));
  const first = Math.floor(r() * 2), rest = [2, 3, 4, 5, 6, 7].sort((a, b) => dice(hour * 9 + a)() - dice(hour * 9 + b)()).slice(0, 2);
  const rows = [[RULES[hour % 3]], NEWS[first], ...rest.map((i) => NEWS[i])].map(([name, show, miss, weight]) => show ? { name, ...decide({ show: show * r.in(0.85, 1.15), miss, weight }, 45, digest) } : { name, rule: true });
  const out = [], top = 230, step = 79, x0 = 318, k = 150 / 14;
  out.push(box(x0, 176, 20, 20, 5, red), words("showing it", x0 + 30, 194, 24, ink, "text", "left"), box(x0 + 176, 176, 20, 20, 5, green), words("waiting", x0 + 206, 194, 24, ink, "text", "left"));
  rows.forEach((row, i) => {
    const y = top + i * step, late = `style="animation-delay:${n(i * 0.45)}s"`;
    out.push(line(soft, 2.5, `M${L} ${y - 16}H${R}`), words(row.name, L, y + 35, 29, ink, "bold", "left"));
    if (row.rule) out.push(`<g class="in" ${late}>${words("always gets through", x0, y + 35, 24, ink, "text", "left")}</g>`);
    else out.push(`<g class="bar" ${late}>${box(x0, y + 5, Math.max(8, row.show * k), 17, 5, red)}</g><g class="bar" ${late}>${box(x0, y + 29, Math.max(8, row.later * k), 17, 5, green)}</g>`);
    const text = row.rule ? "Now" : { "Show now": "Now", "At your break": "At a break", "In the digest": "Later", "Silently": "Silently" }[row.pick], now = text === "Now", w = wide(text, 26, "bold") + 30;
    out.push(`<g class="in" style="animation-delay:${n(0.5 + i * 0.45)}s">${box(R - w, y + 5, w, 42, 21, now ? ink : "#ffffff")}${words(text, R - w / 2, y + 35, 26, now ? back : ink, "bold")}</g>`);
  });
  out.push(words(`${clock(new Date(hour * 36e5 - SHIFT))}, deep in work. The smaller cost wins.`, L, 572, 27, ink, "text", "left"));
  const css = ".bar{transform-origin:318px 0;animation:bar var(--t) cubic-bezier(.2,.8,.2,1) infinite both}@keyframes bar{0%,2%{transform:scaleX(0)}9%,95%{transform:none}100%{transform:scaleX(0)}}.in{animation:in var(--t) infinite both}@keyframes in{0%,6%{opacity:0;transform:translateX(14px)}10%,95%{opacity:1;transform:none}100%{opacity:0}}";
  return card(back, ink, "Hunch", "Can this notification wait until later?", "Hunch. " + rows.map((q) => `${q.name}: ${q.rule ? "now, always" : q.pick.toLowerCase()}`).join(". ") + ".", out.join(""), css, 15);
}

/** Tomorrow's 25 trains. A train whose certificate has ended cannot go out, whatever tomorrow needs. */
export function plan(day) {
  const r = dice(day), fleet = [...Array(25)].map((_, i) => ({ id: i + 1, certificate: Math.floor(r.in(2, 300)), dirt: r(), km: r() }));
  const pick = () => fleet.filter((t) => t.certificate > 0 && !t.repair)[Math.floor(r() * 20)];
  for (let i = 0; i < 2; i++) pick().certificate = -Math.floor(r.in(0, 4));
  for (let i = 0; i < 1 + Math.floor(r() * 2); i++) pick().repair = true;
  for (const t of fleet) t.state = t.certificate <= 0 || t.repair ? "Workshop" : "";
  fleet.filter((t) => !t.state).sort((a, b) => b.dirt - a.dirt).slice(0, 3).forEach((t) => (t.state = "Cleaning"));
  fleet.filter((t) => !t.state).sort((a, b) => a.km - b.km).forEach((t, i) => (t.state = i < 15 ? "Running" : "Standby"));
  return fleet;
}
export function metgo(m) {
  const back = "#0d4438", ink = "#f4f7e8", tones = { Running: "#7be3b4", Standby: "#f4f7e8", Cleaning: "#8ccdf2", Workshop: "#ffa04a" }, tomorrow = dayOf(m.date) + 1, fleet = plan(tomorrow), out = [];
  const label = (text, count, x, y, colour) => words(text, x, y, 27, colour, "bold", "left") + words(String(count), x + wide(text, 27, "bold") + 10, y, 27, ink, "text", "left");
  const of = (s) => fleet.filter((t) => t.state === s), step = 79, spots = new Map(), cols = { Standby: L, Cleaning: L + 222, Workshop: L + 418 };
  of("Running").forEach((t, i) => spots.set(t, [L + (i % 8) * step, 222 + Math.floor(i / 8) * 90]));
  for (const s of ["Standby", "Cleaning", "Workshop"]) of(s).forEach((t, i) => spots.set(t, [cols[s] + i * 52, 446]));
  out.push(`<g class="sorted">`, label("Running", of("Running").length, L, 202, tones.Running), ...["Standby", "Cleaning", "Workshop"].map((s) => label(s, of(s).length, cols[s], 428, tones[s])), "</g>");
  // the face of a metro train; `k` is its size
  const face = (t, k) => { const c = tones[t.state]; return `<g transform="scale(${k})">${box(0, 0, 60, 72, 15, c)}${fill(back, "M8 13q0-5 5-5h34q5 0 5 5v19q-22 6-44 0z")}${words(String(t.id), 30, 29, 19, ink, "bold")}<circle cx="13" cy="50" r="5" fill="#fff8d6"/><circle cx="47" cy="50" r="5" fill="#fff8d6"/>${box(24, 47, 12, 5, 2, back)}${fill(back, "M10 62h40v3H10z", 'opacity=".45"')}</g>`; };
  out.push(fleet.map((t, i) => { const [x, y] = spots.get(t), k = t.state === "Running" ? 1 : 0.75, fx = L + (i % 9) * 70, fy = 222 + Math.floor(i / 9) * 92; return `<g transform="translate(${n(x)} ${y})"><g class="train" style="--x:${n(fx - x)}px;--y:${n(fy - y)}px;animation-delay:${n(i * 0.05)}s">${face(t, k)}</g></g>`; }).join(""));
  const held = of("Workshop").find((t) => t.certificate <= 0), ended = short(tomorrow - 1 + held.certificate).replace(/^\w+ /, "");
  out.push(`<g class="sorted">${words(`Train ${held.id} stays in: its certificate ended ${ended}.`, L, 556, 28, tones.Workshop, "text", "left")}</g>`);
  const css = ".sorted{animation:sorted var(--t) infinite both}@keyframes sorted{0%,20%{opacity:0}26%,93%{opacity:1}95%,100%{opacity:0}}.train{animation:train var(--t) cubic-bezier(.5,0,.15,1) infinite both}@keyframes train{0%,10%{transform:translate(var(--x),var(--y))}24%,94%{transform:none}100%{transform:translate(var(--x),var(--y))}}";
  return card(back, ink, "MetGo", `Which trains can run on ${short(tomorrow)}?`, `MetGo. A plan for 25 made-up trains on ${short(tomorrow)}: ${Object.keys(tones).map((s) => `${s.toLowerCase()} ${of(s).length}`).join(", ")}. Train ${held.id} stays in because its certificate has ended.`, out.join(""), css, 16);
}

/** CaseNexus: the same complaint reaches two offices in different words. */
const PAIRS = [
  [["I left the", "college, but my", "*fee has not*", "*been returned*"], ["They still", "*keep the money*", "*I paid*, months", "after I left"], true],
  [["Our physics lab", "has had *no*", "*teacher* since", "August"], ["*Nobody takes*", "*the practical*", "*classes* in", "first year"], true],
  [["The college took", "*more students*", "*than it has*", "*seats for*"], ["Sixty seats were", "approved, but", "*ninety people*", "*were admitted*"], true],
  [["The *results* of", "our exam are", "*two months late*", ""], ["The *hostel* has", "*no clean water*", "on the top floor", ""], false],
  [["My *scholarship*", "*never arrived*", "this year", ""], ["The *stipend* we", "were promised", "*was not paid*", "to anyone"], true],
];
export function casenexus(m) {
  const back = "#bfe0f2", ink = "#10284b", paper = "#ffffff", mark = "#ffd84d", red = "#e8502c", day = dayOf(m.date), [one, two, same] = PAIRS[day % PAIRS.length], out = [];
  const sheet = (lines, x, name, tilt, cls) => {
    let body = box(x + 8, 192, 300, 262, 10, "#8fbcd6") + box(x, 184, 300, 262, 10, paper) + words(name, x + 26, 226, 24, red, "bold", "left") + line("#d5dfe8", 2.5, `M${x + 26} 242H${x + 274}`), on = false, order = 0;
    lines.forEach((text, i) => {
      let at = x + 26; const y = 286 + i * 42;
      text.split("*").forEach((bit, j) => { if (bit && j % 2) { body += `<rect class="ink" style="animation-delay:${n(order++ * 0.25)}s;transform-origin:${n(at - 4)}px 0" x="${n(at - 4)}" y="${y - 27}" width="${n(wide(bit, 31, "text") + 8)}" height="36" rx="4" fill="${mark}"/>`; } body += words(bit, at, y, 31, ink, "text", "left"); at += wide(bit, 31, "text"); });
    });
    return `<g transform="rotate(${tilt} ${x + 150} 315)"><g class="${cls}">${body}</g></g>`;
  };
  out.push(sheet(one, L, "First office", -2, "left"), sheet(two, 372, "Second office", 1.6, "right"));
  const text = same ? "Likely the same case" : "Two different cases", w = wide(text, 32, "bold") + 92, x = (W - w) / 2;
  if (same) out.push(line(red, 6, `M194 452C194 ${500} 260 512 ${n(x + 6)} 512M526 452C526 500 470 512 ${n(x + w - 6)} 512`, 'class="tie" stroke-linecap="round" pathLength="100"'));
  out.push(`<g class="say">${box(x, 482, w, 60, 30, same ? red : ink)}${same ? line("#fff", 6, `M${n(x + 28)} 512l9 10 17-20`, 'stroke-linecap="round" stroke-linejoin="round"') : line("#fff", 6, `M${n(x + 28)} 504h24M${n(x + 28)} 519h24`, 'stroke-linecap="round"') + line("#fff", 5, `M${n(x + 48)} 496l-16 31`, 'stroke-linecap="round"')}${words(text, x + 68, 523, 32, "#ffffff", "bold", "left")}</g>`, words("An officer makes the final call.", W / 2, 578, 25, ink));
  const css = ".left{animation:left var(--t) cubic-bezier(.2,.8,.2,1) infinite both}@keyframes left{0%{transform:translateX(-420px)}6%,96%{transform:none}100%{transform:translateX(-420px)}}.right{animation:right var(--t) cubic-bezier(.2,.8,.2,1) infinite both}@keyframes right{0%,3%{transform:translateX(420px)}10%,96%{transform:none}100%{transform:translateX(420px)}}"
    + ".ink{animation:ink var(--t) ease-out infinite both}@keyframes ink{0%,18%{transform:scaleX(0)}22%,100%{transform:none}}.tie{stroke-dasharray:100;animation:tie var(--t) ease-in-out infinite both}@keyframes tie{0%,32%{stroke-dashoffset:100;opacity:0}32.1%{opacity:1}40%,94%{stroke-dashoffset:0;opacity:1}96%,100%{stroke-dashoffset:0;opacity:0}}"
    + ".say{transform-origin:360px 512px;animation:say var(--t) cubic-bezier(.3,1.5,.5,1) infinite both}@keyframes say{0%,39%{transform:scale(0)}43%,94%{transform:none}96%,100%{transform:scale(0)}}";
  return card(back, ink, "CaseNexus", "Are two offices on the same case?", `CaseNexus. Two complaints in different words, from two offices. ${text}. An officer makes the final call.`, out.join(""), css, 14);
}
