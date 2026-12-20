import { layout, esc, href, VERDICT, polarMap, appCard, adSlot, pct, breadcrumbs, storeButtons } from './html.mjs';
import { clock, STORM_DAYS } from './geo.mjs';
import { SITE } from './config.mjs';

const HOUR = 3600e3;

// The pages searched for most (bands in the studio's keyword map), linked from the home page with plain text
// links that stay put. The board above them changes every hour and the map's dots have no link text, so
// without this list a crawler has no steady path from home to the strongest pages.
export const HOME_CITIES = ['fairbanks-alaska', 'anchorage-alaska', 'minneapolis-minnesota', 'chicago-illinois', 'detroit-michigan', 'seattle-washington',
  'toronto-canada', 'calgary-canada', 'edmonton-canada', 'yellowknife-canada', 'london-uk', 'edinburgh-scotland', 'tromso-norway', 'reykjavik-iceland', 'rovaniemi-finland'];
export const HOME_GUIDES = ['what-is-the-aurora-borealis', 'northern-lights-tonight-uk', 'geomagnetic-storm-today', 'aurora-map', 'best-time-to-see-the-northern-lights', 'how-to-see-the-northern-lights',
  'northern-lights-tours', 'what-is-a-cme', 'solar-flare-today', 'southern-lights-aurora-australis', 'northern-lights-alaska', 'northern-lights-canada', 'northern-lights-norway', 'northern-lights-michigan', 'northern-lights-ohio'];
/** The listed items in the listed order; a slug that no longer exists stops the build. */
export function pick(list, slugs) {
  return slugs.map((s) => {
    const x = list.find((i) => i.slug === s);
    if (!x) throw new Error(`home page links "${s}", which does not exist`);
    return x;
  });
}

export function kpChart(space, now) {
  const slots = (space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > now - 3 * HOUR && s.time < now + 72 * HOUR);
  if (!slots.length) return '';
  const max = 9;
  const bars = slots.map((s) => {
    const g = s.kp >= 5 ? `g${Math.min(5, Math.round(s.kp) - 4)}` : s.kp >= 4 ? 'active' : 'quiet';
    const d = new Date(s.time);
    const lab = `${d.toUTCString().slice(0, 3)} ${String(d.getUTCHours()).padStart(2, '0')}`;
    const isNow = now >= s.time && now < s.time + 3 * HOUR;
    return `<li class="kpb ${g}${isNow ? ' now' : ''}${s.predicted ? '' : ' obs'}" title="${esc(lab)}:00 UTC · Kp ${s.kp.toFixed(2)}${s.predicted ? ' (forecast)' : ''}"><span class="kpbar"><i style="height:${((s.kp / max) * 100).toFixed(0)}%"></i></span><span class="kpl">${d.getUTCHours() === 0 ? d.toUTCString().slice(0, 3) : ''}</span></li>`;
  }).join('');
  const peak = slots.filter((s) => s.time >= now - 3 * HOUR).reduce((m, s) => (s.kp > m.kp ? s : m), { kp: 0 });
  return `<figure class="kpchart"><ol aria-label="Kp index, past and next three days">${bars}</ol>
  <figcaption class="small muted">Planetary Kp index in 3-hour slots (UTC), NOAA SWPC. Solid = measured, lighter = forecast. Peak ahead: <b>Kp ${peak.kp.toFixed(1)}</b>${peak.kp >= 5 ? ` (${STORM_DAYS.find((x) => x.kp === Math.min(9, Math.round(peak.kp)))?.g ?? 'G1'} storm)` : ''}.</figcaption></figure>`;
}

