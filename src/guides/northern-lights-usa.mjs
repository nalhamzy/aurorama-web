// Target: "northern lights usa" / "northern lights in the us". Volume NOT pulled in the 2026-12-10 Keyword Planner
// round (ops/growth/aurorama-web-seo/keyword-map.md: "check volume first"); the state sections cover keywords that
// were pulled: "northern lights idaho" (1K–10K), "northern lights north dakota" / "vermont" (100–1K each).
// SERP 2026-12-10: Time Out, AARP, Fodor’s, AFAR, Yahoo/AOL listicles of "8 places". None gives a per-city Kp or a
// live answer. Ours: every US city in our data, grouped by state and sorted by the Kp it needs, with tonight’s
// verdict, links to each state guide that exists, and computed Kp for one dark spot in eight states without a guide.
import { existsSync } from 'node:fs';
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor, kpOdds, slugify } from '../geo.mjs';

const HOUR = 3600e3;
const US = (c) => c.country === 'United States';
// A state guide is linked only if its file exists, so new state guides get linked without editing this page.
const stateGuide = (region) => {
  const slug = `northern-lights-${slugify(region)}`;
  return existsSync(new URL(`./${slug}.mjs`, import.meta.url)) ? `/guides/${slug}/` : null;
};

// Every state, alphabetical; the State guides section links the ones that have a guide file.
const ALL_STATES = ['Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming'];

// One dark spot in each state without its own guide. [key, state, name, lat, lon]
const SPOTS = [
  ['nd', 'North Dakota', 'Theodore Roosevelt National Park, North Unit', 47.59, -103.39],
  ['nh', 'New Hampshire', 'Coleman State Park, Stewartstown', 44.935, -71.35],
  ['vt', 'Vermont', 'Island Pond, Northeast Kingdom', 44.81, -71.88],
  ['sd', 'South Dakota', 'Badlands National Park', 43.86, -102.34],
  ['ne', 'Nebraska', 'Merritt Reservoir, near Valentine', 42.63, -100.88],
  ['ia', 'Iowa', 'Whiterock Conservancy, Coon Rapids', 41.87, -94.68],
  ['id', 'Idaho', 'Central Idaho Dark Sky Reserve, Stanley', 44.22, -114.94],
  ['il', 'Illinois', 'Middle Fork River Forest Preserve', 40.33, -87.79],
].map(([key, state, name, lat, lon]) => ({ key, state, name, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }))
  .sort((a, b) => a.kp - b.kp);
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const city = (k, slug) => k.cities.find((c) => c.slug === slug)?.kpNeeded;

