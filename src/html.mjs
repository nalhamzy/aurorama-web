// Layout and shared pieces. Plain template strings, no framework.
import { GA_SNIPPET } from './analytics.mjs';
import { readFileSync } from 'node:fs';
import { SITE, APP, ADS } from './config.mjs';
import { clock } from './geo.mjs';
import { GO_AT, MAYBE_AT } from './model.mjs';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const abs = (path) => SITE.url.replace(/\/$/, '') + path;
const BASE = new URL(SITE.url).pathname.replace(/\/$/, ''); // '' at a domain root, '/sub' when SITE_URL has a path
export const href = (path) => BASE + path;

export const VERDICT = {
  go: { word: 'GO', cls: 'go', shape: '●', label: 'Go out tonight' },
  maybe: { word: 'MAYBE', cls: 'maybe', shape: '◆', label: 'Worth a look' },
  no: { word: 'NO', cls: 'no', shape: '■', label: 'Not tonight' },
};
export const level = (chance) => (chance >= GO_AT ? 'go' : chance >= MAYBE_AT ? 'maybe' : 'no');
export const pct = (x) => `${Math.round(x * 100)}%`;

export function layout({ title, description, path, body, jsonld = [], built, ogType = 'website', bodyClass = '', noindex = false }) {
  // Google cuts titles near 60 chars and descriptions near 155: drop the brand suffix first, then trim at a word.
  if (title.length > 60) title = title.replace(/ · (Aurorama|Aurora forecast)$/, '');
  if (title.length > 60) title = title.replace(/ · .*$/, '');
  if (description.length > 155) description = `${description.slice(0, 154).replace(/[\s,.;:–-]+\S*$/, '')}…`;
  const canonical = abs(path);
  const ld = jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('');
  const ads = ADS.adsenseClient ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(ADS.adsenseClient)}" crossorigin="anonymous"></script>` : '';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
${GA_SNIPPET}<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
${SITE.googleVerification ? `<meta name="google-site-verification" content="${esc(SITE.googleVerification)}">` : ''}
<meta name="theme-color" content="#070b18">
<meta property="og:type" content="${ogType}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:site_name" content="${esc(SITE.name)}">
<meta property="og:image" content="${esc(abs('/assets/og.png'))}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${href('/assets/favicon.png')}" type="image/png">
<link rel="apple-touch-icon" href="${href('/assets/icon.png')}">
<link rel="preload" href="${href('/assets/fonts/outfit.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${href('/assets/css/site.css')}?v=${CSS_V}">
<meta name="apple-itunes-app" content="app-id=6843760418">
${ld}${ads}
</head>
<body class="${bodyClass}"${built ? ` data-built="${new Date(built).toISOString()}"` : ''}>
<a class="skip" href="#main">Skip to content</a>
${appBar()}
<header class="top">
  <div class="wrap top-in">
    <a class="brand" href="${href('/')}" aria-label="Aurorama home"><span class="brand-mark" aria-hidden="true"></span>Aurorama</a>
    <nav class="nav" aria-label="Main">
      <a href="${href('/northern-lights/')}">Cities</a>
      <a href="${href('/trips/')}">Trips</a>
      <a href="${href('/guides/')}">Guides</a>
      <a href="${href('/kp-index/')}">Kp needed</a>
      <a href="${href('/camera-settings/')}">Camera</a>
      <a class="nav-app" href="${href('/app/')}">Get alerts</a>
    </nav>
  </div>
