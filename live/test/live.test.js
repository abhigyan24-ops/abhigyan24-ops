import assert from "node:assert/strict";
import { test } from "node:test";
import { kind, moment, moon, sun } from "../lib/light.js";
import { byMonth } from "../lib/news.js";
import pictures from "../lib/pictures.js";

const at = (t) => new Date(t);
test("the sun rises, stands high and sets over Manali", () => {
  assert.ok(Math.abs(sun(at("2027-01-01T01:52:00Z")).alt) < 2); // sunrise, about 7:20 there
  assert.ok(Math.abs(sun(at("2027-06-21T06:53:00Z")).alt - 81.2) < 1); // midsummer noon: 90 - 32.2 + 23.4
  assert.ok(sun(at("2027-06-21T02:00:00Z")).east > 0 && sun(at("2027-06-21T12:00:00Z")).east < 0);
  assert.ok(sun(at("2027-01-01T18:50:00Z")).alt < -60);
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
    const m = moment(new Date(Date.UTC(2027, 0, 1, h)), { code, cloud: 60, temperature: -4.6, snowDepth: h % 2 ? 0.5 : 0 });
    for (const [name, draw] of Object.entries(pictures)) {
      const svg = draw(m, [0, 0, 0, 122, 1, 9, 58, 59, 315, 175, 131, 1]);
      assert.ok(svg.startsWith("<svg") && svg.endsWith("</svg>\n") && !/NaN|undefined|Infinity/.test(svg), `${name} ${code} ${h}`);
      assert.ok(svg.length < 400_000);
    }
  }
});
test("it still draws when no weather and no contributions arrive", () => {
  for (const draw of Object.values(pictures)) assert.ok(!/NaN|undefined/.test(draw(moment(new Date(), {}), Array(12).fill(0))));
});
