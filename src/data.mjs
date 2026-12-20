// Fetch NOAA SWPC space weather + MET Norway cloud cover, then work out each city's night
// with the app's own model (model.mjs), so the site and the app agree.
import {
  OvationGrid, KpSeries, LiveSpace, parseKpNowAt, parseSpeed, parseRtswSpeed, parseRtswBz,
  cloudFromRelay, computeTonight, ovationChance, OV_COLS, OV_ROWS,
} from './model.mjs';
import { tzOffsetMin } from './geo.mjs';

const MIN = 60e3, HOUR = 3600e3;
export const URLS = {
  ovation: 'https://services.swpc.noaa.gov/json/ovation_aurora_latest.json',
  kpNow: 'https://services.swpc.noaa.gov/json/planetary_k_index_1m.json',
  kpForecast: 'https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json',
  mag: 'https://services.swpc.noaa.gov/json/rtsw/rtsw_mag_1m.json',
  speed: 'https://services.swpc.noaa.gov/products/summary/solar-wind-speed.json',
  wind: 'https://services.swpc.noaa.gov/json/rtsw/rtsw_wind_1m.json',
  met: 'https://api.met.no/weatherapi/locationforecast/2.0/compact',
};
// MET Norway asks every client to identify itself.
const UA = process.env.MET_USER_AGENT || 'aurorama-web/1.0 https://github.com/nalhamzy/aurorama-web';

async function text(url, headers = {}) {
  for (let a = 0; a < 3; a++) {
    try {
      const res = await fetch(url, { headers: { Accept: 'application/json', 'User-Agent': UA, ...headers }, signal: AbortSignal.timeout(30000) });
      if (res.status === 429 || res.status >= 500) throw new Error(`http ${res.status}`);
      if (!res.ok) throw new Error(`http ${res.status} ${url}`);
      return await res.text();
    } catch (e) {
      if (a === 2) throw e;
      await new Promise((r) => setTimeout(r, 1500 * (a + 1)));
    }
  }
}

export async function loadSpace(now) {
  const got = {};
  const one = async (k, fn) => { try { got[k] = await fn(); } catch (e) { console.warn(`! ${k}: ${e.message}`); got[k] = null; } };
  await Promise.all([
    one('ovation', async () => OvationGrid.parse(await text(URLS.ovation))),
    one('kp', async () => KpSeries.parseForecast(await text(URLS.kpForecast))),
    one('kpNow', async () => parseKpNowAt(await text(URLS.kpNow))),
    one('bz', async () => parseRtswBz(await text(URLS.mag), now)),
    one('speed', async () => {
      let v = null;
      try { v = parseSpeed(await text(URLS.speed)); } catch { /* fall back */ }
      return v ?? parseRtswSpeed(await text(URLS.wind));
    }),
  ]);
  if (!got.kp && !got.ovation) throw new Error('no NOAA data at all: refusing to publish a forecast');
  const ovation = got.ovation && now - got.ovation.observed <= 3 * HOUR ? got.ovation : null;
  const live = new LiveSpace({ kpNow: got.kpNow?.kp ?? null, kpAt: got.kpNow?.at ?? null, speed: got.speed ?? null, bz: got.bz ?? [] });
  return { ovation, kp: got.kp, live };
}

