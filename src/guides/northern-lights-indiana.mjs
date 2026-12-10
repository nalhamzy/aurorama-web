// Target: "northern lights indiana" (Keyword Planner worldwide 1K–10K), pulled 2026-12-09/10.
// SERP 2026-12-10: IndyStar/WTHR/WFYI storm-night articles syndicated on Yahoo and AOL, Only In Your State and a tour
// operator. They say "go north" and name Indiana Dunes, but none gives a Kp per place or says how rare the south is.
// Live verdict for Indianapolis (and Chicago, the nearest big city to the Dunes) plus a computed Kp per Indiana spot.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const IN = (c) => c.region === 'Indiana' && c.country === 'United States';

// Viewing spots, north to south. [key, name, lat, lon, note]
const SPOTS = [
  ['kemil', 'Kemil Beach, Indiana Dunes National Park', 41.66, -87.01, 'The park’s one lot open 24 hours; Lake Michigan to the north.'],
  ['dunessp', 'Indiana Dunes State Park, Chesterton', 41.66, -87.06, 'Over three miles of Lake Michigan beach; check park hours.'],
  ['pokagon', 'Pokagon State Park, Angola', 41.71, -85.02, 'Lakes in the far north-east corner of the state.'],
  ['prophet', 'Prophetstown State Park, near Lafayette', 40.50, -86.82, 'Open prairie with a wide, flat horizon.'],
  ['link', 'Goethe Link Observatory, near Martinsville', 39.55, -86.40, 'Run by the Indiana Astronomical Society; open only on its event nights.'],
  ['brown', 'Brown County State Park, Nashville', 39.17, -86.22, 'Hill-top overlooks in the south-central hills.'],
  ['hoosier', 'Hoosier National Forest, near Bedford', 38.88, -86.50, 'The darkest large area in the south of the state.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const city = (k, slug) => k.by((c) => c.slug === slug)[0]?.kpNeeded;
const indy = (k) => city(k, 'indianapolis-indiana') ?? kpOf('link');

export default {
  slug: 'northern-lights-indiana',
  published: '2026-12-10',
  nav: 'Northern lights in Indiana',
  dek: 'Tonight’s verdict for Indianapolis, the Kp each Indiana spot from the Dunes to the Hoosier National Forest needs, and where to go.',
  title: 'Northern Lights Indiana: Tonight’s Forecast & Best Spots',
  description: 'Can you see the northern lights in Indiana tonight? A live verdict for Indianapolis and the Kp each spot from Indiana Dunes to the Hoosier forest needs.',
  h1: 'Northern lights in Indiana: tonight and where to look',
  lede: 'You can see the northern lights in Indiana, but only during strong geomagnetic storms, and the Lake Michigan shore at Indiana Dunes gets them first. On an ordinary night the aurora stays over Canada; a storm has to push it hundreds of miles south before it shows low in the north over Indiana, and a stronger one again before it reaches Indianapolis or the southern hills. Below is tonight’s answer, updated every hour from NOAA data and the cloud forecast, and the Kp each Indiana viewing spot needs.',
  cities: IN,
  live: (k) => {
    const list = k.by((c) => IN(c) || c.slug === 'chicago-illinois').sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Indiana spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even the Lake Michigan shore, the easiest place in Indiana, needs about Kp ${k.fmtKp(kpOf('kemil'))}, so tonight is not an Indiana aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Indiana’s viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How strong a storm does Indiana need?', html: `<p>By our model the Kp index (0 to 9) must reach about <b>${k.fmtKp(kpOf('kemil'))} on the Lake Michigan shore and in the north-east corner around Angola</b>, <b>${k.fmtKp(kpOf('prophet'))} around Lafayette</b>, <b>${k.fmtKp(indy(k))} in <a href="/northern-lights/indianapolis-indiana/">Indianapolis</a></b> and <b>${k.fmtKp(kpOf('hoosier'))} in the Hoosier National Forest</b>. That is a strong (G3) storm for the north and a severe (G4) one for the south.</p><p>NOAA’s storm scale says a G3 storm has brought the aurora “as low as Illinois and Oregon” and counts about 200 of them per 11-year solar cycle, on about 130 days; G4 storms, which have reached Alabama, come about 100 times per cycle, on about 60 days. Most of those days fall near solar maximum, which NASA and NOAA announced in October 2024. The G5 storm of 10–11 May 2024, which NASA called the strongest in over two decades, reached Kp 9, well past what even southern Indiana needs. Watch the <a href="/kp-index/">live Kp index</a> for the next one.</p>` },
    { h: 'Where to watch in Indiana', html: `<ul><li><b>Indiana Dunes National Park:</b> the National Park Service says Lake Michigan’s “massive footprint to the north” keeps the sky over the lakefront much darker than the land around it, and that the aurora is occasionally seen there. Kemil Beach, by Beverly Shores, is the park’s dark-sky site and its only parking lot open 24 hours; Porter Beach and West Beach close at 9 pm and the other lots at 11 pm (Central time).</li><li><b>Indiana Dunes State Park:</b> more than three miles of Lake Michigan beach next door, also facing north over open water. Check the park’s hours before planning a late night.</li><li><b>North-east Indiana:</b> Pokagon State Park and the lakes around Angola are as far north as the Dunes and far from Chicago’s glow.</li><li><b>Central Indiana:</b> Prophetstown State Park’s prairie near Lafayette gives a flat, open horizon. The Goethe Link Observatory near Martinsville belongs to Indiana University and is run by the Indiana Astronomical Society; it is open to the public only on the society’s event nights.</li><li><b>Southern Indiana:</b> Brown County State Park and the Hoosier National Forest have the darkest skies in the south but need the strongest storms.</li></ul><p>Face north with nothing tall in the way. Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'Can you see it from Indianapolis?', html: `<p>Only in big storms, and best by camera. The city needs about Kp ${k.fmtKp(indy(k))}, and city light hides all but the brightest part of a display. When a severe storm is on, drive out of the city to a field or park with a dark view north, point a phone north on night mode and check the photo: it often shows red or pink that the eye sees as faint grey. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure.</p>` },
    { h: 'Weather, season and the best hours', html: `<p>Cloud is the main obstacle. In late autumn and winter, cold air crossing Lake Michigan builds lake-effect cloud and snow along the north-west Indiana shore, so on some storm nights the Dunes are overcast while central Indiana is clear, and the other way round. Each verdict above checks the local cloud forecast, so compare places before you drive.</p><p>Look from late August to April, between about 10 pm and 2 am, though in a storm the aurora can appear any time it is dark. Moonless nights are best. The <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. Further north the odds improve quickly: see <a href="/guides/northern-lights-michigan/">northern lights in Michigan</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Indiana?', `Yes, during strong geomagnetic storms. By our model the Lake Michigan shore needs about Kp ${k.fmtKp(kpOf('kemil'))}, Indianapolis about Kp ${k.fmtKp(indy(k))} and the southern hills about Kp ${k.fmtKp(kpOf('hoosier'))}.`],
    ['Will the northern lights be visible in Indiana tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdict checks NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in Indiana to see the northern lights?', 'The Lake Michigan shore at Indiana Dunes, where the lake gives a dark northern horizon. Kemil Beach in Indiana Dunes National Park keeps its parking lot open 24 hours. Pokagon State Park in the north-east corner is about as good.'],
    ['Can you see the northern lights from Indianapolis?', `Only in severe storms. Indianapolis needs about Kp ${k.fmtKp(indy(k))}, and the city’s light hides faint displays, so drive out to a dark spot and use a phone camera pointed north.`],
    ['What time should I look?', 'Usually between about 10 pm and 2 am, facing north. In a big storm the aurora can show as soon as it is dark and can climb high in the sky.'],
  ],
  sources: [
    ['National Park Service: stargazing at Indiana Dunes', 'https://www.nps.gov/indu/stargazing.htm'],
    ['Indiana DNR: Indiana Dunes State Park', 'https://www.in.gov/dnr/state-parks/parks-lakes/indiana-dunes-state-park/'],
    ['NOAA SWPC: space weather scales (storm frequency)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['NASA: the Sun reaches the maximum phase of its 11-year cycle', 'https://science.nasa.gov/science-research/heliophysics/nasa-noaa-sun-reaches-maximum-phase-in-11-year-solar-cycle/'],
    ['NASA Earth Observatory: historic geomagnetic storm, May 2024', 'https://science.nasa.gov/earth/earth-observatory/historic-geomagnetic-storm-dazzles-152815'],
  ],
  related: ['northern-lights-michigan', 'northern-lights-ohio', 'geomagnetic-storm-today'],
};
