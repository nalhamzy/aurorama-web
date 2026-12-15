// Cities, time zones, distances and the static per-city facts (Kp needed, dark hours by month).
import { readFileSync } from 'node:fs';
import { geomagneticLatitude, sunAltitude } from './model.mjs';

const HOUR = 3600e3;
const root = new URL('../', import.meta.url);

const STATES = {
  AK: 'Alaska', AL: 'Alabama', AR: 'Arkansas', AZ: 'Arizona', CA: 'California', CO: 'Colorado', CT: 'Connecticut',
  DC: 'Washington DC', DE: 'Delaware', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', IA: 'Iowa', ID: 'Idaho', IL: 'Illinois',
  IN: 'Indiana', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', MA: 'Massachusetts', MD: 'Maryland', ME: 'Maine',
  MI: 'Michigan', MN: 'Minnesota', MO: 'Missouri', MS: 'Mississippi', MT: 'Montana', NC: 'North Carolina',
  ND: 'North Dakota', NE: 'Nebraska', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NV: 'Nevada',
  NY: 'New York', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island',
  SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VA: 'Virginia', VT: 'Vermont',
  WA: 'Washington', WI: 'Wisconsin', WV: 'West Virginia', WY: 'Wyoming',
};

// Places the app list has for its users but where aurora is never seen: no page for them.
const NO_PAGE = new Set(['Dubai, UAE', 'Muscat, Oman', 'Delhi, India', 'Mumbai, India', 'Manila, Philippines',
  'Singapore', 'Tokyo, Japan', 'Honolulu, HI']);

// Site-only additions: aurora destinations the app list lacks. name|lat|lon|IANA
const EXTRA = `Abisko, Sweden|68.35|18.83|Europe/Stockholm
Svolvær (Lofoten), Norway|68.23|14.57|Europe/Oslo
Ivalo, Finland|68.66|27.55|Europe/Helsinki
Levi, Finland|67.80|24.81|Europe/Helsinki
Kangerlussuaq, Greenland|67.01|-50.69|America/Nuuk
Banff, Canada|51.18|-115.57|America/Edmonton`;

export const slugify = (s) => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/ø/g, 'o').replace(/æ/g, 'ae')
  .replace(/å/g, 'a').toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function parse(line) {
  const [name, lat, lon, tz] = line.split('|');
  const m = name.match(/^(.*), ([A-Z]{2})$/);
  let city = name, region = null, country = null, key = null;
  if (m && STATES[m[2]]) { city = m[1]; region = STATES[m[2]]; country = 'United States'; }
  else if (m && m[2] === 'UK') { city = m[1]; country = 'United Kingdom'; key = `${city} UK`; } // keep the /london-uk/ URLs
  else if (name.includes(', ')) { const i = name.lastIndexOf(', '); city = name.slice(0, i); country = name.slice(i + 2); }
  else { country = name; }
  if (['Scotland'].includes(country)) { region = country; country = 'United Kingdom'; }
  if (country === 'UK') country = 'United Kingdom';
  const place = region ? `${city}, ${region}` : (city === country ? city : `${city}, ${country}`);
  const latN = Number(lat), lonN = Number(lon);
  const north = latN >= 0;
  key ??= region ? `${city} ${region}` : (city === country ? city : `${city} ${country}`);
  return {
    name: city, region, country, place, lat: latN, lon: lonN, tz, north,
    slug: slugify(key),
    lights: north ? 'northern lights' : 'southern lights',
    path: `/${north ? 'northern-lights' : 'southern-lights'}/${slugify(key)}/`,
  };
}

export function loadCities() {
  const app = readFileSync(new URL('data/cities_app.txt', root), 'utf8').trim().split(/\r?\n/);
  const all = [...app, ...EXTRA.split('\n')].map((l) => l.trim()).filter(Boolean);
  const seen = new Set();
  const out = [];
  for (const line of all) {
    if (NO_PAGE.has(line.split('|')[0])) continue;
    const c = parse(line);
    if (seen.has(c.slug)) throw new Error(`duplicate slug ${c.slug}`);
    seen.add(c.slug);
    c.magLat = geomagneticLatitude(c.lat, c.lon);
    c.kpNeeded = kpNeededFor(Math.abs(c.magLat));
    c.darkByMonth = darkHoursByMonth(c);
    out.push(c);
  }
  return out;
}

