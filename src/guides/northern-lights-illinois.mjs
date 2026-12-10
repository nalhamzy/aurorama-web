// Target: "northern lights illinois" (Keyword Planner worldwide 100–1K), 2026-12-10.
// SERP 2026-12-10: CBS Chicago / NBC Chicago / Patch storm-night articles, a tour operator, travel listicles.
// They say "get away from Chicago" and name Starved Rock and Middle Fork, but none gives a Kp per place, says
// Starved Rock’s trails close at sunset, or notices that the dark-sky park needs a stronger storm than Chicago.
// Live verdict for Chicago plus a computed Kp for Illinois spots.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor, kpOdds } from '../geo.mjs';

const HOUR = 3600e3;
const IL = (c) => c.region === 'Illinois' && c.country === 'United States';

// Viewing spots, easiest first. [key, name, lat, lon, note]
const SPOTS = [
  ['galena', 'Galena area, far north-west', 42.42, -90.43, 'Rolling hills of Jo Daviess County, far from big-city light.'],
  ['beach', 'Illinois Beach State Park, Zion', 42.42, -87.81, '6.5 miles of Lake Michigan shore; call the park about hours.'],
  ['dekalb', 'Farmland around DeKalb', 41.93, -88.75, 'Flat fields west of the Chicago suburbs.'],
  ['chicago', 'Chicago', 41.88, -87.63, 'City light hides all but bright displays.'],
  ['starved', 'Starved Rock State Park area', 41.32, -88.99, 'Trails close at sunset: look from outside the park.'],
  ['middlefork', 'Middle Fork River Forest Preserve', 40.33, -87.79, 'Illinois’ only International Dark Sky Park; one area open all night.'],
  ['shawnee', 'Shawnee National Forest, southern Illinois (for comparison)', 37.6, -88.38, 'The far south of the state.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }))
  .sort((a, b) => a.kp - b.kp);
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const chi = (k) => k.by((c) => c.slug === 'chicago-illinois')[0]?.kpNeeded ?? kpOf('chicago');

export default {
  slug: 'northern-lights-illinois',
  published: '2026-12-10',
  nav: 'Northern lights in Illinois',
  dek: 'Tonight’s verdict for Chicago, the Kp each Illinois spot needs from Galena to Middle Fork, and an honest look at how strong a storm it takes.',
  title: 'Northern Lights Illinois: Tonight’s Forecast & Best Spots',
  description: 'Can you see the northern lights in Illinois tonight? Live verdict for Chicago, the Kp each spot needs, and why Illinois takes a strong storm.',
  h1: 'Northern lights in Illinois: tonight and where to look',
  lede: 'You can see the northern lights in Illinois, but only in strong geomagnetic storms, and the northern edge of the state gets them first. NOAA’s own storm scale uses Illinois as its example for a G3 (strong) storm. Below is tonight’s answer for Chicago, updated every hour from NOAA data and the cloud forecast, and the Kp each Illinois viewing spot needs.',
  cities: IL,
  live: (k) => {
    const list = k.by((c) => IL(c) || c.slug === 'milwaukee-wisconsin').sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Illinois spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even the ${k.esc(SPOTS[0].name)}, the easiest place in Illinois, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not an Illinois aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)} <span class="small muted">(${s.kp.toFixed(1)})</span></td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td><td class="small">${k.esc(kpOdds(s.kp).short)}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Illinois viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th><th>How often</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon. The figure in brackets is the unrounded value. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it. "How often" uses NOAA’s count of storm days per 11-year solar cycle.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How strong a storm does Illinois need?', html: `<p>By our model the Kp index (0 to 9) must reach about <b>${k.fmtKp(kpOf('galena'))} around Galena and on the Lake Michigan shore at Zion</b>, <b>${k.fmtKp(chi(k))} in <a href="/northern-lights/chicago-illinois/">Chicago</a></b>, <b>${k.fmtKp(kpOf('starved'))} around Starved Rock</b>, <b>${k.fmtKp(kpOf('middlefork'))} at Middle Fork</b> and <b>${k.fmtKp(kpOf('shawnee'))} in the Shawnee National Forest</b>. NOAA’s storm scale says a G3 (strong, Kp 7) storm has brought the aurora “as low as Illinois and Oregon”, and counts about 130 G3 days per 11-year solar cycle. G4 (severe, Kp 8) storms come on about 60 days, and G5 (extreme, Kp 9) storms, which the far south needs, on about 4.</p><p>That is the honest answer: Illinois is not an ordinary-night aurora state. Moderate storms that light up Minnesota and Michigan’s Upper Peninsula rarely show here; a strong storm brings it to the northern edge of the state, a severe one to central Illinois, and only an extreme one to the south. Storm days cluster around solar maximum, and the years just after it still bring many; the G5 storm of 10–11 May 2024 reached Kp 9. Watch the <a href="/kp-index/">live Kp index</a> for the next one.</p>` },
    { h: 'Where to watch in Illinois', html: `<ul><li><b>Far north-west (Galena area):</b> the hills of Jo Daviess County, on the Wisconsin border, sit as far north as any part of the state and far from Chicago’s glow. A hilltop or ridge road with a view north gives the low horizon the aurora needs.</li><li><b>Lake Michigan north of Chicago:</b> Illinois Beach State Park at Zion stretches 6.5 miles along the lake shore, with open water to the north-east and the Wisconsin line a few miles away. The state’s park page lists no hours and asks visitors to call the park office before a trip; do that before a night visit.</li><li><b>Northern Illinois farmland:</b> the flat fields west of the suburbs, around DeKalb and toward Rockford, need about the same Kp as Chicago but are far darker. Use a safe pull-off on a quiet road, not a private field.</li><li><b>Middle Fork River Forest Preserve:</b> Illinois’ only International Dark Sky Park, designated in 2018, about two hours from Chicago. Enjoy Illinois says the preserve closes 30 minutes after sunset but its North Waterfowl Management Area stays open 24/7 for stargazing. It is the darkest place on this list, but by our model it needs about ${(Math.round((kpOf('middlefork') - chi(k)) * 10) / 10).toFixed(1)} more Kp than Chicago, so save it for severe storms.</li><li><b>Starved Rock:</b> often suggested, but the state lists its trails as open 7 am until sunset, so the bluffs are not a night spot. Look from a dark place outside the park.</li></ul><p>Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'Can you see it from Chicago?', html: `<p>Only in strong storms, and best by camera. Chicago needs about Kp ${k.fmtKp(chi(k))} by our model, almost the same as the dark north-west of the state, so the problem in the city is light, not latitude: the glow hides all but the brightest part of a display. When a strong storm is on, drive north or west out of the suburbs to a dark field or the lake shore with a clear view north. Point a phone north on night mode and check the photo: it often shows red or pink that the eye sees as a faint grey glow. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure.</p>` },
    { h: 'Weather, season and the best hours', html: `<p>Cloud ends more Illinois storm nights than anything else, and it can differ a lot between the lake shore and the farmland west of Chicago on the same evening. The verdicts above check each city’s cloud forecast; for other spots use the National Weather Service forecast from its Chicago office. Look from late August to April, between about 10 pm and 2 am, though in a storm the aurora can appear any time it is dark. Moonless nights are best. The <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. A few hours north the odds improve a lot: see <a href="/guides/northern-lights-wisconsin/">northern lights in Wisconsin</a> and <a href="/guides/northern-lights-michigan/">Michigan</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Illinois?', `Yes, but only in strong geomagnetic storms. By our model the far north of the state needs about Kp ${k.fmtKp(kpOf('galena'))}, Chicago about Kp ${k.fmtKp(chi(k))} and southern Illinois about Kp ${k.fmtKp(kpOf('shawnee'))}.`],
    ['Will the northern lights be visible in Illinois tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdict for Chicago checks NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in Illinois to see the northern lights?', 'The northern edge of the state: the hills around Galena, the Lake Michigan shore at Illinois Beach State Park, and dark farmland west of Chicago. Middle Fork River Forest Preserve is darker but further south, so it needs a stronger storm.'],
    ['Can you see the northern lights from Chicago?', `Only in strong storms, and mostly by camera. Chicago needs about Kp ${k.fmtKp(chi(k))}; city light hides faint displays, so drive to a dark spot with a clear view north.`],
    ['Which direction should I look?', 'North. Away from the biggest storms the aurora sits low on the northern horizon, so a lake shore or open field with nothing tall to the north is best.'],
  ],
  sources: [
    ['NOAA SWPC: space weather scales (G3 aurora “as low as Illinois”)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['Enjoy Illinois: where the stars always shine (Middle Fork)', 'https://www.enjoyillinois.com/plan-your-trip/travel-inspiration/where-the-stars-always-shine'],
    ['NPR Illinois: Illinois’ only International Dark Sky Place', 'https://www.nprillinois.org/illinois/2026-07-20/surreal-illinois-only-international-dark-sky-place-attracts-tourists-worldwide'],
    ['Illinois DNR: Starved Rock State Park (hours)', 'https://dnr.illinois.gov/parks/park.starvedrock.html'],
    ['Illinois DNR: Illinois Beach State Park', 'https://dnr.illinois.gov/parks/park.adelinejaygeo-karisillinoisbeach.html'],
  ],
  related: ['northern-lights-wisconsin', 'northern-lights-indiana', 'northern-lights-michigan'],
};
