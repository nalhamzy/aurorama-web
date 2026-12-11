// Target: "northern lights australia" (Keyword Planner worldwide 10K–100K, low; KP pull 2026-12-10) and
// "aurora australis tasmania" (1K–10K) moved to its own guide on 2026-12-12 (aurora-australis-tasmania). People search "northern lights" but Australia sees the southern lights;
// the page answers that in the first lines. The general southern-lights guide targets "aurora australis";
// this one is Australia's own: per-spot Kp from the model, BoM alerts, Tasmanian and mainland spots.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const AU = (c) => c.country === 'Australia';
const SPOTS = [
  ['Cockle Creek (far south Tasmania)', -43.58, 146.9, 'The end of Australia’s southernmost road.'],
  ['South Bruny Island (Tasmania)', -43.49, 147.25, 'Dark, south-facing beaches and the Cape Bruny lighthouse.'],
  ['kunanyi / Mount Wellington (Hobart)', -42.9, 147.24, 'Above the city lights, 20 minutes from Hobart.'],
  ['Cradle Mountain (Tasmania)', -41.65, 145.95, 'Alpine lake foregrounds; often cloudy.'],
  ['Bay of Fires (Tasmania)', -41.2, 148.3, 'North-east coast; look south along the beach.'],
  ['Wilsons Promontory (Victoria)', -39.04, 146.32, 'Mainland Australia’s southernmost point.'],
  ['Cape Otway (Victoria)', -38.86, 143.51, 'Great Ocean Road, south over open sea.'],
  ['Mornington Peninsula (Victoria)', -38.49, 144.88, 'The easy escape from Melbourne’s glow.'],
  ['Kangaroo Island (South Australia)', -35.83, 137.25, 'Dark south coast; needs a big storm.'],
  ['Albany (Western Australia)', -35.02, 117.88, 'WA’s south coast; needs a big storm.'],
].map(([name, lat, lon, note]) => ({ name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));

export default {
  slug: 'northern-lights-australia',
  published: '2026-12-10',
  south: true,
  nav: 'Southern lights in Australia',
  dek: 'Australia sees the southern lights, not the northern: tonight’s verdicts, the Kp each spot needs, and where to go.',
  title: 'Northern Lights Australia? Southern Lights Forecast Tonight',
  description: 'Can you see the northern lights in Australia? No, but you can see the southern lights: tonight’s verdicts for 8 cities and the Kp each spot needs.',
  h1: 'Northern lights in Australia: it’s the southern lights you can see',
  lede: 'You cannot see the northern lights from Australia, but you can see their twin, the southern lights or aurora australis. Tasmania sees them several times a year, and strong geomagnetic storms bring them to Victoria, South Australia and south-west Western Australia. Here is tonight’s answer for eight Australian cities, updated every hour from NOAA data and the cloud forecast, and the Kp each viewing spot needs.',
  cities: AU,
  live: (k) => {
    const list = k.by(AU).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}: enough for ${reach.length} of the ${SPOTS.length} spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even the far south of Tasmania needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is unlikely anywhere in Australia.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Australia’s best viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed comes from each spot’s geomagnetic latitude, with the same model as our city pages: the Kp at which the aurora should show low on the southern horizon. "In reach" compares it with NOAA’s highest Kp for the next 24 hours; cloud and moonlight can still spoil it.</p>
<figure class="mapfig">${k.polarMap({ rays: k.raysSouth, north: false, rot: 160, dots: list.map((c) => ({ ...c, cls: k.results.get(c.slug)?.tonight.verdict ?? 'no', label: c.place, href: k.href(c.path) })), title: 'The southern aurora oval now' })}<figcaption class="small muted">The southern auroral oval from NOAA’s latest OVATION model, seen from above the South Pole, with tonight’s verdicts.</figcaption></figure>`;
  },
  sections: [
    { h: 'Why Australia sees the southern lights', html: `<p>The aurora forms two rings, one around each magnetic pole. The northern ring gives the northern lights over Scandinavia, Alaska and Canada; the southern ring gives the aurora australis, mostly over Antarctica and the Southern Ocean. Australia is too far from the southern ring to see it on ordinary nights. When a geomagnetic storm expands the ring north, Tasmania sees it first, then Victoria and the southern coasts of South Australia and Western Australia. In Australia you always look <b>south</b>.</p>` },
    { h: 'How often, and what Kp each place needs', html: `<p>From the model behind this page: the far south of Tasmania needs about Kp 5, <a href="/southern-lights/hobart-australia/">Hobart</a> about 5 and <a href="/southern-lights/launceston-australia/">Launceston</a> about 6, which are minor to moderate storms that come a number of times a year near the top of the solar cycle. <a href="/southern-lights/melbourne-australia/">Melbourne</a> and the Victorian coast need about Kp 7½ to 8, and Adelaide, Canberra, Perth and Sydney 9 or more: only the strongest storms, like 10–11 May 2024, when the aurora was photographed across southern Australia. Brisbane is out of reach in all but historic events. The live storm level is on <a href="/guides/geomagnetic-storm-today/">geomagnetic storm today</a>.</p>` },
    { h: 'Where to watch in Tasmania', html: `<ul><li><b>South Bruny Island and Cockle Creek:</b> the darkest, most southerly places you can drive to, facing open ocean to the south.</li><li><b>kunanyi / Mount Wellington:</b> above Hobart’s lights; the summit road can close for snow and ice in winter.</li><li><b>Hobart foreshore spots</b> such as Tinderbox and Howrah beaches: quick to reach during a sudden display, with some city glow.</li><li><b>Cradle Mountain and the central highlands:</b> beautiful foregrounds, but cloud is common.</li></ul><p>The key is a clear, low view to the south: a beach, a headland or a hilltop with no city behind it in that direction. Nine Tasmanian spots with the Kp each needs, Hobart’s cloud record and the dark hours by season are in <a href="/guides/aurora-australis-tasmania/">aurora australis in Tasmania</a>.</p>` },
    { h: 'Where to watch on the mainland', html: `<p>In Victoria, head south of Melbourne’s glow: the Mornington Peninsula, Phillip Island, Wilsons Promontory, or Cape Otway on the Great Ocean Road. In South Australia, the south coasts of the Fleurieu Peninsula and Kangaroo Island; in Western Australia, the south coast around Albany. On the mainland the aurora is usually a red or pink glow low on the southern horizon that a phone camera picks up better than the eye; our <a href="/camera-settings/">camera settings calculator</a> gives the exposure.</p>` },
    { h: 'When to look, and Australian alerts', html: `<p>The aurora australis can appear in any month, but the long nights from about March to September give far more dark hours, and storms are a little more common around the March and September equinoxes. Look from full dark until about 2 am, and away from a bright moon. The Bureau of Meteorology’s Australian Space Weather Forecasting Centre issues <b>Aurora Watches</b> up to 48 hours ahead when a CME or coronal hole is likely to hit, and <b>Aurora Alerts</b> while activity is under way. Neither checks the cloud over your spot; the verdicts above do, and the <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO.</p>` },
  ],
  faq: [
    ['Can you see the northern lights in Australia?', 'No. The northern lights are only visible from the northern hemisphere. From Australia you can see the southern lights (aurora australis), best from Tasmania and the southern coasts during geomagnetic storms.'],
    ['Where is the best place to see the aurora in Australia?', 'Southern Tasmania: South Bruny Island, Cockle Creek and the hills around Hobart. On the mainland, Wilsons Promontory, the Mornington Peninsula and Cape Otway in Victoria are the best bets during strong storms.'],
    ['What Kp do you need to see the aurora in Tasmania?', 'About Kp 5 in Hobart and the far south of Tasmania, and about 6 in Launceston and the north-east. Melbourne needs about Kp 7½ to 8, and Adelaide, Perth and Sydney 9 or more.'],
    ['When is aurora season in Australia?', 'The aurora can happen in any month, but March to September has the longest, darkest nights, and storms are slightly more common around the equinoxes in March and September.'],
    ['Which way should I look?', 'South. From Australia the aurora australis appears low on the southern horizon, so pick a spot with a clear view south and no city lights in that direction.'],
  ],
  sources: [
    ['Bureau of Meteorology: Space Weather Services, aurora', 'https://www.sws.bom.gov.au/Aurora'],
    ['NOAA SWPC: aurora 30-minute forecast', 'https://www.swpc.noaa.gov/products/aurora-30-minute-forecast'],
    ['NOAA SWPC: 3-day Kp forecast', 'https://www.swpc.noaa.gov/products/3-day-forecast'],
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
  ],
  related: ['aurora-australis-tasmania', 'southern-lights-aurora-australis', 'aurora-australis-new-zealand'],
};
