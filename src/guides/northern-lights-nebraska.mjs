// Target: "northern lights nebraska" (Keyword Planner worldwide 100–1K), 2026-12-10.
// SERP 2026-12-10: TV-station storm posts and listicles. None gives a Kp per place or notices that the
// Sandhills around Valentine need about one Kp less than Lincoln by the same model.
// Live verdict for Omaha plus a computed Kp for Nebraska spots.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor, kpOdds } from '../geo.mjs';

const HOUR = 3600e3;
const NE = (c) => c.region === 'Nebraska' && c.country === 'United States';

// Viewing spots, easiest first. [key, name, lat, lon, note]
const SPOTS = [
  ['niobrara', 'Niobrara valley, east of Valentine', 42.89, -100.31, 'Bluffs above the Niobrara National Scenic River.'],
  ['merritt', 'Merritt Reservoir, south-west of Valentine', 42.63, -100.88, 'International Dark Sky Park in the Sandhills of Cherry County.'],
  ['pineridge', 'Pine Ridge, near Chadron', 42.71, -103.0, 'The escarpment of north-west Nebraska.'],
  ['omaha', 'Omaha (outside town)', 41.26, -95.94, 'Farm roads north and west of the metro.'],
  ['lincoln', 'Lincoln (outside town)', 40.81, -96.70, 'Farm roads away from the capital’s lights.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }))
  .sort((a, b) => a.kp - b.kp);
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const omaha = (k) => k.by((c) => c.slug === 'omaha-nebraska')[0]?.kpNeeded ?? kpOf('omaha');
const gap = (a, b) => (Math.round((kpOf(b) - kpOf(a)) * 10) / 10).toFixed(1);

export default {
  slug: 'northern-lights-nebraska',
  published: '2026-12-10',
  nav: 'Northern lights in Nebraska',
  dek: 'Tonight’s verdict for Omaha, the Kp each Nebraska spot needs from Merritt Reservoir to Lincoln, and why the Sandhills have the edge.',
  title: 'Northern Lights Nebraska: Tonight’s Forecast & Spots',
  description: 'Can you see the northern lights in Nebraska tonight? Live verdict for Omaha, the Kp each spot needs, and why Merritt Reservoir beats Lincoln.',
  h1: 'Northern lights in Nebraska: tonight and where to look',
  lede: 'You can see the northern lights in Nebraska in strong geomagnetic storms, and the north of the state gets them first: by our model the Niobrara valley and Merritt Reservoir need less activity than Omaha or Lincoln, and Merritt is the state’s International Dark Sky Park. Below is tonight’s answer for Omaha, updated every hour from NOAA data and the cloud forecast, and the Kp each Nebraska viewing spot needs.',
  cities: NE,
  live: (k) => {
    const list = k.by(NE).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Nebraska spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even ${k.esc(SPOTS[0].name)}, the easiest area in Nebraska, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not a Nebraska aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)} <span class="small muted">(${s.kp.toFixed(1)})</span></td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td><td class="small">${k.esc(kpOdds(s.kp).short)}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Nebraska’s viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th><th>How often</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon. The figure in brackets is the unrounded value. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it. "How often" uses NOAA’s count of storm days per 11-year solar cycle.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How often can you see it from Nebraska?', html: `<p>By our model the Kp index (0 to 9) must reach about <b>${k.fmtKp(kpOf('niobrara'))} in the Niobrara valley</b>, <b>${k.fmtKp(kpOf('merritt'))} at Merritt Reservoir</b>, <b>${k.fmtKp(kpOf('pineridge'))} on the Pine Ridge</b>, <b>${k.fmtKp(omaha(k))} in <a href="/northern-lights/omaha-nebraska/">Omaha</a></b> and <b>${k.fmtKp(kpOf('lincoln'))} around Lincoln</b>. A Kp of 7 is a strong (G3) storm, which NOAA counts on about 130 days per 11-year solar cycle; a Kp of 8 is a severe (G4) storm, on about 60 days. So most of Nebraska needs a G3 storm, and the south-east needs more.</p><p>The aurora is centred on the geomagnetic pole, not the geographic one, and over North America the lines of equal geomagnetic latitude run from north-west to south-east. That is why the Sandhills around Valentine need about ${gap('niobrara', 'lincoln')} less than Lincoln, and why Pine Ridge, further north than Merritt but much further west, needs about the same or a little more. Watch the <a href="/kp-index/">live Kp index</a>.</p>` },
    { h: 'Merritt Reservoir, the dark sky park', html: `<p>Nebraska Tourism announced on 12 September 2022 that Merritt Reservoir State Recreation Area in Cherry County had been designated an International Dark Sky Park, the first International Dark Sky Place in the state and the 200th Dark Sky Park in the world. The 729-acre recreation area has 44 miles of shoreline, is surrounded by wildlife management area, and has nine designated camping areas along its eastern and south-eastern shore; Valentine is the nearest town. Its darkness is why it has hosted the Nebraska Star Party for 29 years by 2022. Certification meant surveying and retrofitting the park’s outdoor lights under a lighting management plan. For aurora, find a spot on the shore with an open view north across the water.</p>` },
    { h: 'Other places to watch', html: `<ul><li><b>Niobrara valley:</b> the bluffs along the Niobrara National Scenic River east of Valentine have the lowest Kp numbers in our table. Pick an open bluff top rather than the wooded canyon floor.</li><li><b>The Sandhills:</b> the grass-covered dunes of north-central Nebraska are thinly settled, so many a pull-off with a view north is dark. Keep off private ranch land.</li><li><b>Pine Ridge:</b> the escarpment near Chadron in the north-west needs about Kp ${k.fmtKp(kpOf('pineridge'))} by our model; trees block the low northern sky in places, so look for a high open point.</li></ul><p>Face north with nothing tall in the way. Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'From Omaha and Lincoln', html: `<p>Omaha needs about Kp ${k.fmtKp(omaha(k))} by our model and Lincoln about Kp ${k.fmtKp(kpOf('lincoln'))}, so from the east of the state you need a strong storm and a dark road away from city light, ideally to the north. Point a phone north on night mode: the camera often shows red or pink that the eye sees as a faint grey glow. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure.</p>` },
    { h: 'Best time, season and cold', html: `<p>Look from late August to April, between about 10 pm and 2 am, though in a strong storm it can appear any time it is dark. The nights around new moon are best, and active nights tend to be a little more common around the equinoxes. Sandhills roads are long and empty: keep a full tank and a winter kit in the car and tell someone where you are going. The National Weather Service wind chill chart shows that at 0°F with a 15 mph wind the wind chill is −19°F and exposed skin can freeze in 30 minutes. The <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. North of the border the odds improve: see <a href="/guides/northern-lights-south-dakota/">northern lights in South Dakota</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Nebraska?', `Yes, in strong geomagnetic storms. By our model Merritt Reservoir needs about Kp ${k.fmtKp(kpOf('merritt'))}, Omaha about Kp ${k.fmtKp(omaha(k))} and Lincoln about Kp ${k.fmtKp(kpOf('lincoln'))}.`],
    ['Will the northern lights be visible in Nebraska tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdict for Omaha checks NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in Nebraska to see the northern lights?', 'Merritt Reservoir near Valentine: it is the state’s International Dark Sky Park and, with the Niobrara valley nearby, needs the least geomagnetic activity of our Nebraska spots.'],
    ['Can you see the northern lights from Omaha?', `Only in strong storms. Omaha needs about Kp ${k.fmtKp(omaha(k))} by our model, and city light hides faint aurora, so drive to a dark road with an open view north.`],
    ['Which direction should I look?', 'North. Away from the biggest storms the aurora sits low on the northern horizon, so a reservoir shore, a bluff or a Sandhills road with a clear view north is best.'],
  ],
  sources: [
    ['NOAA SWPC: space weather scales (G3–G4 aurora, storm frequency)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['Nebraska Tourism: Merritt Reservoir designated International Dark Sky Place', 'https://visitnebraska.com/press-releases/merritt-reservoir-designated-international-dark-sky-place'],
    ['National Park Service: Niobrara National Scenic River', 'https://www.nps.gov/niob/index.htm'],
    ['National Weather Service: wind chill chart', 'https://www.weather.gov/safety/cold-wind-chill-chart'],
  ],
  related: ['northern-lights-south-dakota', 'northern-lights-iowa', 'northern-lights-usa'],
};
