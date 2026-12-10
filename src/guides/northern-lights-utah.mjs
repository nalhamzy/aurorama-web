// Target: "northern lights utah" (Keyword Planner worldwide 1K–10K), 2026-12-10.
// SERP 2026-12-10: KSL, Fox 13, Deseret, KPCW storm-night galleries, Only In Your State, a resort blog. They say
// "northern Utah, look north" but none gives a Kp per place or explains why most of Utah's famous dark-sky parks
// are too far south. Live verdict for Salt Lake City plus a computed Kp for Utah spots, same model as city pages.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const UT = (c) => c.region === 'Utah' && c.country === 'United States';

// Viewing spots, north to south. [key, name, lat, lon, note]
const SPOTS = [
  ['bearlake', 'Bear Lake, Garden City', 41.95, -111.40, 'On the Idaho line; look north up the lake.'],
  ['cache', 'Cache Valley, outside Logan', 41.74, -111.83, 'Farmland in the far north of the state.'],
  ['bearriver', 'Bear River Migratory Bird Refuge', 41.47, -112.27, 'Flat marsh north of the Great Salt Lake; May 2024 photos came from here.'],
  ['northfork', 'North Fork Park, Ogden Valley', 41.37, -111.90, 'On the Utah Office of Tourism’s northern Utah dark-sky itinerary.'],
  ['antelope', 'Antelope Island State Park', 41.00, -112.23, 'International Dark Sky Park since 2017, with open water to the north.'],
  ['eastcanyon', 'East Canyon State Park', 40.92, -111.59, 'Reservoir in the Wasatch mountains east of the Wasatch Front.'],
  ['parkcity', 'Jordanelle and Park City area', 40.60, -111.42, 'Wasatch Back; photographed in the November 2025 storm.'],
  ['fishlake', 'Fish Lake, central Utah', 38.55, -111.70, 'Seen here in the November 2025 storm, but only in the biggest storms.'],
  ['south', 'St. George and Hurricane', 37.18, -113.29, 'The far south-west; only extreme storms, and then as a faint red glow.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const city = (k, slug) => k.by((c) => c.slug === slug)[0]?.kpNeeded;
const kpTxt = (k, kp) => (kp > 9 ? '9 (max)' : k.fmtKp(kp));

export default {
  slug: 'northern-lights-utah',
  published: '2026-12-10',
  nav: 'Northern lights in Utah',
  dek: 'Tonight’s verdict for Salt Lake City, the Kp each Utah spot needs, from Bear Lake to St. George, and why it looks red.',
  title: 'Northern Lights Utah: Tonight’s Forecast & Best Spots',
  description: 'Can you see the northern lights in Utah tonight? Live verdict for Salt Lake City, the Kp each spot from Bear Lake to St. George needs, and why it is red.',
  h1: 'Northern lights in Utah: tonight and where to look',
  lede: 'Can you see the northern lights in Utah? Yes, but only in severe geomagnetic storms, which are rare, and usually as a red or pink glow low on the northern horizon rather than green curtains overhead. Northern Utah has the best odds; the famous dark-sky parks of southern Utah need the very biggest storms. Below is tonight’s answer, updated every hour from NOAA data and the cloud forecast, and the Kp each Utah viewing spot needs.',
  cities: UT,
  live: (k) => {
    const list = k.by(UT).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Utah spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark. Look north, low on the horizon, and expect red.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even ${k.esc(SPOTS[0].name)}, the easiest spot in Utah, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not a Utah aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${kpTxt(k, s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Utah’s viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon. "9 (max)" means only the strongest storms on the scale reach that far south, and then mostly as a faint red glow a camera picks up. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How strong a storm does Utah need?', html: `<p>The magnetic pole sits on the Canadian side of North America, so Utah is magnetically further south than its map latitude suggests. By our model the Kp index (0 to 9) must reach about <b>${k.fmtKp(kpOf('bearlake'))} at Bear Lake</b>, <b>${k.fmtKp(kpOf('cache'))} in Cache Valley, at the Bear River refuge and in the Ogden Valley</b>, <b>${k.fmtKp(city(k, 'salt-lake-city-utah') ?? kpOf('antelope'))} in <a href="/northern-lights/salt-lake-city-utah/">Salt Lake City</a>, on Antelope Island and in the Wasatch Back</b>, and <b>9, the top of the scale, in central and southern Utah</b>. Kp 8 is a G4 “severe” storm on NOAA’s scale and Kp 9 a G5 “extreme” one.</p><p>Those are rare: NOAA counts about 100 G4 storms per 11-year solar cycle, on about 60 days, and about 4 G5 storms. Still, Utah has seen several since 2023: in late March 2023 from Tooele, in April 2023 from North Ogden, on 10–11 May 2024, the G5 storm, from the Bear River Migratory Bird Refuge and Harrisville, and on 11 November 2025, a G4 storm, from much of the state, with photos from Summit and Wasatch counties down to Fish Lake and Hurricane. Watch the <a href="/kp-index/">live Kp index</a> so you know when the next one is coming.</p>` },
    { h: 'Why the aurora looks red in Utah', html: `<p>The familiar green aurora glows about 100 to 250 km up; the red glow from oxygen sits higher, up to about 400 km. From as far south as Utah, the curvature of the Earth hides the green lower part below your northern horizon while the red top stays in view. So in most Utah storms the aurora is a dull red or pink band low in the north, sometimes with pale pillars, and only in the very strongest storms, as in November 2025, do green and red both show. To the eye it often looks grey or faintly pink; a phone on night mode, with a few seconds of exposure, brings out the colour. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure for your phone or camera.</p>` },
    { h: 'Where to watch in Utah', html: `<p>The Utah Office of Tourism says the state has the highest concentration of certified International Dark Sky Places in the world; in April 2025 it counted 26. For the aurora, though, most of them are in the wrong place: Arches, Bryce Canyon, Natural Bridges and the other famous dark-sky parks are in southern Utah, where it takes an extreme storm. Go north instead.</p><ul><li><b>Antelope Island State Park:</b> an International Dark Sky Park since 2017, in the Great Salt Lake close to Salt Lake City, with open water and flat shore to the north. Check the park’s hours before a late visit.</li><li><b>East Canyon, Rockport, Jordanelle and North Fork Park:</b> stargazing stops on the tourism office’s northern Utah “Stars by the City” itinerary, all in the mountains east of the Wasatch Front. Check each park’s own page for night access. Pick a shore or open slope that faces north.</li><li><b>Bear Lake and Cache Valley:</b> the most northerly part of the state and the easiest for the aurora by our model.</li><li><b>Bear River Migratory Bird Refuge:</b> flat marsh north of the Great Salt Lake with a wide, low northern horizon.</li></ul><p>A dark spot with nothing tall to the north matters more than a few miles of latitude. Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'Best time and season', html: `<p>Storms can come in any month, so watch the forecast all year; nights are longest from October to March. The best hours are usually between about 10 pm and 2 am, though in an extreme storm it can show from nightfall onward. A bright moon washes out a faint red glow, so the nights around new moon are best. Winter inversions can trap haze over the Salt Lake Valley, so higher ground can be clearer. Each verdict above checks the local cloud forecast.</p>` },
    { h: 'Getting an alert', html: `<p>Utah gets few chances, so missing one hurts. The verdict above combines NOAA’s aurora model with the cloud forecast, and the <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. For a state with the same red-glow aurora, see <a href="/guides/northern-lights-colorado/">northern lights in Colorado</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Utah?', `Yes, but only during severe and extreme geomagnetic storms. By our model Bear Lake needs about Kp ${k.fmtKp(kpOf('bearlake'))}, Salt Lake City about Kp ${k.fmtKp(city(k, 'salt-lake-city-utah') ?? kpOf('antelope'))} and central and southern Utah Kp 9, the top of the scale. Recent sightings came in March and April 2023, May 2024 and November 2025.`],
    ['Will the northern lights be visible in Utah tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdict for Salt Lake City checks NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in Utah to see the northern lights?', 'A dark site in northern Utah with a clear view to the north: Antelope Island State Park, an International Dark Sky Park, is closest to Salt Lake City; Bear Lake and Cache Valley need the smallest storm.'],
    ['Why are the northern lights red in Utah?', 'Because you usually see only the top of the aurora. The red light from oxygen glows higher than the green, so from this far south the green part stays below the northern horizon and the red top is what shows.'],
    ['Which direction should I look?', 'North, low on the horizon. In Utah the aurora is usually a red or pink glow just above the northern skyline, so mountains or buildings to the north can hide it.'],
  ],
  sources: [
    ['NOAA SWPC: space weather scales (storm frequency)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['Visit Utah (Utah Office of Tourism): dark skies', 'https://www.visitutah.com/stars'],
    ['Utah Office of Tourism: Dark Sky Month 2025 release', 'https://travel.utah.gov/wp-content/uploads/UOT_Dark-Sky-Month-4-1-2025.pdf'],
    ['Deseret News: northern lights over Utah, 11 November 2025', 'https://www.deseret.com/u-s-world/2025/11/12/northern-lights-utah-aurora-borealis-geomagnetic-storms-coronal-mass-ejections/'],
  ],
  related: ['northern-lights-colorado', 'northern-lights-colors', 'geomagnetic-storm-today'],
};
