// Where the sun is over the valley, what time it is there, and what the weather codes mean.

export const PLACE = { lat: 32.24, lon: 77.19, zone: "Asia/Kolkata" };
const RAD = Math.PI / 180, TILT = 23.4397 * RAD;
const days = (date) => date / 864e5 - 10957.5; // days since noon on 1 January 2000
const { sin, cos, asin, atan2 } = Math;

function onSky(d, ra, dec) {
  const phi = PLACE.lat * RAD, hour = (280.16 + 360.9856235 * d) * RAD + PLACE.lon * RAD - ra;
  return {
    alt: asin(sin(phi) * sin(dec) + cos(phi) * cos(dec) * cos(hour)) / RAD,
    east: -sin(hour), // 1 is due east, -1 is due west
  };
}
const equator = (l) => [atan2(sin(l) * cos(TILT), cos(l)), asin(sin(TILT) * sin(l))];

function sunLongitude(d) {
  const m = (357.5291 + 0.98560028 * d) * RAD;
  return m + (1.9148 * sin(m) + 0.02 * sin(2 * m) + 0.0003 * sin(3 * m)) * RAD + (102.9372 + 180) * RAD;
}
export function sun(date) {
  const d = days(date);
  return onSky(d, ...equator(sunLongitude(d)));
}

const HOUR = 36e5, SHIFT = 5.5 * HOUR; // India keeps one time all year
/** Midnight in India, where the day of the film begins. */
export const midnight = (date) => Math.floor((+date + SHIFT) / 864e5) * 864e5 - SHIFT;
export const clock = (date) => new Intl.DateTimeFormat("en-US", { timeZone: PLACE.zone, hour: "numeric", minute: "2-digit" }).format(date);
/** The two moments today when the edge of the sun meets the horizon. */
export function riseAndSet(date) {
  const from = midnight(date), edge = (a, b) => { for (let i = 0; i < 20; i++) { const mid = (a + b) / 2; if (sun(mid).alt > -0.83 === sun(a).alt > -0.83) a = mid; else b = mid; } return new Date(a); };
  return [edge(from, from + 12.3 * HOUR), edge(from + 12.3 * HOUR, from + 24 * HOUR)];
}

export function kind(code, cloud = 0) {
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "snow";
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) return "rain";
  if (code === 45 || code === 48) return "fog";
  return cloud > 80 ? "overcast" : cloud > 30 ? "cloudy" : "clear";
}

/** Everything the pictures need to know about this moment. */
export const moment = (date, weather = {}) => ({ date: new Date(date), sky: kind(weather.code ?? 0, weather.cloud ?? 20), temperature: weather.temperature });