// The Sun itself (for the flare and sunspot guides): GOES X-ray flares (7 days), the current
// GOES long-channel X-ray flux (1 day, 0.1-0.8 nm), NOAA's latest sunspot-region list and the
// monthly sunspot number. Every part is optional: a failed feed gives null, never a broken build.
const SUN_URLS = {
  flares: 'https://services.swpc.noaa.gov/json/goes/primary/xray-flares-7-day.json',
  xray: 'https://services.swpc.noaa.gov/json/goes/primary/xrays-1-day.json',
  regions: 'https://services.swpc.noaa.gov/json/solar_regions.json',
  cycle: 'https://services.swpc.noaa.gov/json/solar-cycle/observed-solar-cycle-indices.json',
};
export const flareClass = (flux) => {
  if (!(flux > 0)) return null;
  const bands = [['X', 1e-4], ['M', 1e-5], ['C', 1e-6], ['B', 1e-7], ['A', 1e-8]];
  const [l, base] = bands.find(([, b]) => flux >= b) ?? ['A', 1e-8];
  return `${l}${(Math.floor((flux / base) * 10) / 10).toFixed(1)}`;
};
export async function loadSun(now) {
  const got = {};
  const one = async (k, fn) => { try { got[k] = await fn(); } catch (e) { console.warn(`! sun ${k}: ${e.message}`); got[k] = null; } };
  await Promise.all([
    one('flares', async () => JSON.parse(await text(SUN_URLS.flares))
      .filter((f) => f.max_class && Date.parse(f.max_time) <= now)
      .map((f) => ({ begin: Date.parse(f.begin_time), max: Date.parse(f.max_time), end: Date.parse(f.end_time) || null, cls: f.max_class, flux: f.max_xrlong }))
      .sort((a, b) => b.max - a.max)),
    one('xray', async () => JSON.parse(await text(SUN_URLS.xray))
      .filter((r) => r.energy === '0.1-0.8nm' && r.flux > 0)
      .map((r) => [Date.parse(r.time_tag), r.flux])
      .sort((a, b) => a[0] - b[0])),
    one('regions', async () => {
      const all = JSON.parse(await text(SUN_URLS.regions));
      const day = all.map((r) => r.observed_date).sort().pop();
      return { day, list: all.filter((r) => r.observed_date === day).map((r) => ({
        region: r.region, location: r.location, area: r.area, cls: r.spot_class, spots: r.number_spots, mag: r.mag_class,
        c: r.c_xray_events ?? 0, m: r.m_xray_events ?? 0, x: r.x_xray_events ?? 0,
      })).sort((a, b) => (b.area ?? 0) - (a.area ?? 0)) };
    }),
    one('cycle', async () => JSON.parse(await text(SUN_URLS.cycle))
      .map((r) => ({ month: r['time-tag'], ssn: r.ssn, smoothed: r.smoothed_ssn > 0 ? r.smoothed_ssn : null, f107: r['f10.7'] }))
      .slice(-36)),
  ]);
  const last = got.xray?.at(-1) ?? null;
  return { ...got, now: last ? { at: last[0], flux: last[1], cls: flareClass(last[1]) } : null };
}

// NOAA SWPC 27-day outlook (issued Mondays): daily 10.7 cm flux, planetary A index and the largest Kp
// expected each day, based mainly on recurrence from one 27-day solar rotation to the next.
// Optional: a failed fetch or an unreadable file gives null, never a broken build.
const OUTLOOK_URL = 'https://services.swpc.noaa.gov/text/27-day-outlook.txt';
const MON = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
export function parseOutlook(txt) {
  const iss = /:Issued:\s+(\d{4}) (\w{3}) (\d{2}) (\d{2})(\d{2}) UTC/.exec(txt);
  const days = [];
  for (const line of txt.split('\n')) {
    const m = /^(\d{4}) (\w{3}) (\d{2})\s+(\d+)\s+(\d+)\s+(\d+)\s*$/.exec(line.trim());
    if (m && m[2] in MON) days.push({ date: Date.UTC(+m[1], MON[m[2]], +m[3]), flux: +m[4], ap: +m[5], kp: +m[6] });
  }
  if (days.length < 20 || days.some((d) => d.kp > 9)) return null;
  return { issued: iss && iss[2] in MON ? Date.UTC(+iss[1], MON[iss[2]], +iss[3], +iss[4], +iss[5]) : null, days };
}
export async function loadOutlook() {
  try { return parseOutlook(await text(OUTLOOK_URL, { Accept: 'text/plain' })); } catch (e) { console.warn(`! outlook: ${e.message}`); return null; }
}

