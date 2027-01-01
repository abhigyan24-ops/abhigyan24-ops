// Writes the still copies in ../art: the valley in the morning, and one copy of each card. They need no server.
import { mkdirSync, writeFileSync } from "node:fs";
import { moment } from "./lib/light.js";
import pictures from "./lib/pictures.js";

const art = new URL("../art/", import.meta.url);
mkdirSync(art, { recursive: true });
for (const [name, draw] of Object.entries(pictures)) writeFileSync(new URL(`${name}.svg`, art), draw({ ...moment(new Date(name.startsWith("valley") ? "2027-01-01T02:40:00Z" : "2027-01-01T07:20:00Z"), { cloud: 40 }), still: true }));
