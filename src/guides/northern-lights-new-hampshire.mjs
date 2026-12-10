// Target: "northern lights new hampshire" (Keyword Planner worldwide 100–1K), 2026-12-10.
// SERP 2026-12-10: NHPR and Seacoast/Yahoo storm-night articles, Only In Your State, rove.me, a tour operator.
// Most name Mount Washington as the best spot, but the Auto Road is closed at night and all winter; none gives a
// Kp per place. Live verdicts for the nearest cities we cover plus a computed Kp for New Hampshire spots.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor, kpOdds } from '../geo.mjs';

const HOUR = 3600e3;
const NH = (c) => c.region === 'New Hampshire' && c.country === 'United States';
// We have no New Hampshire city page; these are the nearest cities we cover, for the live board.
const NEAR = ['burlington-vermont', 'portland-maine', 'boston-massachusetts'];

// Viewing spots, north to south. [key, name, lat, lon, note]
const SPOTS = [
  ['pittsburg', 'Pittsburg and the Connecticut Lakes', 45.09, -71.27, 'The state’s northernmost town, along US Route 3 toward the border.'],
  ['coleman', 'Coleman State Park, Stewartstown', 44.935, -71.35, 'Little Diamond Pond, 12 miles east of Colebrook.'],
  ['washington', 'Mount Washington summit (not reachable at night)', 44.27, -71.3, 'Shown for comparison: the Auto Road is closed after dark.'],
  ['winnipesaukee', 'Lake Winnipesaukee', 43.6, -71.3, 'The Lakes Region, south of the White Mountains.'],
  ['manchester', 'Manchester and Concord area (for comparison)', 42.99, -71.46, 'Southern New Hampshire.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const city = (k, slug, fallback) => k.cities.find((c) => c.slug === slug)?.kpNeeded ?? fallback;

export default {
  slug: 'northern-lights-new-hampshire',
  kind: 'where',
  published: '2026-12-10',
  nav: 'Northern lights in New Hampshire',
  dek: 'The Kp each New Hampshire spot needs from Pittsburg to Lake Winnipesaukee, why Mount Washington is not the answer, and tonight’s nearby verdicts.',
  title: 'Northern Lights New Hampshire: Tonight & Best Spots',
  description: 'Can you see the northern lights in New Hampshire tonight? The Kp each spot needs, from Pittsburg and Coleman State Park to Lake Winnipesaukee.',
  h1: 'Northern lights in New Hampshire: tonight and where to look',
  lede: 'You can see the northern lights in New Hampshire during moderate geomagnetic storms, best from the far north around Pittsburg and Coleman State Park, where the sky is darkest and the Kp needed is lowest. Below are tonight’s verdicts for the nearest cities we cover, updated every hour from NOAA data and the cloud forecast, and the Kp each New Hampshire viewing spot needs.',
  cities: NH,
  live: (k) => {
    const list = k.by((c) => NEAR.includes(c.slug)).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const open = SPOTS.filter((s) => s.key !== 'washington');
    const reach = open.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${open.length} New Hampshire spots you can reach at night, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even Pittsburg, the easiest place in New Hampshire, needs about Kp ${k.fmtKp(kpOf('pittsburg'))}, so tonight is not a New Hampshire aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)} <span class="small muted">(${s.kp.toFixed(1)})</span></td><td class="num">${s.key === 'washington' ? '<span class="muted">closed at night</span>' : s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td><td class="small">${k.esc(kpOdds(s.kp).short)}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<p class="small muted">We do not have a New Hampshire city page yet; these are the nearest cities we forecast.</p>
<h2 class="h3">Kp needed at New Hampshire’s viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th><th>How often</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon. The figure in brackets is the unrounded value. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it. "How often" uses NOAA’s count of storm days per 11-year solar cycle.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How often can you see it from New Hampshire?', html: `<p>By our model the Kp index (0 to 9) must reach about <b>${k.fmtKp(kpOf('pittsburg'))} around Pittsburg and Coleman State Park</b>, <b>${k.fmtKp(kpOf('winnipesaukee'))} at Lake Winnipesaukee</b> and <b>${k.fmtKp(kpOf('manchester'))} around Manchester and Concord</b>. For comparison, <a href="/northern-lights/burlington-vermont/">Burlington</a> needs ${k.fmtKp(city(k, 'burlington-vermont', kpOf('coleman')))} and <a href="/northern-lights/boston-massachusetts/">Boston</a> ${k.fmtKp(city(k, 'boston-massachusetts', kpOf('manchester')))}. A Kp of 6 is a moderate (G2) storm: NOAA’s scale says G2 aurora has been seen “as low as New York and Idaho” and counts about 360 G2 days per 11-year solar cycle; a Kp of 7 is a strong (G3) storm, on about 130 days.</p><p>So the far north needs a moderate storm and the south a strong one. Storm days cluster around solar maximum, and the years just after it still bring many. Watch the <a href="/kp-index/">live Kp index</a> for the next one.</p>` },
    { h: 'Where to watch in New Hampshire', html: `<ul><li><b>Pittsburg and the Connecticut Lakes:</b> the state’s northernmost town, with the lowest Kp in the table and almost no light to the north. Much of the land around the lakes is the Connecticut Lakes Headwaters Working Forest, 146,000 acres of commercial forest where the state provides recreation; its roads are closed to wheeled vehicles in winter, so stay on maintained roads such as US Route 3.</li><li><b>Coleman State Park:</b> on Little Diamond Pond in Stewartstown, twelve miles east of Colebrook, about 2,000 acres. NH State Parks says it is always open for recreation unless posted, but in the off-season it is usually unstaffed and gates may be closed.</li><li><b>Lake Winnipesaukee:</b> the Lakes Region needs more activity than the north, but a shore with open water to the north gives a long, low horizon, which matters more than anything else here.</li></ul><p>Face north with nothing tall in the way. Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'Mount Washington: why not the summit', html: `<p>Mount Washington is often named the best place in the state, but you cannot be on the summit on an aurora night. The Mount Washington Auto Road runs only from spring to early November, the listed closing times are the last time cars may start up, and all vehicles must leave the summit within 45 minutes; even its special sunset drives end by 8 pm. In winter, the state park says, access to the summit is “both limited and dangerous”.</p><p>The weather is the reason. NH State Parks records the 231 mph gust measured on the summit on 12 April 1934, winds above hurricane force on more than 100 days a year, and an average wind of 35 mph with an average temperature of 27.1°F. And its Kp, ${k.fmtKp(kpOf('washington'))} by our model, is no lower than Coleman State Park’s. In the White Mountains, a valley floor is hemmed in by peaks; look for a pull-off or lake with a wide view north instead, or drive on to the North Country.</p>` },
    { h: 'Cloud, cold and the best time', html: `<p>Cloud is what usually stops a New Hampshire aurora night, and it often differs between the mountains and the southern half of the state. The verdicts above check the cloud forecast for each city; for northern New Hampshire use the National Weather Service forecast from its Gray, Maine office for your exact spot. Northern winter nights are long and very cold: tell someone where you are going, keep warm layers and a full tank, and watch from the car between bright spells.</p><p>Look from late August to April, between about 10 pm and 2 am, though in a storm the aurora can appear any time it is dark. Moonless nights are best. Point a phone north on night mode; our <a href="/camera-settings/">camera settings calculator</a> gives exposures, and the <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. Next door, see <a href="/guides/northern-lights-vermont/">northern lights in Vermont</a> and <a href="/guides/northern-lights-maine/">Maine</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in New Hampshire?', `Yes, during moderate geomagnetic storms in the far north and strong storms in the south. By our model Pittsburg needs about Kp ${k.fmtKp(kpOf('pittsburg'))}, Lake Winnipesaukee about Kp ${k.fmtKp(kpOf('winnipesaukee'))} and Manchester about Kp ${k.fmtKp(kpOf('manchester'))}.`],
    ['Will the northern lights be visible in New Hampshire tonight?', 'The tables at the top of this page answer that, updated every hour: the spot table compares each New Hampshire place’s Kp with the highest Kp forecast for the next 24 hours, and the live verdicts for Burlington, Portland and Boston check NOAA’s aurora model and the cloud forecast.'],
    ['Where is the best place in New Hampshire to see the northern lights?', 'The far north: Pittsburg and the Connecticut Lakes, and Coleman State Park near Colebrook. They need the least geomagnetic activity in the state and have very little light to the north.'],
    ['Can you see the northern lights from Mount Washington?', 'Not in practice. The Auto Road closes to cars in the early evening and from early November to late April, winter access to the summit is limited and dangerous, and by our model the summit needs no less activity than Coleman State Park.'],
    ['Which direction should I look?', 'North. Away from the biggest storms the aurora sits low on the northern horizon, so a lake shore or open field with a clear view north is best.'],
  ],
  sources: [
    ['NOAA SWPC: space weather scales (G2–G3 aurora, storm frequency)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['NH State Parks: Coleman State Park', 'https://www.nhstateparks.org/find-parks-trails/coleman-state-park'],
    ['NH State Parks: Connecticut Lakes Headwaters Working Forest', 'https://www.nhstateparks.org/find-parks-trails/connecticut-lakes-headwaters-working-forest'],
    ['NH State Parks: Mount Washington, about its weather (PDF)', 'https://www.nhstateparks.org/getmedia/a131860b-ba4f-4873-9391-074d1a009580/About-its-Weather.pdf'],
    ['Mt. Washington Auto Road: hours and dates of operation', 'https://mt-washington.com/hours-dates-of-operation'],
  ],
  related: ['northern-lights-vermont', 'northern-lights-maine', 'northern-lights-massachusetts'],
};