export function homePage({ cities, results, space, rays, now, trips, guides = [] }) {
  const north = cities.filter((c) => c.north);
  const ranked = north.map((c) => ({ c, t: results.get(c.slug)?.tonight })).filter((x) => x.t)
    .sort((a, b) => (b.t.best?.chance ?? 0) - (a.t.best?.chance ?? 0));
  const count = (v) => ranked.filter((x) => x.t.verdict === v).length;
  const kpNow = space.live.kpFresh(now) ? space.live.kpNow : null;
  const storm = space.live.storm(now);
  const southGo = cities.filter((c) => !c.north && results.get(c.slug)?.tonight.verdict !== 'no').length;
  const board = ranked.slice(0, 16).map(({ c, t }) => {
    const v = VERDICT[t.verdict];
    return `<li><a href="${href(c.path)}"><span class="pill ${v.cls}">${v.shape} ${v.word}</span><span class="bn"><b>${esc(c.name)}</b><span class="muted small">${esc(c.region ?? c.country)}</span></span><span class="bc">${t.best ? `${pct(t.best.chance)}<small>${esc(clock(t.best.start, c.tz))}</small>` : '–'}</span></a></li>`;
  }).join('');
  // The Christmas guide joins the fixed list from December to the first days of January.
  const md = new Date(now).toISOString().slice(5, 10);
  const strong = guides.length ? pick(guides, md >= '12-01' || md <= '01-05' ? ['northern-lights-christmas', ...HOME_GUIDES] : HOME_GUIDES) : [];
  const fresh = guides.filter((g) => !strong.includes(g)).slice(0, 3);
  const chip = (path, text) => `<li><a href="${href(path)}">${esc(text)}</a></li>`;
  const search = JSON.stringify(cities.map((c) => [c.place, c.path, results.get(c.slug)?.tonight.verdict ?? 'no'])).replace(/</g, '\\u003c');

  const body = `
<section class="hero hero-home">
  <div class="sky" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="eyebrow">Updated ${esc(new Date(now).toUTCString().slice(17, 22))} UTC · every hour</p>
      <h1>Will you see the northern lights tonight?</h1>
      <p class="lead">Not a Kp chart. A straight <b class="go-ink">GO</b>, <b class="maybe-ink">MAYBE</b> or <b class="no-ink">NO</b> for ${cities.length} cities, with the best hour, worked out from NOAA's aurora model, the local cloud forecast, darkness and the moon.</p>
      <div class="hero-app">
        <p class="hero-app-line"><b>Free app:</b> a push the moment it turns GO where you are.</p>
        ${storeButtons('home-hero')}
      </div>
      <form class="finder" role="search" onsubmit="return false">
        <label for="q" class="sr">Find your city</label>
        <input id="q" type="search" placeholder="Find your city: Fairbanks, Tromsø, Minneapolis…" autocomplete="off" spellcheck="false">
        <ul id="qres" class="qres" hidden></ul>
        <a class="small" href="${href('/check/')}">Or check your exact spot →</a>
      </form>
      <dl class="status">
        <div><dt>Kp now</dt><dd>${kpNow == null ? '–' : kpNow.toFixed(1)}</dd></div>
        <div><dt>Solar wind</dt><dd>${space.live.speed ? `${Math.round(space.live.speed)}<small> km/s</small>` : '–'}</dd></div>
        <div><dt>Cities on GO</dt><dd class="go-ink">${count('go')}</dd></div>
        <div><dt>On MAYBE</dt><dd class="maybe-ink">${count('maybe')}</dd></div>
      </dl>
      ${storm ? '<p class="storm">⚡ Geomagnetic storm under way. Verdicts lean on the live readings.</p>' : ''}
    </div>
    <figure class="hero-map">${polarMap({ rays, dots: north.map((c) => ({ ...c, cls: results.get(c.slug)?.tonight.verdict ?? 'no', label: `${c.place}: ${VERDICT[results.get(c.slug)?.tonight.verdict ?? 'no'].word}`, href: href(c.path) })), rot: -45, north: true })}
      <figcaption class="small muted">The aurora oval right now (NOAA OVATION), seen from above the North Pole. Dots are tonight's verdicts; tap one.</figcaption></figure>
  </div>
</section>
<script type="application/json" id="cities">${search}</script>

<section class="wrap section">
  <div class="sec-head"><h2>Tonight's best odds</h2><a href="${href('/northern-lights/')}">All ${north.length} northern cities →</a></div>
  <ol class="board">${board}</ol>
  ${southGo ? `<p class="small muted">Southern hemisphere: ${southGo} cities on GO or MAYBE tonight. <a href="${href('/southern-lights/')}">Southern lights forecast →</a></p>` : `<p class="small"><a href="${href('/southern-lights/')}">Southern lights (aurora australis) forecast →</a></p>`}
  <h3>Forecasts by city</h3>
  <ul class="chips">${pick(cities, HOME_CITIES).map((c) => chip(c.path, c.place)).join('')}</ul>
</section>

<section class="wrap section">
  <div class="sec-head"><h2>Kp index: the last day and the next three</h2><a href="${href('/kp-index/')}">What Kp does my city need? →</a></div>
  ${kpChart(space, now)}
</section>

<div class="wrap">${appCard('home')}</div>

${adSlot('home-mid')}

<section class="wrap section how">
  <h2>Why a verdict beats a Kp number</h2>
  <div class="how-grid">
    <div><p class="rk">1 · Aurora</p><p>NOAA's OVATION nowcast and the 3-day Kp forecast say how far the oval reaches. A strong live solar wind turns on storm mode.</p></div>
    <div><p class="rk">2 · Cloud</p><p>A Kp 7 storm behind 100% cloud is a NO. Each city gets MET Norway's hour-by-hour cloud cover.</p></div>
    <div><p class="rk">3 · Darkness</p><p>The sun has to be well below the horizon. Summer nights in the far north never get there.</p></div>
    <div><p class="rk">4 · Moon</p><p>A bright moon up high washes out faint aurora. We count it in, hour by hour.</p></div>
  </div>
  <p class="muted">Multiply the four and you get the chance for each hour. 45% or more is GO, 15% or more is MAYBE. <a href="${href('/about/')}">How it works</a>.</p>
</section>

<section class="band trip-band"><div class="wrap">
  <p class="eyebrow">Where a quiet night is enough</p>
  <h2>Aurora trips: guides, tours and when to go</h2>
  <div class="trip-cards">${trips.map((g) => `<a class="trip-card" href="${href(`/trips/${g.slug}/`)}"><b>${esc(g.short)}</b><span class="muted small">${esc(g.card)}</span></a>`).join('')}</div>
</div></section>

${guides.length ? `<section class="wrap section">
  <div class="sec-head"><h2>Aurora guides</h2><a href="${href('/guides/')}">All guides →</a></div>
  <ul class="trip-grid">${strong.slice(0, 6).map((g) => `<li><a class="trip-tile" href="${href(g.path)}"><b>${esc(g.nav)}</b><span class="muted">${esc(g.dek)}</span></a></li>`).join('')}</ul>
  <h3>More guides</h3>
  <ul class="chips">${strong.slice(6).map((g) => chip(g.path, g.nav)).join('')}</ul>
  <h3>Newest</h3>
  <ul class="chips">${fresh.map((g) => chip(g.path, g.nav)).join('')}</ul>
</section>` : ''}

<section class="wrap section split">
  <div><h2>Camera settings for tonight</h2><p class="muted">Phone or camera, faint glow or dancing curtains: get ISO, shutter and focus for your exact kit.</p><a class="btn" href="${href('/camera-settings/')}">Open the camera calculator</a></div>
  <div><h2>What Kp do I need?</h2><p class="muted">The Kp index each city needs for a glow on the horizon and for aurora overhead, worked out the same way for every place.</p><a class="btn btn-ghost" href="${href('/kp-index/')}">See every city</a> <a class="small" href="${href('/guides/northern-lights-alerts/')}">Which aurora alert to set →</a></div>
</section>`;

  return layout({
    title: 'Northern lights tonight: GO, MAYBE or NO for your city · Aurorama',
    description: `Will you see the northern lights tonight? A plain GO, MAYBE or NO for ${cities.length} cities, with the best hour, cloud cover and the Kp your city needs. Updated every hour from NOAA data.`,
    path: '/', built: now, body, bodyClass: 'page-home',
    jsonld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: SITE.url }, breadcrumbs([['Home', '/']])],
  });
}