// Same reduction as server/worker.mjs compact(): hourly cloud % for the next 72 hours.
function compact(met, now, hours = 72) {
  const points = [];
  for (const row of met?.properties?.timeseries ?? []) {
    const c = row?.data?.instant?.details?.cloud_area_fraction;
    const t = Date.parse(row?.time);
    if (Number.isFinite(t) && typeof c === 'number' && t >= now - HOUR && t <= now + hours * HOUR) points.push([t / 1000, Math.round(c)]);
  }
  return { updated: met?.properties?.meta?.updated_at ?? null, points: points.sort((a, b) => a[0] - b[0]) };
}

export async function loadClouds(cities, now) {
  const out = new Map();
  let i = 0, fails = 0;
  const worker = async () => {
    while (i < cities.length) {
      const c = cities[i++];
      try {
        const lat = Math.round(c.lat * 100) / 100, lon = Math.round(c.lon * 100) / 100; // MET wants at most 4 decimals
        const body = JSON.parse(await text(`${URLS.met}?lat=${lat}&lon=${lon}`));
        const cloud = cloudFromRelay(compact(body, now));
        // MET Norway's forecast runs about 9 days (6-hourly steps after the first 2 to 3). Verdicts never use the far
        // part; the holiday guide shows it as plain cloud cover.
        if (cloud) cloud.long = cloudFromRelay(compact(body, now, 240));
        out.set(c.slug, cloud);
      } catch (e) { fails++; out.set(c.slug, null); }
      await new Promise((r) => setTimeout(r, 120)); // well under MET's 20 requests a second
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  if (fails) console.warn(`! cloud: ${fails} of ${cities.length} cities failed`);
  return out;
}

/** Local noon of the day `days` after the spot's current day: a `now` that makes computeTonight look at that night. */
function noonPlus(now, tz, days) {
  const off = tzOffsetMin(tz, now) * MIN;
  const localMidnight = Math.floor((now + off) / (24 * HOUR)) * 24 * HOUR - off;
  return localMidnight + (days * 24 + 12) * HOUR;
}

export function nightsFor(c, space, cloud, now) {
  const tonight = computeTonight({ lat: c.lat, lon: c.lon, now, space, cloud, light: 'suburb', tzOffsetMin: tzOffsetMin(c.tz, now) });
  const darkSite = computeTonight({ lat: c.lat, lon: c.lon, now, space, cloud, light: 'dark', tzOffsetMin: tzOffsetMin(c.tz, now) });
  const later = [1, 2].map((d) => {
    const at = noonPlus(now, c.tz, d);
    // Storm trust is about the live reading; it should not leak into nights that far ahead.
    const calm = { ...space, live: new LiveSpace() };
    return computeTonight({ lat: c.lat, lon: c.lon, now: at, space: calm, cloud, light: 'suburb', tzOffsetMin: tzOffsetMin(c.tz, at) });
  });
  return { tonight, darkSite, later };
}

/** OVATION grid, northern or southern half, reduced to a ray per 2 degrees of longitude for the map. */
export function ovationRays(grid, north = true) {
  if (!grid) return [];
  const rays = [];
  for (let lon = 0; lon < 360; lon += 2) {
    let lo = null, hi = null, max = 0;
    for (let lat = 35; lat <= 89; lat++) {
      const L = north ? lat : -lat;
      const p = Math.max(grid._at(lon, L), grid._at(lon + 1, L));
      if (p >= 4) { if (lo === null) lo = lat; hi = lat; if (p > max) max = p; }
    }
    if (lo !== null) rays.push({ lon: lon + 1, lo, hi, max });
  }
  return rays;
}

/** Sparse OVATION for the in-browser spot check: "lon,lat,p" for every cell >= 1. */
export function ovationSparse(grid) {
  if (!grid) return null;
  const cells = [];
  for (let lon = 0; lon < OV_COLS; lon++) for (let lat = -90; lat <= 90; lat++) {
    const p = grid._at(lon, lat);
    if (p >= 1) cells.push(`${lon},${lat},${p}`);
  }
  return { observed: grid.observed, forecast: grid.forecast, cells: cells.join(';') };
}

export { ovationChance };
