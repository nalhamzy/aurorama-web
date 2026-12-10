// Target: "northern lights idaho" (Keyword Planner worldwide 100–1K), 2026-12-10.
// SERP 2026-12-10: Visit Idaho’s Priest Lake first-person guide, Boise news "best spots" pieces, radio-station
// listicles. They name the Panhandle and Stanley but none gives a Kp per place or says how much easier Sandpoint is
// than Boise. Live verdict for Boise plus a computed Kp for Idaho spots, from the same model as the city pages.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor, kpOdds } from '../geo.mjs';

const HOUR = 3600e3;
const ID = (c) => c.region === 'Idaho' && c.country === 'United States';

// Viewing spots, north to south. [key, name, lat, lon, note]
const SPOTS = [
  ['priest', 'Priest Lake', 48.58, -116.87, 'The far north of the Panhandle; Visit Idaho’s writer calls it the most reliable spot.'],
  ['sandpoint', 'Sandpoint and Schweitzer, Lake Pend Oreille', 48.27, -116.55, 'Big lake, Selkirk foothills, small town.'],
  ['cda', 'Coeur d’Alene', 47.68, -116.78, 'Largest Panhandle city: drive out of town for a dark north view.'],
  ['heyburn', 'Heyburn State Park, Chatcolet Lake', 47.35, -116.77, 'Lake and the Trail of the Coeur d’Alenes bridge, south of Coeur d’Alene.'],
  ['palouse', 'Palouse farmland, US 95 north of Moscow', 46.85, -117.0, 'Rolling open fields with wide horizons.'],
  ['stanley', 'Stanley, Central Idaho Dark Sky Reserve', 44.22, -114.94, 'Sawtooth valley in the US’s first International Dark Sky Reserve.'],
  ['ketchum', 'Ketchum and Sun Valley', 43.68, -114.36, 'South end of the same reserve.'],
  ['craters', 'Craters of the Moon National Monument', 43.42, -113.52, 'International Dark Sky Park; Loop Road closed to cars in winter.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const boise = (k) => k.by((c) => c.slug === 'boise-idaho')[0]?.kpNeeded ?? kpOf('craters');

export default {
  slug: 'northern-lights-idaho',
  published: '2026-12-10',
  nav: 'Northern lights in Idaho',
  dek: 'Tonight’s verdict for Boise, the Kp each Idaho spot needs from Priest Lake to Craters of the Moon, and where to go.',
  title: 'Northern Lights Idaho: Tonight’s Forecast & Best Spots',
  description: 'Can you see the northern lights in Idaho tonight? Live verdict for Boise and the Kp each spot needs, from Priest Lake and Sandpoint to Stanley.',
  h1: 'Northern lights in Idaho: tonight and where to look',
  lede: 'You can see the northern lights in Idaho during geomagnetic storms, and the state is a long one: the Panhandle around Priest Lake and Sandpoint needs a far smaller storm than Boise, which sits about five degrees of latitude further south. Below is tonight’s answer, updated every hour from NOAA data and the cloud forecast, and the Kp each Idaho viewing spot needs.',
  cities: ID,
  live: (k) => {
    const list = k.by(ID).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Idaho spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even ${k.esc(SPOTS[0].name)}, the easiest spot in Idaho, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not an Idaho aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td><td class="small">${k.esc(kpOdds(s.kp).short)}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Idaho’s best viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th><th>How often</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it. "How often" uses NOAA’s count of storm days per 11-year solar cycle.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How often can you see it from Idaho?', html: `<p>NOAA’s storm scale names Idaho. In a G2 (moderate) storm, Kp 6, it says the aurora “has been seen as low as New York and Idaho (typically 55° geomagnetic lat.)”, and it counts about 360 G2 days in an 11-year solar cycle. By our model Priest Lake sits at about ${Math.abs(geomagneticLatitude(48.58, -116.87)).toFixed(1)}° geomagnetic latitude, right on that line, while Boise is near ${Math.abs(geomagneticLatitude(43.615, -116.2)).toFixed(1)}°.</p><p>That gap is the whole story of Idaho aurora. The Panhandle needs about <b>Kp ${k.fmtKp(kpOf('priest'))} at Priest Lake and Sandpoint</b> and <b>Kp ${k.fmtKp(kpOf('cda'))} at Coeur d’Alene</b>, so a minor storm can do it. The south needs a strong-to-severe storm: about <b>Kp ${k.fmtKp(kpOf('stanley'))} at Stanley and Craters of the Moon</b> and <b>Kp ${k.fmtKp(boise(k))} in <a href="/northern-lights/boise-idaho/">Boise</a></b>. NOAA counts about 900 G1 days per cycle but only about 130 G3 days, so the north sees it several times as often. Watch the <a href="/kp-index/">live Kp index</a> for the next storm.</p>` },
    { h: 'North Idaho: the Panhandle', html: `<ul><li><b>Priest Lake:</b> the northernmost of the big lakes, close to the Canadian border and with few lights. In <a href="https://visitidaho.org/travel-tips/where-to-find-the-northern-lights-in-idaho/" rel="noopener">Visit Idaho’s own guide</a> a local writer names it the most reliable spot, mentioning the beach by the Priest Lake Museum, and suggests a group, a headlamp and bear spray.</li><li><b>Sandpoint and Lake Pend Oreille:</b> the lake gives open water to look across; Schweitzer, the ski hill above town, is the high ground (the same guide mentions summer lift rides).</li><li><b>Coeur d’Alene and Heyburn State Park:</b> Coeur d’Alene is the Panhandle’s biggest city, so head out of town. Visit Idaho points to Heyburn State Park on Chatcolet Lake, near Plummer and St. Maries, for views north from the Trail of the Coeur d’Alenes bridge.</li><li><b>The Palouse:</b> a night drive on US 95 north of Moscow, across open farmland with wide horizons.</li></ul><p>Face north with nothing tall in the way. Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'Southern Idaho: Stanley and Craters of the Moon', html: `<p>The south needs bigger storms, but it has the darkest protected skies in the state. The <b>Central Idaho Dark Sky Reserve</b>, about 1,416 square miles from Ketchum and Sun Valley to Stanley and the Sawtooth National Recreation Area, became the first International Dark Sky Reserve in the US in December 2017, according to the <a href="https://stanleycc.org/blog/posts/central-idaho-dark-sky-reserve/" rel="noopener">Stanley-Sawtooth Chamber of Commerce</a>. The lakes around Stanley (Redfish, Stanley, Pettit and Alturas) give open water and mountain silhouettes; pick a shore with a low view north.</p><p><b>Craters of the Moon National Monument</b> was named an International Dark Sky Park, silver tier, in September 2017, the National Park Service says. The park notes that glow from far-off cities such as Idaho Falls and Twin Falls still reaches its sky. In winter the Loop Road is typically closed to motor vehicles from mid-November to mid-April and cars can go no further than the visitor center parking lot, so plan to watch from there or go in on skis or snowshoes.</p>` },
    { h: 'Boise, light and winter fog', html: `<p>From Boise you need about Kp ${k.fmtKp(boise(k))}, a severe storm, and the city’s glow hides the faint edge of a display. On a storm night drive away from the Treasure Valley to high ground with a dark northern view, and point a phone north on night mode: the camera often shows red or pink that the eye sees as a faint grey glow. Our <a href="/camera-settings/">camera settings calculator</a> gives exposures.</p><p>The other Boise problem is winter cloud. The National Weather Service office in Boise describes “low clouds and fog trapped under winter valley inversions” as a hard forecast problem: on those days the valley can be grey while the mountains above sit in clear air. The live verdict above checks Boise’s cloud forecast; if it says cloud, the high country may still be clear.</p>` },
    { h: 'Best time and season', html: `<p>Look from late August to April, between about 10 pm and 2 am, though in a storm it can appear any time it is dark. Active nights tend to be a little more common around the spring and autumn equinoxes, and the nights around new moon are best. The <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. For the neighbouring states, see <a href="/guides/northern-lights-montana/">northern lights in Montana</a> and <a href="/guides/northern-lights-washington/">Washington</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Idaho?', `Yes, during geomagnetic storms. NOAA says aurora has been seen as low as Idaho in G2 (Kp 6) storms. By our model the Panhandle needs about Kp ${k.fmtKp(kpOf('priest'))} at Priest Lake, Stanley about Kp ${k.fmtKp(kpOf('stanley'))} and Boise about Kp ${k.fmtKp(boise(k))}.`],
    ['Will the northern lights be visible in Idaho tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdict for Boise checks NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in Idaho to see the northern lights?', 'The Panhandle, because it is furthest north: Priest Lake, Sandpoint and Lake Pend Oreille need the smallest storms. In the south, the Central Idaho Dark Sky Reserve around Stanley and Craters of the Moon have the darkest skies but need a strong storm.'],
    ['Can you see the northern lights from Boise?', `Only in severe storms. Boise needs about Kp ${k.fmtKp(boise(k))} by our model, and city light and winter valley fog hide faint displays. Get above the valley with a dark view north, and use a phone camera, which picks up more color than the eye.`],
    ['Is the Central Idaho Dark Sky Reserve good for the aurora?', `It is one of the darkest places in the US, but it lies in southern Idaho, so it needs about Kp ${k.fmtKp(kpOf('stanley'))}. On a strong storm night its dark sky makes a display easier to see than from a city at the same latitude.`],
  ],
  sources: [
    ['NOAA SWPC: space weather scales (G2: “as low as New York and Idaho”)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['Stanley-Sawtooth Chamber: Central Idaho Dark Sky Reserve', 'https://stanleycc.org/blog/posts/central-idaho-dark-sky-reserve/'],
    ['NPS: Craters of the Moon designated an International Dark Sky Park', 'https://www.nps.gov/crmo/learn/news/craters-of-the-moon-designated-an-international-dark-sky-park.htm'],
    ['NPS: Craters of the Moon in winter (Loop Road closure)', 'https://www.nps.gov/thingstodo/craters-in-winter.htm'],
    ['NWS Boise: model view of winter inversion evolution', 'https://www.weather.gov/media/wrh/online_publications/talite/talite0507.pdf'],
  ],
  related: ['northern-lights-montana', 'northern-lights-washington', 'northern-lights-usa'],
};
