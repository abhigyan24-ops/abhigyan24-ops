import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { kind, moment, riseAndSet, sun } from "../lib/light.js";
import { hours, opening, season, turn } from "../lib/film.js";
import pictures from "../lib/pictures.js";
import { decide, plan } from "../lib/cards.js";

const at = (t) => new Date(t);
test("the sun rises, stands high and sets over Manali", () => {
  assert.ok(Math.abs(sun(at("2027-01-01T01:52:00Z")).alt) < 2); // sunrise, about 7:20 there
  assert.ok(Math.abs(sun(at("2027-06-21T06:53:00Z")).alt - 81.2) < 1); // midsummer noon: 90 - 32.2 + 23.4
  assert.ok(sun(at("2027-06-21T02:00:00Z")).east > 0 && sun(at("2027-06-21T12:00:00Z")).east < 0);
  assert.ok(sun(at("2027-01-01T18:50:00Z")).alt < -60);
});
test("the bar knows when the sun comes up and goes down", () => {
  const near = (d, t) => assert.ok(Math.abs(d - at(t)) < 5 * 6e4, `${d.toISOString()} should be near ${t}`);
  const [up, down] = riseAndSet(at("2027-01-01T20:00:00Z")); // already 2 January there
  near(up, "2027-01-02T01:52:00Z"); near(down, "2027-01-02T11:57:00Z");
  for (let d = 0; d < 365; d += 9) { const [a, b] = riseAndSet(new Date(Date.UTC(2027, 0, 1 + d, 6))), long = (b - a) / 36e5; assert.ok(long > 9.9 && long < 14.4, `day ${d} lasts ${long} h`); }
});
test("Hunch's card decides like the worked examples in Hunch's own documentation", () => {
  // docs/DECISION_POLICY.md: show, miss, weight, release, digest
  assert.equal(decide({ show: 1, miss: 0.9, weight: 0.5 }, 30, 120).pick, "Show now");
  assert.equal(decide({ show: 20, miss: 1, weight: 0.1 }, 30, 120).pick, "Silently");
  assert.equal(decide({ show: 20, miss: 1, weight: 0.3 }, 30, 120).pick, "In the digest");
  assert.equal(decide({ show: 4, miss: 0.5, weight: 0.6 }, 15, 120).pick, "At your break");
});
test("MetGo's card never runs a train whose certificate has ended", () => {
  for (let day = 20000; day < 22000; day++) {
    const fleet = plan(day), count = (s) => fleet.filter((t) => t.state === s).length;
    assert.ok(fleet.every((t) => t.state === "Workshop" || (t.certificate > 0 && !t.repair)), `day ${day}`);
    assert.ok(fleet.some((t) => t.certificate <= 0) && count("Running") === 15 && count("Cleaning") === 3 && count("Standby") <= 4 && count("Workshop") <= 4, `day ${day}`);
  }
});
test("weather codes become the right kind of sky", () => {
  assert.deepEqual([[0, 10], [2, 50], [3, 95], [45, 90], [63, 90], [80, 60], [75, 99], [86, 97], [95, 90]].map((k) => kind(...k)), ["clear", "cloudy", "overcast", "fog", "rain", "rain", "snow", "snow", "rain"]);
});
test("the season follows the month in India", () => {
  assert.deepEqual(["2027-01-01T12:00:00Z", "2027-03-31T12:00:00Z", "2027-03-31T19:00:00Z", "2027-07-01T12:00:00Z", "2027-10-05T12:00:00Z", "2027-12-05T12:00:00Z"].map((t) => season(at(t))), ["winter", "winter", "spring", "summer", "autumn", "winter"]);
});
test("the film opens near the right hour and keeps every frame", () => {
  // what a player would read: for each frame, its place in the file and its length
  const u32 = (b, i) => b.readUInt32BE(i), spot = (b, name) => b.indexOf(name, 0, "latin1") + 4;
  const play = (b) => { const c = spot(b, "stco") + 8, s = spot(b, "stsz") + 12, out = []; for (let g = 0; g < u32(b, c - 4); g++) { let p = u32(b, c + 4 * g); for (let f = 0; f < 24; f++) { const size = u32(b, s + 4 * (g * 24 + f)); out.push(`${p}+${size}`); p += size; } } return out; };
  for (const name of ["winter", "spring", "summer", "autumn"]) for (const size of ["wide", "phone"]) {
    const film = readFileSync(new URL(`../films/${name}-${size}.avif`, import.meta.url)), h = hours(name), before = play(film);
    assert.equal(h.length, 288); assert.equal(before.length, 288); assert.ok(film.length < 2_700_000);
    for (let hour = 0; hour < 24; hour += 0.25) { const d = Math.abs(h[opening(name, hour) * 24] - hour); assert.ok(Math.min(d, 24 - d) < (hour > 6 && hour < 18 ? 1.2 : 2.3), `${name} ${hour}`); }
    for (let k = 0; k < 12; k++) {
      const turned = turn(film, k), after = play(turned), i = spot(turned, "iloc") - 8, cover = i + u32(turned, i) - 8;
      assert.deepEqual(after, [...before.slice(k * 24), ...before.slice(0, k * 24)]);
      assert.equal(`${u32(turned, cover)}+${u32(turned, cover + 4)}`, after[0]);
    }
  }
});
test("every picture draws in every season, hour and weather, with or without news", () => {
  for (const [code, temperature] of [[0, 14], [3, -4.6], [45, 0], [63, 21], [75, -12], [undefined, undefined]]) for (let h = 0; h < 24; h += 6) {
    const m = moment(new Date(Date.UTC(2027, (h / 6) * 3, 1, h)), { code, cloud: 60, temperature });
    for (const [name, draw] of Object.entries(pictures)) {
      const svg = draw(m), drawn = svg.replace(/base64,[^"]+/g, "");
      assert.ok(svg.startsWith("<svg") && svg.endsWith("</svg>\n") && !/NaN|undefined|Infinity/.test(drawn), `${name} ${code} ${h}`);
      assert.ok(svg.length < 1_900_000, `${name} is ${svg.length}`); // small enough to load quickly; the server may send 4.5 MB at most
    }
  }
});
