// Writes the still copies in ../art: one by day, one by night. They need no server.
import { mkdirSync, writeFileSync } from "node:fs";
import { moment } from "./lib/light.js";
import { year } from "./lib/news.js";
import pictures from "./lib/pictures.js";

const months = await year(), art = new URL("../art/", import.meta.url);
mkdirSync(art, { recursive: true });
for (const [when, date] of Object.entries({ day: "2026-05-10T04:30:00Z", night: "2026-11-27T19:20:00Z" })) {
  const m = { ...moment(new Date(date), { cloud: 40 }), clock: "" };
  for (const [name, draw] of Object.entries(pictures)) writeFileSync(new URL(`${name}-${when}.svg`, art), draw(m, months));
}
