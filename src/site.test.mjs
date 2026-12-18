// Offline checks (no network): the model copy, the city list and the Kp guidance it produces.
import test from 'node:test';
import assert from 'node:assert/strict';
import { geomagneticLatitude } from './model.mjs';
import { loadCities, kpOdds, kpNeededFor } from './geo.mjs';

const need = (lat, lon) => kpNeededFor(Math.abs(geomagneticLatitude(lat, lon)));

test('magnetic latitude is the IGRF apex latitude, not the old dipole', () => {
  assert.ok(Math.abs(geomagneticLatitude(51.51, -0.13) - 47.7) < 0.5); // London
  assert.ok(Math.abs(geomagneticLatitude(69.65, 18.96) - 67.2) < 0.5); // Tromso
  assert.ok(Math.abs(geomagneticLatitude(-42.88, 147.33) + 53.6) < 0.5); // Hobart
});

test('Kp needed matches common guidance', () => {
  const inRange = (v, lo, hi, name) => assert.ok(v >= lo && v <= hi, `${name}: ${v.toFixed(2)}`);
  inRange(need(51.51, -0.13), 7, 9, 'London');
  inRange(need(55.95, -3.19), 4.5, 6, 'Edinburgh');
  inRange(need(44.98, -93.27), 3.5, 5.5, 'Minneapolis');
  inRange(need(40.71, -74.01), 7, 8.5, 'New York');
  assert.ok(need(69.65, 18.96) < 0, 'Tromso is under the oval');
});

test('city list: 164 pages, unique slugs, sane numbers', () => {
  const cities = loadCities();
  assert.equal(cities.length, 164);
  assert.equal(new Set(cities.map((c) => c.slug)).size, cities.length);
  for (const c of cities) {
    assert.ok(Number.isFinite(c.magLat) && Number.isFinite(c.kpNeeded), c.name);
    assert.equal(c.darkByMonth.length, 12, c.name);
    assert.ok(kpOdds(c.kpNeeded).text.length > 20, c.name);
  }
});

test('UK cities are in the United Kingdom and keep their URLs', () => {
  const london = loadCities().find((c) => c.name === 'London');
  assert.equal(london.country, 'United Kingdom');
  assert.equal(london.path, '/northern-lights/london-uk/');
  assert.equal(loadCities().filter((c) => c.country === 'United States' && !c.region).length, 0);
});

test('27-day outlook parser reads NOAA\'s table', async () => {
  const { parseOutlook } = await import('./data.mjs');
  const rows = Array.from({ length: 27 }, (_, i) => `2026 Dec ${String(7 + (i % 24)).padStart(2, '0')}     135           8          ${i === 18 ? 5 : 3}`);
  const o = parseOutlook([':Product: 27-day Space Weather Outlook Table 27DO.txt', ':Issued: 2026 Dec 07 0344 UTC', '#  Date       10.7 cm      A Index    Kp Index', ...rows].join('\n'));
  assert.equal(o.days.length, 27);
  assert.equal(o.issued, Date.UTC(2026, 11, 7, 3, 44));
  assert.equal(o.days[18].kp, 5);
  assert.equal(parseOutlook('nothing here'), null);
});

test('guides load and meet the title / description limits', async () => {
  const { loadGuides } = await import('./page-guides.mjs');
  const guides = await loadGuides();
  assert.ok(guides.length >= 3);
  for (const g of guides) assert.ok(g.title.length <= 60 && g.description.length <= 155, g.slug);
});

test('sitemap dates follow the content, not the build', async () => {
  const { EDITED, checkLastmods, guideLastmod } = await import('./lastmod.mjs');
  const { loadGuides } = await import('./page-guides.mjs');
  const guides = await loadGuides();
  const get = (s) => guides.find((g) => g.slug === s);
  assert.equal(guideLastmod(get('carrington-event'), '2030-01-01'), get('carrington-event').updated);
  assert.equal(guideLastmod(get('northern-lights-tonight-uk'), '2030-01-01'), '2030-01-01');
  assert.equal(guideLastmod(get('geomagnetic-storm-today'), '2030-01-01'), '2030-01-01');
  assert.ok(guides.filter((g) => guideLastmod(g, '2030-01-01') === '2030-01-01').length < guides.length / 4);
  for (const d of Object.values(EDITED)) assert.match(d, /^\d{4}-\d{2}-\d{2}$/);
  assert.throws(() => checkLastmods([{ loc: 'a', lastmod: '2026-12-18' }, { loc: 'b', lastmod: '2026-12-18' }], '2026-12-18'), /same lastmod/);
  assert.throws(() => checkLastmods([{ loc: 'a', lastmod: '2026-12-19' }], '2026-12-18'), /future/);
});

test('the pages the home page always links exist', async () => {
  const { HOME_CITIES, HOME_GUIDES, pick } = await import('./page-home.mjs');
  const { loadGuides } = await import('./page-guides.mjs');
  assert.equal(pick(loadCities(), HOME_CITIES).length, HOME_CITIES.length);
  assert.equal(pick(await loadGuides(), HOME_GUIDES).length, HOME_GUIDES.length);
});

test('every page opens with one app bar that links only the live stores', async () => {
  const { layout } = await import('./html.mjs');
  const { APP } = await import('./config.mjs');
  const page = layout({ title: 'T', description: 'D', path: '/t/', body: '<p>x</p>' });
  assert.equal(page.match(/class="appbar"/g).length, 1);
  assert.ok(page.indexOf('class="appbar"') < page.indexOf('<header class="top">'));
  const bar = page.slice(page.indexOf('class="appbar"'), page.indexOf('<header class="top">'));
  assert.equal(bar.includes('apps.apple.com'), APP.iosLive);
  assert.equal(bar.includes('play.google.com'), APP.androidLive);
  assert.ok(bar.includes('ct=top-bar'));
  if (APP.androidLive) {
    assert.ok(bar.includes('data-store="android" data-placement="top_bar"'));
    assert.ok(bar.includes('utm_campaign%3Dtop-bar'));
  }
});

test('store buttons (home hero, app card) carry both live stores with their campaign', async () => {
  const { storeButtons } = await import('./html.mjs');
  const { APP } = await import('./config.mjs');
  const html = storeButtons('home-hero');
  assert.equal(html.includes('ct=home-hero'), APP.iosLive);
  assert.equal(html.includes('utm_campaign%3Dhome-hero'), APP.androidLive);
  assert.equal(html.includes('data-store="android" data-placement="home-hero"'), APP.androidLive);
  assert.equal(html.includes('Coming soon'), !APP.androidLive);
});
