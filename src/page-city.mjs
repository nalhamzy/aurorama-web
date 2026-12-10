import { layout, esc, href, VERDICT, hourRibbon, polarMap, appCard, adSlot, breadcrumbs, darkChart, level, pct } from './html.mjs';
import { clock, dayName, tzAbbr, km, kpOdds } from './geo.mjs';
import { headline, reasons, seasonText } from './words.mjs';

const fmtKp = (k) => (k <= 0 ? '0' : String(Math.ceil(k * 2) / 2).replace(/^0.5$/, '½').replace('.5', '½'));

export function cityPage({ c, n, all, rays, now, trips, results, guides = [] }) {
  const t = n.tonight, v = VERDICT[t.verdict];
  const Lights = c.north ? 'Northern lights' : 'Southern lights';
  const date = dayName(now, c.tz);
  const updated = `${clock(now, c.tz, { minutes: true })} ${tzAbbr(now, c.tz)}`;
  const win = t.windowStart ? `${clock(t.windowStart, c.tz)} – ${clock(t.windowEnd, c.tz)}` : null;
  const rs = reasons(t, c);
  const horizon = c.kpNeeded, overhead = c.kpNeeded + 4 / 1.8 * 1; // d=0 instead of d=-4 in the model's terms
  const odds = kpOdds(horizon);
  const campaign = `city-${c.slug}`.slice(0, 40);

  // Nearby places that do better tonight (a real reason to drive), and plain neighbours for links.
  const near = all.filter((o) => o !== c && o.north === c.north).map((o) => ({ o, d: km(c, o), r: results.get(o.slug) }))
    .sort((a, b) => a.d - b.d);
  const rank = { no: 0, maybe: 1, go: 2 };
  const better = near.filter((x) => x.d < 900 && x.r && (rank[x.r.tonight.verdict] > rank[t.verdict]
    || (x.r.tonight.verdict === t.verdict && (x.r.tonight.best?.chance ?? 0) > (t.best?.chance ?? 0) + 0.1))).slice(0, 3);
  const neighbours = near.slice(0, 8);

  const nightsCards = [t, ...n.later].map((x, i) => {
    const vv = VERDICT[x.verdict];
    const label = i === 0 ? 'Tonight' : `${dayName(x.hours[0]?.start ?? now + i * 864e5, c.tz).split(',')[0]} night`;
    return `<li class="night ${vv.cls}"><span class="night-d">${esc(label)}</span><span class="night-v"><span aria-hidden="true">${vv.shape}</span> ${vv.word}</span><span class="night-s">${x.best ? `${pct(x.best.chance)} at ${clock(x.best.start, c.tz)}` : 'no darkness'}</span></li>`;
  }).join('');

  const trip = trips.find((g) => g.cities.includes(c.slug));
  const tripBlock = trip
    ? `<section class="band trip-band"><div class="wrap">
        <p class="eyebrow">Planning a trip to ${esc(trip.short)}?</p>
        <h2>${esc(trip.teaser)}</h2>
        <p class="muted">${esc(trip.dek)}</p>
        <a class="btn" href="${href(`/trips/${trip.slug}/`)}">Read the ${esc(trip.short)} guide</a>
      </div></section>`
    : (c.kpNeeded > 2 && c.north)
      ? `<section class="band trip-band"><div class="wrap">
        <p class="eyebrow">Tired of waiting for a storm?</p>
        <h2>Under the oval, a quiet night is enough.</h2>
        <p class="muted">${esc(c.name)} needs Kp ${fmtKp(horizon)} or more. In Tromsø, Abisko, Fairbanks or Yellowknife the aurora is overhead on ordinary nights, and a clear, dark evening is all you need.</p>
        <div class="trip-links">${trips.slice(0, 4).map((g) => `<a href="${href(`/trips/${g.slug}/`)}">${esc(g.short)}</a>`).join('')}</div>
      </div></section>`
      : '';

  const faq = [
    [`Can you see the ${c.lights} in ${c.name} tonight?`, `${v.word}: ${headline(t, c)} This answer is worked out every hour from NOAA space weather data and the local cloud forecast; the last update was ${updated} on ${date}.`],
    [`What Kp index is needed to see the ${c.lights} in ${c.name}?`, `About Kp ${fmtKp(horizon)} to see aurora low on the ${c.north ? 'northern' : 'southern'} horizon from a dark spot, and about Kp ${fmtKp(overhead)} for it to climb high in the sky. ${odds.text}`],
    [`What is the best time to see the ${c.lights} in ${c.name}?`, `Usually the hours either side of local midnight, roughly 10 pm to 2 am, when the sky is darkest. ${seasonText(c)}`],
    [`Which direction should I look?`, `Look ${c.north ? 'north' : 'south'}, toward the pole. From ${c.name} the aurora ${horizon > 1 ? 'usually appears as a glow low on the horizon first' : 'can fill the whole sky, so look up as well'}. Give your eyes 15 minutes away from screens and lights.`],
  ];

  const body = `
<section class="hero hero-city ${v.cls}">
  <div class="sky" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="wrap hero-in">
    <nav class="crumbs small" aria-label="Breadcrumb"><a href="${href('/')}">Home</a> › <a href="${href(c.north ? '/northern-lights/' : '/southern-lights/')}">${Lights}</a> › ${esc(c.country)}</nav>
    <h1>${Lights} tonight in ${esc(c.region ? `${c.name}, ${c.region}` : c.name)}</h1>
    <p class="dateline">${esc(date)} · updated ${esc(updated)} · <span class="muted">refreshed every hour</span></p>
    <div class="verdict-row">
      <div class="verdict ${v.cls}" aria-label="Verdict: ${v.word}"><span class="vshape" aria-hidden="true">${v.shape}</span><span class="vword">${v.word}</span></div>
      <div class="verdict-text">
        <p class="lead">${esc(headline(t, c))}</p>
        ${win ? `<p class="window"><span class="muted">Window worth going out</span><b>${esc(win)}</b></p>` : ''}
        ${n.darkSite.verdict !== t.verdict && n.darkSite.hours[0]?.start === t.hours[0]?.start ? `<p class="small darksite">From a truly dark site outside town: <b class="${VERDICT[n.darkSite.verdict].cls}-ink">${VERDICT[n.darkSite.verdict].word}</b>${n.darkSite.best ? ` (${pct(n.darkSite.best.chance)} at ${clock(n.darkSite.best.start, c.tz)})` : ''}.</p>` : ''}
      </div>
    </div>
    ${t.storm ? '<p class="storm">⚡ Geomagnetic storm under way: live readings are stronger than the 3-hour forecast.</p>' : ''}
  </div>
</section>

<section class="wrap section">
  <div class="reasons">${rs.map((r) => `<div class="reason"><p class="rk">${r.k}</p><p class="rv">${esc(r.v)}</p><p class="rn">${esc(r.n)}</p><p class="rs small muted">${esc(r.s)}</p></div>`).join('')}</div>
  <h2 class="h3">Hour by hour tonight <span class="muted small">(${esc(tzAbbr(now, c.tz))})</span></h2>
  ${hourRibbon(t, c.tz)}
  <h2 class="h3">The next three nights</h2>
  <ol class="nights">${nightsCards}</ol>
</section>

<div class="wrap">${appCard(campaign, { place: c.name, northern: c.north })}</div>

${better.length ? `<section class="wrap section"><h2 class="h3">Better odds within a drive tonight</h2><ul class="better">${better.map((x) => {
    const r = x.r.tonight, vv = VERDICT[r.verdict];
    return `<li><a href="${href(x.o.path)}"><span class="pill ${vv.cls}">${vv.shape} ${vv.word}</span><b>${esc(x.o.name)}</b><span class="muted small">${Math.round(x.d)} km / ${Math.round(x.d * 0.621)} mi ${bearing(c, x.o)}</span></a></li>`;
  }).join('')}</ul></section>` : ''}

<section class="wrap section split">
  <div>
    <h2>What Kp does ${esc(c.name)} need?</h2>
    <div class="kpneed">
      <div><span class="kpbig">${fmtKp(horizon)}</span><span class="small muted">Kp for a glow on the ${c.north ? 'northern' : 'southern'} horizon</span></div>
      <div><span class="kpbig">${fmtKp(overhead)}</span><span class="small muted">Kp for aurora high in the sky</span></div>
    </div>
    <p>${esc(odds.text)}</p>
    <p class="small muted">${esc(c.name)} sits at ${Math.abs(c.magLat).toFixed(1)}° geomagnetic latitude (${Math.abs(c.lat).toFixed(1)}° ${c.lat >= 0 ? 'N' : 'S'} on the map). The aurora follows the magnetic pole, not the geographic one${!c.north ? '' : c.lon < -30 ? ', which is why North America sees it further south than Europe at the same latitude' : c.lon < 60 ? ', which is why Europe needs a stronger storm than North America at the same map latitude' : ''}. <a href="${href('/kp-index/')}">Every city's number</a>.</p>
  </div>
  <figure class="mapfig">${polarMap({ rays, dots: all.filter((o) => o.north === c.north).map((o) => ({ ...o, cls: results.get(o.slug)?.tonight.verdict ?? 'no', label: o.place, href: href(o.path) })), rot: c.lon, north: c.north, highlight: c.slug, title: `Aurora oval now, with ${c.name} marked` })}<figcaption class="small muted">The aurora oval from NOAA's latest OVATION nowcast, with ${esc(c.name)} marked. Dots are tonight's verdicts.</figcaption></figure>
</section>

${adSlot('city-mid')}

<section class="wrap section">
  <h2>When is it dark enough in ${esc(c.name)}?</h2>
  <p>${esc(seasonText(c))}</p>
  ${darkChart(c)}
</section>

${tripBlock}
${guides.length ? `<section class="wrap section"><h2 class="h3">Guides for ${esc(c.name)}</h2><ul class="chips">${guides.map((g) => `<li><a href="${href(g.path)}">${esc(g.nav)}</a></li>`).join('')}</ul></section>` : ''}

<section class="wrap section faq">
  <h2>Questions people ask about ${esc(c.name)}</h2>
  ${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}
</section>

<section class="wrap section">
  <h2 class="h3">Nearby forecasts</h2>
  <ul class="chips">${neighbours.map((x) => { const r = x.r?.tonight; const vv = VERDICT[r?.verdict ?? 'no']; return `<li><a href="${href(x.o.path)}"><span class="dotv ${vv.cls}" aria-hidden="true"></span>${esc(x.o.name)}<span class="muted small">${vv.word}</span></a></li>`; }).join('')}</ul>
</section>`;

  return layout({
    title: `${Lights} tonight in ${c.region ? `${c.name}, ${c.region}` : c.name}: ${v.word} · Aurora forecast`,
    description: `Can you see the ${c.lights} in ${c.name} tonight? ${v.word}. ${headline(t, c)} Hour-by-hour chance, cloud cover and the Kp ${c.name} needs, updated every hour.`.slice(0, 300),
    path: c.path, built: now, body, bodyClass: 'page-city',
    jsonld: [
      breadcrumbs([['Home', '/'], [Lights, c.north ? '/northern-lights/' : '/southern-lights/'], [c.name, c.path]]),
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    ],
  });
}

function bearing(a, b) {
  const r = Math.PI / 180;
  const y = Math.sin((b.lon - a.lon) * r) * Math.cos(b.lat * r);
  const x = Math.cos(a.lat * r) * Math.sin(b.lat * r) - Math.sin(a.lat * r) * Math.cos(b.lat * r) * Math.cos((b.lon - a.lon) * r);
  const deg = (Math.atan2(y, x) / r + 360) % 360;
  return ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(deg / 45) % 8];
}
