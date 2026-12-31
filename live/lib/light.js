// Where the sun and moon are over the valley, and what that does to every colour in the picture.

export const PLACE = { name: "MANALI", lat: 32.24, lon: 77.19, zone: "Asia/Kolkata" };
const RAD = Math.PI / 180, TILT = 23.4397 * RAD;
const days = (date) => date / 864e5 - 10957.5; // days since noon on 1 January 2000
const { sin, cos, tan, asin, atan2, acos, max, min } = Math;

function onSky(d, ra, dec) {
  const phi = PLACE.lat * RAD, hour = (280.16 + 360.9856235 * d) * RAD + PLACE.lon * RAD - ra;
  return {
    alt: asin(sin(phi) * sin(dec) + cos(phi) * cos(dec) * cos(hour)) / RAD,
    east: -sin(hour), // 1 is due east, -1 is due west
  };
}
const equator = (l, b) => [atan2(sin(l) * cos(TILT) - tan(b) * sin(TILT), cos(l)), asin(sin(b) * cos(TILT) + cos(b) * sin(TILT) * sin(l))];

function sunLongitude(d) {
  const m = (357.5291 + 0.98560028 * d) * RAD;
  return m + (1.9148 * sin(m) + 0.02 * sin(2 * m) + 0.0003 * sin(3 * m)) * RAD + (102.9372 + 180) * RAD;
}
export function sun(date) {
  const d = days(date);
  return onSky(d, ...equator(sunLongitude(d), 0));
}
export function moon(date) {
  const d = days(date), l = (218.316 + 13.176396 * d) * RAD, m = (134.963 + 13.064993 * d) * RAD, f = (93.272 + 13.22935 * d) * RAD;
  const long = l + 6.289 * RAD * sin(m), lat = 5.128 * RAD * sin(f);
  const gap = (((long - sunLongitude(d)) / RAD) % 360 + 360) % 360; // 0 new, 90 first quarter, 180 full
  return { ...onSky(d, ...equator(long, lat)), gap, lit: (1 - cos(gap * RAD)) / 2 };
}

// One full set of colours for each kind of light. Everything in between is mixed.
const KEYS = "sky0 sky1 sky2 sky3 cloud cloud2 snow snow2 rock rock2 far far2 mid mid2 hill hill2 wood wood2 grass grass2 grass3 water water2 shine foam stone stone2 timber timber2 slate slate2 wall sign sign2 ink red blue white green road person".split(" ");
const set = (text) => Object.fromEntries(text.trim().split(/\s+/).map((v, i) => [KEYS[i], "#" + v]));
const NIGHT = set("0a1429 0e1c38 132749 1b355c 24416c 1b3459 cfe0f5 5a7fb2 365583 213b66 1f3d63 193355 173653 122c46 102a3c 0c2231 0a1b27 06121b 1d4344 16373a 2a5650 24608a 1a4c73 7fbde0 d9eefb 4b6075 2f4258 5b3626 3b231b 2b3847 1d2835 6b6250 f0b820 a9760d 17130d c4402f 3a6fbe e6ecf0 2f8a55 35404d d8523a");
const DUSK = set("1d3a63 2f5a82 6c93a0 f0b566 8fa3ad 55738c cdd8e6 6d8db5 5b7596 37547a 4a7088 3d6079 356471 2c5563 254c52 1d3f47 163438 0f272c 456b4a 385c43 66804f 2f7f99 22687f a5dbe4 eef6f5 6f8590 4b6271 7c4a2c 51301f 3f4d5a 2c3843 a08f68 fbc022 bd840f 1a160f cf402e 3166b8 f4f1e4 2f8d50 565e66 da4a31");
const GLOW = set("6fa9c4 9cc4c6 dcd9a6 ffc967 fff0c9 f3d79a ffd58a 7c9cc4 c08d55 566f90 7fa3a8 688f98 4f8a78 3f7568 336a55 285747 1f4a3c 15362d a3b046 829c3c d3c55c 3aa3ab 2a8794 c3ece0 fffaea b3ada0 7c8385 a55c2f 733b1f 5b6066 40474d e2c792 ffc51f d9960c 1c1812 d8432b 2d62b0 fffaea 2f9150 918a7c d8432b");
const DAY = set("8fd0de a9dce2 c5e7e4 e2f0dd fbfdf4 dcefeb fffdf3 a5c9de 7c9fb5 4d7894 8bb8c3 6fa3b1 4f9287 3c7d74 2f7060 245c50 1c4c43 123932 9dbb4d 7ba23f c3d06a 2fa9b0 1f8f9c 8fe3dc f6fffb a9b7b5 74898c 9a5630 6e3a20 55636e 3c4852 d9c7a0 ffc81f d99b0c 1c1812 d8402c 2a62b5 fffdf3 2f9450 8d8a80 d8402c");
const STOPS = [[-13, NIGHT], [-4, DUSK], [3, GLOW], [17, DAY]];

