// Target: "northern lights south dakota" (Keyword Planner worldwide 100–1K), 2026-12-10.
// SERP 2026-12-10: Only In Your State, a tour operator’s blog, Recreation.gov listicle, radio-station storm posts.
// They all send you west to the Badlands and the Black Hills; none gives a Kp per place or notices that the
// north-east corner (Sica Hollow, Aberdeen) needs about one Kp less than the Badlands by the same model.
// Live verdict for Sioux Falls plus a computed Kp for South Dakota spots.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor, kpOdds } from '../geo.mjs';

const HOUR = 3600e3;
const SD = (c) => c.region === 'South Dakota' && c.country === 'United States';

// Viewing spots, easiest first. [key, name, lat, lon, note]
const SPOTS = [
  ['sica', 'Sica Hollow State Park, near Sisseton', 45.7421, -97.24267, 'North-east corner; 15 miles north-west of Sisseton, open year-round.'],
  ['aberdeen', 'Aberdeen (outside town)', 45.46, -98.49, 'Flat farmland around the state’s third-largest city.'],
  ['oahe', 'Lake Oahe, north of Pierre', 44.45, -100.4, 'The Missouri River reservoir above Oahe Dam.'],
  ['siouxfalls', 'Sioux Falls (outside town)', 43.55, -96.73, 'Farm roads a few miles from the state’s largest city.'],
  ['badlands', 'Badlands National Park', 43.86, -102.34, 'International Dark Sky Park; open 24 hours.'],
  ['custer', 'Custer State Park, Black Hills', 43.76, -103.42, '71,000-acre wildlife preserve in the southern Black Hills.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }))
  .sort((a, b) => a.kp - b.kp);
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const sfalls = (k) => k.by((c) => c.slug === 'sioux-falls-south-dakota')[0]?.kpNeeded ?? kpOf('siouxfalls');
const gap = (a, b) => (Math.round((kpOf(b) - kpOf(a)) * 10) / 10).toFixed(1);

export default {
  slug: 'northern-lights-south-dakota',
  published: '2026-12-10',
  nav: 'Northern lights in South Dakota',
  dek: 'Tonight’s verdict for Sioux Falls, the Kp each South Dakota spot needs from Sica Hollow to the Badlands, and why the north-east has the edge.',
  title: 'Northern Lights South Dakota: Tonight’s Forecast & Spots',
  description: 'Can you see the northern lights in South Dakota tonight? Live verdict for Sioux Falls, the Kp each spot needs, and why the north-east beats the Badlands.',
  h1: 'Northern lights in South Dakota: tonight and where to look',
  lede: 'You can see the northern lights in South Dakota in minor to moderate geomagnetic storms, and the north-east of the state gets them first: by our model Sica Hollow and Aberdeen need noticeably less activity than the Badlands or the Black Hills. Below is tonight’s answer for Sioux Falls, updated every hour from NOAA data and the cloud forecast, and the Kp each South Dakota viewing spot needs.',
  cities: SD,
  live: (k) => {
    const list = k.by(SD).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} South Dakota spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even ${k.esc(SPOTS[0].name)}, the easiest spot in South Dakota, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not a South Dakota aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)} <span class="small muted">(${s.kp.toFixed(1)})</span></td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td><td class="small">${k.esc(kpOdds(s.kp).short)}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at South Dakota’s viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th><th>How often</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon. The figure in brackets is the unrounded value. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it. "How often" uses NOAA’s count of storm days per 11-year solar cycle.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How often can you see it from South Dakota?', html: `<p>By our model the Kp index (0 to 9) must reach about <b>${k.fmtKp(kpOf('sica'))} at Sica Hollow</b> and <b>${k.fmtKp(kpOf('aberdeen'))} around Aberdeen</b>, <b>${k.fmtKp(kpOf('oahe'))} at Lake Oahe</b>, <b>${k.fmtKp(sfalls(k))} in <a href="/northern-lights/sioux-falls-south-dakota/">Sioux Falls</a></b>, <b>${k.fmtKp(kpOf('badlands'))} in the Badlands</b> and <b>${k.fmtKp(kpOf('custer'))} in Custer State Park</b>. A Kp of 5 is a minor (G1) storm, which NOAA counts on about 900 days per 11-year solar cycle; a Kp of 6 is a moderate (G2) storm, on about 360 days. NOAA’s scale says G1 aurora is common in “northern Michigan and Maine” and G2 reaches “New York and Idaho”, which brackets South Dakota.</p><p>The aurora is centred on the geomagnetic pole, not the geographic one, and over North America the lines of equal geomagnetic latitude run from north-west to south-east. That is why Sioux Falls, in the far south-east, needs about the same Kp as the Badlands, and why Sica Hollow needs about ${gap('sica', 'custer')} less than Custer State Park even though both are in the same state. In the G5 storm of 10–11 May 2024, NASA’s satellite view showed the aurora over the Dakotas. Watch the <a href="/kp-index/">live Kp index</a>.</p>` },
    { h: 'Where to watch in South Dakota', html: `<ul><li><b>Badlands National Park:</b> certified an International Dark Sky Park by Dark Sky International, announced by the park on 17 July 2026. The National Park Service says the park is open 24 hours a day, every day, and runs a night sky viewing at the Cedar Pass Campground amphitheater after the evening program from May to September. Its Kp is higher than the north-east’s, but its darkness is hard to beat.</li><li><b>Black Hills and Custer State Park:</b> the state’s 71,000-acre wildlife preserve is open year-round, but forest and hills block much of the low northern sky, so look for an open ridge, meadow or lake shore with a clear view north. It needs the most activity of the spots in the table.</li><li><b>North-east prairie:</b> Sica Hollow State Park, 15 miles north-west of Sisseton off SD Highway 10, is open year-round, and the flat farmland around Aberdeen gives an unbroken horizon on any dark field road. These have the lowest Kp numbers in the state.</li><li><b>Lake Oahe:</b> the Missouri River reservoir north of Pierre gives a long view over open water, half-way between the north-east and the west in our table.</li></ul><p>Face north with nothing tall in the way. Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'From Sioux Falls', html: `<p>Sioux Falls needs about Kp ${k.fmtKp(sfalls(k))} by our model, the same as the Badlands, so you do not need to cross the state to see a storm: you need to get away from the city’s light. Drive a few miles out to a farm road with a dark view north. Point a phone north on night mode: the camera often shows red or pink that the eye sees as a faint grey glow. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure.</p>` },
    { h: 'Winter roads and cold', html: `<p>The longest nights come with the worst driving. The Badlands’ own hours page warns that roads through the park may close in winter or in extreme weather and can be slick and icy. On the open prairie, wind is the danger: the National Weather Service wind chill chart shows that at 0°F with a 15 mph wind the wind chill is −19°F and exposed skin can freeze in 30 minutes. Check the forecast from the NWS offices in Rapid City (west) or Aberdeen (north-east), tell someone where you are going, keep a full tank and a winter kit in the car, and watch from the car between bright spells.</p>` },
    { h: 'Best time and season', html: `<p>Look from late August to April, between about 10 pm and 2 am, though in a storm it can appear any time it is dark. Autumn and early spring nights are dark and milder than January, and active nights tend to be a little more common around the equinoxes; the nights around new moon are best. The <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. North of the border the odds improve: see <a href="/guides/northern-lights-north-dakota/">northern lights in North Dakota</a> and <a href="/guides/northern-lights-minnesota/">Minnesota</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in South Dakota?', `Yes, in minor to moderate geomagnetic storms. By our model Sica Hollow in the north-east needs about Kp ${k.fmtKp(kpOf('sica'))}, Sioux Falls about Kp ${k.fmtKp(sfalls(k))} and the Badlands about Kp ${k.fmtKp(kpOf('badlands'))}.`],
    ['Will the northern lights be visible in South Dakota tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdict for Sioux Falls checks NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in South Dakota to see the northern lights?', 'For the darkest sky, Badlands National Park, an International Dark Sky Park open 24 hours. For the lowest Kp, the north-east: Sica Hollow State Park and the farmland around Aberdeen need the least geomagnetic activity in the state.'],
    ['Can you see the northern lights in the Black Hills?', `In stronger storms, yes. Custer State Park needs about Kp ${k.fmtKp(kpOf('custer'))} by our model, the most of our South Dakota spots, and trees and hills hide the low northern sky, so pick an open ridge or lake shore facing north.`],
    ['Which direction should I look?', 'North. Away from the biggest storms the aurora sits low on the northern horizon, so the open prairie, a lake shore or a Badlands overlook with a clear view north is best.'],
  ],
  sources: [
    ['NOAA SWPC: space weather scales (G1–G2 aurora, storm frequency)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['NPS: Badlands National Park certified as an International Dark Sky Park', 'https://www.nps.gov/badl/learn/news/badlands-national-park-achieves-dark-sky-park-certification.htm'],
    ['NPS: Badlands night sky viewing', 'https://home.nps.gov/thingstodo/night-sky-badl.htm'],
    ['South Dakota Game, Fish and Parks: Sica Hollow State Park', 'https://gfp.sd.gov/parks/detail/Sica-Hollow-State-Park'],
    ['National Weather Service: wind chill chart', 'https://www.weather.gov/safety/cold-wind-chill-chart'],
  ],
  related: ['northern-lights-north-dakota', 'northern-lights-minnesota', 'northern-lights-usa'],
};
