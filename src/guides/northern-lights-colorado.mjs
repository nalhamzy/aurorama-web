// Target: "northern lights colorado" (Keyword Planner worldwide 10K–100K, low competition), 2026-12-09.
// Colorado sits at about 46–49 degrees geomagnetic latitude: only severe-to-extreme storms reach it, and the
// aurora usually shows as a red glow low in the north. Live verdicts for Denver and Colorado Springs plus a
// computed Kp for the state’s dark-sky spots.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const CO = (c) => c.region === 'Colorado';

// Viewing spots, north to south. Kp needed comes from the same model as the city pages.
const SPOTS = [
  ['Pawnee National Grassland (Pawnee Buttes)', 40.82, -103.98, 'Open plains in the north-east, far from Front Range lights.'],
  ['Rocky Mountain National Park (east side)', 40.36, -105.59, 'High and dark; needs a clear view north from a meadow or pass.'],
  ['Black Canyon of the Gunnison National Park', 38.55, -107.69, 'International Dark Sky Park since 2015.'],
  ['Westcliffe and Silver Cliff, Wet Mountain Valley', 38.13, -105.47, 'Colorado’s first International Dark Sky Community.'],
  ['Great Sand Dunes National Park', 37.73, -105.51, 'Gold-tier International Dark Sky Park since 2019.'],
].map(([name, lat, lon, note]) => ({ name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));

export default {
  slug: 'northern-lights-colorado',
  published: '2026-12-10',
  nav: 'Northern lights in Colorado',
  dek: 'Tonight’s verdict for Denver and Colorado Springs, the Kp each Colorado dark-sky spot needs, and why it shows up red.',
  title: 'Northern Lights Colorado: Tonight’s Forecast & Best Spots',
  description: 'Can you see the northern lights in Colorado tonight? Live verdicts for Denver and Colorado Springs, the Kp each dark-sky spot needs, and why it looks red.',
  h1: 'Northern lights in Colorado: tonight and where to look',
  lede: 'Can you see the northern lights in Colorado? Yes, but only in severe geomagnetic storms, and usually as a red glow low on the northern horizon rather than green curtains overhead. Colorado is far south of the aurora’s normal home, so it takes one of the biggest storms of the solar cycle; when one comes, the state’s high, dry, dark skies are a real advantage. Below is tonight’s answer, updated every hour from NOAA data and the cloud forecast, and the Kp each Colorado viewing spot needs.',
  cities: CO,
  live: (k) => {
    const list = k.by(CO).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const kpTxt = (kp) => (kp > 9 ? '9 (max)' : k.fmtKp(kp));
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Colorado spots below, if the sky is clear and dark. Look north, low on the horizon, and expect red.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even ${k.esc(SPOTS[0].name)}, the easiest spot in Colorado, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not a Colorado aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${kpTxt(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Colorado’s best viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages; it is the Kp at which the aurora should show low on the northern horizon. "9 (max)" means only the strongest storms on the scale reach that far south, and then mostly as a faint red glow a camera picks up. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: [
    { h: 'How strong a storm does Colorado need?', html: `<p>Colorado lies at about 46 to 49 degrees geomagnetic latitude. The magnetic pole sits on the Canadian side of North America, so Colorado is magnetically further south than European places at the same map latitude. By our model the Kp index (0 to 9) must reach about <b>7½ on the north-eastern plains</b>, <b>8 in Rocky Mountain National Park and 8½ in Denver</b>, and <b>9, the top of the scale, in Colorado Springs and the southern valleys</b>. Kp 8 is a G4 “severe” storm on NOAA’s scale and Kp 9 a G5 “extreme” one.</p><p>Such storms are rare: NOAA counts about 100 G4 storms and about 4 G5 storms per 11-year solar cycle. Two of them reached Colorado in 2024. On 10–11 May 2024, a G5 storm, people from northern Colorado to south of Denver saw and photographed pink and red light, and on 10 October 2024 photos came from across the state, including the Wet Mountain Valley. Follow <a href="/northern-lights/denver-colorado/">Denver</a> or the <a href="/kp-index/">live Kp index</a> to know when the next one is coming.</p>` },
    { h: 'Why the aurora looks red in Colorado', html: `<p>The familiar green aurora glows about 100 to 250 km up; the red glow from oxygen sits higher, up to about 400 km. From far south, the curvature of the Earth hides the green lower part below your northern horizon while the red top stays in view. So in most Colorado storms the aurora is a dull red or pink band low in the north, sometimes with pale pillars, and only in the very strongest storms does it climb high enough to show green. To the eye it often looks grey or faintly pink; a phone on night mode, with a few seconds of exposure, brings out the red. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure for your phone or camera.</p>` },
    { h: 'Where to watch in Colorado', html: `<ul><li><b>North-eastern plains:</b> Pawnee National Grassland and the open farmland north and east of Denver are the most northerly dark skies with a flat northern horizon.</li><li><b>Rocky Mountain National Park:</b> high and dark, but mountains block the low north in many places, so pick a wide meadow or overlook that faces north. Trail Ridge Road closes for the winter, roughly from mid-October to late May.</li><li><b>Black Canyon of the Gunnison:</b> an International Dark Sky Park since 2015, with very dark skies on the South Rim.</li><li><b>Westcliffe and Silver Cliff:</b> Colorado’s first International Dark Sky Community, in the Wet Mountain Valley.</li><li><b>Great Sand Dunes:</b> a gold-tier International Dark Sky Park since 2019, with one of the darkest skies in the state, but it is the furthest south, so it needs an extreme storm.</li></ul><p>In Colorado darkness and a clear north view matter more than a few miles of latitude. Get out of the Front Range light dome and find a spot with nothing tall to the north. Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'Best time and season', html: `<p>Storms can come in any month, so watch the forecast all year; nights are longest from October to March. The best hours are usually between about 10 pm and 2 am, though in an extreme storm it can show from nightfall onward. A bright moon washes out a faint red glow, so the nights around new moon are best. Mountain cloud can build fast; each verdict above checks the local cloud forecast.</p>` },
    { h: 'Getting an alert', html: `<p>Colorado gets only a few chances a solar cycle, so missing one hurts. The verdicts above combine NOAA’s aurora model with the cloud forecast for each city, and the <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. For what the storm levels mean, see <a href="/guides/geomagnetic-storm-today/">geomagnetic storm today</a>.</p>` },
  ],
  faq: [
    ['Can you see the northern lights in Colorado?', 'Yes, but only during severe and extreme geomagnetic storms. By our model the north-eastern plains need about Kp 7½, Denver about Kp 8½ and the southern valleys Kp 9, the top of the scale. It happened twice in 2024, on 10–11 May and 10 October.'],
    ['Why are the northern lights red in Colorado?', 'Because you see only the top of the aurora. The red light from oxygen glows higher than the green, so from far south the green part stays below the northern horizon and the red top is what shows.'],
    ['Will the northern lights be visible in Colorado tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdicts for Denver and Colorado Springs check NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in Colorado to see the northern lights?', 'A dark site with a clear view to the north, as far north as you can get: the north-eastern plains such as Pawnee National Grassland, or a north-facing spot in Rocky Mountain National Park. The certified dark-sky places further south are darker but need a bigger storm.'],
    ['Which direction should I look?', 'North, low on the horizon. In Colorado the aurora is usually a red or pink glow just above the northern skyline, so mountains or buildings to the north can hide it.'],
  ],
  sources: [
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['NOAA SWPC: space weather scales (storm frequency)', 'https://www.swpc.noaa.gov/noaa-scales-explanation'],
    ['NPS: Black Canyon of the Gunnison night skies', 'https://www.nps.gov/blca/learn/nature/night-skies.htm'],
    ['NPS: Great Sand Dunes, experience the night', 'https://www.nps.gov/grsa/planyourvisit/experiencethenight.htm'],
    ['NASA Earth Observatory: historic geomagnetic storm, May 2024', 'https://earthobservatory.nasa.gov/images/152815/historic-geomagnetic-storm-dazzles'],
  ],
  related: ['geomagnetic-storm-today', 'what-causes-the-northern-lights', 'aurora-map'],
};