export default {
  slug: 'northern-lights-usa',
  kind: 'where',
  published: '2026-12-10',
  nav: 'Northern lights in the USA',
  dek: 'Tonight’s verdict for every US city we cover, grouped by state and sorted by the Kp each needs, plus dark spots in eight more states.',
  title: 'Northern Lights in the USA: Tonight, State by State',
  description: 'Where can you see the northern lights in the US tonight? Live verdicts for US cities by state, the Kp each needs, and how far south each storm reaches.',
  h1: 'Northern lights in the USA: tonight, state by state',
  lede: 'You can see the northern lights in the US on most clear, dark nights in interior Alaska, and in the lower 48 states whenever a geomagnetic storm pushes the aurora south. How strong a storm you need depends on where you are: the northern Plains and the Upper Midwest need much less than Texas or Florida. Below is tonight’s verdict for every US city we cover, grouped by state and updated every hour from NOAA data and the cloud forecast, with the Kp each one needs.',
  cities: US,
  live: (k) => {
    const all = k.by(US);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const on = all.filter((c) => (k.results.get(c.slug)?.tonight.verdict ?? 'no') !== 'no').sort((a, b) => a.kpNeeded - b.kpNeeded);
    const reach = all.filter((c) => c.kpNeeded <= peak);
    const summary = `${on.length ? `Tonight ${on.length} of the ${all.length} US cities below ${on.length > 1 ? 'are' : 'is'} on GO or MAYBE: ${on.slice(0, 8).map((c) => `<a href="${k.href(c.path)}">${k.esc(`${c.name}, ${c.region}`)}</a>`).join(', ')}${on.length > 8 ? ' and more' : ''}.` : `Tonight none of the ${all.length} US cities below is on GO or MAYBE.`} The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}, enough by our model for ${reach.length} of them if the sky is clear and dark.`;
    const states = new Map();
    for (const c of all) { if (!states.has(c.region)) states.set(c.region, []); states.get(c.region).push(c); }
    const groups = [...states.entries()].map(([st, list]) => [st, list.sort((a, b) => a.kpNeeded - b.kpNeeded)]).sort((a, b) => a[1][0].kpNeeded - b[1][0].kpNeeded);
    const rows = groups.map(([st, list]) => {
      const g = stateGuide(st);
      const head = `<tr><th colspan="4" style="text-align:left">${k.esc(st)}${g ? ` · <a href="${k.href(g)}">${k.esc(st)} guide</a>` : ''}</th></tr>`;
      return head + list.map((c) => {
        const v = k.VERDICT[k.results.get(c.slug)?.tonight.verdict ?? 'no'];
        return `<tr><td><a href="${k.href(c.path)}">${k.esc(c.name)}</a></td><td><span class="pill ${v.cls} pill-s">${v.shape} ${v.word}</span></td><td class="num">${k.fmtKp(c.kpNeeded)}</td><td class="small">${k.esc(kpOdds(c.kpNeeded).short)}</td></tr>`;
      }).join('');
    }).join('');
    const spotRows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.state)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>
<div class="tablewrap"><table class="kptable"><thead><tr><th>City</th><th>Tonight</th><th class="num">Kp needed</th><th>How often</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Updated ${k.esc(new Date(k.now).toUTCString().slice(17, 22))} UTC. States are ordered by their easiest city. Verdicts come from NOAA’s aurora model and the local cloud forecast; Kp needed comes from each city’s geomagnetic latitude (<a href="${k.href('/about/#kp-needed')}">how it is worked out</a>), and "how often" from NOAA’s storm counts.</p>
<h2 class="h3">Dark spots in states without their own guide</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${spotRows}</tbody></table></div>
<p class="small muted">"In reach" compares each spot’s Kp needed with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How far south the aurora reaches in the US', html: `<p>NOAA’s geomagnetic storm scale names US states for each level. In a <b>G1</b> (minor) storm the aurora is “commonly visible at high latitudes (northern Michigan and Maine)”; <b>G2</b>: seen as low as New York and Idaho; <b>G3</b>: Illinois and Oregon; <b>G4</b>: Alabama and northern California; <b>G5</b>: Florida and southern Texas. NOAA counts about 900 G1 days, 360 G2 days, 130 G3 days, 60 G4 days and 4 G5 days in an average 11-year solar cycle, which is why the "how often" column above gets rarer as you go south.</p><p>The G5 storm of 10–11 May 2024 was the strongest in over two decades; NASA’s satellite view caught the aurora as a bright strip across parts of Montana, Wyoming, the Dakotas, Minnesota, Wisconsin, Iowa and Michigan. Storms cluster around solar maximum, and the years just after it still bring many. Watch the <a href="/kp-index/">live Kp index</a>; a Kp of 5 is a G1 storm, 9 is G5.</p>` },
    { h: 'Alaska and the lower 48', html: `<p>Alaska is the only part of the US under the auroral oval. <a href="/northern-lights/fairbanks-alaska/">Fairbanks</a> needs Kp ${k.fmtKp(city(k, 'fairbanks-alaska') ?? 0)} by our model and <a href="/northern-lights/anchorage-alaska/">Anchorage</a> about ${k.fmtKp(city(k, 'anchorage-alaska') ?? 1)}, so from late August to April the question there is cloud and darkness, not storms. In the lower 48 the easiest cities are in the northern Plains and the Upper Midwest: Duluth and Fargo need about Kp ${k.fmtKp(city(k, 'duluth-minnesota') ?? 4)}, Seattle about ${k.fmtKp(city(k, 'seattle-washington') ?? 5.5)}, while New York City needs ${k.fmtKp(city(k, 'new-york-new-york') ?? 8)} and Miami more than the scale goes. The geomagnetic pole sits on the Canadian side of the Arctic, which is why the aurora reaches further south over North America than over Europe at the same latitude.</p>` },
    { h: 'States without their own guide', html: `<ul><li><b>North Dakota</b> (about Kp ${k.fmtKp(kpOf('nd'))} at Theodore Roosevelt National Park; Fargo ${k.fmtKp(city(k, 'fargo-north-dakota') ?? kpOf('nd'))}): with Minnesota and Michigan’s Upper Peninsula, among the easiest places in the lower 48 by our model. The park says it is over 30 miles from the nearest large city, that you can drive up to viewing areas on plateaus, and that the northern lights may occasionally be visible; it also notes lights from oil and gas development around the park.</li><li><b>New Hampshire and Vermont</b> (Kp ${k.fmtKp(kpOf('nh'))} at <a href="https://www.nhstateparks.org/find-parks-trails/coleman-state-park" rel="noopener">Coleman State Park</a>, on Little Diamond Pond about 12 miles east of Colebrook; ${k.fmtKp(kpOf('vt'))} around Island Pond in Vermont’s Northeast Kingdom; <a href="/northern-lights/burlington-vermont/">Burlington</a> ${k.fmtKp(city(k, 'burlington-vermont') ?? kpOf('vt'))}): the far north of both states, along the Canadian border, needs the least activity in either state by our model.</li><li><b>South Dakota</b> (Kp ${k.fmtKp(kpOf('sd'))} at Badlands National Park; Sioux Falls ${k.fmtKp(city(k, 'sioux-falls-south-dakota') ?? kpOf('sd'))}): Badlands was certified an International Dark Sky Park in July 2026.</li><li><b>Nebraska</b> (Kp ${k.fmtKp(kpOf('ne'))} at Merritt Reservoir; Omaha ${k.fmtKp(city(k, 'omaha-nebraska') ?? kpOf('ne'))}): Merritt Reservoir in the Sandhills of Cherry County became the state’s first International Dark Sky Park in 2022, according to <a href="https://visitnebraska.com/press-releases/merritt-reservoir-designated-international-dark-sky-place" rel="noopener">Nebraska Tourism</a>.</li><li><b>Iowa</b> (Kp ${k.fmtKp(kpOf('ia'))} at Whiterock Conservancy; Des Moines ${k.fmtKp(city(k, 'des-moines-iowa') ?? kpOf('ia'))}): <a href="https://traveliowa.com/5-places-to-stargaze-in-iowa" rel="noopener">Travel Iowa</a> lists Whiterock Conservancy near Coon Rapids, which keeps light pollution to a minimum, and Preparation Canyon State Park in the Loess Hills.</li><li><b>Idaho</b> (Kp ${k.fmtKp(kpOf('id'))} at Stanley; Boise ${k.fmtKp(city(k, 'boise-idaho') ?? kpOf('id'))}): the <a href="https://stanleycc.org/blog/posts/central-idaho-dark-sky-reserve/" rel="noopener">Central Idaho Dark Sky Reserve</a> around Stanley, Ketchum and Sun Valley became the first International Dark Sky Reserve in the US in December 2017. The Panhandle, further north, needs less.</li><li><b>Illinois</b> (Kp ${k.fmtKp(kpOf('il'))} at Middle Fork River Forest Preserve; Chicago ${k.fmtKp(city(k, 'chicago-illinois') ?? kpOf('il'))}): <a href="https://www.enjoyillinois.com/plan-your-trip/travel-inspiration/where-the-stars-always-shine" rel="noopener">Enjoy Illinois</a> calls Middle Fork the state’s only International Dark Sky Park, about two hours from Chicago, with an area open all night for stargazing.</li></ul>` },
    { h: 'State guides', html: `<p>We have a full guide, with live verdicts and computed Kp for named viewing spots, for these states: ${ALL_STATES.map((s) => [s, stateGuide(s)]).filter(([, g]) => g).map(([s, g]) => `<a href="${k.href(g)}">${k.esc(s)}</a>`).join(', ')}. For neighbouring Canada, which sits closer to the oval, see <a href="/guides/northern-lights-canada/">northern lights in Canada</a>.</p>` },
    { h: 'How to see it from the lower 48', html: `<p>Away from Alaska the aurora usually sits low in the north, so pick a spot with an open northern horizon (a lake shore, a hilltop, a prairie road) away from town lights. When the Kp forecast reaches the number your city needs, check the cloud forecast and go out after dark; displays often peak between about 10 pm and 2 am, but in a big storm they can come any time it is dark. Point a phone north on night mode: the camera often shows red and pink that the eye sees as a faint grey glow. Our <a href="/camera-settings/">camera settings calculator</a> gives exposures, and the <a href="/app/">Aurorama app</a> sends an alert when your own location turns GO.</p>` },
  ],
  faq: (k) => [
    ['Where can you see the northern lights in the US?', `Most often in interior Alaska, where Fairbanks sits under the auroral oval. In the lower 48, the northern tier sees it most: North Dakota, Minnesota (Duluth needs about Kp ${k.fmtKp(city(k, 'duluth-minnesota') ?? 4)}), Michigan’s Upper Peninsula, Montana, Washington and northern Maine. Further south it takes a strong or severe storm.`],
    ['Can you see the northern lights in the US tonight?', 'The table at the top of this page answers that for every US city we cover, updated every hour from NOAA’s aurora model and the local cloud forecast.'],
    ['How far south can the northern lights be seen in the US?', 'NOAA says aurora has been seen as low as Florida and southern Texas in extreme (G5) storms, which come on about 4 days per 11-year solar cycle. In the G5 storm of 10–11 May 2024, NASA’s satellite view showed it over parts of Montana, Wyoming, the Dakotas, Minnesota, Wisconsin, Iowa and Michigan.'],
    ['What Kp is needed to see the northern lights in the northern US?', `It depends on the place. By our model Fargo needs about Kp ${k.fmtKp(city(k, 'fargo-north-dakota') ?? 4)}, Minneapolis ${k.fmtKp(city(k, 'minneapolis-minnesota') ?? 5)}, Seattle ${k.fmtKp(city(k, 'seattle-washington') ?? 5.5)}, Chicago ${k.fmtKp(city(k, 'chicago-illinois') ?? 6.5)} and New York City ${k.fmtKp(city(k, 'new-york-new-york') ?? 8)}.`],
    ['What is the best month to see the northern lights in the US?', 'In Alaska, late August to April, when nights are dark. In the lower 48, storms can come in any month, but nights are longer from autumn to spring and storms tend to be a little more common around the March and September equinoxes.'],
  ],
  sources: [
    ['NOAA SWPC: space weather scales (G1–G5, how far south)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['NOAA SWPC: aurora 30-minute forecast', 'https://www.swpc.noaa.gov/products/aurora-30-minute-forecast'],
    ['NASA Earth Observatory: historic geomagnetic storm, May 2024', 'https://science.nasa.gov/earth/earth-observatory/historic-geomagnetic-storm-dazzles-152815'],
    ['NPS: Theodore Roosevelt National Park, lightscape and night sky', 'https://www.nps.gov/thro/learn/nature/lightscape.htm'],
    ['NPS: Badlands National Park certified as an International Dark Sky Park', 'https://www.nps.gov/badl/learn/news/badlands-national-park-achieves-dark-sky-park-certification.htm'],
  ],
  related: ['northern-lights-alaska', 'northern-lights-minnesota', 'northern-lights-michigan'],
};
