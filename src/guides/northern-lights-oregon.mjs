// Target: "northern lights oregon" (Keyword Planner worldwide 1K–10K), 2026-12-10.
// SERP 2026-12-10: KGW/KOIN/Bend Bulletin storm-night articles, Only In Your State, rove.me, tour-operator pages.
// They name Crater Lake and "get away from Portland" but none gives a Kp per place or separates the north-east
// from the Outback. Live verdict for Portland plus a computed Kp for Oregon spots, same model as the city pages.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const OR = (c) => c.region === 'Oregon' && c.country === 'United States';

// Viewing spots, easiest first. [key, name, lat, lon, note]
const SPOTS = [
  ['wallowa', 'Wallowa Valley, near Joseph', 45.35, -117.23, 'The far north-east corner of the state, with few towns.'],
  ['pendleton', 'Wheat country north of Pendleton', 45.67, -118.79, 'Rolling open farmland with a flat northern horizon.'],
  ['astoria', 'Mouth of the Columbia, near Astoria', 46.19, -123.83, 'The most northerly part of the Oregon coast.'],
  ['cannon', 'Cannon Beach and the north coast', 45.89, -123.96, 'The beaches face west, so look north along the shore.'],
  ['vista', 'Crown Point and Vista House, Columbia River Gorge', 45.54, -122.24, 'High viewpoint over the Gorge, east of Portland.'],
  ['hood', 'Timberline area, Mount Hood', 45.33, -121.71, 'High ground above much of the valley haze.'],
  ['prineville', 'Prineville Reservoir State Park', 44.13, -120.73, 'Oregon’s first state park certified as an International Dark Sky Park.'],
  ['outback', 'Oregon Outback Dark Sky Sanctuary, Summer Lake', 42.97, -120.78, 'Part of the world’s largest Dark Sky Sanctuary.'],
  ['crater', 'Crater Lake National Park', 42.94, -122.10, 'Dark and high, but far south: needs a severe storm.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const city = (k, slug) => k.by((c) => c.slug === slug)[0]?.kpNeeded;

export default {
  slug: 'northern-lights-oregon',
  published: '2026-12-10',
  nav: 'Northern lights in Oregon',
  dek: 'Tonight’s verdict for Portland, the Kp each Oregon spot needs, from the Wallowas to Crater Lake, and where to go.',
  title: 'Northern Lights Oregon: Tonight’s Forecast & Best Spots',
  description: 'Can you see the northern lights in Oregon tonight? Live verdict for Portland, and the Kp each spot, from the Wallowas to Crater Lake, needs.',
  h1: 'Northern lights in Oregon: tonight and where to look',
  lede: 'Can you see the northern lights in Oregon? Yes, in strong geomagnetic storms: NOAA’s own storm scale names Oregon as the kind of place a G3 storm reaches. The north-east and the north coast need a little less, central Oregon and Crater Lake a lot more, and from most of the state it shows low in the north, often more red than green. Below is tonight’s answer, updated every hour from NOAA data and the cloud forecast, and the Kp each Oregon viewing spot needs.',
  cities: OR,
  live: (k) => {
    const list = k.by(OR).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Oregon spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark. Look low in the north.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even the ${k.esc(SPOTS[0].name)}, the easiest spot in Oregon, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not an Oregon aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Oregon’s best viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How strong a storm does Oregon need?', html: `<p>By our model the Kp index (0 to 9) must reach about <b>${k.fmtKp(kpOf('wallowa'))} in the Wallowa Valley and around Pendleton</b>, <b>${k.fmtKp(kpOf('astoria'))} at Astoria</b>, <b>${k.fmtKp(city(k, 'portland-oregon') ?? kpOf('vista'))} in <a href="/northern-lights/portland-oregon/">Portland</a>, the Gorge, the north coast and Mount Hood</b>, <b>${k.fmtKp(kpOf('prineville'))} at Prineville Reservoir and around Bend</b> and <b>${k.fmtKp(kpOf('crater'))} in the Outback and at Crater Lake</b>.</p><p>NOAA’s storm scale says that in a G3 “strong” storm (Kp 7) the aurora “has been seen as low as Illinois and Oregon”, and it counts about 200 such storms per 11-year solar cycle, on about 130 days. Crater Lake and the south of the state need a G4 “severe” storm (Kp 8), about 100 per cycle. The G5 storm of 10–11 May 2024 was far stronger than that: it was photographed in the wheat country between Helix and Pendleton. Watch the <a href="/kp-index/">live Kp index</a> for the next one.</p>` },
    { h: 'Where to watch in Oregon', html: `<ul><li><b>North-east Oregon:</b> the Wallowa Valley and the open farmland around Pendleton are the most northerly dark country in the state, east of the Cascades, where nights are clear more often than on the west side.</li><li><b>Columbia River Gorge and Mount Hood:</b> the nearest options to Portland. Crown Point and Vista House look out over the Gorge from high above the river, and the Timberline area on Mount Hood sits above much of the valley haze; both need a clear view north, and mountain roads can need chains in winter.</li><li><b>North coast:</b> Astoria and the beaches from Seaside to Cannon Beach are the most northerly part of the coast. The beaches face west, so walk out where you can see north along the shore, away from town lights.</li><li><b>Prineville Reservoir State Park:</b> Oregon’s first state park certified as an International Dark Sky Park. Campsites are open year-round; if you only come for the evening, Oregon State Parks asks for a printed stargazing permit on your dashboard in the designated day-use area.</li><li><b>Oregon Outback Dark Sky Sanctuary:</b> certified by DarkSky International in March 2024, it covers about 2.5 million acres of Lake County, including the Summer Lake area, and was the world’s largest Dark Sky Sanctuary. Its skies are very dark, but it is far south and needs a severe storm.</li></ul><p>Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'Clouds: the real Oregon problem', html: `<p>Western Oregon’s wet season, from autumn through spring, brings long spells of low cloud, so even a strong storm can pass unseen from Portland, Salem or the coast. East of the Cascades the sky is clear far more often. On a storm night, check the verdict above for Portland: if it says cloud, the drive up the Gorge toward The Dalles, Pendleton or central Oregon can put you under clear sky. Winter mountain passes can be closed or need chains, so check road conditions first.</p>` },
    { h: 'What it looks like and how to photograph it', html: `<p>From most of Oregon you see only the top of the aurora. The red glow from oxygen sits higher than the green, so from this far south the green lower part often stays below the northern horizon and a dull red or pink band shows above it, sometimes with pale pillars. To the eye it can look grey; a phone on night mode, holding the shutter open for a few seconds, brings out the colour. Take a test photo toward the north whenever you are unsure. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure for your phone or camera.</p>` },
    { h: 'Best time and season', html: `<p>Storms can come in any month, so watch the forecast all year; nights are longest from October to March. The best hours are usually between about 10 pm and 2 am, though in a big storm it can show from nightfall onward. A bright moon washes out a faint red glow, so the nights around new moon are best. The <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. For the state to the north, where storms need to be smaller, see <a href="/guides/northern-lights-washington/">northern lights in Washington State</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Oregon?', `Yes, during strong geomagnetic storms. By our model north-east Oregon needs about Kp ${k.fmtKp(kpOf('wallowa'))}, Portland about Kp ${k.fmtKp(city(k, 'portland-oregon') ?? kpOf('vista'))}, central Oregon about Kp ${k.fmtKp(kpOf('prineville'))} and Crater Lake about Kp ${k.fmtKp(kpOf('crater'))}. Clouds west of the Cascades are the usual reason people miss it.`],
    ['Will the northern lights be visible in Oregon tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdict for Portland checks NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in Oregon to see the northern lights?', 'The north-east, around the Wallowa Valley and Pendleton, needs the smallest storm and is often clearer than the west side. Prineville Reservoir State Park and the Oregon Outback Dark Sky Sanctuary have the darkest certified skies, but they are further south and need a bigger storm.'],
    ['Can you see the northern lights from Portland?', `Sometimes. Portland needs about Kp ${k.fmtKp(city(k, 'portland-oregon') ?? kpOf('vista'))} and a clear night, and city lights hide the fainter part of a display. Drive east into the Gorge or up toward Mount Hood, away from the glow, and face north.`],
    ['Why do the northern lights look red in Oregon?', 'Because from this far south you usually see only the top of the aurora. Red light from oxygen glows higher than the green, so the green part can stay below the northern horizon while the red top shows.'],
  ],
  sources: [
    ['NOAA SWPC: space weather scales (storm frequency)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['Oregon State Parks: Prineville Reservoir State Park', 'https://stateparks.oregon.gov/park_34.php'],
    ['OPB: Oregon Outback certified as the largest Dark Sky Sanctuary', 'https://www.opb.org/article/2024/03/15/southern-oregon-dark-sky-sanctuary/'],
    ['NASA Earth Observatory: historic geomagnetic storm, May 2024', 'https://science.nasa.gov/earth/earth-observatory/historic-geomagnetic-storm-dazzles-152815'],
  ],
  related: ['northern-lights-washington', 'northern-lights-colorado', 'geomagnetic-storm-today'],
};
