// Target: "northern lights iowa" (Keyword Planner worldwide 100–1K), 2026-12-10.
// SERP 2026-12-10: Only In Your State listicle, a tour operator’s "is Iowa too far south" post, TV-station storm
// posts. None gives a Kp per place or notices that the north-east (Decorah) and the lakes (Okoboji) need about
// one Kp less than Des Moines and Whiterock by the same model.
// Live verdict for Des Moines plus a computed Kp for Iowa spots.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor, kpOdds } from '../geo.mjs';

const HOUR = 3600e3;
const IA = (c) => c.region === 'Iowa' && c.country === 'United States';

// Viewing spots, easiest first. [key, name, lat, lon, note]
const SPOTS = [
  ['decorah', 'Decorah and the Driftless (north-east Iowa)', 43.30, -91.79, 'Bluffs and ridgetops of Winneshiek and Allamakee counties.'],
  ['yellow', 'Yellow River State Forest, Allamakee County', 43.15, -91.26, 'Over 8,900 acres; headquarters 3 miles west of Harpers Ferry.'],
  ['okoboji', 'Spirit Lake and Okoboji (Iowa Great Lakes)', 43.42, -95.14, 'North shores look north over open water.'],
  ['clearlake', 'Clear Lake, Cerro Gordo County', 43.14, -93.38, 'North-central Iowa; look north across the lake.'],
  ['whiterock', 'Whiterock Conservancy, Coon Rapids', 41.87, -94.68, 'West-central Iowa; known for its dark star field.'],
  ['desmoines', 'Des Moines (outside town)', 41.59, -93.62, 'Farm roads north of the metro.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }))
  .sort((a, b) => a.kp - b.kp);
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const dsm = (k) => k.by((c) => c.slug === 'des-moines-iowa')[0]?.kpNeeded ?? kpOf('desmoines');
const gap = (a, b) => (Math.round((kpOf(b) - kpOf(a)) * 10) / 10).toFixed(1);

export default {
  slug: 'northern-lights-iowa',
  published: '2026-12-10',
  nav: 'Northern lights in Iowa',
  dek: 'Tonight’s verdict for Des Moines, the Kp each Iowa spot needs from Decorah to Whiterock, and why the north of the state has the edge.',
  title: 'Northern Lights Iowa: Tonight’s Forecast & Best Spots',
  description: 'Can you see the northern lights in Iowa tonight? Live verdict for Des Moines, the Kp each spot needs, and why Decorah and Okoboji beat central Iowa.',
  h1: 'Northern lights in Iowa: tonight and where to look',
  lede: 'You can see the northern lights in Iowa in moderate to strong geomagnetic storms, and the north of the state gets them first: by our model Decorah and the Iowa Great Lakes need noticeably less activity than Des Moines or Whiterock Conservancy. Below is tonight’s answer for Des Moines, updated every hour from NOAA data and the cloud forecast, and the Kp each Iowa viewing spot needs.',
  cities: IA,
  live: (k) => {
    const list = k.by(IA).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Iowa spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even ${k.esc(SPOTS[0].name)}, the easiest area in Iowa, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not an Iowa aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)} <span class="small muted">(${s.kp.toFixed(1)})</span></td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td><td class="small">${k.esc(kpOdds(s.kp).short)}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Iowa’s viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th><th>How often</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon. The figure in brackets is the unrounded value. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it. "How often" uses NOAA’s count of storm days per 11-year solar cycle.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How often can you see it from Iowa?', html: `<p>By our model the Kp index (0 to 9) must reach about <b>${k.fmtKp(kpOf('decorah'))} around Decorah</b>, <b>${k.fmtKp(kpOf('okoboji'))} at Spirit Lake and Okoboji</b>, <b>${k.fmtKp(kpOf('clearlake'))} at Clear Lake</b>, <b>${k.fmtKp(kpOf('whiterock'))} at Whiterock Conservancy</b> and <b>${k.fmtKp(dsm(k))} in <a href="/northern-lights/des-moines-iowa/">Des Moines</a></b>. A Kp of 6 is a moderate (G2) storm, which NOAA counts on about 360 days per 11-year solar cycle; a Kp of 7 is a strong (G3) storm, on about 130 days. So the northern border sees the aurora in a typical G2 storm, while central Iowa usually needs a G3.</p><p>The aurora is centred on the geomagnetic pole, not the geographic one, and over North America the lines of equal geomagnetic latitude run from north-west to south-east. That is why Decorah, in the north-east, needs about ${gap('decorah', 'whiterock')} less than Whiterock Conservancy, and why the north of the state beats the centre by more than its latitude suggests. Watch the <a href="/kp-index/">live Kp index</a>.</p>` },
    { h: 'The May 2024 storm over Iowa', html: `<p>The National Weather Service office in Des Moines keeps a page on the G5 storm of 10–11 May 2024. It says the aurora was seen by many Iowans with clear skies, from as early as sunset, in red, green, blue, pink and purple, and that many had not seen it this vivid in decades. NOAA had issued its first G4 watch since January 2005 the day before. Storms like that are rare; the table above shows what smaller storms reach.</p>` },
    { h: 'Where to watch in Iowa', html: `<ul><li><b>Decorah and the Driftless:</b> the north-east corner has the lowest Kp numbers in the state. Yellow River State Forest in Allamakee County covers more than 8,900 acres, with campgrounds in the Paint Creek Unit that must be reserved; a ridgetop or a field with an open view north beats a wooded valley.</li><li><b>Spirit Lake and Okoboji:</b> the Iowa Great Lakes are close to the Minnesota line, and a north shore gives a long view north over the water.</li><li><b>Clear Lake:</b> a big lake in north-central Iowa; a shoreline facing north works best, away from town lights.</li><li><b>Whiterock Conservancy, Coon Rapids:</b> Travel Iowa says it claims the darkest skies in Iowa, with light pollution kept to a minimum and the Milky Way often visible from its star field. Its Kp is higher than the north’s, but its darkness helps faint glows show.</li><li><b>Preparation Canyon State Park:</b> a remote 344-acre park in the Loess Hills that Travel Iowa recommends for sky gazing.</li></ul><p>Face north with nothing tall in the way. Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'From Des Moines', html: `<p>Des Moines needs about Kp ${k.fmtKp(dsm(k))} by our model, so you need a strong storm, a clear night and a dark road out of town, ideally to the north. Point a phone north on night mode: the camera often shows red or pink that the eye sees as a faint grey glow. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure.</p>` },
    { h: 'Best time, season and cold', html: `<p>Look from late August to April, between about 10 pm and 2 am, though in a strong storm it can appear any time it is dark, as it did at sunset in May 2024. The nights around new moon are best, and active nights tend to be a little more common around the equinoxes. In winter, wind on open farmland is the danger: the National Weather Service wind chill chart shows that at 0°F with a 15 mph wind the wind chill is −19°F and exposed skin can freeze in 30 minutes. Keep a winter kit in the car. The <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. North of the border the odds improve: see <a href="/guides/northern-lights-minnesota/">northern lights in Minnesota</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Iowa?', `Yes, in moderate to strong geomagnetic storms. By our model Decorah needs about Kp ${k.fmtKp(kpOf('decorah'))}, Clear Lake about Kp ${k.fmtKp(kpOf('clearlake'))} and Des Moines about Kp ${k.fmtKp(dsm(k))}.`],
    ['Will the northern lights be visible in Iowa tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdict for Des Moines checks NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in Iowa to see the northern lights?', 'For the lowest Kp, the north: Decorah and the Driftless in the north-east and the Iowa Great Lakes in the north-west. For the darkest sky in the centre of the state, Whiterock Conservancy near Coon Rapids.'],
    ['Can you see the northern lights from Des Moines?', `Only in strong storms. Des Moines needs about Kp ${k.fmtKp(dsm(k))} by our model, and city light hides faint aurora, so drive north to a dark road with an open view north.`],
    ['Which direction should I look?', 'North. Away from the biggest storms the aurora sits low on the northern horizon, so a lake shore, a ridgetop or a farm road with a clear view north is best.'],
  ],
  sources: [
    ['NOAA SWPC: space weather scales (G2–G3 aurora, storm frequency)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['National Weather Service Des Moines: the northern lights of May 10–11, 2024', 'https://www.weather.gov/dmx/May2024_NorthernLights'],
    ['Travel Iowa: 5 places to stargaze in Iowa', 'https://traveliowa.com/5-places-to-stargaze-in-iowa'],
    ['Iowa DNR: Yellow River State Forest', 'https://www.iowadnr.gov/places-to-go/state-forests/yellow-river-state-forest'],
    ['National Weather Service: wind chill chart', 'https://www.weather.gov/safety/cold-wind-chill-chart'],
  ],
  related: ['northern-lights-minnesota', 'northern-lights-south-dakota', 'northern-lights-usa'],
};
