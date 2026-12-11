// Target: "northern lights california" (Keyword Planner worldwide 1K–10K), pulled 2026-12-11.
// SERP 2026-12-11: storm-night photo galleries (ABC7, NBC LA, CBS Sacramento, KTVU) and "will we see them
// tonight" posts. None gives a Kp per place, says how rarely the needed storms come, or why Joshua Tree and
// Death Valley, the darkest skies in the state, are the worst bet. Live verdict for California cities plus a
// computed Kp for California viewing spots, same model as the city pages.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor, kpOdds } from '../geo.mjs';

const HOUR = 3600e3;
const CA = (c) => c.region === 'California' && c.country === 'United States';
const kpAt = (lat, lon) => kpNeededFor(Math.abs(geomagneticLatitude(lat, lon)));

// Viewing spots. [key, name, lat, lon, note]; sorted easiest first.
const SPOTS = [
  ['lavabeds', 'Lava Beds National Monument', 41.71, -121.51, 'High volcanic plateau near the Oregon line, far from any city.'],
  ['redwood', 'Redwood coast, Crescent City', 41.75, -124.2, 'The far north coast; a north-facing beach, if the fog stays off.'],
  ['shasta', 'Mount Shasta area', 41.31, -122.31, 'Lakes and open slopes below the mountain; dark, but check the view north.'],
  ['lassen', 'Lassen Volcanic National Park (Manzanita Lake)', 40.54, -121.56, 'Lakeshores and trailhead parking the park itself suggests for stargazing.'],
  ['pointreyes', 'Point Reyes National Seashore', 38.07, -122.88, 'Photographed here in May 2024; the darkest coast near San Francisco.'],
  ['hamilton', 'Mount Hamilton (Lick Observatory road)', 37.34, -121.64, 'Seen clearly by eye from here in May 2024.'],
  ['deathvalley', 'Death Valley National Park', 36.46, -116.87, 'International Dark Sky Park; superb darkness, but far south.'],
  ['joshua', 'Joshua Tree National Park', 33.87, -115.9, 'International Dark Sky Park; photographed here in May 2024.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpAt(lat, lon) }))
  .sort((a, b) => a.kp - b.kp);
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const city = (k, slug, fb) => k.by((c) => c.slug === slug)[0]?.kpNeeded ?? fb;
const SF = (k) => city(k, 'san-francisco-california', kpOf('pointreyes'));
const LA = (k) => city(k, 'los-angeles-california', kpOf('joshua'));
const SAC = (k) => city(k, 'sacramento-california', kpOf('lassen'));
const kpTxt = (k, kp) => (kp > 9 ? 'beyond 9' : kp > 8.5 ? '9 (max)' : k.fmtKp(kp));
const kpFull = (k, kp) => `${kpTxt(k, kp)} <span class="small muted">(${kp.toFixed(1)})</span>`;

export default {
  slug: 'northern-lights-california',
  published: '2026-12-10',
  nav: 'Northern lights in California',
  dek: 'Tonight’s verdict for California cities, the Kp each spot needs from Lava Beds to Joshua Tree, and what the 2024 storms really looked like.',
  title: 'Northern Lights California: Tonight’s Forecast & Spots',
  description: 'Can you see the northern lights in California? Live verdict for California cities, the Kp each spot needs from Lava Beds to Joshua Tree, and how rarely.',
  h1: 'Northern lights in California: tonight and where to look',
  lede: 'You can see the northern lights in California, but only in severe or extreme geomagnetic storms, which are rare, and then mostly as a pink or red glow low in the north that a phone camera shows better than the eye. The far north of the state has the best odds; the famous dark skies of Death Valley and Joshua Tree need the very biggest storms. Below is tonight’s answer for California cities, updated every hour from NOAA data and the cloud forecast, and the Kp each California viewing spot needs.',
  cities: CA,
  live: (k) => {
    const list = k.by(CA).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} California spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark. Look north, low on the horizon, and expect pink or red.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even ${k.esc(SPOTS[0].name)}, the easiest spot in California, needs about Kp ${kpTxt(k, SPOTS[0].kp)}, so tonight is not a California aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${kpFull(k, s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td><td class="small">${k.esc(kpOdds(s.kp).short)}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at California’s viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th><th>How often</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon. The figure in brackets is the unrounded value. "9 (max)" means only a Kp 9 storm, the top of the scale, reaches it; "beyond 9" means the model puts it past the end of the scale, so only the most extreme Kp 9 storms, like May 2024, get there. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it. "How often" uses NOAA’s count of storm days per 11-year solar cycle.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How strong a storm does California need?', html: `<p>By our model the Kp index (0 to 9) must reach about <b>${kpTxt(k, kpOf('lavabeds'))} at Lava Beds</b> (${kpOf('lavabeds').toFixed(1)}), <b>${kpTxt(k, kpOf('shasta'))} around Mount Shasta and on the Redwood coast</b>, and <b>${kpTxt(k, kpOf('lassen'))} at Lassen</b>. Everywhere south of that is past the end of the scale: about ${kpOf('pointreyes').toFixed(1)} at Point Reyes, ${SAC(k).toFixed(1)} in <a href="/northern-lights/sacramento-california/">Sacramento</a>, ${SF(k).toFixed(1)} in <a href="/northern-lights/san-francisco-california/">San Francisco</a>, ${kpOf('deathvalley').toFixed(1)} in Death Valley, ${LA(k).toFixed(1)} in Los Angeles and ${kpOf('joshua').toFixed(1)} at Joshua Tree. The Kp index stops at 9, so those numbers mean "only the most extreme Kp 9 storms", and the bigger the number, the bigger the storm has to be.</p><p>NOAA’s storm scale agrees: in a G4 (severe) storm, Kp 8, “aurora has been seen as low as Alabama and northern California”, and NOAA counts about 60 such storm days per 11-year solar cycle. Only a G5 (extreme) storm, Kp 9, reaches further south, and NOAA counts about 4 of those days per cycle. That is why a University of California space physicist called the May 2024 display in California a “rare ~10-year event”. Watch the <a href="/kp-index/">live Kp index</a> so you know when the next one comes.</p>` },
    { h: 'What California has actually seen', html: `<p><b>10–11 May 2024 (G5, extreme):</b> the strongest storm in two decades. The University of California reported the aurora as far south as Joshua Tree, where the sky was “noticeably red” at the peak. Around the Bay Area, ABC7 collected photos from Point Reyes, the Golden Gate Bridge, Yountville, Clayton, Paradise and near Lick Observatory on Mount Hamilton. Experiences differed: in Yountville the aurora showed only on a phone in night mode; in Clayton it was a faint pink, not as vivid as the photo; from Paradise and Mount Hamilton, away from city light, people saw it clearly with their own eyes.</p><p><b>11–12 November 2025 (G4, severe):</b> Scientific American reported auroras in northern California, among other states, during a severe geomagnetic storm.</p>` },
    { h: 'Why it looks pink or red, and why a phone helps', html: `<p>From California you are looking at the top of an aurora that is centred far to the north over Canada. The red glow of oxygen sits higher than the familiar green, so it is the part that stays above your northern horizon; that is why California photos are mostly red, pink and magenta, with green only at the peak of an extreme storm. Your eyes see colour poorly in the dark, so a weak display looks like a grey or faintly pink haze, while a phone on night mode, holding a few seconds of exposure, shows the colour. If a storm is on, take a test photo to the north before deciding there is nothing there. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure for your phone or camera.</p>` },
    { h: 'Where to watch in California', html: `<ul><li><b>The far north (Lava Beds, Mount Shasta, the Redwood coast):</b> the lowest Kp numbers in the state by our model, with little light pollution. Pick a spot with an open view to the north, such as a lakeshore, a high lava flat or a north-facing beach.</li><li><b>Lassen Volcanic National Park:</b> the National Park Service says it is working toward Dark Sky Park status, and suggests lakeshores such as Manzanita Lake, Lake Helen and Summit Lake, and trailhead parking like Bumpass Hell, for stargazing. Overnight stays are only allowed in campgrounds, so plan where you will sleep.</li><li><b>Bay Area escapes:</b> Point Reyes and the road up Mount Hamilton both worked in May 2024, because they are dark and look north over little city light. Inside the cities only the brightest storms show.</li><li><b>Death Valley and Joshua Tree:</b> both International Dark Sky Parks with superb darkness, and Joshua Tree never closes, with its darkest skies around Cottonwood Campground. But they are the furthest south of our spots, so they need the most extreme storms. Go for the stars; treat an aurora there as a bonus.</li></ul><p>A clear, dark view to the north matters more than a few miles of latitude. Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'Timing, weather and alerts', html: `<p>Storms can come in any month, so watch the forecast all year; the best hours are usually between about 10 pm and 2 am, though in an extreme storm it can show from nightfall. A bright moon washes out a faint red glow, so the nights around new moon are best. On the coast, low cloud and fog can hide the horizon even when the sky above is clear, so an inland ridge can do better; in winter, check the park’s alerts for road conditions before driving into the mountains. Each verdict above checks the local cloud forecast, and the <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. For a state further north with better odds, see <a href="/guides/northern-lights-oregon/">northern lights in Oregon</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in California?', `Yes, but only in severe and extreme geomagnetic storms, which are rare. By our model Lava Beds in the far north needs about Kp ${kpTxt(k, kpOf('lavabeds'))}, and San Francisco, Los Angeles, Death Valley and Joshua Tree are past the top of the Kp scale, so they need the most extreme storms, such as 10–11 May 2024.`],
    ['Will the northern lights be visible in California tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdicts for California cities check NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in California to see the northern lights?', 'The far north of the state, with a dark, open view north: Lava Beds National Monument, the Mount Shasta area and the Redwood coast need the smallest storms by our model, and Lassen Volcanic National Park is close behind. Near the Bay Area, Point Reyes and Mount Hamilton worked in May 2024.'],
    ['Can you see the northern lights in Southern California?', `Only in the most extreme storms. Los Angeles and Joshua Tree are past the top of the Kp scale by our model (about ${LA(k).toFixed(1)} and ${kpOf('joshua').toFixed(1)}). In May 2024 the aurora was photographed at Joshua Tree, mostly as a red glow, but that was the strongest storm in two decades.`],
    ['Why did my photo show colour when I could barely see anything?', 'A phone on night mode collects light for several seconds and sees colour better than your eyes do in the dark. In California the aurora is usually faint and low, so the camera often shows pink or red where the eye sees a grey haze.'],
  ],
  sources: [
    ['NOAA SWPC: space weather scales (G4/G5 aurora, storm frequency)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['University of California: the northern lights came to California', 'https://www.universityofcalifornia.edu/news/northern-lights-came-california-will-it-happen-again'],
    ['ABC7 News: Northern Lights over the Bay Area, May 2024', 'https://abc7news.com/post/northern-lights-in-the-bay-area-photos-of-celestial-spectacle-over-california-solar-storm/14799194/'],
    ['NPS: Joshua Tree stargazing', 'https://www.nps.gov/jotr/planyourvisit/stargazing.htm'],
    ['NPS: Lassen Volcanic stargazing', 'https://www.nps.gov/lavo/planyourvisit/stargazing.htm'],
    ['NASA: how NASA tracked the most intense solar storm in decades', 'https://science.nasa.gov/science-research/heliophysics/how-nasa-tracked-the-most-intense-solar-storm-in-decades/'],
    ['Scientific American: northern lights dazzle U.S. skies, 12 November 2025', 'https://www.scientificamerican.com/article/northern-lights-dazzle-u-s-skies-after-powerful-solar-storm/'],
    ['NPS: Death Valley lightscape (International Dark Sky Park)', 'https://www.nps.gov/deva/learn/nature/lightscape.htm'],
  ],
  related: ['northern-lights-oregon', 'northern-lights-naked-eye-vs-camera', 'northern-lights-usa'],
};