export function mix(a, b, t) {
  const part = (h, i) => parseInt(h.slice(i, i + 2), 16);
  return "#" + [1, 3, 5].map((i) => Math.round(part(a, i) + (part(b, i) - part(a, i)) * t).toString(16).padStart(2, "0")).join("");
}
const blend = (a, b, t) => Object.fromEntries(KEYS.map((k) => [k, mix(a[k], b[k], t)]));

export function kind(code, cloud = 0) {
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "snow";
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) return "rain";
  if (code === 45 || code === 48) return "fog";
  return cloud > 80 ? "overcast" : cloud > 30 ? "cloudy" : "clear";
}

/** Everything the drawings need to know about this moment. */
export function moment(date, weather = {}) {
  const s = sun(date), m = moon(date), alt = max(-13, min(17, s.alt));
  let i = 0;
  while (i < STOPS.length - 2 && alt > STOPS[i + 1][0]) i++;
  let c = blend(STOPS[i][1], STOPS[i + 1][1], (alt - STOPS[i][0]) / (STOPS[i + 1][0] - STOPS[i][0]));
  const sky = kind(weather.code ?? 0, weather.cloud ?? 20), day = max(0, min(1, (s.alt + 8) / 14));
  const dull = { clear: 0, cloudy: 0.12, overcast: 0.5, fog: 0.6, rain: 0.78, snow: 0.5 }[sky];
  const grey = mix("#1a2a3f", "#a9bcc4", day), low = mix("#22354d", "#d3dedd", day);
  c = { ...c, sky0: mix(c.sky0, grey, dull), sky1: mix(c.sky1, grey, dull), sky2: mix(c.sky2, low, dull), sky3: mix(c.sky3, low, dull), snow: mix(c.snow, mix("#9fb2c6", "#f3f7f6", day), dull * 1.2), cloud: mix(c.cloud, low, dull), cloud2: mix(c.cloud2, grey, dull) };
  const white = max(0, min(1, (weather.snowDepth ?? 0) / 0.08));
  if (white) {
    const lie = mix(c.snow, c.snow2, 0.12), shade = mix(c.snow, c.snow2, 0.45);
    c = { ...c, grass: mix(c.grass, lie, 0.93 * white), grass2: mix(c.grass2, shade, 0.9 * white), grass3: mix(c.grass3, c.snow, 0.9 * white), slate: mix(c.slate, lie, 0.8 * white), hill: mix(c.hill, shade, 0.3 * white), mid: mix(c.mid, shade, 0.34 * white), mid2: mix(c.mid2, shade, 0.26 * white) };
  }
  const dark = max(0, min(1, (2 - s.alt) / 8));
  const clock = new Intl.DateTimeFormat("en-US", { timeZone: PLACE.zone, hour: "numeric", minute: "2-digit" }).format(date);
  return { c, sun: s, moon: m, sky, dark, white, stars: max(0, min(1, (-5 - s.alt) / 7)) * (1 - dull * 1.5 > 0 ? 1 - dull * 1.5 : 0), clock, temperature: weather.temperature, wind: weather.wind ?? 6, lit: (s.alt > -4 ? s.east : m.east) >= 0 ? "left" : "right" };
}
