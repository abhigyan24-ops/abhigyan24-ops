// Writes the still copies in ../art: the valley by day and by night, and one copy of each card. They need no server.
import { mkdirSync, writeFileSync } from "node:fs";
import { moment } from "./lib/light.js";
import { year } from "./lib/news.js";
import pictures from "./lib/pictures.js";

const months = await year(), art = new URL("../art/", import.meta.url);
mkdirSync(art, { recursive: true });
const write = (name, file, date) => writeFileSync(new URL(`${file}.svg`, art), pictures[name]({ ...moment(new Date(date), { cloud: 40 }), still: true }, months));
for (const name of Object.keys(pictures)) {
  if (!name.startsWith("valley")) { write(name, name, "2027-01-01T07:20:00Z"); continue; }
  write(name, `${name}-day`, "2026-05-10T04:30:00Z");
  write(name, `${name}-night`, "2026-11-27T19:20:00Z");
}
