// Target: "northern lights ohio" (Keyword Planner worldwide 10K–100K, low competition), 2026-12-09.
// Ohio sits at about 48.5–51 degrees geomagnetic latitude, so it needs a strong (G3+) storm. This page gives
// live verdicts for Cleveland, Columbus and Cincinnati and a computed Kp for Ohio’s darkest viewing spots.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const OH = (c) => c.region === 'Ohio';

// Viewing spots, north to south. Kp needed comes from the same model as the city pages.
const SPOTS = [
  ['Headlands Beach State Park, Mentor', 41.76, -81.29, 'Lake Erie beach with open water to the north.'],
  ['Maumee Bay State Park, near Toledo', 41.68, -83.37, 'Flat Lake Erie shore, low northern horizon.'],
  ['Kelleys Island, Lake Erie', 41.60, -82.70, 'Island north shore, away from mainland lights.'],
  ['Geauga Observatory Park, Montville', 41.47, -81.06, 'Ohio’s first International Dark Sky Park.'],
  ['John Glenn Astronomy Park, Hocking Hills', 39.48, -82.56, 'Dark observing field near Logan in the southeast.'],
].map(([name, lat, lon, note]) => ({ name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));

export default {
  slug: 'northern-lights-ohio',
  published: '2026-12-10',
  nav: 'Northern lights in Ohio',
  dek: 'Tonight’s verdict for Cleveland, Columbus and Cincinnati, the Kp each Ohio dark-sky spot needs, and where to go.',
  title: 'Northern Lights Ohio: Tonight’s Forecast & Best Spots',
  description: 'Northern lights in Ohio tonight? Live verdicts for Cleveland, Columbus and Cincinnati, and the Kp each spot from Lake Erie to Hocking Hills needs.',
  h1: 'Northern lights in Ohio: tonight and where to look',
  lede: 'Can you see the northern lights in Ohio? Yes, but only during strong geomagnetic storms, and the Lake Erie shore gets them first. Most nights the aurora stays over Canada; it reaches Ohio when a storm pushes it south, so the question is always how strong tonight’s storm is and how far north you stand. Below is tonight’s answer, updated every hour from NOAA data and the cloud forecast, and the Kp each Ohio viewing spot needs.',
  cities: OH,
  live: (k) => {
    const list = k.by(OH).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const easiest = SPOTS.reduce((a, b) => (a.kp <= b.kp ? a : b));
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Ohio spots below, if the sky is clear and dark. Look north, low on the horizon.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even ${k.esc(easiest.name)}, one of the easiest places in Ohio, needs about Kp ${k.fmtKp(easiest.kp)}, so tonight is not an Ohio aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Ohio’s best viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages; it is the Kp at which the aurora should show low on the northern horizon. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: [
    { h: 'How strong a storm does Ohio need?', html: `<p>Ohio lies at about 48½ to 51 degrees geomagnetic latitude, well south of the auroral oval on a normal night. By our model the Kp index (0 to 9) has to reach about <b>6½ to 7 along Lake Erie</b> (Toledo, Cleveland, Mentor), <b>7½ in Columbus</b> and <b>8 in Cincinnati and the Hocking Hills</b>. Kp 7 is a G3 “strong” storm on NOAA’s scale and Kp 8 a G4 “severe” one.</p><p>NOAA puts G3 storms at about 200 per 11-year solar cycle and G4 storms at about 100, bunched around solar maximum, which came in late 2024. The 10–11 May 2024 storm reached G5, the top of the scale, and the aurora was seen across the United States, as far south as Florida; 10 October 2024 was another night when Ohio saw it. Track the live numbers on our <a href="/kp-index/">Kp index page</a> or the city pages for <a href="/northern-lights/cleveland-ohio/">Cleveland</a> and <a href="/northern-lights/columbus-ohio/">Columbus</a>.</p>` },
    { h: 'Where to watch in Ohio', html: `<ul><li><b>Lake Erie shoreline:</b> the most northerly part of the state and the only place with a truly flat north horizon. Headlands Beach State Park in Mentor, Maumee Bay State Park east of Toledo and the north shore of Kelleys Island all look straight out over the water.</li><li><b>Geauga Observatory Park, Montville:</b> a 1,100-acre county park that became Ohio’s first International Dark Sky Park in 2011. It is open until 11 pm outside summer (1 am from Memorial Day to Labor Day), so plan around closing time.</li><li><b>John Glenn Astronomy Park, Hocking Hills:</b> a dark observing field run by the Friends of Hocking Hills State Park. The skies are far darker than near the cities, but it is in southern Ohio, so it needs a bigger storm than the lake shore.</li></ul><p>Whatever you choose, face north with nothing tall in the way and get away from street lights. Not sure about your own backyard? Put it into our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'What it looks like from Ohio', html: `<p>From Ohio the aurora is usually a faint grey or pinkish glow low in the north, sometimes with pale vertical rays. In dim light the eye sees little colour, while a phone on night mode, holding the shutter open for a few seconds, records the green and red. Take a test photo toward the north: if the photo shows colour you cannot see, the aurora is there. In the biggest storms it climbs overhead and turns red and pink, bright enough to see from a suburb. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure for your phone or camera.</p>` },
    { h: 'Best time and season', html: `<p>Storms can happen in any month, but Ohio nights are long and dark from September to March. The best hours are usually between about 10 pm and 2 am local time, though during a big storm it can show any time after full dark. A bright moon washes out faint displays, and Lake Erie cloud in late autumn and winter is the biggest problem, which is why each verdict above also checks the local cloud forecast.</p>` },
    { h: 'Getting an alert', html: `<p>A storm warning on the news tells you a storm is coming, not whether your sky will be clear when it peaks. The verdicts above combine NOAA’s aurora model with the cloud forecast for each city, and the <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. For what the storm levels mean, see <a href="/guides/geomagnetic-storm-today/">geomagnetic storm today</a>.</p>` },
  ],
  faq: [
    ['Can you see the northern lights in Ohio?', 'Yes, during strong geomagnetic storms. By our model the Lake Erie shore needs about Kp 6½ to 7, Columbus about Kp 7½ and Cincinnati about Kp 8. On quiet nights, which are most nights, it is not visible from Ohio.'],
    ['Will the northern lights be visible in Ohio tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdicts for Cleveland, Columbus and Cincinnati check NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in Ohio to see the northern lights?', 'The Lake Erie shore, because it is the furthest north and has an open northern horizon: Headlands Beach State Park, Maumee Bay State Park or Kelleys Island. Geauga Observatory Park is the darkest site in the north of the state.'],
    ['What time is best to see the northern lights in Ohio?', 'Usually between 10 pm and 2 am, on a clear, moonless night during a storm of Kp 7 or more. During the strongest storms it can show from nightfall onward.'],
    ['Which direction should I look?', 'North. From Ohio the aurora normally sits low on the northern horizon, so find a view with nothing tall in the way, such as a Lake Erie beach.'],
  ],
  sources: [
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['NOAA SWPC: space weather scales (storm frequency)', 'https://www.swpc.noaa.gov/noaa-scales-explanation'],
    ['Geauga Park District: Observatory Park', 'https://www.geaugaparkdistrict.org/park/observatory-park/'],
    ['John Glenn Astronomy Park (Friends of Hocking Hills State Park)', 'https://www.jgap.info/'],
    ['NASA Earth Observatory: historic geomagnetic storm, May 2024', 'https://earthobservatory.nasa.gov/images/152815/historic-geomagnetic-storm-dazzles'],
  ],
  related: ['northern-lights-michigan', 'geomagnetic-storm-today', 'aurora-map'],
};
