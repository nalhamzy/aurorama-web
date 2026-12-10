// Target: "northern lights pennsylvania" (Keyword Planner worldwide 1K–10K, rising), 2026-12-10.
// SERP 2026-12-10: PA Wilds, Only In Your State, Rove.me, DCNR Cherry Springs pages, news storm-night articles.
// They all point at Cherry Springs; none gives a Kp per place or says what Philadelphia and Pittsburgh need.
// Live verdicts for Philadelphia and Pittsburgh plus a computed Kp for the state's darker spots.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const PA = (c) => c.region === 'Pennsylvania' && c.country === 'United States';

// Viewing spots, easiest first. [key, name, lat, lon, note]
const SPOTS = [
  ['erie', 'Lake Erie shore and Presque Isle, Erie', 42.16, -80.10, 'Open lake to the north; the state park closes at sunset.'],
  ['anf', 'Allegheny National Forest, Kinzua area', 41.84, -78.93, 'Large national forest in the north-west of the state.'],
  ['cherry', 'Cherry Springs State Park, Potter County', 41.66, -77.82, 'Gold-level International Dark Sky Park since 2008.'],
  ['benezette', 'Winslow Hill, Benezette (PA Wilds)', 41.31, -78.37, 'Elk-viewing area where the aurora has been photographed.'],
  ['poconos', 'Lake Wallenpaupack, Poconos', 41.42, -75.25, 'Big Pocono lake within a drive of Philadelphia.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const city = (k, slug, key) => k.by((c) => c.slug === slug)[0]?.kpNeeded ?? kpOf(key);

export default {
  slug: 'northern-lights-pennsylvania',
  published: '2026-12-10',
  nav: 'Northern lights in Pennsylvania',
  dek: 'Tonight’s verdict for Philadelphia and Pittsburgh, the Kp Cherry Springs and other Pennsylvania spots need, and where to go.',
  title: 'Northern Lights Pennsylvania: Tonight & Best Spots',
  description: 'Can you see the northern lights in Pennsylvania tonight? Live verdicts for Philadelphia and Pittsburgh, and the Kp Cherry Springs and Lake Erie need.',
  h1: 'Northern lights in Pennsylvania: tonight and where to look',
  lede: 'Can you see the northern lights in Pennsylvania? Yes, but only during strong geomagnetic storms, a few nights a year near the top of the solar cycle. The north of the state, from Lake Erie to Cherry Springs, has the best chance; Pittsburgh needs a strong-to-severe storm and Philadelphia a severe one. Below is tonight’s answer, updated every hour from NOAA data and the cloud forecast, and the Kp each Pennsylvania viewing spot needs.',
  cities: PA,
  live: (k) => {
    const list = k.by(PA).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Pennsylvania spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even the ${k.esc(SPOTS[0].name)}, the easiest spot in Pennsylvania, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not a Pennsylvania aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Pennsylvania’s best viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages; it is the Kp at which the aurora should show low on the northern horizon. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How often can you see it from Pennsylvania?', html: `<p>By our model the Kp index (0 to 9) must reach about <b>${k.fmtKp(kpOf('erie'))} on the Lake Erie shore</b>, <b>${k.fmtKp(kpOf('cherry'))} at Cherry Springs and in the Allegheny National Forest</b>, <b>${k.fmtKp(kpOf('poconos'))} in the Poconos</b>, <b>${k.fmtKp(city(k, 'pittsburgh-pennsylvania', 'poconos'))} in <a href="/northern-lights/pittsburgh-pennsylvania/">Pittsburgh</a></b> and <b>${k.fmtKp(city(k, 'philadelphia-pennsylvania', 'poconos'))} in <a href="/northern-lights/philadelphia-pennsylvania/">Philadelphia</a></b>. Unlike the Upper Midwest, the state never sees the aurora on an ordinary night.</p><p>Kp 7 is a G3 (strong) storm, which NOAA counts about 200 times per 11-year solar cycle, on about 130 days, bunched around solar maximum. Kp 8, a G4 storm, comes about 100 times per cycle. Pennsylvania saw the aurora in the storms of May 2024, including the G5 storm of 10–11 May, the strongest in over two decades, and again on 10 October 2024, when it showed after sunset under clear skies. Watch the <a href="/kp-index/">live Kp index</a> for the next one.</p>` },
    { h: 'Cherry Springs State Park', html: `<p>Cherry Springs, in Potter County, is the best-known place in the state to look. It became Pennsylvania’s first Dark Sky Park in 2000, and in 2008 the International Dark Sky Association made it a <b>Gold Level International Dark Sky Park</b>, the second International Dark Sky Park in the world. The 82-acre park sits on a 2,300-foot mountaintop inside the 262,000-acre Susquehannock State Forest, with a 360-degree view of the sky. The aurora is part of its story: in 2003 the Potter County visitor guide put the northern lights over the park on its cover.</p><p>There are two areas. The <b>Public Viewing Area</b> suits a few hours of looking; white light is allowed but you will be asked to turn it off during programs. The <b>Overnight Astronomy Observation Field</b> needs a registration, permit and fee, bans white light, and you must arrive in daylight. Bring warm clothes: DCNR notes the park is cool and can be damp. By our model it needs about Kp ${k.fmtKp(kpOf('cherry'))}, so it is a destination for storm nights, not a guarantee.</p>` },
    { h: 'Other places to watch', html: `<ul><li><b>Lake Erie shore, Erie:</b> the most northerly part of the state and the easiest place in Pennsylvania to catch a storm, with open water to the north. Presque Isle State Park is open 5 am to sunset; after sunset only overnight guests and evening drivers are allowed, so plan around that.</li><li><b>Allegheny National Forest:</b> a large, dark forest in the north-west, close to the Cherry Springs latitude.</li><li><b>The PA Wilds:</b> the PA Wilds tourism board shows aurora photos from Winslow Hill in Benezette and Bull Run Vista in Lycoming County, and along Route 15 near Williamsport.</li><li><b>Poconos:</b> the nearest darker country for Philadelphia, but further south, so it needs a bigger storm than the northern tier.</li></ul><p>Face north with nothing tall in the way. Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'What it looks like from Pennsylvania', html: `<p>Most Pennsylvania sightings are a faint glow low in the north, and the PA Wilds tourism board notes that most have been caught by cameras rather than eyes. A phone on night mode, holding the shutter open for a few seconds, records the green and pink the eye reads as grey. Take a test photo toward the north: if the photo shows colour you cannot see, the aurora is there. In the biggest storms it climbs overhead and turns red and pink, bright enough to see from a town. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure for your phone or camera.</p>` },
    { h: 'Best time and season', html: `<p>Storms can come in any month, but the long nights from September to April give the most dark hours. Look between about 10 pm and 2 am, though in a storm it can appear any time it is dark, and the nights around new moon are best. Active nights tend to be more common around the spring and autumn equinoxes. The <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. Over the border, see <a href="/guides/northern-lights-new-york/">northern lights in New York</a> and <a href="/guides/northern-lights-ohio/">Ohio</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Pennsylvania?', `Yes, during strong storms. By our model the Lake Erie shore needs about Kp ${k.fmtKp(kpOf('erie'))}, Cherry Springs about Kp ${k.fmtKp(kpOf('cherry'))}, Pittsburgh about Kp ${k.fmtKp(city(k, 'pittsburgh-pennsylvania', 'poconos'))} and Philadelphia about Kp ${k.fmtKp(city(k, 'philadelphia-pennsylvania', 'poconos'))}. On ordinary nights it is not visible from the state.`],
    ['Will the northern lights be visible in Pennsylvania tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdicts for Philadelphia and Pittsburgh check NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in Pennsylvania to see the northern lights?', 'Cherry Springs State Park in Potter County, a Gold Level International Dark Sky Park on a 2,300-foot mountaintop, and the Lake Erie shore around Erie, which is the furthest north. The rest of the PA Wilds is also dark.'],
    ['Can you see the northern lights in Philadelphia?', `Only in severe storms. Philadelphia needs about Kp ${k.fmtKp(city(k, 'philadelphia-pennsylvania', 'poconos'))}, and city light hides faint displays, so a phone camera pointed north from a dark spot usually shows more than the eye.`],
    ['Which direction should I look?', 'North. From Pennsylvania the aurora normally sits low on the northern horizon, so a hilltop or lake shore with an open view north is best.'],
  ],
  sources: [
    ['PA DCNR: history of Cherry Springs State Park', 'https://www.pa.gov/agencies/dcnr/recreation/where-to-go/state-parks/find-a-park/cherry-springs-state-park/history.html'],
    ['PA DCNR: stargazing at Cherry Springs', 'https://www.pa.gov/agencies/dcnr/recreation/where-to-go/state-parks/find-a-park/cherry-springs-state-park/stargazing.html'],
    ['PA DCNR: Presque Isle State Park', 'https://www.pa.gov/agencies/dcnr/recreation/where-to-go/state-parks/find-a-park/presque-isle-state-park.html'],
    ['PA Wilds: viewing the aurora borealis', 'https://pawilds.com/aurora-borealis-pa-wilds'],
    ['NOAA SWPC: space weather scales (storm frequency)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
  ],
  related: ['northern-lights-ohio', 'northern-lights-michigan', 'geomagnetic-storm-today'],
};
