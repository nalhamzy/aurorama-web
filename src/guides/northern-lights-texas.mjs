// Target: "northern lights texas" (Keyword Planner worldwide 1K–10K), pulled 2026-12-11.
// SERP 2026-12-11: Fox 4, NBC DFW, Dallas Observer, KHOU/Click2Houston storm-night posts and photo galleries.
// None gives a Kp per place, says plainly that all of Texas is past the top of the Kp scale by the usual model,
// or that the Panhandle needs a smaller storm than Big Bend, the darkest sky in the state. Live verdict for
// Texas cities plus a computed Kp for Texas dark-sky parks, same model as the city pages.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor, kpOdds } from '../geo.mjs';

const HOUR = 3600e3;
const TX = (c) => c.region === 'Texas' && c.country === 'United States';
const kpAt = (lat, lon) => kpNeededFor(Math.abs(geomagneticLatitude(lat, lon)));

// Viewing spots. [key, name, lat, lon, note]; sorted easiest first.
const SPOTS = [
  ['paloduro', 'Palo Duro Canyon, near Amarillo', 34.94, -101.66, 'Canyon rim in the Panhandle; check park hours for night access.'],
  ['caprock', 'Caprock Canyons State Park', 34.43, -101.07, 'International Dark Sky Park on the eastern side of the Panhandle.'],
  ['copper', 'Copper Breaks State Park', 34.11, -99.75, 'International Dark Sky Park in north Texas.'],
  ['dfw', 'Rural North Texas, outside Dallas–Fort Worth', 33.3, -97.1, 'Farm roads north of the metroplex; May 2024 views were best in rural areas.'],
  ['waller', 'Waller County, north-west of Houston', 30.06, -95.93, 'October 2024 photos came from here.'],
  ['enchanted', 'Enchanted Rock State Natural Area', 30.5, -98.82, 'International Dark Sky Park in the Hill Country; Bortle 3 per the park.'],
  ['bigbend', 'Big Bend National Park', 29.27, -103.3, 'International Dark Sky Park; the darkest national park sky in the lower 48.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpAt(lat, lon) }))
  .sort((a, b) => a.kp - b.kp);
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const city = (k, slug, fb) => k.by((c) => c.slug === slug)[0]?.kpNeeded ?? fb;
const DAL = (k) => city(k, 'dallas-texas', kpOf('dfw'));
const HOU = (k) => city(k, 'houston-texas', kpOf('waller'));
const kpTxt = (k, kp) => (kp > 9 ? 'beyond 9' : kp > 8.5 ? '9 (max)' : k.fmtKp(kp));
const kpFull = (k, kp) => `${kpTxt(k, kp)} <span class="small muted">(${kp.toFixed(1)})</span>`;

export default {
  slug: 'northern-lights-texas',
  published: '2026-12-10',
  nav: 'Northern lights in Texas',
  dek: 'Tonight’s verdict for Texas cities, the Kp each spot needs from the Panhandle to Big Bend, and what the 2024 storms showed.',
  title: 'Northern Lights Texas: Tonight’s Forecast & Best Spots',
  description: 'Can you see the northern lights in Texas? Live verdict for Dallas, Houston and more, the Kp each spot needs from Palo Duro to Big Bend, and how rarely.',
  h1: 'Northern lights in Texas: tonight and where to look',
  lede: 'You can see the northern lights in Texas only in the most extreme geomagnetic storms, the kind that come a few times per solar cycle, and then usually as a red or pink glow low in the north that a phone camera picks up better than the eye. It happened in May 2024, October 2024 and November 2025. The Panhandle needs the smallest storm; Big Bend, the darkest sky in the state, needs the biggest. Below is tonight’s answer for Texas cities, updated every hour from NOAA data and the cloud forecast, and the Kp each Texas viewing spot needs.',
  cities: TX,
  live: (k) => {
    const list = k.by(TX).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Texas spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : peak >= 8.5
        ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}, an extreme storm. By our model even ${k.esc(SPOTS[0].name)} needs more than the top of the scale, but in storms like this Texas has seen the aurora before: get somewhere dark, look north, low on the horizon, and take a phone photo.`
        : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even ${k.esc(SPOTS[0].name)}, the easiest spot in Texas, needs a storm ${kpTxt(k, SPOTS[0].kp)} on the Kp scale, so tonight is not a Texas aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${kpFull(k, s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td><td class="small">${k.esc(kpOdds(s.kp).short)}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Texas viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th><th>How often</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon. The figure in brackets is the unrounded value. "Beyond 9" means the model puts it past the end of the scale, so only the most extreme Kp 9 storms reach it; the bracketed number tells you which spots need less. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it. "How often" uses NOAA’s count of storm days per 11-year solar cycle.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How strong a storm does Texas need?', html: `<p>By our model every part of Texas is past the top of the Kp scale (0 to 9): about <b>${kpOf('paloduro').toFixed(1)} at Palo Duro Canyon</b>, ${kpOf('caprock').toFixed(1)} at Caprock Canyons, ${kpOf('copper').toFixed(1)} at Copper Breaks, <b>${DAL(k).toFixed(1)} in <a href="/northern-lights/dallas-texas/">Dallas</a></b>, ${kpOf('enchanted').toFixed(1)} at Enchanted Rock, <b>${HOU(k).toFixed(1)} in <a href="/northern-lights/houston-texas/">Houston</a></b> and <b>${kpOf('bigbend').toFixed(1)} in Big Bend</b>. Since Kp stops at 9, read those as a ranking: all of them need an extreme storm, and the higher the number, the more extreme it must be.</p><p>NOAA’s storm scale says the same in plain words: in a G5 (extreme) storm, Kp 9, “aurora has been seen as low as Florida and southern Texas”, and NOAA counts about 4 such storm days in an 11-year solar cycle. A G4 (severe) storm, Kp 8, which NOAA counts on about 60 days per cycle, has been seen “as low as Alabama and northern California”, so only the strongest G4 storms reach Texas. Watch the <a href="/kp-index/">live Kp index</a>.</p>` },
    { h: 'What Texas has actually seen', html: `<p><b>10–11 May 2024 (G5, extreme):</b> the strongest storm in two decades. NASA reported auroras at unusually low latitudes, including the southern U.S. Fox 4 reported the lights across North Texas, with people throughout the metroplex seeing them and rural areas getting the best views, and KPRC 2 in Houston said they were visible across the Lone Star State.</p><p><b>10 October 2024 (G4, severe):</b> NOAA’s Space Weather Prediction Center reported G4 levels that afternoon. That night the aurora again reached Texas; KPRC 2 published a photo from far north-east Waller County, north-west of Houston.</p><p><b>11–12 November 2025 (G4, severe):</b> Scientific American listed Texas among the states where auroras were visible. Three such nights in about 18 months is unusual: big storms cluster around solar maximum, and NASA and NOAA announced in October 2024 that the Sun had reached its maximum phase.</p>` },
    { h: 'What it looks like from Texas', html: `<p>From Texas you see only the top of an aurora centred over Canada. The red glow of oxygen sits higher than the familiar green, so it stays above your northern horizon while the green stays hidden. The result is a red, pink or purple glow low in the north, sometimes with faint pillars. To the eye it is often a grey or faintly pink haze; a phone on night mode, with a few seconds of exposure, shows the colour much better. If an extreme storm is on, point a phone north before deciding there is nothing there. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure.</p>` },
    { h: 'Where to watch in Texas', html: `<p>Texas Parks and Wildlife lists five International Dark Sky Parks among its state parks, Big Bend Ranch, Caprock Canyons, Copper Breaks, Enchanted Rock and South Llano River, and Devils River State Natural Area as a Dark Sky Sanctuary. For the aurora, the north of the state wins:</p><ul><li><b>The Panhandle (Palo Duro Canyon, Caprock Canyons):</b> the smallest storm needed in Texas by our model. Caprock Canyons is a certified dark sky park; at Palo Duro, find a rim viewpoint with an open view north, and check the park’s hours before staying after dark.</li><li><b>Copper Breaks:</b> a certified dark sky park in north Texas, closer to Dallas–Fort Worth than the Panhandle.</li><li><b>Near Dallas and Houston:</b> the cities themselves wash out a faint glow. Drive out to dark farm roads with an open northern horizon, north of the metroplex or north-west of Houston.</li><li><b>Enchanted Rock:</b> a dark sky park in the Hill Country, with a Bortle 3 sky according to the park; the granite dome gives a high, open view, but you need a bigger storm than in the north.</li><li><b>Big Bend:</b> the National Park Service says it has the darkest night skies of any national park in the lower 48 states, and the neighbouring Big Bend Ranch State Park is also a dark sky park. But it is the furthest south of all our spots, so it needs the most extreme storm. Go for the Milky Way; an aurora there is a rare bonus.</li></ul><p>Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'Getting an alert', html: `<p>Texas gets few chances, so a missed night hurts. Storms come in any month and can show from nightfall in an extreme storm; the nights around new moon are best. The verdicts above combine NOAA’s aurora model with the cloud forecast, and the <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. For the state picture, see <a href="/guides/northern-lights-usa/">northern lights in the USA</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Texas?', `Yes, but only in extreme geomagnetic storms. By our model all of Texas is past the top of the Kp scale, from about ${kpOf('paloduro').toFixed(1)} at Palo Duro Canyon to ${kpOf('bigbend').toFixed(1)} in Big Bend. It happened on 10–11 May 2024, 10 October 2024 and 11–12 November 2025.`],
    ['Will the northern lights be visible in Texas tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdicts for Texas cities check NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in Texas to see the northern lights?', 'The Panhandle: Palo Duro Canyon and Caprock Canyons State Park, a dark sky park, need the smallest storm in the state by our model. Big Bend has the darkest sky but needs the biggest storm.'],
    ['Can you see the northern lights in Dallas or Houston?', `Only in the most extreme storms, and best from a dark spot outside the city. By our model Dallas needs about ${DAL(k).toFixed(1)} and Houston about ${HOU(k).toFixed(1)} on a scale that stops at 9. In May 2024 people across the Dallas–Fort Worth area saw it, and in October 2024 it was photographed north-west of Houston.`],
    ['Why was it red or pink in Texas?', 'From this far south you see only the top of the aurora, where oxygen glows red, high in the atmosphere. The green lower part stays below the northern horizon. To the eye it is often faint; a phone on night mode shows the colour.'],
  ],
  sources: [
    ['NOAA SWPC: space weather scales (G4/G5 aurora, storm frequency)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['NASA: how NASA tracked the most intense solar storm in decades', 'https://science.nasa.gov/science-research/heliophysics/how-nasa-tracked-the-most-intense-solar-storm-in-decades/'],
    ['Fox 4 KDFW: northern lights across North Texas, May 2024', 'https://www.fox4news.com/weather/northern-lights-dallas-fort-worth-may-10-11'],
    ['Texas Parks and Wildlife: dark skies in state parks', 'https://tpwd.texas.gov/spdest/programs/dark_skies/'],
    ['NPS: Big Bend stargazing', 'https://www.nps.gov/bibe/planyourvisit/stargazing.htm'],
    ['Scientific American: northern lights dazzle U.S. skies, 12 November 2025', 'https://www.scientificamerican.com/article/northern-lights-dazzle-u-s-skies-after-powerful-solar-storm/'],
    ['NOAA SWPC: G4 (severe) storm levels observed, 10 October 2024', 'https://www.spaceweather.gov/news/g4-severe-geomagnetic-storm-levels-continue-be-observed'],
    ['NASA: NASA and NOAA say the Sun has reached its maximum phase (October 2024)', 'https://science.nasa.gov/science-research/heliophysics/nasa-noaa-sun-reaches-maximum-phase-in-11-year-solar-cycle/'],
    ['KPRC 2 Click2Houston: why the northern lights made it to Texas, October 2024', 'https://www.click2houston.com/news/2024/10/11/heres-why-the-northern-lights-made-it-to-texas/'],
    ['Texas Parks and Wildlife: stargazing at Enchanted Rock', 'https://tpwd.texas.gov/state-parks/enchanted-rock/more-info/dark-skies'],
  ],
  related: ['northern-lights-usa', 'northern-lights-naked-eye-vs-camera', 'geomagnetic-storm-today'],
};
