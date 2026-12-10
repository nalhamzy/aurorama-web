// Target: "northern lights maine" (Keyword Planner worldwide 1K–10K, low competition), 2026-12-10.
// SERP 2026-12-10: Visit Maine night-sky page, NPS Katahdin Woods and Waters, Down East, Bangor Daily News,
// Islands.com, rove.me, Time Out. They name dark places but none says how strong a storm each needs, and none
// explains why Maine needs a stronger storm than Minnesota at the same latitude. Ours computes the Kp per spot.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const ME = (c) => c.region === 'Maine';

// Viewing spots, north to south. Kp needed comes from the same model as the city pages.
const SPOTS = [
  ['Allagash, St. John Valley', 47.08, -69.04, 'Far north of the state, along the Canadian border.'],
  ['Aroostook National Wildlife Refuge, Limestone', 46.92, -67.83, 'Open northern Aroostook farmland and refuge land.'],
  ['Presque Isle and Caribou', 46.68, -68.02, 'Aroostook County towns with wide, flat horizons.'],
  ['Katahdin Woods and Waters National Monument', 45.92, -68.58, 'International Dark Sky Sanctuary since 2020.'],
  ['Baxter State Park, Katahdin', 45.9, -68.92, 'Next to the monument, around Mount Katahdin.'],
  ['Moosehead Lake, Rockwood', 45.68, -69.74, 'Maine’s largest lake, with long views north.'],
  ['AMC Maine Woods, near Greenville', 45.48, -69.3, 'New England’s first International Dark Sky Park (2021).'],
  ['Rangeley Lakes', 44.97, -70.64, 'Western mountains near the New Hampshire line.'],
  ['Acadia National Park, Cadillac Mountain', 44.35, -68.22, 'Coastal; a strong storm only.'],
].map(([name, lat, lon, note]) => ({ name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));

export default {
  slug: 'northern-lights-maine',
  published: '2026-12-10',
  nav: 'Northern lights in Maine',
  dek: 'Tonight’s verdict for Bangor and Portland, the Kp each Maine viewing spot needs, and where to go.',
  title: 'Northern Lights Maine: Tonight’s Forecast & Best Spots',
  description: 'Can you see the northern lights in Maine tonight? Live verdicts for Bangor and Portland, and the Kp each spot from Aroostook to Acadia needs.',
  h1: 'Northern lights in Maine: tonight and where to look',
  lede: 'Can you see the northern lights in Maine? Yes, in geomagnetic storms: Aroostook County and the North Woods see them in minor storms, while Bangor, Portland and the coast need a moderate one. Maine has New England’s first certified dark-sky places, but it needs a stronger storm than Minnesota at the same latitude, so it pays to know the Kp your spot needs. Below is tonight’s answer, updated every hour from NOAA data and the cloud forecast, and the Kp each Maine viewing spot needs.',
  cities: ME,
  live: (k) => {
    const list = k.by(ME).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Maine spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even ${k.esc(SPOTS[0].name)}, the easiest spot in Maine, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not a Maine aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Maine’s best viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages; it is the Kp at which the aurora should show low on the northern horizon. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: [
    { h: 'How often can you see it from Maine?', html: `<p>The aurora follows geomagnetic latitude, not ordinary latitude, and the Earth’s magnetic field puts Maine further from the auroral zone than the upper Midwest. <a href="/northern-lights/bangor-maine/">Bangor</a> and <a href="/northern-lights/minneapolis-minnesota/">Minneapolis</a> both sit near 45° north, yet by our model Bangor needs about Kp 6 and Minneapolis about 5. Across Maine the Kp index (0 to 9) must reach about <b>5 in northern Aroostook County</b>, <b>5½ around Katahdin and Moosehead Lake</b>, <b>6 near Greenville, the Rangeley Lakes and Bangor</b>, and <b>6½ on the coast at Acadia and <a href="/northern-lights/portland-maine/">Portland</a></b>.</p><p>That matches NOAA’s storm scale, which says that during a G1 (Kp 5) storm the aurora is “commonly visible” in northern Maine. NOAA counts about 1,700 G1 storms and 600 G2 (Kp 6) storms per 11-year solar cycle, bunched near solar maximum. So the north of the state gets a real chance in most active months, while the coast needs a proper storm. The storms of 10–11 May 2024 and 10 October 2024 showed it over the whole state. Watch the <a href="/kp-index/">live Kp index</a> for the next one.</p>` },
    { h: 'Where to watch in Maine', html: `<ul><li><b>Katahdin Woods and Waters National Monument:</b> certified as an International Dark Sky Sanctuary in May 2020, the first International Dark Sky Place in Maine and New England. The National Park Service says its sky-quality readings often pass 21.5, close to the darkest possible. Some ski-and-snowshoe-only campsites stay open through winter, and the park advises against driving its roads at night where you can avoid it.</li><li><b>AMC Maine Woods:</b> the Appalachian Mountain Club’s land in the 100-Mile Wilderness east of Greenville became New England’s first International Dark Sky Park in May 2021. AMC runs three wilderness lodges there, so you can stay inside the dark area.</li><li><b>Aroostook County:</b> the furthest north and the weakest storm needed anywhere in Maine. Wide potato fields around Presque Isle and Caribou and the Aroostook National Wildlife Refuge give open horizons.</li><li><b>Moosehead Lake and Baxter State Park:</b> big, dark North Woods country; stand on a south shore to look north across the water.</li><li><b>Acadia National Park:</b> a famous dark coast, but at the southern end of the range for the aurora, so it needs about Kp 6½. Choose a north-facing spot; Cadillac Mountain’s summit gives a wide view in every direction.</li></ul><p>Test your own spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'What it looks like from Maine', html: `<p>From Aroostook in a minor storm the aurora is a pale green arc or glow low in the north, sometimes with rays. From Bangor or the coast in a moderate storm it is often a grey glow that a camera turns green and pink. In dim light the eye sees little colour, while a phone on night mode, holding the shutter open for a few seconds, records it, so take a test photo toward the north. In strong storms it climbs high and turns red. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure for your phone or camera.</p>` },
    { h: 'Best time and season', html: `<p>Look from late August to April, between about 10 pm and 2 am, though in a storm it can appear any time it is dark. Winter gives the longest nights, but North Woods roads are remote, so plan for cold and for patchy phone signal. A bright moon washes out faint displays, so the nights around new moon are best. Cloud is the deciding factor, which is why each verdict above checks the local cloud forecast: on a storm night it can pay to drive toward the clear sky rather than the darkest one.</p>` },
    { h: 'Getting an alert', html: `<p>A display can start and fade within an hour, and the dark parts of Maine are hours from the cities. The verdicts above combine NOAA’s aurora model with the cloud forecast for Bangor and Portland, and the <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. Over the border, see <a href="/guides/northern-lights-canada/">northern lights in Canada</a>.</p>` },
  ],
  faq: [
    ['Can you see the northern lights in Maine?', 'Yes, in geomagnetic storms. By our model northern Aroostook County needs about Kp 5, Katahdin and Moosehead Lake about 5½, Bangor about 6, and Portland and Acadia about 6½.'],
    ['Will the northern lights be visible in Maine tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdicts for Bangor and Portland check NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in Maine to see the northern lights?', 'Northern Aroostook County needs the weakest storm. Katahdin Woods and Waters National Monument and the AMC Maine Woods are New England’s first certified dark-sky places and are excellent in a slightly stronger storm.'],
    ['Why does Maine need a stronger storm than Minnesota?', 'The aurora follows geomagnetic latitude, and the Earth’s magnetic field puts Maine about two degrees further from the auroral zone than Minnesota at the same ordinary latitude. Bangor needs about Kp 6, Minneapolis about 5.'],
    ['Can you see the northern lights in Acadia National Park?', 'Only in a fairly strong storm, about Kp 6½ by our model. When one comes, find a north-facing spot away from Bar Harbor’s lights and check the cloud forecast.'],
  ],
  sources: [
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['NOAA SWPC: space weather scales (storm frequency)', 'https://www.swpc.noaa.gov/noaa-scales-explanation'],
    ['NPS: night sky at Katahdin Woods and Waters', 'https://www.nps.gov/kaww/learn/nature/lightscape.htm'],
    ['NPS: Katahdin Woods and Waters designated an International Dark Sky Sanctuary (2020)', 'https://www.nps.gov/kaww/learn/news/katahdin-woods-and-waters-national-monument-designated-as-international-dark-sky-sanctuary.htm'],
    ['Appalachian Mountain Club: Maine Woods certified as an International Dark Sky Park', 'https://www.outdoors.org/resources/amc-outdoors/news/amcs-maine-woods-property-certified-as-an-international-dark-sky-park/'],
  ],
  related: ['northern-lights-canada', 'northern-lights-minnesota', 'geomagnetic-storm-today'],
};