</header>
<div class="stale" id="stale" hidden></div>
<main id="main">
${body}
</main>
<footer class="foot">
  <div class="wrap foot-in">
    <div>
      <a class="brand" href="${href('/')}"><span class="brand-mark" aria-hidden="true"></span>Aurorama</a>
      <p class="muted small">Hourly aurora verdicts from NOAA Space Weather Prediction Center data and MET Norway cloud forecasts (CC BY 4.0). Forecasts are chances, not promises: the sky has the last word.</p>
    </div>
    <nav class="foot-nav" aria-label="Footer">
      <a href="${href('/northern-lights/')}">All cities</a>
      <a href="${href('/southern-lights/')}">Southern lights</a>
      <a href="${href('/trips/')}">Aurora trips</a>
      <a href="${href('/guides/')}">Aurora guides</a>
      <a href="${href('/kp-index/')}">What Kp do I need?</a>
      <a href="${href('/camera-settings/')}">Camera settings</a>
      <a href="${href('/check/')}">Check my exact spot</a>
      <a href="${href('/about/')}">How it works</a>
      <a href="${href('/privacy/')}">Privacy</a>
    </nav>
  </div>
  <div class="wrap small muted foot-legal">Some links to tours and hotels are affiliate links: we may earn a commission at no extra cost to you. It never changes a verdict. © ${new Date().getUTCFullYear()} Ideal Intelligence.</div>
</footer>
<script src="${href('/assets/js/site.js')}?v=${CSS_V}" defer></script>
</body>
</html>`;
}
const APPLE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.4.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.1zM13.9 5c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5z"/></svg>';
const PLAY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3.6 1.8c-.3.3-.4.7-.4 1.2v18c0 .5.1.9.4 1.2l10-10.2L3.6 1.8zm11.1 11.3 2.8 2.8-11.9 6.8 9.1-9.6zm0-2.2L5.6 1.3l11.9 6.8-2.8 2.8zm5.6 2.8-2.6 1.5-3-3 3-3 2.6 1.5c.8.5.8 1.6 0 3z"/></svg>';

/**
 * Slim app bar at the very top of every page (owner, 2026-12-13: "link to our app appears on top").
 * Only stores where the app is LIVE are linked (APP.iosLive / APP.androidLive in config.mjs). Google Play went
 * live on 2026-12-14, so both stores show from 2026-12-15.
 * Clicks send gtag('event','store_click',{store, placement:'top_bar'}) from assets/js/site.js.
 */
export function appBar() {
  const ios = APP.iosLive
    ? `<a class="appbar-btn" data-store="ios" data-placement="top_bar" href="${esc(APP.ios('top-bar'))}" rel="noopener">${APPLE_SVG}App Store</a>`
    : '';
  const android = APP.androidLive
    ? `<a class="appbar-btn" data-store="android" data-placement="top_bar" href="${esc(APP.android('top-bar'))}" rel="noopener">${PLAY_SVG}Google Play</a>`
    : '';
  if (!ios && !android) return '';
  return `<div class="appbar" role="complementary" aria-label="Aurorama app">
  <div class="wrap appbar-in">
    <img class="appbar-icon" src="${href('/assets/favicon.png')}" width="28" height="28" alt="">
    <p class="appbar-text"><b>Get the free app</b><span class="appbar-sub"> · a push when it turns GO</span></p>
    <span class="appbar-stores">${ios}${android}</span>
  </div>
</div>`;
}

export let CSS_V = '1';
export const setAssetVersion = (v) => { CSS_V = v; };

export function storeButtons(campaign, { compact = false } = {}) {
  const ios = APP.iosLive
    ? `<a class="store" data-store="ios" data-placement="${esc(campaign)}" href="${esc(APP.ios(campaign))}" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.4.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.1zM13.9 5c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5z"/></svg><span><small>Download on the</small>App Store</span></a>`
    : '';
  const android = APP.androidLive
    ? `<a class="store" data-store="android" data-placement="${esc(campaign)}" href="${esc(APP.android(campaign))}" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3.6 1.8c-.3.3-.4.7-.4 1.2v18c0 .5.1.9.4 1.2l10-10.2L3.6 1.8zm11.1 11.3 2.8 2.8-11.9 6.8 9.1-9.6zm0-2.2L5.6 1.3l11.9 6.8-2.8 2.8zm5.6 2.8-2.6 1.5-3-3 3-3 2.6 1.5c.8.5.8 1.6 0 3z"/></svg><span><small>Get it on</small>Google Play</span></a>`
    : `<span class="store store-soon"><span><small>Android</small>Coming soon</span></span>`;
  return `<div class="stores${compact ? ' stores-compact' : ''}">${ios}${android}</div>`;
}

