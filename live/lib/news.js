// The one thing the picture cannot work out by itself: the weather there.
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
  const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${PLACE.lat}&longitude=${PLACE.lon}&current=temperature_2m,weather_code,cloud_cover`, { signal });
  if (!r.ok) throw new Error(`weather answered ${r.status}`);
  const c = (await r.json()).current;
  return { temperature: c.temperature_2m, code: c.weather_code, cloud: c.cloud_cover };
}, {});
