// Target: "northern lights michigan" (Keyword Planner worldwide 1K–10K, low competition, rising), 2026-12-09.
// Michigan spans about 51–56.5 degrees geomagnetic latitude: the Keweenaw and Lake Superior shore see the aurora
// on ordinary active nights, the south of the Lower Peninsula only in strong storms. Live verdicts for Marquette,
// Grand Rapids and Detroit plus a computed Kp for the state’s dark-sky spots.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const MI = (c) => c.region === 'Michigan';

// Viewing spots, north to south. Kp needed comes from the same model as the city pages.
const SPOTS = [
  ['Keweenaw Dark Sky Park, Copper Harbor', 47.47, -87.89, 'The Upper Peninsula’s first International Dark Sky Park (2022).'],
  ['Pictured Rocks shore, Munising', 46.41, -86.65, 'Lake Superior beaches facing due north.'],
  ['Whitefish Point, Paradise', 46.77, -84.96, 'Tip of the eastern UP, open water to the north.'],
  ['Headlands International Dark Sky Park, Mackinaw City', 45.77, -84.78, 'Open 24 hours; dark sky park since 2011.'],
  ['Sleeping Bear Dunes, Leelanau', 44.88, -86.04, 'Lake Michigan bluffs, dark north-west horizon.'],
  ['Port Crescent State Park, Thumb', 44.00, -83.05, 'State dark sky preserve on Saginaw Bay.'],
  ['Lake Hudson Recreation Area, Lenawee County', 41.83, -84.25, 'State dark sky preserve near the Ohio line.'],
].map(([name, lat, lon, note]) => ({ name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));

export default {
  slug: 'northern-lights-michigan',
  published: '2026-12-10',
  nav: 'Northern lights in Michigan',
  dek: 'Tonight’s verdict for Marquette, Grand Rapids and Detroit, the Kp each Michigan dark-sky spot needs, and where to go.',
  title: 'Northern Lights Michigan: Tonight’s Forecast & Best Spots',
  description: 'Can you see the northern lights in Michigan tonight? Live verdicts for Marquette, Grand Rapids and Detroit, and the Kp each spot from the UP south needs.',
  h1: 'Northern lights in Michigan: tonight and where to look',
  lede: 'Can you see the northern lights in Michigan? Yes, and more often than most of the lower 48 states: the Upper Peninsula sees them on ordinary active nights, while Detroit and the south of the state need a strong storm. How far north you stand matters more in Michigan than in most states, because the state spans more than five degrees of geomagnetic latitude. Below is tonight’s answer, updated every hour from NOAA data and the cloud forecast, and the Kp each Michigan viewing spot needs.',
  cities: MI,
  live: (k) => {
    const list = k.by(MI).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Michigan spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even ${k.esc(SPOTS[0].name)}, the easiest spot in Michigan, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not a Michigan aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Michigan’s best viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages; it is the Kp at which the aurora should show low on the northern horizon. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: [
    { h: 'How often can you see it from Michigan?', html: `<p>Michigan runs from about 56½ degrees geomagnetic latitude at the tip of the Keweenaw to about 51 at the Ohio line, and the Kp it needs changes a lot along the way. By our model the Kp index (0 to 9) must reach about <b>3½ to 4 along Lake Superior</b> (Copper Harbor, <a href="/northern-lights/marquette-michigan/">Marquette</a>, Munising, Whitefish Point), <b>4½ at the Straits of Mackinac</b>, <b>5 to 5½ in the northern Lower Peninsula and the Thumb</b>, <b>6 in Grand Rapids</b> and <b>6½ in <a href="/northern-lights/detroit-michigan/">Detroit</a> and the far south</b>.</p><p>That is why NOAA’s own storm scale uses northern Michigan as its example: during a G1 (Kp 5) storm, it says, the aurora is “commonly visible” there. NOAA counts about 1,700 G1 storms per 11-year solar cycle, and the Upper Peninsula often catches the aurora on nights below storm level too. The whole state saw it in the big storms of 10–11 May 2024 and 10 October 2024. Watch the <a href="/kp-index/">live Kp index</a> for the next one.</p>` },
    { h: 'Where to watch in Michigan', html: `<ul><li><b>Keweenaw Peninsula and Copper Harbor:</b> the most northerly land in Michigan. The Keweenaw Dark Sky Park at the Keweenaw Mountain Lodge became the Upper Peninsula’s first International Dark Sky Park in 2022, and Brockway Mountain Drive looks out over Lake Superior.</li><li><b>Lake Superior shore:</b> Marquette, the beaches near Munising and Pictured Rocks, and Whitefish Point all face open water to the north.</li><li><b>Headlands International Dark Sky Park, Mackinaw City:</b> an Emmet County park on the Straits that became an International Dark Sky Park in 2011. Its grounds are open 24 hours a day, all year.</li><li><b>Lower Peninsula dark sky preserves:</b> Michigan has six state dark sky preserves, including Port Crescent State Park in the Thumb and Lake Hudson Recreation Area near the Ohio line. They are dark, but further south, so they need a bigger storm.</li></ul><p>Face north with nothing tall in the way; a Great Lakes beach is ideal. Test your own spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'What it looks like from Michigan', html: `<p>On an ordinary active night in the Upper Peninsula the aurora is a pale green arc or glow low in the north, sometimes with rays. In dim light the eye sees little colour, while a phone on night mode, holding the shutter open for a few seconds, records the green. Take a test photo toward the north: if the photo shows colour you cannot see, the aurora is there. In strong storms it climbs high, turns red and pink at the top and can fill the sky, even over Detroit. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure for your phone or camera.</p>` },
    { h: 'Best time and season', html: `<p>Look from late August to April, when nights are long, between about 10 pm and 2 am, though in a storm it can appear any time it is dark. Around the spring and autumn equinoxes active nights tend to be more common. A bright moon washes out faint displays, so the nights around new moon are best. Lake-effect cloud is the big problem from late autumn through winter, especially on the Superior shore, which is why each verdict above also checks the local cloud forecast.</p>` },
    { h: 'Getting an alert', html: `<p>In the UP a decent display can come and go within an hour, so timing matters. The verdicts above combine NOAA’s aurora model with the cloud forecast for each city, and the <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. Further south, compare with <a href="/guides/northern-lights-ohio/">northern lights in Ohio</a>.</p>` },
  ],
  faq: [
    ['Can you see the northern lights in Michigan?', 'Yes. The Upper Peninsula sees them on active nights from about Kp 3½ to 4, the Straits of Mackinac from about Kp 4½, Grand Rapids from about Kp 6 and Detroit from about Kp 6½.'],
    ['Will the northern lights be visible in Michigan tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdicts for Marquette, Grand Rapids and Detroit check NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in Michigan to see the northern lights?', 'The Keweenaw Peninsula and Copper Harbor, because they are the furthest north and very dark. The Lake Superior shore around Marquette and Whitefish Point, and the Headlands International Dark Sky Park at Mackinaw City, are also excellent.'],
    ['What time is best to see the northern lights in Michigan?', 'Usually between 10 pm and 2 am, from late August to April, on a clear night with little moonlight. During a strong storm it can show from nightfall onward.'],
    ['Which direction should I look?', 'North. Away from the biggest storms the aurora sits low on the northern horizon, so a Great Lakes beach or a hilltop with an open north view is best.'],
  ],
  sources: [
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['NOAA SWPC: space weather scales (storm frequency)', 'https://www.swpc.noaa.gov/noaa-scales-explanation'],
    ['Emmet County: Headlands International Dark Sky Park', 'https://emmetcounty.org/experiences/headlands/index.php'],
    ['MSU Extension: the Headlands, International Dark Sky Park', 'https://www.canr.msu.edu/news/the_headlands_international_dark_sky_park'],
    ['NASA Earth Observatory: historic geomagnetic storm, May 2024', 'https://earthobservatory.nasa.gov/images/152815/historic-geomagnetic-storm-dazzles'],
  ],
  related: ['northern-lights-ohio', 'northern-lights-ontario', 'geomagnetic-storm-today'],
};
