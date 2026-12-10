// Target: "northern lights wisconsin" (Keyword Planner worldwide 1K–10K, low competition), 2026-12-10.
// SERP 2026-12-10: Travel Wisconsin stargazing list, Door County tourism, recreation.gov, news "visible this week"
// stories, rove.me. They name places but none says how strong a storm each needs. Ours computes the Kp per spot
// with the same model as the city pages, plus live verdicts for Madison and Milwaukee.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const WI = (c) => c.region === 'Wisconsin';

// Viewing spots, north to south. Kp needed comes from the same model as the city pages.
const SPOTS = [
  ['Bayfield and the Apostle Islands shore', 46.81, -90.82, 'Wisconsin’s northern tip, on Lake Superior.'],
  ['Big Bay State Park, Madeline Island', 46.79, -90.67, 'Madeline Island, reached by ferry from Bayfield.'],
  ['Chequamegon-Nicolet National Forest, Clam Lake', 46.17, -90.9, 'Large dark forest in the north.'],
  ['Northwoods lakes, Minocqua', 45.87, -89.71, 'Thousands of lakes with open north views.'],
  ['Rock Island State Park, Door County', 45.41, -86.83, 'Island park reached by ferry from Washington Island.'],
  ['Newport State Park, Door County', 45.24, -86.99, 'Wisconsin’s first International Dark Sky Park (2017).'],
  ['Green Bay area', 44.51, -88.01, 'North-east Wisconsin.'],
  ['Wildcat Mountain State Park, Driftless', 43.7, -90.57, 'Working toward dark-sky status with nearby reserves.'],
  ['Harrington Beach State Park, Belgium', 43.49, -87.8, 'Lake Michigan shore north of Milwaukee.'],
  ['Kettle Moraine State Forest, Eagle', 42.87, -88.47, 'Nearest big dark area to Milwaukee and Madison.'],
].map(([name, lat, lon, note]) => ({ name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));

export default {
  slug: 'northern-lights-wisconsin',
  published: '2026-12-10',
  nav: 'Northern lights in Wisconsin',
  dek: 'Tonight’s verdict for Madison and Milwaukee, the Kp each Wisconsin viewing spot needs, and where to go.',
  title: 'Northern Lights Wisconsin: Tonight’s Forecast & Best Spots',
  description: 'Can you see the northern lights in Wisconsin tonight? Live verdicts for Madison and Milwaukee, and the Kp each spot from Bayfield to Kettle Moraine needs.',
  h1: 'Northern lights in Wisconsin: tonight and where to look',
  lede: 'Can you see the northern lights in Wisconsin? Yes: the Lake Superior shore and the Northwoods see them on active nights, Door County in minor storms, and Madison and Milwaukee when a moderate storm comes along. Where you stand matters, because the far north needs a much weaker storm than the south of the state. Below is tonight’s answer, updated every hour from NOAA data and the cloud forecast, and the Kp each Wisconsin viewing spot needs.',
  cities: WI,
  live: (k) => {
    const list = k.by(WI).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Wisconsin spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even ${k.esc(SPOTS[0].name)}, the easiest spot in Wisconsin, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not a Wisconsin aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Wisconsin’s best viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages; it is the Kp at which the aurora should show low on the northern horizon. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: [
    { h: 'How often can you see it from Wisconsin?', html: `<p>Wisconsin runs from about 56 degrees geomagnetic latitude at Bayfield to about 52 at the Illinois line. By our model the Kp index (0 to 9) must reach about <b>4 on the Lake Superior shore</b> (Bayfield, Madeline Island), <b>4½ in the Northwoods and the tip of Door County</b>, <b>5 at Newport State Park and Green Bay</b>, <b>5½ in the Driftless and along the lake north of Milwaukee</b>, and <b>6 in <a href="/northern-lights/madison-wisconsin/">Madison</a> and <a href="/northern-lights/milwaukee-wisconsin/">Milwaukee</a></b>.</p><p>Kp 5 is a G1 storm, which NOAA counts about 1,700 times per 11-year solar cycle; Kp 6 is a G2 storm, about 600 times per cycle. Both come in clusters, far more often near solar maximum than at minimum. So the north of the state gets chances most months in an active year, while the two big cities need a proper storm. The storms of 10–11 May 2024 and 10 October 2024 lit up the whole state. Watch the <a href="/kp-index/">live Kp index</a> for the next one.</p>` },
    { h: 'Where to watch in Wisconsin', html: `<ul><li><b>Newport State Park, Door County:</b> named Wisconsin’s first International Dark Sky Park in June 2017. It faces Lake Michigan at the tip of the Door Peninsula. The park is open 6 a.m. to 11 p.m. all year, and the DNR suggests visiting in daylight first to learn the viewing areas.</li><li><b>Bayfield and the Apostle Islands:</b> the northern tip of the state, with the Apostle Islands National Lakeshore and Lake Superior to the north and east. Madeline Island’s Big Bay State Park is a little further out over the water.</li><li><b>The Northwoods:</b> the Chequamegon-Nicolet National Forest and the lake country around Minocqua have little light and endless lakes; stand on a south shore to look north across the water.</li><li><b>Wildcat Mountain and the Driftless:</b> the DNR, the Kickapoo Valley Reserve and the Mississippi Valley Conservancy are working to make 13,300 acres around Wildcat Mountain, Kickapoo Valley and Tunnelville Cliffs Wisconsin’s second International Dark Sky Park. It needs a bigger storm than the north.</li><li><b>Near Milwaukee and Madison:</b> Harrington Beach on Lake Michigan and Kettle Moraine State Forest get you out of the city glow, but only a moderate storm reaches this far south.</li></ul><p>Test your own spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'What it looks like from Wisconsin', html: `<p>From the north of the state on an active night the aurora is a pale green arc or glow low in the north, sometimes with rays. From Madison or Milwaukee in a moderate storm it is usually a grey glow that the camera turns green and pink. In dim light the eye sees little colour, while a phone on night mode, holding the shutter open for a few seconds, records it, so take a test photo toward the north. In strong storms it climbs overhead and turns red. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure for your phone or camera.</p>` },
    { h: 'Best time and season', html: `<p>Look from late August to April, between about 10 pm and 2 am, though in a storm it can appear any time it is dark. Active nights tend to cluster around the spring and autumn equinoxes. A bright moon washes out faint displays, so the nights around new moon are best. Lake-effect cloud off Superior is common along the north shore in late autumn and winter, which is why each verdict above also checks the local cloud forecast.</p>` },
    { h: 'Getting an alert', html: `<p>A display can start and fade within an hour, and from Madison the drive to a dark spot takes time. The verdicts above combine NOAA’s aurora model with the cloud forecast for Madison and Milwaukee, and the <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. Across the lakes, see <a href="/guides/northern-lights-michigan/">northern lights in Michigan</a>.</p>` },
  ],
  faq: [
    ['Can you see the northern lights in Wisconsin?', 'Yes. By our model the Lake Superior shore needs about Kp 4, the Northwoods and the tip of Door County about 4½, Newport State Park about 5, and Madison and Milwaukee about 6.'],
    ['Will the northern lights be visible in Wisconsin tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdicts for Madison and Milwaukee check NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in Wisconsin to see the northern lights?', 'Bayfield and the Apostle Islands shore, because they are the furthest north. Newport State Park in Door County, Wisconsin’s first International Dark Sky Park, has the darkest protected sky but needs a slightly stronger storm.'],
    ['Can you see the northern lights from Madison or Milwaukee?', 'In moderate storms, around Kp 6, yes, low in the north. City light hides faint displays, so drive to a dark park such as Kettle Moraine or Harrington Beach and use a phone camera.'],
    ['What time is best to see the northern lights in Wisconsin?', 'Usually between 10 pm and 2 am, from late August to April, on a clear night with little moonlight. During a strong storm it can show from nightfall onward.'],
  ],
  sources: [
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['NOAA SWPC: space weather scales (storm frequency)', 'https://www.swpc.noaa.gov/noaa-scales-explanation'],
    ['Wisconsin DNR: Newport State Park', 'https://dnr.wisconsin.gov/topic/parks/newport'],
    ['Wisconsin DNR: Wildcat Mountain dark sky effort', 'https://dnr.wisconsin.gov/topic/parks/wildcat/darksky'],
    ['WPR: Newport becomes Wisconsin’s first dark sky park (2017)', 'https://www.wpr.org/state-park-door-county-gets-designated-first-dark-sky-park-state'],
  ],
  related: ['northern-lights-michigan', 'northern-lights-minnesota', 'geomagnetic-storm-today'],
};
