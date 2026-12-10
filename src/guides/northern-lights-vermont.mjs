// Target: "northern lights vermont" (volume not pulled in the 2026-12-10 Keyword Planner round; the USA guide notes
// 100–1K for it, unconfirmed). SERP 2026-12-10: Burlington Free Press / Yahoo storm-night articles, OnlyInYourState,
// tour blogs. They say "go to the Northeast Kingdom" but none gives a Kp per place or says that latitude barely
// changes the odds across Vermont. Live verdict for Burlington plus a computed Kp for Vermont spots.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor, kpOdds } from '../geo.mjs';

const HOUR = 3600e3;
const VT = (c) => c.region === 'Vermont' && c.country === 'United States';

// Viewing spots, north to south. [key, name, lat, lon, note]
const SPOTS = [
  ['jay', 'Jay Peak area, by the Canadian border', 44.94, -72.5, 'High ground in the northern Green Mountains.'],
  ['newport', 'Lake Memphremagog, Newport', 44.94, -72.21, 'The lake runs north from Newport into Quebec: a long view north over water.'],
  ['islandpond', 'Island Pond (Brighton State Park)', 44.81, -71.88, 'Small town in the Northeast Kingdom; state park day use on the pond.'],
  ['willoughby', 'Lake Willoughby, Willoughby State Forest', 44.75, -72.06, 'From the south end, look north up the lake between Mount Pisgah and Mount Hor.'],
  ['grandisle', 'Lake Champlain islands, Grand Isle', 44.72, -73.29, 'Islands between Burlington and the border, with open water around.'],
  ['brattleboro', 'Brattleboro, southern Vermont (for comparison)', 42.85, -72.56, 'The far south of the state.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const burl = (k) => k.by((c) => c.slug === 'burlington-vermont')[0]?.kpNeeded ?? kpOf('grandisle');
// Spread between the easiest and hardest northern spot (Brattleboro excluded): the point of the page.
const north = SPOTS.filter((s) => s.key !== 'brattleboro');
const spread = Math.max(...north.map((s) => s.kp)) - Math.min(...north.map((s) => s.kp));

export default {
  slug: 'northern-lights-vermont',
  published: '2026-12-10',
  nav: 'Northern lights in Vermont',
  dek: 'Tonight’s verdict for Burlington, the Kp each Vermont spot needs from Jay Peak to Lake Champlain, and why darkness matters more than latitude here.',
  title: 'Northern Lights Vermont: Tonight’s Forecast & Best Spots',
  description: 'Can you see the northern lights in Vermont tonight? Live verdict for Burlington, the Kp each spot needs, and the darkest places in the Northeast Kingdom.',
  h1: 'Northern lights in Vermont: tonight and where to look',
  lede: 'You can see the northern lights in Vermont during moderate geomagnetic storms, and from the north of the state the Kp needed is almost the same everywhere, so what decides your night is a dark northern horizon and a gap in the clouds. Below is tonight’s answer for Burlington, updated every hour from NOAA data and the cloud forecast, and the Kp each Vermont viewing spot needs.',
  cities: VT,
  live: (k) => {
    const list = k.by(VT).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Vermont spots below, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even the ${k.esc(SPOTS[0].name)}, among the easiest spots in Vermont, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not a Vermont aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)} <span class="small muted">(${s.kp.toFixed(1)})</span></td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td><td class="small">${k.esc(kpOdds(s.kp).short)}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Vermont’s best viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th><th>How often</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon. The figure in brackets is the unrounded value. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it. "How often" uses NOAA’s count of storm days per 11-year solar cycle.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How often can you see it from Vermont?', html: `<p>By our model northern Vermont needs a Kp of about <b>${k.fmtKp(kpOf('jay'))}</b>, a moderate (G2) storm, whether you stand at Jay Peak, on Lake Memphremagog, in the Northeast Kingdom or in <a href="/northern-lights/burlington-vermont/">Burlington</a> (${k.fmtKp(burl(k))}). Brattleboro, at the southern border, needs about ${k.fmtKp(kpOf('brattleboro'))}. NOAA’s storm scale puts G1 aurora in “northern Michigan and Maine” and G2 aurora “as low as New York and Idaho”, which brackets Vermont, and it counts about 360 G2 days in an 11-year solar cycle, about 3 a month on average, clustered around solar maximum.</p><p>Across the northern spots in the table the Kp needed differs by less than ${(Math.ceil(spread * 10) / 10).toFixed(1)}: driving from Burlington to the Canadian border barely changes the odds. What it changes is the darkness. Watch the <a href="/kp-index/">live Kp index</a> for the next storm.</p>` },
    { h: 'Where to watch in Vermont', html: `<ul><li><b>Northeast Kingdom:</b> the north-eastern corner of the state, with few towns and some of the darkest skies in Vermont. Island Pond, with Brighton State Park’s day-use area on the pond, is a good base.</li><li><b>Lake Willoughby:</b> a long, deep lake between the cliffs of Mount Pisgah (2,751 feet) and Mount Hor (2,648 feet) in Willoughby State Forest. The state lists it at 1,653 acres and 308 feet deep, one of the deepest lakes in the north-eastern US. From the south end you look north up the length of the water.</li><li><b>Lake Memphremagog:</b> it runs north from Newport into Quebec, so the Newport shore gives a long view north over the lake.</li><li><b>Jay Peak area:</b> the high ground of the northern Green Mountains, a few miles from the border; a hilltop field gives a higher view north.</li><li><b>Lake Champlain islands:</b> Grand Isle, North Hero and Alburgh sit between Burlington and the Canadian border, so the city’s glow is behind you to the south and open water is around you.</li></ul><p>Face north with nothing tall in the way. Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'From Burlington', html: `<p>Burlington needs about Kp ${k.fmtKp(burl(k))}, the same as the rest of northern Vermont, but its light washes out the faint edge of a display. On a storm night head north out of town toward the Champlain islands or east into the hills, where a lake shore or field with a dark northern view makes the difference. Point a phone north on night mode: the camera often shows red or pink that the eye sees as a faint grey glow. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure.</p>` },
    { h: 'Cloud and winter nights', html: `<p>Cloud, not Kp, is usually what stops a Vermont aurora night, and it can differ a lot between the Champlain Valley and the hills east of the Green Mountains on the same evening. The live verdict above checks Burlington’s cloud forecast; for the Northeast Kingdom check the National Weather Service forecast from its Burlington office for your exact spot. Winter nights are long but cold and roads in the Kingdom can be icy: tell someone where you are going and keep warm layers in the car.</p>` },
    { h: 'Best time and season', html: `<p>Look from late August to April, between about 10 pm and 2 am, though in a storm it can appear any time it is dark. Active nights tend to be a little more common around the spring and autumn equinoxes, and the nights around new moon are best. The <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. Nearby, see <a href="/guides/northern-lights-maine/">northern lights in Maine</a>, <a href="/guides/northern-lights-new-york/">New York</a> and <a href="/guides/northern-lights-quebec/">Quebec</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Vermont?', `Yes, during moderate geomagnetic storms. By our model northern Vermont, including Burlington, needs about Kp ${k.fmtKp(burl(k))}, a G2 storm, and southern Vermont about Kp ${k.fmtKp(kpOf('brattleboro'))}.`],
    ['Will the northern lights be visible in Vermont tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdict for Burlington checks NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in Vermont to see the northern lights?', 'The Northeast Kingdom (Island Pond, Lake Willoughby, Lake Memphremagog) and the Lake Champlain islands, for their dark northern horizons. The Kp needed is almost the same across northern Vermont, so darkness and clear sky matter most.'],
    ['Can you see the northern lights from Burlington?', `In moderate storms, yes, by camera at least. Burlington needs about Kp ${k.fmtKp(burl(k))}; city light hides faint displays, so drive north toward the islands or into the hills for a dark view north.`],
    ['Which direction should I look?', 'North. Away from the biggest storms the aurora sits low on the northern horizon, so a lake shore or a hilltop with an open view north is best.'],
  ],
  sources: [
    ['NOAA SWPC: space weather scales (G1–G2 aurora, storm frequency)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['Vermont Forests, Parks & Recreation: Willoughby State Forest', 'https://fpr.vermont.gov/willoughby-state-forest'],
    ['Vermont Forests, Parks & Recreation: Brighton State Park', 'https://fpr.vermont.gov/brighton-state-park'],
    ['National Weather Service, Burlington VT', 'https://www.weather.gov/btv/'],
  ],
  related: ['northern-lights-maine', 'northern-lights-new-york', 'northern-lights-quebec'],
};
