// Target: "aurora australis new zealand" (Keyword Planner worldwide 10K–100K, rising), with
// "southern lights new zealand" and "aurora nz tonight". Keyword Planner, 2026-12-09.
// Ranking pages (newzealand.com, tour operators, news) say "go south, March to September" with no per-place numbers.
// Ours gives tonight's verdict for six NZ cities and the Kp each dark-sky spot needs, from the same model.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const NZ = (c) => c.country === 'New Zealand';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Viewing spots, south to north. Kp needed comes from the same model as the city pages.
const SPOTS = [
  ['Stewart Island / Rakiura (Oban)', -46.899, 168.128, 'Dark Sky Sanctuary since 2019; the furthest south you can easily stay.'],
  ['Bluff', -46.6, 168.333, 'Stirling Point and Bluff Hill look straight out over Foveaux Strait.'],
  ['Curio Bay, the Catlins', -46.661, 169.101, 'Remote south coast with almost no light.'],
  ['Nugget Point, the Catlins', -46.447, 169.814, 'Lighthouse headland facing the open Southern Ocean.'],
  ['Te Anau, Fiordland', -45.41, 167.72, 'Lake shore with a dark southern horizon.'],
  ['Otago Peninsula, Dunedin', -45.84, 170.68, 'Allans Beach and Sandfly Bay, 20 minutes from the city.'],
  ['Lake Tekapo and Mt John, Aoraki Mackenzie', -43.986, 170.465, 'International Dark Sky Reserve since 2012, gold tier.'],
  ['Aoraki / Mount Cook village', -43.735, 170.096, 'Inside the same reserve, among the high peaks.'],
  ['Akaroa, Banks Peninsula', -43.8, 172.97, 'An hour from Christchurch; hills block some views, pick a south-facing bay.'],
  ['Kaikōura', -42.4, 173.68, 'Dark Sky Sanctuary since 2024, on the east coast.'],
  ['Cape Palliser, Wairarapa', -41.61, 175.29, 'Wairarapa Dark Sky Reserve; the North Island’s best southern view.'],
  ['Aotea / Great Barrier Island', -36.2, 175.42, 'Dark Sky Sanctuary since 2017; superb darkness, but far north.'],
].map(([name, lat, lon, note]) => ({ name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));

export default {
  slug: 'aurora-australis-new-zealand',
  published: '2026-12-10',
  south: true,
  nav: 'Aurora australis in New Zealand',
  dek: 'Tonight’s verdicts for six NZ cities, the Kp each dark-sky spot needs, and when and where to look.',
  title: 'Aurora Australis New Zealand: Tonight & Best Spots',
  description: 'Aurora australis in New Zealand tonight: live verdicts for six cities, the Kp each spot from Stewart Island to Great Barrier Island needs, and when to go.',
  h1: 'Aurora australis in New Zealand: tonight and where to look',
  lede: 'You can see the aurora australis from New Zealand, most often from the south of the South Island, where it shows as a glow low on the southern horizon several times a year and, in strong storms, fills the sky. The further south and the darker your spot, the less of a storm you need. Below is tonight’s verdict for six NZ cities, updated every hour, and the Kp each of the country’s best viewing spots needs.',
  cities: NZ,
  live: (k) => {
    const list = k.by(NZ).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const easiest = [...SPOTS].sort((a, b) => a.kp - b.kp)[0];
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} spots below, if the sky is clear and dark: ${reach.slice(0, 4).map((s) => k.esc(s.name)).join('; ')}${reach.length > 4 ? ' and more' : ''}.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even ${k.esc(easiest.name)}, the easiest spot in New Zealand, needs about Kp ${k.fmtKp(easiest.kp)}, so tonight is not an aurora night unless the solar wind surprises.`;
    const kpCell = (kp) => (kp > 9 ? 'beyond 9' : k.fmtKp(kp));
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${kpCell(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    const inv = list.find((c) => c.slug === 'invercargill-new-zealand') ?? list[0];
    const dark = inv?.darkByMonth ? `<h2 class="h3">How many dark hours ${k.esc(inv.name)} gets</h2>
<div class="tablewrap"><table class="kptable"><thead><tr>${MONTHS.map((m) => `<th class="num">${m}</th>`).join('')}</tr></thead><tbody><tr>${inv.darkByMonth.map((h) => `<td class="num">${h}</td>`).join('')}</tr></tbody></table></div>
<p class="small muted">Hours a night with the sun more than 12° below the horizon, mid-month. Even in December there are several dark hours, so an aurora can be seen in any month; winter simply gives more chances.</p>` : '';
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at New Zealand’s best viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages: the Kp at which the aurora should show low on the southern horizon. “Beyond 9” means only an extreme storm, and then mostly to a camera. “In reach” compares it with NOAA’s highest Kp forecast for the next 24 hours; cloud can still spoil it.</p>
<figure class="mapfig">${k.polarMap({ rays: k.raysSouth, north: false, rot: 160, dots: list.map((c) => ({ ...c, cls: k.results.get(c.slug)?.tonight.verdict ?? 'no', label: c.place, href: k.href(c.path) })), title: 'The southern aurora oval now' })}<figcaption class="small muted">The southern auroral oval from NOAA’s latest OVATION nowcast, seen from above the South Pole, with tonight’s verdicts for New Zealand.</figcaption></figure>
${dark}`;
  },
  sections: [
    { h: 'Where in New Zealand to see it', html: `<p>What counts is distance from the southern magnetic pole, which lies off Antarctica south of Australia. That puts Southland and Otago among the best-placed inhabited places in the southern hemisphere for the aurora. Roughly, <b>Stewart Island and Bluff need about Kp 4½ to 5</b>, <b><a href="/southern-lights/invercargill-new-zealand/">Invercargill</a>, the Catlins and Dunedin about Kp 5 to 5½</b>, <b>Queenstown and the Mackenzie Basin about Kp 6 to 6½</b>, <b>Christchurch about Kp 7</b>, <b>Wellington about Kp 8½</b>, and <b>Auckland a storm beyond the top of the scale</b>.</p><p>The Māori name for Stewart Island, Rakiura, is usually translated as “the land of glowing skies”, which the Department of Conservation notes probably refers to the aurora as much as to the sunsets. New Zealand also has an unusual number of protected dark-sky places: the Aoraki Mackenzie International Dark Sky Reserve (2012), Aotea / Great Barrier Island (2017), Rakiura (2019), the Wairarapa reserve (2023) and Kaikōura (2024), among others. Darkness helps, but latitude matters more: Aotea is one of the darkest places in the country and still needs an extreme storm.</p>` },
    { h: 'When to look', html: `<p>Tourism material often gives <b>March to September</b> as the aurora season, and the long autumn and winter nights do give the most hours to look. But the aurora itself happens all year. As the table above shows, even Invercargill gets several properly dark hours in midsummer, from around 11 pm, so a storm in December or January can still be seen. The weeks around the equinoxes, March and September, tend to bring more geomagnetic activity.</p><p>On the night, the best hours are usually around local midnight, about 10 pm to 2 am, but in a strong storm it can show as soon as it is dark. A bright moon makes faint glows harder to see, and the cloud forecast matters most of all, which is why each city above gets a verdict and not just a Kp number.</p>` },
    { h: 'What it looks like from New Zealand', html: `<p>Look <b>south</b>. On most nights it is a pale grey or faintly green glow low over the southern horizon, sometimes with pale beams rising from it, that the eye can mistake for cloud or distant town light. A phone on night mode, with a few seconds’ exposure, picks up the green and the pinks and reds above it. Point it south: if the photo shows colour, the aurora is there. In strong storms it climbs high and turns vivid red and pink. During the extreme storm of 10–11 May 2024 it was photographed across the whole country, including from Auckland. The <a href="/camera-settings/">camera settings calculator</a> gives the exposure for your phone or camera.</p>` },
    { h: 'Forecasts and alerts', html: `<p>Storms often come with less than a day’s warning and peak for only a few hours. NOAA’s Kp forecast gives the outlook for three days, and the live solar wind gives the last hour’s warning: a fast wind with a southward magnetic field (negative Bz) is what you want to see. Our <a href="/guides/what-is-a-cme/">CME guide</a> explains why. New Zealand also has active community groups that post sightings as they happen. None of these checks the cloud over your spot; the verdicts above do, and the <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO.</p>` },
  ],
  faq: [
    ['Can you see the aurora australis in New Zealand?', 'Yes. The south of the South Island, Southland, Stewart Island, the Catlins and Otago, sees it several times a year from about Kp 5. Christchurch needs about Kp 7, Wellington about 8½, and Auckland an extreme storm like May 2024.'],
    ['Where is the best place to see the southern lights in New Zealand?', 'Stewart Island / Rakiura, Bluff and the Catlins, because they are furthest south. The Aoraki Mackenzie Dark Sky Reserve around Lake Tekapo has darker skies but needs a slightly stronger storm.'],
    ['What month is best to see the aurora australis in New Zealand?', 'March to September gives the longest nights, and the equinox months of March and September tend to bring more activity. But auroras happen year-round; even in midsummer the deep south has a few dark hours around midnight.'],
    ['Can you see the aurora australis from the North Island?', 'Only during strong storms. Wellington and the Wairarapa coast need about Kp 8 or more; Auckland and Northland saw it in the extreme storm of May 2024, mostly through cameras.'],
    ['Which way do I look for the aurora in New Zealand?', 'South. Find a spot with a low, open southern horizon, such as a beach, lake shore or hilltop, away from town lights.'],
  ],
  sources: [
    ['Department of Conservation: Rakiura National Park', 'https://www.doc.govt.nz/rakiura'],
    ['RNZ: the science behind the aurora australis (May 2024)', 'https://www.rnz.co.nz/news/top/516626/explainer-the-science-behind-the-aurora-australis'],
    ['NZ Dark Sky Places directory', 'https://nzastronomy.co.nz/dark-sky-places'],
    ['NOAA SWPC: tips on viewing the aurora', 'https://www.spaceweather.gov/content/tips-viewing-aurora'],
    ['Department of Conservation: Aotea / Great Barrier Island', 'https://www.doc.govt.nz/parks-and-recreation/places-to-go/auckland/places/great-barrier-island-aotea/'],
  ],
  related: ['southern-lights-aurora-australis', 'aurora-map', 'geomagnetic-storm-today'],
};
