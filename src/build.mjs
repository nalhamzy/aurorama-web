// node src/build.mjs  -> dist/   (hourly in GitHub Actions)
import { mkdirSync, writeFileSync, cpSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { loadCities } from './geo.mjs';
import { loadSpace, loadSun, loadOutlook, loadClouds, nightsFor, ovationRays, ovationSparse } from './data.mjs';
import { setAssetVersion, abs } from './html.mjs';
import { cityPage } from './page-city.mjs';
import { homePage, indexPage } from './page-home.mjs';
import { kpPage, cameraPage, checkPage, appPage, aboutPage, privacyPage, notFoundPage } from './page-tools.mjs';
import { tripsIndexPage, tripPage, TRIP_CONTENT } from './page-trips.mjs';
import { TRIPS } from './trips.mjs';
import { loadGuides, guidePage, guidesIndexPage, guidesFor } from './page-guides.mjs';
import { EDITED, checkLastmods, guideLastmod, isLiveGuide, newest } from './lastmod.mjs';
import { INDEXNOW_KEY } from './config.mjs';

const root = new URL('../', import.meta.url);
const out = new URL('dist/', root);
const t0 = Date.now();
const now = Number(process.env.BUILD_NOW) || Date.now();

const cities = loadCities();
const space = await loadSpace(now);
space.sun = await loadSun(now);
space.outlook = await loadOutlook();
const clouds = await loadClouds(cities, now);
const results = new Map(cities.map((c) => [c.slug, nightsFor(c, space, clouds.get(c.slug), now)]));
const rays = ovationRays(space.ovation, true);
const raysSouth = ovationRays(space.ovation, false);

if (existsSync(out)) rmSync(out, { recursive: true });
mkdirSync(out, { recursive: true });
cpSync(new URL('assets/', root), new URL('assets/', out), { recursive: true });
cpSync(new URL('assets/favicon.ico', root), new URL('favicon.ico', out)); // browsers and Googlebot ask for this path whatever the page says
cpSync(new URL('src/model.mjs', root), new URL('assets/js/model.js', out));
const v = createHash('sha1').update(readFileSync(new URL('assets/css/site.css', root))).update(readFileSync(new URL('assets/js/site.js', root))).digest('hex').slice(0, 8);
setAssetVersion(v);

const day = new Date(now).toISOString().slice(0, 10);
const urls = [];
const write = (path, html, { sitemap = true, priority = 0.5, freq = 'hourly', lastmod = EDITED[path] ?? day } = {}) => {
  const file = path.endsWith('/') ? `${path}index.html` : path;
  const dest = new URL(`.${file}`, out);
  mkdirSync(new URL('./', dest), { recursive: true });
  writeFileSync(dest, html);
  if (sitemap) urls.push({ loc: abs(path), priority, freq, lastmod });
};

const trips = TRIPS.filter((g) => TRIP_CONTENT[g.slug]);
const guides = await loadGuides();
write('/', homePage({ cities, results, space, rays, now, trips, guides }), { priority: 1 });
write('/northern-lights/', indexPage({ cities, results, now, north: true, guides }), { priority: 0.8 });
write('/southern-lights/', indexPage({ cities, results, now, north: false, guides }), { priority: 0.6 });
for (const c of cities) {
  write(c.path, cityPage({ c, n: results.get(c.slug), all: cities, rays: c.north ? rays : raysSouth, now, trips, results, guides: guidesFor(c, guides) }), { priority: c.kpNeeded < 6 ? 0.7 : 0.5 });
}
write('/kp-index/', kpPage({ cities, results, space, now }), { priority: 0.7, freq: 'daily' });
write('/camera-settings/', cameraPage({ now }), { priority: 0.7, freq: 'monthly' });
write('/check/', checkPage({ now }), { priority: 0.6, freq: 'monthly' });
write('/app/', appPage({ now }), { priority: 0.5, freq: 'monthly' });
write('/about/', aboutPage({ now }), { priority: 0.3, freq: 'monthly' });
write('/privacy/', privacyPage({ now }), { priority: 0.1, freq: 'yearly' });
write('/404.html', notFoundPage({ now }), { sitemap: false });
write('/trips/', tripsIndexPage({ trips, results, now }), { priority: 0.8, freq: 'weekly' });
for (const g of trips) write(`/trips/${g.slug}/`, tripPage({ g, cities, results, now, guides }), { priority: 0.8, freq: 'daily', lastmod: EDITED['/trips/*/'] });
const ctx = { cities, results, space, rays, raysSouth, now, clouds };
write('/guides/', guidesIndexPage({ guides, now }), { priority: 0.8, freq: 'daily', lastmod: newest(guides) });
for (const g of guides) write(g.path, guidePage({ g, guides, ctx }), { priority: 0.8, freq: isLiveGuide(g) ? 'hourly' : 'weekly', lastmod: guideLastmod(g, day) });

// Data for the in-browser spot check and for anyone curious.
const kpSlots = (space.kp?.slots ?? []).map((s) => [s.time, s.kp, s.predicted ? 1 : 0]);
mkdirSync(new URL('data/', out), { recursive: true });
writeFileSync(new URL('data/space.json', out), JSON.stringify({
  built: now, kp: kpSlots,
  live: { kpNow: space.live.kpNow, kpAt: space.live.kpAt, speed: space.live.speed, bz: space.live.bz },
  ovation: ovationSparse(space.ovation),
}));
writeFileSync(new URL('data/tonight.json', out), JSON.stringify({
  built: now,
  cities: cities.map((c) => { const t = results.get(c.slug).tonight; return { slug: c.slug, name: c.place, verdict: t.verdict, chance: t.best ? Math.round(t.best.chance * 100) : 0, best: t.best?.start ?? null }; }),
}));

checkLastmods(urls, day);
writeFileSync(new URL('sitemap.xml', out), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod><changefreq>${u.freq}</changefreq><priority>${u.priority}</priority></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(new URL('robots.txt', out), `User-agent: *\nAllow: /\nSitemap: ${abs('/sitemap.xml')}\n`);
writeFileSync(new URL('.nojekyll', out), '');
// IndexNow: Bing, Yandex and others fetch this file to check that pings for this host are ours.
writeFileSync(new URL(`${INDEXNOW_KEY}.txt`, out), INDEXNOW_KEY);
writeFileSync(new URL('data/guides.json', out), JSON.stringify(guides.map((g) => ({ slug: g.slug, path: g.path, published: g.published, updated: g.updated }))));
if (process.env.CNAME) writeFileSync(new URL('CNAME', out), `${process.env.CNAME}\n`);

// Refuse to deploy a page with template holes in it.
for (const u of urls) {
  const path = u.loc.slice(abs('/').length - 1);
  const file = new URL(`.${path.endsWith('/') ? `${path}index.html` : path}`, out);
  const html = readFileSync(file, 'utf8').replace(/<script type="application\/json"[\s\S]*?<\/script>/g, '');
  const bad = html.match(/undefined|NaN|\[object Object\]|Infinity|\$\{/);
  if (bad) { console.error(`template hole "${bad[0]}" in ${path}`); process.exit(1); }
}

const tally = { go: 0, maybe: 0, no: 0 };
for (const r of results.values()) tally[r.tonight.verdict]++;
console.log(`built ${urls.length} pages in ${((Date.now() - t0) / 1000).toFixed(1)}s · kpNow ${space.live.kpNow} · ovation ${space.ovation ? 'ok' : 'missing'} · clouds ${[...clouds.values()].filter(Boolean).length}/${cities.length} · ${JSON.stringify(tally)}`);
