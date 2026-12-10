// Guides: hand-written articles, each with a live block fed by the hourly build.
// One file per guide in src/guides/<slug>.mjs (default export). The build picks up every file in that folder.
import { readdirSync } from 'node:fs';
import { layout, esc, href, abs, VERDICT, appCard, adSlot, breadcrumbs, pct, polarMap } from './html.mjs';
import { clock, tzAbbr } from './geo.mjs';
import { kpChart } from './page-home.mjs';
import { SITE } from './config.mjs';

const fmtKp = (k) => (k <= 0 ? '0' : String(Math.ceil(k * 2) / 2).replace(/^0.5$/, '½').replace('.5', '½'));

export async function loadGuides() {
  const dir = new URL('./guides/', import.meta.url);
  const files = readdirSync(dir).filter((f) => f.endsWith('.mjs')).sort();
  const out = [];
  for (const f of files) {
    const g = (await import(new URL(f, dir))).default;
    if (!g?.slug || `${g.slug}.mjs` !== f) throw new Error(`guide ${f}: slug must match the file name`);
    for (const k of ['title', 'description', 'h1', 'lede', 'published', 'sections', 'faq', 'sources', 'nav', 'dek']) {
      if (!g[k]) throw new Error(`guide ${f}: missing ${k}`);
    }
    // House SEO rules (ops/growth/aurorama-web/AGENT_BRIEF.md in the studio repo): title <= 60, meta description <= 155.
    if (g.title.length > 60) throw new Error(`guide ${f}: title is ${g.title.length} chars, max 60`);
    if (g.description.length > 155) throw new Error(`guide ${f}: description is ${g.description.length} chars, max 155`);
    out.push({ ...g, path: `/guides/${g.slug}/`, updated: g.updated ?? g.published });
  }
  return out.sort((a, b) => b.published.localeCompare(a.published) || a.slug.localeCompare(b.slug));
}

/** Live table of cities: tonight's verdict, best hour, Kp needed. Used inside guides. */
export function cityBoard(list, { results, now }) {
  const oneTz = new Set(list.map((c) => tzAbbr(now, c.tz))).size === 1;
  const rows = list.map((c) => {
    const t = results.get(c.slug)?.tonight; const v = VERDICT[t?.verdict ?? 'no'];
    return `<tr><td><a href="${href(c.path)}">${esc(c.region && c.country === 'United States' ? `${c.name}, ${c.region}` : c.name)}</a></td><td><span class="pill ${v.cls} pill-s">${v.shape} ${v.word}</span></td><td class="num">${t?.best && t.best.chance >= 0.01 ? `${pct(t.best.chance)} at ${esc(clock(t.best.start, c.tz))}${oneTz ? '' : ` <span class="muted small">${esc(tzAbbr(now, c.tz))}</span>`}` : '<span class="muted">none</span>'}</td><td class="num">${fmtKp(c.kpNeeded)}</td></tr>`;
  }).join('');
  const tz = oneTz && list[0] ? tzAbbr(now, list[0].tz) : 'local time';
  return `<div class="tablewrap"><table class="kptable"><thead><tr><th>Place</th><th>Tonight</th><th class="num">Best chance (${esc(tz)})</th><th class="num">Kp needed</th></tr></thead><tbody>${rows}</tbody></table></div>
  <p class="small muted">Updated ${esc(new Date(now).toUTCString().slice(17, 22))} UTC. Verdicts come from NOAA's aurora model and the local cloud forecast; tap a place for the hour-by-hour chart.</p>`;
}

/** Helpers handed to every guide's live() and sections(). */
const kit = (ctx) => ({ ...ctx, esc, href, pct, fmtKp, VERDICT, kpChart, polarMap, clock, tzAbbr, cityBoard: (list) => cityBoard(list, ctx), by: (fn) => ctx.cities.filter(fn) });