/** The app card: the single promise the app makes better than a web page, an alert. */
export function appCard(campaign, { place = null, northern = true } = {}) {
  const where = place ? `in ${esc(place)}` : 'where you are';
  return `<aside class="app-card" aria-label="Aurorama app">
  <div class="app-card-text">
    <p class="eyebrow">Don't refresh this page all night</p>
    <h2>Get a push the moment it turns GO ${where}.</h2>
    <p class="muted">The Aurorama app checks NOAA and the cloud forecast every few minutes for your exact spot and sends one alert when it's worth going out. No ads, no account. Look ${northern ? 'north' : 'south'} when it buzzes.</p>
    ${storeButtons(campaign)}
  </div>
  <div class="phone" aria-hidden="true">
    <div class="phone-screen">
      <div class="notif"><b>Aurorama</b><span>GO now - look ${northern ? 'north' : 'south'}</span><small>Clear sky, strong aurora. Best until 1 am</small></div>
      <div class="phone-verdict go"><span>●</span>GO</div>
      <div class="phone-sub">Best around 11 pm</div>
    </div>
  </div>
</aside>`;
}

export function adSlot(id) {
  if (!ADS.adsenseClient) return '';
  return `<div class="ad" aria-label="Advertisement"><ins class="adsbygoogle" style="display:block" data-ad-client="${esc(ADS.adsenseClient)}" data-ad-slot="${esc(id)}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({});</script></div>`;
}

/** 14-hour strip for one night: bar height = chance, colour = level, cloud and moon underneath. */
export function hourRibbon(t, tz) {
  if (!t.hours.length) return '';
  const best = t.best;
  const cells = t.hours.map((h) => {
    const lv = level(h.chance);
    const ht = Math.max(4, Math.min(100, (h.chance / 0.6) * 100));
    const label = clock(h.start, tz).replace(' am', 'a').replace(' pm', 'p');
    const cloud = h.cloud == null ? '–' : Math.round(h.cloud);
    const twi = h.dark < 1 ? ' twi' : '';
    const clear = h.aurora * h.dark * h.moon * h.light; // the chance if the sky were clear
    const gh = Math.min(100, (clear / 0.6) * 100);
    return `<li class="hr ${lv}${twi}${h === best ? ' best' : ''}" title="${esc(clock(h.start, tz))}: ${pct(h.chance)} chance (${pct(clear)} if clear), cloud ${cloud}${h.cloud == null ? '' : '%'}">
      <span class="bar">${gh > ht + 3 ? `<b style="height:${gh.toFixed(0)}%"></b>` : ''}<i style="height:${ht.toFixed(0)}%"></i></span>
      <span class="hl">${label}</span>
      <span class="hc" style="--c:${h.cloud == null ? 0 : (h.cloud / 100).toFixed(2)}">${cloud}</span>
    </li>`;
  }).join('');
  return `<figure class="ribbon">
  <ol class="hours" aria-label="Hour by hour chance tonight">${cells}</ol>
  <figcaption class="small muted"><span class="key"><i class="k-go"></i>GO</span><span class="key"><i class="k-maybe"></i>MAYBE</span><span class="key"><i class="k-no"></i>NO</span><span class="key"><i class="k-clear"></i>if the sky were clear</span><span class="key"><i class="k-twi"></i>twilight</span> Bar height is the chance of seeing aurora from a suburb. The row below is cloud cover in %.</figcaption>
</figure>`;
}

// ---- polar map
const LAND = readFileSync(new URL('../data/land.txt', import.meta.url), 'utf8').trim().split(/\r?\n/);
/**
 * Azimuthal map of one hemisphere down to 30 degrees, `rot` = longitude drawn at the bottom.
 * rays = ovationRays(), dots = [{lat, lon, cls, label, href}].
 */
