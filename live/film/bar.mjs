// Draws the parts of the bar that go into the film: the empty bar with its line of the day, and a clock for every half hour.
// node bar.mjs <folder>, then bar.py puts them under the frames.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { clock, midnight, riseAndSet } from "../lib/light.js";
import { bar } from "../lib/film.js";
import { fill, line, n, words } from "../lib/shapes.js";

const out = resolve(process.argv[2] ?? "out"), chrome = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", HOUR = 36e5;
const DAYS = { winter: "2027-01-10", spring: "2027-04-10", summer: "2027-07-10", autumn: "2026-10-20" }; // the days in shot.py
function shoot(name, w, h, body) {
  const svg = `${out}/${name}.svg`;
  writeFileSync(svg, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${fill("#0b1524", `M0 0h${w}v${h}H0z`)}${body}</svg>`);
  execFileSync(chrome, ["--headless=new", "--hide-scrollbars", `--user-data-dir=${out}/chrome`, `--window-size=${w},${h}`, `--screenshot=${out}/${name}.png`, pathToFileURL(svg).href], { stdio: "ignore" });
}
for (const phone of [false, true]) {
  const b = bar(phone), size = phone ? "phone" : "wide";
  for (const [season, day] of Object.entries(DAYS)) {
    const noon = new Date(day + "T06:30:00Z"), [up, down] = riseAndSet(noon).map((t) => b.spot((t - midnight(noon)) / HOUR));
    shoot(`bar-${size}-${season}`, b.w, b.h, line("#3a4d68", 4, `M${n(b.a)} ${b.y}H${n(b.b)}`, 'stroke-linecap="round"') + line("#ffc861", 4, `M${n(up)} ${b.y}H${n(down)}`, 'stroke-linecap="round"')
      + words("Sunrise", up, b.under, b.small, "#a9c4e6") + words("Sunset", down, b.under, b.small, "#a9c4e6"));
  }
  shoot(`clock-${size}`, b.note - b.left, 48 * b.h, [...Array(48).keys()].map((i) => words(clock(new Date(midnight(Date.now()) + i * HOUR / 2)), 0, i * b.h + b.read, b.big, "#ffffff", "head", "left")).join(""));
}