export function guidePage({ g, guides, ctx }) {
  const k = kit(ctx);
  const sections = typeof g.sections === 'function' ? g.sections(k) : g.sections;
  const faq = typeof g.faq === 'function' ? g.faq(k) : g.faq;
  const live = g.live ? g.live(k) : '';
  const related = (g.related ?? []).map((s) => guides.find((x) => x.slug === s)).filter(Boolean);
  const more = guides.filter((x) => x !== g && !related.includes(x)).slice(0, Math.max(0, 4 - related.length));
  const links = [...related, ...more];
  const pub = new Date(`${g.published}T08:00:00Z`), upd = new Date(`${g.updated}T08:00:00Z`);
  const dateLine = g.updated !== g.published ? `Updated ${fmtDate(upd)}` : `Published ${fmtDate(pub)}`;
  const body = `
<section class="wrap section page-head">
  <nav class="crumbs small" aria-label="Breadcrumb"><a href="${href('/')}">Home</a> › <a href="${href('/guides/')}">Guides</a> › ${esc(g.nav)}</nav>
  <h1>${esc(g.h1)}</h1>
  <p class="lead">${esc(g.lede)}</p>
  <p class="small muted">By the <a href="${href('/about/')}">Aurorama team</a> · ${esc(dateLine)} · live data from NOAA SWPC and MET Norway</p>
</section>
${live ? `<section class="wrap section">${live}</section>` : ''}
<section class="wrap section prose">
  ${sections.slice(0, 2).map((s) => `<h2${s.id ? ` id="${esc(s.id)}"` : ''}>${esc(s.h)}</h2>${s.html}`).join('\n')}
</section>
<div class="wrap">${appCard(`guide-${g.slug}`.slice(0, 40), { northern: g.south ? false : true })}</div>
<section class="wrap section prose">
  ${sections.slice(2).map((s) => `<h2${s.id ? ` id="${esc(s.id)}"` : ''}>${esc(s.h)}</h2>${s.html}`).join('\n')}
</section>
${adSlot(`guide-${g.slug}`)}
<section class="wrap section faq">
  <h2>Questions</h2>
  ${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}
</section>
${links.length ? `<section class="wrap section"><h2 class="h3">More guides</h2><ul class="trip-grid">${links.map((x) => `<li><a class="trip-tile" href="${href(x.path)}"><b>${esc(x.nav)}</b><span class="muted">${esc(x.dek)}</span></a></li>`).join('')}</ul></section>` : ''}
<section class="wrap section small muted sources"><h2 class="h3">Sources</h2><ul>${g.sources.map(([l, u]) => `<li><a href="${esc(u)}" rel="noopener">${esc(l)}</a></li>`).join('')}</ul></section>`;
  return layout({
    title: g.title, description: g.description, path: g.path, built: ctx.now, body, ogType: 'article',
    jsonld: [
      breadcrumbs([['Home', '/'], ['Guides', '/guides/'], [g.nav, g.path]]),
      {
        '@context': 'https://schema.org', '@type': 'Article', headline: g.h1, description: g.description,
        datePublished: pub.toISOString(), dateModified: upd.toISOString(), mainEntityOfPage: abs(g.path),
        image: abs('/assets/og.png'),
        author: { '@type': 'Organization', name: SITE.name, url: abs('/about/') },
        publisher: { '@type': 'Organization', name: SITE.name, logo: { '@type': 'ImageObject', url: abs('/assets/icon.png') } },
      },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    ],
  });
}

export function guidesIndexPage({ guides, now }) {
  const body = `
<section class="wrap section page-head">
  <nav class="crumbs small" aria-label="Breadcrumb"><a href="${href('/')}">Home</a> › Guides</nav>
  <h1>Aurora guides</h1>
  <p class="lead">Plain answers about the northern and southern lights: where and when to look, what the space-weather numbers mean, and how to photograph it. Every guide carries live data from the same hourly forecast as the city pages.</p>
</section>
${GROUPS.map(([kind, h]) => {
    const list = guides.filter((g) => guideKind(g) === kind);
    return list.length ? `<section class="wrap section"><h2>${esc(h)}</h2>
  <ul class="trip-grid">${list.map((g) => `<li><a class="trip-tile" href="${href(g.path)}"><b>${esc(g.nav)}</b><span class="muted">${esc(g.dek)}</span></a></li>`).join('')}</ul>
</section>` : '';
  }).join('')}
<div class="wrap">${appCard('guides')}</div>`;
  return layout({
    title: 'Aurora Guides: Northern Lights, Southern Lights, Storms',
    description: 'Guides to the northern and southern lights: where to see them tonight, what geomagnetic storms and the Kp index mean, and how to photograph the aurora, with live data updated every hour.',
    path: '/guides/', built: now, body,
    jsonld: [
      breadcrumbs([['Home', '/'], ['Guides', '/guides/']]),
      { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Aurora guides', itemListElement: guides.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(g.path), name: g.nav })) },
    ],
  });
}

// Guides index sections. A guide sets `kind` ('where' | 'live' | 'learn'); without it, a guide
// tied to cities is 'where' and the rest are 'learn'.
const GROUPS = [['where', 'Where to see it'], ['live', 'Live maps and space weather'], ['learn', 'Understand it and plan a night out']];
export const guideKind = (g) => g.kind ?? (typeof g.cities === 'function' ? 'where' : 'learn');

/** Guides that a city page should link to. */
// Regional guides that match the city first, then the live guides and the how-to guide that help anywhere.
const EVERYWHERE = new Set(['how-to-see-the-northern-lights']);
export const guidesFor = (c, guides) => [
  ...guides.filter((g) => typeof g.cities === 'function' && g.cities(c)),
  ...guides.filter((g) => typeof g.cities !== 'function' && (guideKind(g) === 'live' || (c.north && EVERYWHERE.has(g.slug)))),
];

function fmtDate(d) {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}