export function polarMap({ rays, dots = [], rot = -100, north = true, highlight = null, size = 520, title = 'Where the aurora is now' }) {
  const R = 250, edge = 30, k = R / (90 - edge);
  const P = (lat, lon) => {
    const a = north ? lat : -lat;
    const r = (90 - Math.max(a, edge - 6)) * k;
    const th = ((north ? lon - rot : -(lon - rot)) * Math.PI) / 180;
    return [r * Math.sin(th), r * Math.cos(th)];
  };
  const land = LAND.map((ring) => {
    const pts = ring.trim().split(/\s+/).map((p) => p.split(',').map(Number));
    if (!pts.some(([, la]) => (north ? la > edge - 8 : la < -(edge - 8)))) return '';
    return `<path d="M${pts.map(([lo, la]) => P(la, lo).map((v) => v.toFixed(1)).join(',')).join('L')}Z"/>`;
  }).join('');
  const rayEls = rays.map((r) => {
    const [x1, y1] = P(north ? r.lo : -r.lo, r.lon), [x2, y2] = P(north ? r.hi : -r.hi, r.lon);
    const mid = (90 - (r.lo + r.hi) / 2) * k;
    const w = Math.max(1.5, (mid * 2 * Math.PI) / 180);
    const o = Math.min(1, 0.25 + r.max / 45).toFixed(2);
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke-width="${w.toFixed(1)}" opacity="${o}"/>`;
  }).join('');
  // The thin bright core of the rays: one path instead of a second copy of every line (11 KB less on each map page).
  const core = rays.map((r) => `M${P(north ? r.lo : -r.lo, r.lon).map((v) => v.toFixed(1)).join(',')}L${P(north ? r.hi : -r.hi, r.lon).map((v) => v.toFixed(1)).join(',')}`).join('');
  const rings = [40, 50, 60, 70, 80].map((l) => `<circle r="${((90 - l) * k).toFixed(1)}"/>`).join('');
  const dotEls = dots.map((d) => {
    const [x, y] = P(d.lat, d.lon);
    const hl = highlight && d.slug === highlight;
    const c = `<circle class="dot ${d.cls}${hl ? ' hl' : ''}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${hl ? 7 : 3.6}"><title>${esc(d.label)}</title></circle>`;
    return d.href && !hl ? `<a href="${esc(d.href)}">${c}</a>` : c;
  }).join('');
  const hlDot = highlight ? dots.find((d) => d.slug === highlight) : null;
  const hlLabel = hlDot ? (() => { const [x, y] = P(hlDot.lat, hlDot.lon); return `<text class="hl-label" x="${(x + 11).toFixed(1)}" y="${(y + 4).toFixed(1)}">${esc(hlDot.name)}</text>`; })() : '';
  return `<svg class="polar" viewBox="-260 -260 520 520" width="${size}" height="${size}" role="img" aria-label="${esc(title)}">
  <defs>
    <clipPath id="disc"><circle r="${R}"/></clipPath>
    <linearGradient id="rayg" gradientUnits="userSpaceOnUse" x1="0" y1="-250" x2="0" y2="250"><stop offset="0" stop-color="#53f2b4"/><stop offset="1" stop-color="#7fe7c9"/></linearGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
    <radialGradient id="sea"><stop offset="0" stop-color="#0d1734"/><stop offset="1" stop-color="#080d1f"/></radialGradient>
  </defs>
  <circle r="${R}" fill="url(#sea)"/>
  <g clip-path="url(#disc)">
    <g class="land">${land}</g>
    <g class="grat">${rings}</g>
    <g class="rays" stroke="url(#rayg)" stroke-linecap="round" filter="url(#glow)">${rayEls}</g>
    ${core ? `<path class="rays-core" d="${core}" fill="none" stroke="#b6ffe2" stroke-linecap="round"/>` : ''}
    ${dotEls}${hlLabel}
  </g>
  <circle r="${R}" fill="none" class="rim"/>
</svg>`;
}

export function breadcrumbs(items) {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })),
  };
}

export const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function darkChart(c) {
  const max = 24;
  const bars = c.darkByMonth.map((h, i) => `<li><span class="db"><i style="height:${((h / max) * 100).toFixed(0)}%"></i></span><span class="dm">${months[i][0]}</span><span class="dv">${h}</span></li>`).join('');
  return `<figure class="darkchart"><ol aria-label="Dark hours per day by month">${bars}</ol><figcaption class="small muted">Hours of real darkness a day (sun more than 12° below the horizon), mid-month.</figcaption></figure>`;
}
