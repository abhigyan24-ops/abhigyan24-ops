import assert from "node:assert/strict";
import { test } from "node:test";
import { kind, moment, moon, sun } from "../lib/light.js";
import { byMonth } from "../lib/news.js";
import pictures from "../lib/pictures.js";
import { decide, plan } from "../lib/cards.js";
import { riseAndSet } from "../lib/today.js";

const at = (t) => new Date(t);
test("the sun rises, stands high and sets over Manali", () => {
  assert.ok(Math.abs(sun(at("2027-01-01T01:52:00Z")).alt) < 2); // sunrise, about 7:20 there
  assert.ok(Math.abs(sun(at("2027-06-21T06:53:00Z")).alt - 81.2) < 1); // midsummer noon: 90 - 32.2 + 23.4
  assert.ok(sun(at("2027-06-21T02:00:00Z")).east > 0 && sun(at("2027-06-21T12:00:00Z")).east < 0);
  assert.ok(sun(at("2027-01-01T18:50:00Z")).alt < -60);
});
test("the strip knows when the sun comes up and goes down", () => {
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
test("the moon is full and new on the right days", () => {
  assert.ok(moon(at("2025-03-14T06:55:00Z")).lit > 0.995); // total lunar eclipse
  assert.ok(moon(at("2024-04-08T18:20:00Z")).lit < 0.005); // total solar eclipse
  assert.ok(moon(at("2024-04-15T19:13:00Z")).gap - 90 < 2 && moon(at("2024-04-15T19:13:00Z")).gap > 88); // first quarter
});
test("weather codes become the right kind of sky", () => {
  assert.deepEqual([[0, 10], [2, 50], [3, 95], [45, 90], [63, 90], [80, 60], [75, 99], [86, 97], [95, 90]].map((k) => kind(...k)), ["clear", "cloudy", "overcast", "fog", "rain", "rain", "snow", "snow", "rain"]);
});
test("contributions are added up by month, oldest first", () => {
  let page = "";
  for (let i = 0; i < 365; i++) page += `<td data-date="${new Date(Date.UTC(2026, 0, 2 + i)).toISOString().slice(0, 10)}" id="d${i}"></td><tool-tip for="d${i}">${i % 2 ? "2 contributions" : "No contributions"} on</tool-tip>`;
  const m = byMonth(page, at("2027-01-01T12:00:00Z"));
  assert.equal(m.length, 12);
  assert.equal(m[0], 28); // February 2026
  assert.throws(() => byMonth("<html>changed</html>"));
});
test("every picture draws at every hour, in every weather, without broken numbers", () => {
  for (const code of [0, 3, 45, 63, 75]) for (let h = 0; h < 24; h += 3) {
    const m = moment(new Date(Date.UTC(2027, 0, 1, h)), { code, cloud: 60, temperature: -4.6, snowDepth: h % 2 ? 0.5 : 0 }), later = moment(new Date(Date.UTC(2027, 0, 1 + h, h)), {});
    for (const [name, draw] of Object.entries(pictures)) {
      for (const svg of [draw(m, [0, 0, 0, 122, 1, 9, 58, 59, 315, 175, 131, 1]), draw(later, Array(12).fill(3))]) {
      assert.ok(svg.startsWith("<svg") && svg.endsWith("</svg>\n") && !/NaN|undefined|Infinity/.test(svg), `${name} ${code} ${h}`);
      assert.ok(svg.length < 400_000);
      }
    }
  }
});
test("it still draws when no weather and no contributions arrive", () => {
  for (const draw of Object.values(pictures)) assert.ok(!/NaN|undefined/.test(draw(moment(new Date(), {}), Array(12).fill(0))));
});
