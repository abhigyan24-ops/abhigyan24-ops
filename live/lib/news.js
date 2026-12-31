// The two things the picture cannot work out by itself: the weather there, and my year on GitHub.
import { PLACE } from "./light.js";

const kept = new Map();
/** Asks again only when the last answer is old, and keeps the old one if the new one does not come. */
async function fresh(key, minutes, ask, fallback) {
  const old = kept.get(key);
  if (old && Date.now() - old.at < minutes * 6e4) return old.value;
  try {
    const value = await ask(AbortSignal.timeout(2500));
    kept.set(key, { value, at: Date.now() });
    return value;
  } catch {
    return old ? old.value : fallback;
  }
}

/** Weather by Open-Meteo.com, CC BY 4.0. */
export const weather = () => fresh("weather", 10, async (signal) => {
  const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${PLACE.lat}&longitude=${PLACE.lon}&current=temperature_2m,weather_code,cloud_cover,wind_speed_10m,snow_depth`, { signal });
  if (!r.ok) throw new Error(`weather answered ${r.status}`);
  const c = (await r.json()).current;
  return { temperature: c.temperature_2m, code: c.weather_code, cloud: c.cloud_cover, wind: c.wind_speed_10m, snowDepth: c.snow_depth };
}, {});

export function byMonth(page, today = new Date()) {
  const day = new Map([...page.matchAll(/data-date="(\d{4}-\d\d)-\d\d" id="([^"]+)"/g)].map((k) => [k[2], k[1]])), sum = new Map();
  for (const [, id, count] of page.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>(No|\d+) contribution/g)) if (day.has(id)) sum.set(day.get(id), (sum.get(day.get(id)) || 0) + (Number(count) || 0));
  if (day.size < 300 || !sum.size) throw new Error("the calendar page has changed");
  return [...Array(12)].map((_, i) => sum.get(new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 11 + i, 1)).toISOString().slice(0, 7)) || 0);
}
export const year = () => fresh("year", 60, async (signal) => {
  const r = await fetch("https://github.com/users/abhigyan24-ops/contributions", { signal });
  if (!r.ok) throw new Error(`calendar answered ${r.status}`);
  return byMonth(await r.text());
}, [0, 0, 0, 122, 1, 9, 58, 59, 315, 175, 131, 1]);
