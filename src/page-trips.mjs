import { layout, esc, href, VERDICT, appCard, adSlot, breadcrumbs, darkChart, pct, hourRibbon } from './html.mjs';
import { clock, tzAbbr, dayName } from './geo.mjs';
import { gyg, viator, booking } from './config.mjs';
import { TRIP_CONTENT } from './content-trips.mjs';

export { TRIP_CONTENT };

const link = (t) => (t.platform === 'gyg' ? gyg(t.url) : t.platform === 'viator' ? viator(t.url) : t.platform === 'booking' ? booking(t.url) : t.url);
const aff = (t) => (['gyg', 'viator', 'booking'].includes(t.platform) ? 'sponsored noopener' : 'noopener');

export function tripsIndexPage({ trips, results, now }) {
  const body = `
<section class="wrap section page-head">
  <nav class="crumbs small" aria-label="Breadcrumb"><a href="${href('/')}">Home</a> › Trips</nav>
  <h1>Aurora trips: where a quiet night is enough</h1>
  <p class="lead">Further south you wait for a storm. Under the auroral oval, any clear, dark night in season can show the lights. These guides cover when to go, how to get there, what tours cost and where to sleep, with tonight's live verdict for each place. Choosing between countries first? See <a href="${href('/guides/best-country-to-see-northern-lights/')}">the best country to see the northern lights</a>, compared on odds and darkness.</p>
</section>
<section class="wrap section">
  <ul class="trip-grid">${trips.map((g) => {
    const tc = TRIP_CONTENT[g.slug]; const r = results.get(tc.mainCity)?.tonight; const v = VERDICT[r?.verdict ?? 'no'];
    return `<li><a class="trip-tile" href="${href(`/trips/${g.slug}/`)}"><span class="pill ${v.cls} pill-s">Tonight ${v.word}</span><b>${esc(g.short)}</b><span class="muted">${esc(g.dek)}</span></a></li>`;
  }).join('')}</ul>
</section>
<div class="wrap">${appCard('trips')}</div>`;
  return layout({
    title: 'Best Places to See the Northern Lights: Trip Guides',
    description: 'Where to see the northern lights: Tromsø, Abisko, Finnish Lapland, Iceland, Fairbanks and Yellowknife, with when to go, tour prices, where to stay and a live verdict for tonight.',
    path: '/trips/', built: now, body, jsonld: [breadcrumbs([['Home', '/'], ['Trips', '/trips/']])],
  });
}

export function tripPage({ g, cities, results, now, guides = [] }) {
  const tripGuides = guides.filter((x) => typeof x.cities === 'function' && cities.some((c) => g.cities.includes(c.slug) && x.cities(c)));
  const tc = TRIP_CONTENT[g.slug];
  const c = cities.find((x) => x.slug === tc.mainCity);
  const n = results.get(c.slug); const t = n.tonight; const v = VERDICT[t.verdict];
  const nights = [t, ...n.later].map((x, i) => { const vv = VERDICT[x.verdict]; return `<li class="night ${vv.cls}"><span class="night-d">${i === 0 ? 'Tonight' : esc(dayName(x.hours[0]?.start ?? now, c.tz).split(',')[0])}</span><span class="night-v">${vv.shape} ${vv.word}</span><span class="night-s">${x.best ? `${pct(x.best.chance)} at ${esc(clock(x.best.start, c.tz))}` : 'no darkness'}</span></li>`; }).join('');
  const tours = tc.tours.map((x) => `<tr><td><a href="${esc(link(x))}" rel="${aff(x)}" target="_blank">${esc(x.name)}</a>${x.note ? `<div class="small muted">${esc(x.note)}</div>` : ''}</td><td>${esc(x.type)}</td><td class="num">${esc(x.price)}</td><td class="small muted">${esc(x.via)}</td></tr>`).join('');
  const stays = (tc.stays ?? []).map((x) => `<li><a href="${esc(link(x))}" rel="${aff(x)}" target="_blank"><b>${esc(x.name)}</b></a><span class="muted small">${esc(x.kind)}</span>${x.price ? `<span class="small">${esc(x.price)}</span>` : ''}${x.note ? `<span class="small muted">${esc(x.note)}</span>` : ''}</li>`).join('');
  const body = `
<section class="hero hero-trip">
  <div class="sky" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="wrap hero-in">
    <nav class="crumbs small" aria-label="Breadcrumb"><a href="${href('/')}">Home</a> › <a href="${href('/trips/')}">Trips</a> › ${esc(g.short)}</nav>
    <h1>${esc(tc.h1)}</h1>
    <p class="lead">${esc(tc.lede)}</p>
    <div class="live-strip">
      <a class="live-v" href="${href(c.path)}"><span class="pill ${v.cls}">${v.shape} ${v.word}</span><span>Tonight in ${esc(c.name)}${t.best ? `: ${pct(t.best.chance)} at ${esc(clock(t.best.start, c.tz))} ${esc(tzAbbr(now, c.tz))}` : ''}</span></a>
      <ol class="nights nights-s">${nights}</ol>
    </div>
  </div>
</section>
<section class="wrap section">
  <dl class="glance">${tc.glance.map(([k, val]) => `<div><dt>${esc(k)}</dt><dd>${esc(val)}</dd></div>`).join('')}</dl>
</section>
<section class="wrap section prose">
  ${tc.sections.map((s) => `<h2>${esc(s.h)}</h2>${s.html}`).join('\n')}
  <h2>How dark it gets in ${esc(c.name)}</h2>
  ${darkChart(c)}
</section>
<section class="wrap section" id="tours">
  <h2>Aurora tours from ${esc(tc.base)}: what they cost</h2>
  <p class="muted small">Prices per adult as listed on ${esc(tc.toursChecked)}; they change with the season and the exchange rate. Book a tour with free cancellation and check our verdict the afternoon before.</p>
  <div class="tablewrap"><table class="tours"><thead><tr><th>Tour</th><th>Type</th><th class="num">From</th><th>Listed on</th></tr></thead><tbody>${tours}</tbody></table></div>
</section>
${stays ? `<section class="wrap section"><h2>Where to stay for the aurora</h2><ul class="stays">${stays}</ul></section>` : ''}
${adSlot(`trip-${g.slug}`)}
<div class="wrap">${appCard(`trip-${g.slug}`, { place: g.short, northern: true })}</div>
${tripGuides.length ? `<section class="wrap section"><h2 class="h3">Guides for this trip</h2><ul class="chips">${tripGuides.map((x) => `<li><a href="${href(x.path)}">${esc(x.nav)}</a></li>`).join('')}</ul></section>` : ''}
<section class="wrap section prose">
  <h2>Tips for ${esc(g.short)}</h2>
  <ul>${tc.tips.map((x) => `<li>${x}</li>`).join('')}</ul>
</section>
<section class="wrap section faq">
  <h2>Questions</h2>
  ${tc.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}
</section>
<section class="wrap section small muted sources"><h2 class="h3">Sources</h2><ul>${tc.sources.map(([l, u]) => `<li><a href="${esc(u)}" rel="noopener">${esc(l)}</a></li>`).join('')}</ul><p>Some tour and hotel links are affiliate links: we may earn a commission at no extra cost to you.</p></section>`;
  return layout({
    title: tc.title, description: tc.description, path: `/trips/${g.slug}/`, built: now, body, ogType: 'article',
    jsonld: [
      breadcrumbs([['Home', '/'], ['Trips', '/trips/'], [g.short, `/trips/${g.slug}/`]]),
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: tc.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    ],
  });
}
