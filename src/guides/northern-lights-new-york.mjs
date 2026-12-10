// Target: "northern lights new york" (Keyword Planner worldwide 1K–10K, rising), 2026-12-10.
// SERP 2026-12-10: CBS/NBC/Fox 5 storm-night articles, Time Out, Secret NYC, tour-operator pages. They name the
// Adirondacks and "upstate", but none gives a Kp per place or separates the St. Lawrence from New York City.
// Live verdicts for New York City, Buffalo, Rochester and Syracuse plus a computed Kp for upstate spots.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const NY = (c) => c.region === 'New York' && c.country === 'United States';

// Viewing spots, north to south. [key, name, lat, lon, note]
const SPOTS = [
  ['massena', 'St. Lawrence River shore, Massena', 44.93, -74.89, 'On the river at the Canadian border, the far north of the state.'],
  ['thousand', 'Thousand Islands, Clayton', 44.24, -76.09, 'River islands where the St. Lawrence leaves Lake Ontario.'],
  ['tupper', 'Adirondack Sky Center, Tupper Lake', 44.22, -74.46, 'Free public observing nights, weather permitting.'],
  ['hamlin', 'Lake Ontario shore, Hamlin (west of Rochester)', 43.36, -77.95, 'Open lake to the north; check park hours.'],
  ['seneca', 'Seneca Lake, Watkins Glen', 42.38, -76.87, 'Look north up the length of the lake.'],
  ['catskills', 'Northern Catskills, near Palenville', 42.19, -74.06, 'High ground within a drive of New York City.'],
  ['montauk', 'Montauk, Long Island', 41.07, -71.86, 'Eastern tip of Long Island, away from the city’s glow.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const city = (k, slug) => k.by((c) => c.slug === slug)[0]?.kpNeeded;

export default {
  slug: 'northern-lights-new-york',
  published: '2026-12-10',
  nav: 'Northern lights in New York',
  dek: 'Tonight’s verdict for New York City, Buffalo, Rochester and Syracuse, the Kp each upstate spot needs, and where to go.',
  title: 'Northern Lights New York: Tonight’s Forecast & Best Spots',
  description: 'Can you see the northern lights in New York tonight? Live verdicts for NYC, Buffalo, Rochester and Syracuse, and the Kp each upstate spot needs.',
  h1: 'Northern lights in New York: tonight and where to look',
  lede: 'Can you see the northern lights in New York? Yes, during geomagnetic storms, but where you stand in the state changes the odds a lot: the St. Lawrence Valley and the Adirondacks need a moderate storm, Rochester and Buffalo a moderate-to-strong one, and New York City a severe one. Below is tonight’s answer, updated every hour from NOAA data and the cloud forecast, and the Kp each New York viewing spot needs.',
  cities: NY,
  live: (k) => {
    const list = k.by(NY).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} New York spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even the ${k.esc(SPOTS[0].name)}, the easiest spot in New York, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not a New York aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at New York’s best viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages; it is the Kp at which the aurora should show low on the northern horizon. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How often can you see it from New York?', html: `<p>By our model the Kp index (0 to 9) must reach about <b>${k.fmtKp(kpOf('massena'))} on the St. Lawrence</b>, <b>${k.fmtKp(kpOf('tupper'))} in the Adirondacks and the Thousand Islands</b>, <b>${k.fmtKp(city(k, 'rochester-new-york') ?? kpOf('hamlin'))} in <a href="/northern-lights/rochester-new-york/">Rochester</a></b>, <b>${k.fmtKp(city(k, 'buffalo-new-york') ?? kpOf('hamlin'))} in Buffalo and Syracuse</b>, <b>${k.fmtKp(kpOf('seneca'))} in the Finger Lakes and the Catskills</b> and <b>${k.fmtKp(city(k, 'new-york-new-york') ?? kpOf('montauk'))} in <a href="/northern-lights/new-york-new-york/">New York City</a> and on Long Island</b>.</p><p>NOAA’s own storm scale names the state: in a G2 storm (Kp 6), it says, the aurora “has been seen as low as New York and Idaho”, and it counts about 600 G2 storms per 11-year solar cycle. That is the north of the state. For the city you need a G4 storm (Kp 8), which NOAA puts at about 100 per cycle, on about 60 days. The G5 storm of 10–11 May 2024, the strongest in over two decades, went further still, to Kp 9. Watch the <a href="/kp-index/">live Kp index</a> for the next one.</p>` },
    { h: 'Where to watch in New York', html: `<ul><li><b>St. Lawrence Valley and the Thousand Islands:</b> the most northerly part of the state, with the river giving a wide, flat view. The easiest place in New York to catch a moderate storm.</li><li><b>Adirondacks:</b> Adirondack Park is the largest park in the lower 48 states, with few towns and dark skies. The Adirondack Sky Center and Observatory in Tupper Lake holds free public observing nights, weather permitting; lake shores such as Tupper, Saranac and Long Lake give a low northern horizon.</li><li><b>Lake Ontario shore:</b> from Niagara to Oswego the south shore looks north across open water. Many shore parks close at dusk (Chimney Bluffs State Park, for example, is open dawn to dusk), so check access before you go.</li><li><b>Finger Lakes:</b> the lakes run north to south, so standing at the south end of Seneca or Cayuga Lake gives a long view north up the water.</li><li><b>From New York City:</b> the Catskills or the east end of Long Island at Montauk are the nearest darker skies, but both still need a severe storm.</li></ul><p>Face north with nothing tall in the way. Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'Can you see it from New York City?', html: `<p>Only in big storms, and mostly by camera. The city needs about Kp ${k.fmtKp(city(k, 'new-york-new-york') ?? kpOf('montauk'))}, and street light and skyglow hide all but the brightest part of a display. If a G4 storm is on, get to a shore or park with a dark northern view, point a phone north on night mode, and check the photo: it often shows red or pink that the eye reads as faint grey. A bridge, pier or rooftop facing north over water works better than a street. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure.</p>` },
    { h: 'What it looks like and the weather', html: `<p>From upstate New York the aurora usually sits low in the north as a grey-green glow or pale pillars, rising higher and turning red and pink in strong storms. Cloud is the main obstacle: from late autumn through winter the Great Lakes produce lake-effect cloud and snow downwind of Lake Erie and Lake Ontario, so Buffalo, the Tug Hill and Syracuse can be overcast while the Adirondacks or the Hudson Valley are clear. Each verdict above checks the local cloud forecast, so compare the four cities on a storm night before choosing where to drive.</p>` },
    { h: 'Best time and season', html: `<p>Look from late August to April, between about 10 pm and 2 am, though in a storm it can appear any time it is dark. Active nights tend to be more common around the spring and autumn equinoxes, and the nights around new moon are best. The <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. For the neighbouring states, see <a href="/guides/northern-lights-pennsylvania/">northern lights in Pennsylvania</a> and <a href="/guides/northern-lights-michigan/">Michigan</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in New York?', `Yes, during geomagnetic storms. By our model the St. Lawrence Valley needs about Kp ${k.fmtKp(kpOf('massena'))}, the Adirondacks about Kp ${k.fmtKp(kpOf('tupper'))}, Rochester and Buffalo about Kp ${k.fmtKp(city(k, 'buffalo-new-york') ?? kpOf('hamlin'))} and New York City about Kp ${k.fmtKp(city(k, 'new-york-new-york') ?? kpOf('montauk'))}.`],
    ['Will the northern lights be visible in New York tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdicts for New York City, Buffalo, Rochester and Syracuse check NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in New York to see the northern lights?', 'The far north: the St. Lawrence Valley, the Thousand Islands and the Adirondacks around Tupper Lake and Saranac Lake. The Lake Ontario shore is also good because it faces north over open water.'],
    ['Can you see the northern lights in New York City?', `Rarely. The city needs about Kp ${k.fmtKp(city(k, 'new-york-new-york') ?? kpOf('montauk'))}, a severe storm, and light pollution hides faint displays. In those storms a phone camera pointed north from a dark shore usually shows more than the eye.`],
    ['Which direction should I look?', 'North. Away from the biggest storms the aurora sits low on the northern horizon, so a lake shore or a hilltop with an open view north is best.'],
  ],
  sources: [
    ['NOAA SWPC: space weather scales (storm frequency)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['Tupper Lake tourism: Adirondack Sky Center and Observatory', 'https://www.tupperlake.com/attractions/adirondack-sky-center-and-observatory'],
    ['NY State Parks: Chimney Bluffs State Park', 'https://parks.ny.gov/parks/chimneybluffs/details.aspx'],
    ['NASA Earth Observatory: historic geomagnetic storm, May 2024', 'https://science.nasa.gov/earth/earth-observatory/historic-geomagnetic-storm-dazzles-152815'],
  ],
  related: ['northern-lights-michigan', 'northern-lights-ohio', 'geomagnetic-storm-today'],
};