// Same as lib/domain/geomag.dart kpNeededFor: the Kp at which the oval's edge sits near this spot.
export const kpNeededFor = (absMagLat) => (62.5 - absMagLat) / 1.8;

// Hours a day with the sun more than 12 degrees down, on the 15th of each month (2027, any year will do).
export function darkHoursByMonth(c) {
  const out = [];
  for (let m = 0; m < 12; m++) {
    const day = Date.UTC(2027, m, 15) - Math.round(c.lon / 15) * HOUR; // local midnight, roughly
    let dark = 0;
    for (let q = 0; q < 96; q++) {
      const t = day + q * 15 * 60e3;
      if (sunAltitude(t, c.lat, c.lon) < -12) dark += 0.25;
    }
    out.push(Math.round(dark * 2) / 2);
  }
  return out;
}

// --- time zones (same approach as server/engine.mjs)
const fmt = new Map();
function f(tz) {
  if (!fmt.has(tz)) fmt.set(tz, new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }));
  return fmt.get(tz);
}
export function tzOffsetMin(tz, ms) {
  const p = {};
  for (const x of f(tz).formatToParts(new Date(ms))) p[x.type] = Number(x.value);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second);
  return Math.round((asUtc - Math.floor(ms / 1000) * 1000) / 60e3);
}
export function clock(ms, tz, { minutes = false } = {}) {
  const d = new Date(ms);
  return d.toLocaleTimeString('en-US', { timeZone: tz, hour: 'numeric', minute: minutes ? '2-digit' : undefined, hour12: true })
    .replace(':00', '').replace(' AM', ' am').replace(' PM', ' pm');
}
export function dayName(ms, tz) {
  return new Date(ms).toLocaleDateString('en-US', { timeZone: tz, weekday: 'long', month: 'long', day: 'numeric' });
}
export function tzAbbr(ms, tz) {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'short' }).formatToParts(new Date(ms));
  return p.find((x) => x.type === 'timeZoneName')?.value ?? tz;
}

export function km(a, b) {
  const R = 6371, r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

// NOAA space weather scales: storm days per 11-year cycle. https://www.swpc.noaa.gov/noaa-scales-explanation
export const STORM_DAYS = [
  { kp: 5, g: 'G1', name: 'minor', daysPerCycle: 900 },
  { kp: 6, g: 'G2', name: 'moderate', daysPerCycle: 360 },
  { kp: 7, g: 'G3', name: 'strong', daysPerCycle: 130 },
  { kp: 8, g: 'G4', name: 'severe', daysPerCycle: 60 },
  { kp: 9, g: 'G5', name: 'extreme', daysPerCycle: 4 },
];

/** How often the Kp this spot needs comes round, in words, with the numbers behind it. */
export function kpOdds(kpNeeded) {
  if (kpNeeded <= 1) return { band: 'under', short: 'Most clear, dark nights', text: 'This spot sits under the auroral oval. On most clear, dark nights in season some aurora is overhead or near it, even when the Kp index is low.' };
  if (kpNeeded <= 4) return { band: 'common', short: 'Many nights each season', text: `A Kp of about ${Math.ceil(kpNeeded)} is enough here. That is ordinary activity, not a storm, so it comes round on many nights each season.` };
  const need = Math.min(9, Math.ceil(kpNeeded));
  const s = STORM_DAYS.find((x) => x.kp === need) ?? STORM_DAYS[STORM_DAYS.length - 1];
  const perYear = s.daysPerCycle / 11;
  const when = perYear >= 20 ? `about ${Math.round(perYear / 12)} days a month on average` : perYear >= 2 ? `about ${Math.round(perYear)} days a year on average` : 'less than once a year on average';
  const beyond = kpNeeded > 9;
  return {
    band: s.g,
    short: beyond ? 'Only the rarest storms' : `${s.g} storms: ${when}`,
    text: beyond
      ? 'Only the strongest storms reach this far. It does happen: during the G5 storm of 10–11 May 2024, the first since 2003, aurora was photographed at unusually low latitudes on several continents. But it is a once-in-decades event, not something to plan a night around.'
      : `This spot needs a ${s.name} (${s.g}) geomagnetic storm, Kp ${need} or more. NOAA counts about ${s.daysPerCycle} such days in an 11-year solar cycle, which is ${when}. They cluster around solar maximum, and the cycle is now past its peak.`,
  };
}