export function indexPage({ cities, results, now, north, guides = [] }) {
  const guidesOf = (list) => guides.filter((g) => typeof g.cities === 'function' && list.some((c) => g.cities(c)));
  const list = cities.filter((c) => c.north === north);
  const groups = new Map();
  for (const c of list) {
    const g = c.country === 'United States' ? `United States · ${c.region}` : c.region && c.country === 'United Kingdom' ? 'United Kingdom' : c.country;
    const key = c.country === 'United States' ? 'United States' : g;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(c);
  }
  const order = [...groups.keys()].sort((a, b) => groups.get(b).length - groups.get(a).length || a.localeCompare(b));
  const Lights = north ? 'Northern lights' : 'Southern lights';
  const body = `
<section class="wrap section page-head">
  <nav class="crumbs small" aria-label="Breadcrumb"><a href="${href('/')}">Home</a> › ${Lights}</nav>
  <h1>${Lights} forecast by city</h1>
  <p class="lead muted">Tonight's verdict for ${list.length} cities, refreshed every hour. Kp is the index each city needs for a glow on the horizon.</p>
</section>
<section class="wrap section">
${order.map((k) => `<h2 class="h3">${esc(k)}</h2>${guidesOf(groups.get(k)).length ? `<p class="small">Guide${guidesOf(groups.get(k)).length > 1 ? 's' : ''}: ${guidesOf(groups.get(k)).map((g) => `<a href="${href(g.path)}">${esc(g.nav)}</a>`).join(' · ')}</p>` : ''}<ul class="city-list">${groups.get(k).sort((a, b) => a.name.localeCompare(b.name)).map((c) => {
    const t = results.get(c.slug)?.tonight; const v = VERDICT[t?.verdict ?? 'no'];
    return `<li><a href="${href(c.path)}"><span class="pill ${v.cls}">${v.shape} ${v.word}</span><b>${esc(c.name)}</b>${c.region && c.country === 'United States' ? `<span class="muted small">${esc(c.region)}</span>` : ''}<span class="kpn small">Kp ${c.kpNeeded <= 0 ? '0' : Math.ceil(c.kpNeeded)}</span></a></li>`;
  }).join('')}</ul>`).join('\n')}
</section>
<div class="wrap">${appCard(north ? 'index-north' : 'index-south', { northern: north })}</div>`;
  return layout({
    title: `${Lights} forecast by city: tonight's verdicts · Aurorama`,
    description: `${Lights} tonight in ${list.length} cities: GO, MAYBE or NO with the best hour and the Kp each city needs. Updated every hour from NOAA data.`,
    path: north ? '/northern-lights/' : '/southern-lights/', built: now, body,
    jsonld: [breadcrumbs([['Home', '/'], [Lights, north ? '/northern-lights/' : '/southern-lights/']])],
  });
}
