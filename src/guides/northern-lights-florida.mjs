// Target: "northern lights florida" (Keyword Planner worldwide 100–1K), pulled 2026-12-11.
// SERP 2026-12-11: NBC Miami, ClickOrlando, Miami New Times, Treasure Coast / Palm Beach Post storm-night photo
// posts. None says how far beyond the top of the Kp scale Florida sits, that the Panhandle needs a smaller storm
// than the Keys, or what Florida’s dark-sky parks can and cannot do for the aurora. Live verdict for Florida
// cities plus a computed Kp for Florida spots, same model as the city pages.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor, kpOdds } from '../geo.mjs';

const HOUR = 3600e3;
const FL = (c) => c.region === 'Florida' && c.country === 'United States';
const kpAt = (lat, lon) => kpNeededFor(Math.abs(geomagneticLatitude(lat, lon)));

// Viewing spots. [key, name, lat, lon, note]; sorted easiest first.
const SPOTS = [
  ['pensacola', 'Panhandle coast, around Pensacola', 30.42, -87.22, 'The north-west corner; the smallest storm needed in Florida.'],
  ['tallahassee', 'Tallahassee and the Big Bend coast', 30.44, -84.28, 'The local weather office urged people to look out in October 2024.'],
  ['kissimmee', 'Kissimmee Prairie Preserve State Park', 27.58, -81.05, 'Florida’s first Dark Sky Park (2016), north of Lake Okeechobee.'],
  ['bigcypress', 'Big Cypress National Preserve', 25.86, -81.03, 'International Dark Sky Place since 2016; the dark heart of south Florida.'],
  ['keys', 'Florida Keys, Key West', 24.56, -81.78, 'The furthest south; aurora was photographed in the Keys in October 2024.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpAt(lat, lon) }))
  .sort((a, b) => a.kp - b.kp);
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const city = (k, slug, fb) => k.by((c) => c.slug === slug)[0]?.kpNeeded ?? fb;
const MIA = (k) => city(k, 'miami-florida', kpOf('bigcypress'));
const JAX = (k) => city(k, 'jacksonville-florida', kpOf('tallahassee'));
const ORL = (k) => city(k, 'orlando-florida', kpOf('kissimmee'));
const kpTxt = (k, kp) => (kp > 9 ? 'beyond 9' : kp > 8.5 ? '9 (max)' : k.fmtKp(kp));
const kpFull = (k, kp) => `${kpTxt(k, kp)} <span class="small muted">(${kp.toFixed(1)})</span>`;

export default {
  slug: 'northern-lights-florida',
  published: '2026-12-10',
  nav: 'Northern lights in Florida',
  dek: 'Tonight’s verdict for Florida cities, the Kp each spot needs from Pensacola to the Keys, and the rare nights it has happened.',
  title: 'Northern Lights Florida: Tonight’s Forecast & Rare Nights',
  description: 'Can you see the northern lights in Florida? Live verdict for Miami and more, the Kp each spot needs from Pensacola to the Keys, and the rare nights it did.',
  h1: 'Northern lights in Florida: tonight and how rare it is',
  lede: 'You can see the northern lights in Florida only in the most extreme geomagnetic storms, a handful of nights per solar cycle, and even then usually as a faint red or pink glow low in the north that a phone camera shows better than the eye. It happened in May 2024, October 2024 and November 2025. The Panhandle has the best odds; Miami and the Keys need the very biggest storms. Below is tonight’s answer for Florida cities, updated every hour from NOAA data and the cloud forecast, and the Kp each Florida spot needs.',
  cities: FL,
  live: (k) => {
    const list = k.by(FL).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const summary = peak >= 8.5
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}, an extreme storm. By our model all of Florida needs more than the top of the scale, but storms like this have reached Florida before: get somewhere dark, look north, low on the horizon, and take a phone photo.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even the easiest spot in Florida, ${k.esc(SPOTS[0].name)}, needs a storm ${kpTxt(k, SPOTS[0].kp)} on the Kp scale, so tonight is not a Florida aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${kpFull(k, s.kp)}</td><td class="num">${peak >= 8.5 ? '<b>possible</b>' : '<span class="muted">not tonight</span>'}</td><td class="small">${k.esc(kpOdds(s.kp).short)}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Florida spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th><th>How often</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon. The figure in brackets is the unrounded value. "Beyond 9" means the model puts it past the end of the scale, so only the most extreme Kp 9 storms reach it; the bracketed number ranks the spots. "Possible" appears only when NOAA forecasts an extreme storm in the next 24 hours; clouds can still spoil it. "How often" uses NOAA’s count of storm days per 11-year solar cycle.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How strong a storm does Florida need?', html: `<p>By our model all of Florida is well past the top of the Kp scale (0 to 9): about <b>${kpOf('pensacola').toFixed(1)} around Pensacola</b>, ${kpOf('tallahassee').toFixed(1)} in Tallahassee, ${JAX(k).toFixed(1)} in <a href="/northern-lights/jacksonville-florida/">Jacksonville</a>, ${ORL(k).toFixed(1)} in <a href="/northern-lights/orlando-florida/">Orlando</a>, ${kpOf('kissimmee').toFixed(1)} at Kissimmee Prairie, <b>${MIA(k).toFixed(1)} in <a href="/northern-lights/miami-florida/">Miami</a></b> and <b>${kpOf('keys').toFixed(1)} in Key West</b>. Since Kp stops at 9, read those as a ranking: every spot needs an extreme storm, and the further down the list, the more extreme.</p><p>NOAA’s storm scale names Florida at the very top: in a G5 (extreme) storm, Kp 9, “aurora has been seen as low as Florida and southern Texas”. NOAA counts about 4 such storm days in an average 11-year solar cycle. A Florida aurora is not something to plan a night around; it is something to be ready for. Watch the <a href="/kp-index/">live Kp index</a>.</p>` },
    { h: 'The nights it has happened', html: `<p><b>10 May 2024 (G5, extreme):</b> the strongest storm in two decades. NASA reported auroras at unusually low latitudes, including the southern U.S. In Florida, the Sarasota station WWSB showed an aerial photo over Tampa Bay that night, and its chief meteorologist said he had never seen anything like it in Florida.</p><p><b>10 October 2024 (G4, severe):</b> NOAA’s Space Weather Prediction Center reported G4 levels that afternoon. That evening NBC 6 South Florida reported the aurora in the Keys, Tallahassee and other parts of the state; the National Weather Service in Key West posted photos, and the Tallahassee office told people at 8:30 pm to go outside and look.</p><p><b>11–12 November 2025 (G4, severe):</b> Scientific American listed Florida among the states where auroras were visible. Three such nights in about 18 months is exceptional: big storms cluster around solar maximum, and NASA and NOAA announced in October 2024 that the Sun had reached its maximum phase.</p>` },
    { h: 'What it looks like from Florida', html: `<p>From Florida you see only the very top of an aurora centred over Canada. The red glow of oxygen sits higher than the green, so it is the only part above your northern horizon. NBC 6 explained it the same way: only strong magnetic storms are visible this far south. Expect a red, pink or purple glow low in the north. To the eye it is often a faint grey or pink haze, easy to mistake for city light; a phone on night mode, with a few seconds of exposure, shows the colour. During an extreme storm, point a phone north before deciding there is nothing there. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure.</p>` },
    { h: 'Where to watch in Florida', html: `<ul><li><b>The Panhandle and Big Bend coast:</b> the smallest storm needed in Florida by our model. A dark beach or field with an open view north, away from Pensacola or Tallahassee, is best.</li><li><b>Kissimmee Prairie Preserve State Park:</b> recognised by the International Dark-Sky Association in 2016 as Florida’s first Dark Sky Park, in Okeechobee County, with an astronomy pad used by astronomy groups. Florida state parks close at sunset, so ask the park about after-hours access, such as camping, before you go.</li><li><b>Big Cypress National Preserve:</b> recognised as an International Dark Sky Place in 2016, the first National Park Service unit east of Colorado; the NPS calls it one of the last protected night skies in south Florida. Superb for stars, but it needs an even bigger storm than central Florida.</li><li><b>The Keys:</b> the furthest south of all, yet aurora was photographed there in October 2024. A north-facing shore over the water gives the low horizon you need.</li></ul><p>Light pollution matters even more here than in the north, because a Florida aurora is so faint. Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'Getting an alert', html: `<p>Florida gets very few chances, so a missed night hurts. Storms come in any month, and in an extreme one the aurora can show from nightfall; the nights around new moon are best. The verdicts above combine NOAA’s aurora model with the cloud forecast, and the <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. To see the aurora on a normal night, you have to travel: see <a href="/guides/northern-lights-usa/">northern lights in the USA</a> or <a href="/trips/fairbanks/">Fairbanks</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Florida?', `Very rarely, and only in extreme geomagnetic storms. By our model all of Florida is past the top of the Kp scale, from about ${kpOf('pensacola').toFixed(1)} around Pensacola to ${MIA(k).toFixed(1)} in Miami. It happened on 10 May 2024, 10 October 2024 and 11–12 November 2025.`],
    ['Will the northern lights be visible in Florida tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdicts for Florida cities check NOAA’s aurora model and the cloud forecast, and the spot table shows "possible" only when NOAA forecasts an extreme storm in the next 24 hours.'],
    ['Where is the best place in Florida to see the northern lights?', 'The Panhandle, away from town lights, with an open view north: it needs the smallest storm in Florida by our model. For darkness, Kissimmee Prairie Preserve State Park, Florida’s first Dark Sky Park, and Big Cypress National Preserve are the best in the state.'],
    ['Can you see the northern lights in Miami?', `Only in the most extreme storms, and then usually on a phone camera as a faint red glow. By our model Miami needs about ${MIA(k).toFixed(1)} on a scale that stops at 9. In October 2024 the aurora was photographed in the Keys, even further south.`],
    ['Why was the aurora red or pink in Florida?', 'From this far south you see only the top of the aurora, where thin oxygen high in the atmosphere glows red. The green lower part stays below the northern horizon.'],
  ],
  sources: [
    ['NOAA SWPC: space weather scales (G5 aurora, storm frequency)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['NASA: how NASA tracked the most intense solar storm in decades', 'https://science.nasa.gov/science-research/heliophysics/how-nasa-tracked-the-most-intense-solar-storm-in-decades/'],
    ['NBC 6 South Florida: northern lights visible in Florida, October 2024', 'https://www.nbcmiami.com/news/local/a-rare-sight-northern-lights-visible-in-florida-amid-geomagnetic-storm/3442240/'],
    ['Florida DEP: Kissimmee Prairie Preserve designated Dark Sky Park', 'https://content.govdelivery.com/accounts/FLDEP/bulletins/1343282'],
    ['NPS: Big Cypress recognised as International Dark Sky Place', 'https://home.nps.gov/bicy/learn/news/big-cypress-recognized-as-international-dark-sky-place.htm'],
    ['Scientific American: northern lights dazzle U.S. skies, 12 November 2025', 'https://www.scientificamerican.com/article/northern-lights-dazzle-u-s-skies-after-powerful-solar-storm/'],
    ['NOAA SWPC: G4 (severe) storm levels observed, 10 October 2024', 'https://www.spaceweather.gov/news/g4-severe-geomagnetic-storm-levels-continue-be-observed'],
    ['NASA: NASA and NOAA say the Sun has reached its maximum phase (October 2024)', 'https://science.nasa.gov/science-research/heliophysics/nasa-noaa-sun-reaches-maximum-phase-in-11-year-solar-cycle/'],
    ['WWSB ABC7 Sarasota: chances of seeing northern lights in Florida again, May 2024', 'https://www.mysuncoast.com/2024/05/11/chances-seeing-northern-lights-florida-again/'],
  ],
  related: ['northern-lights-usa', 'northern-lights-naked-eye-vs-camera', 'geomagnetic-storm-today'],
};
