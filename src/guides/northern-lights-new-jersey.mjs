// Target: "northern lights new jersey" (Keyword Planner worldwide 1K–10K), 2026-12-11.
// SERP 2026-12-11: Patch, the Sun papers, Only In Your State, aggregator "guides" and a tour-operator page. They name
// High Point, Stokes and the Pine Barrens, but none gives a Kp per place or notices that the Pine Barrens, the darkest
// part of the state, needs about one Kp more than High Point by the same model.
// New Jersey has no city in our data, so the live board shows New York City and Philadelphia, which frame the state.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor, kpOdds } from '../geo.mjs';

const HOUR = 3600e3;
const FRAME = new Set(['new-york-new-york', 'philadelphia-pennsylvania']);
const NJ = (c) => FRAME.has(c.slug);

// Viewing spots, north to south. [key, name, lat, lon, note]
const SPOTS = [
  ['highpoint', 'High Point State Park, Sussex County', 41.32, -74.66, 'The state’s highest point, 1,803 feet, on the Kittatinny Ridge.'],
  ['stokes', 'Stokes State Forest, near Branchville', 41.18, -74.8, 'Kittatinny Ridge forest south of High Point.'],
  ['gap', 'Delaware Water Gap (Worthington State Forest)', 40.98, -75.12, 'Where the Delaware River cuts through the Kittatinny Ridge.'],
  ['jenny', 'Jenny Jump State Forest, near Hope', 40.91, -74.92, 'Home of the UACNJ observatory and its public nights.'],
  ['wharton', 'Wharton State Forest, Pine Barrens', 39.64, -74.65, 'The state’s largest state forest, in the Pinelands near Batsto.'],
  ['capemay', 'Cape May', 38.93, -74.91, 'The southern tip of the state.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const city = (k, slug, fb) => k.by((c) => c.slug === slug)[0]?.kpNeeded ?? kpOf(fb);
const nyc = (k) => city(k, 'new-york-new-york', 'jenny');
const phl = (k) => city(k, 'philadelphia-pennsylvania', 'wharton');
const gap = (a, b) => (Math.round((kpOf(b) - kpOf(a)) * 10) / 10).toFixed(1);

export default {
  slug: 'northern-lights-new-jersey',
  published: '2026-12-10',
  nav: 'Northern lights in New Jersey',
  dek: 'Tonight’s verdict for New York City and Philadelphia, the Kp each New Jersey spot needs from High Point to Cape May, and where to go.',
  title: 'Northern Lights New Jersey: Tonight’s Forecast & Spots',
  description: 'Can you see the northern lights in New Jersey tonight? Live verdicts for NYC and Philadelphia, the Kp each NJ spot needs, and why Sussex County wins.',
  h1: 'Northern lights in New Jersey: tonight and where to look',
  lede: 'You can see the northern lights in New Jersey only in strong to severe geomagnetic storms, and the north-west corner gets them first: by our model High Point and the Kittatinny Ridge need clearly less activity than the Pine Barrens or Cape May. Below is tonight’s answer for New York City and Philadelphia, the two cities that frame the state, updated every hour from NOAA data and the cloud forecast, and the Kp each New Jersey viewing spot needs.',
  cities: NJ,
  live: (k) => {
    const list = k.by(NJ).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} New Jersey spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even ${k.esc(SPOTS[0].name)}, the easiest spot in New Jersey, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not a New Jersey aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)} <span class="small muted">(${s.kp.toFixed(1)})</span></td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td><td class="small">${k.esc(kpOdds(s.kp).short)}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at New Jersey’s viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th><th>How often</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon. The figure in brackets is the unrounded value. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it. "How often" uses NOAA’s count of storm days per 11-year solar cycle.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How often can you see it from New Jersey?', html: `<p>By our model the Kp index (0 to 9) must reach about <b>${k.fmtKp(kpOf('highpoint'))} at High Point</b> and along the Kittatinny Ridge to the Delaware Water Gap, <b>${k.fmtKp(nyc(k))} in Newark and across the river in <a href="/northern-lights/new-york-new-york/">New York City</a></b>, <b>${k.fmtKp(phl(k))} around <a href="/northern-lights/philadelphia-pennsylvania/">Philadelphia</a></b>, <b>${k.fmtKp(kpOf('wharton'))} in the Pine Barrens</b> and <b>${k.fmtKp(kpOf('capemay'))} at Cape May</b>. A Kp of 7 is a strong (G3) storm, which NOAA counts on about 130 days per 11-year solar cycle; a Kp of 8 is a severe (G4) storm, on about 60 days, and NOAA’s scale says G4 aurora has been seen “as low as Alabama and northern California”. These days cluster around solar maximum, and the cycle is now past its peak.</p><p>The north-west matters more than the dark south. The Pine Barrens are the darkest large area in the state, but by our model Wharton State Forest needs about ${gap('highpoint', 'wharton')} more Kp than High Point, and in the strong storms that reach New Jersey that is the difference between seeing it and not. The G5 storm of 10–11 May 2024, the strongest in over two decades, reached Kp 9, enough for the whole state. Watch the <a href="/kp-index/">live Kp index</a>.</p>` },
    { h: 'Where to watch in New Jersey', html: `<ul><li><b>High Point State Park:</b> the top of the Kittatinny Ridge, 1,803 feet above sea level and the highest point in the state, with a monument to New Jersey’s veterans at the summit. The lowest Kp in New Jersey and an open view north into New York.</li><li><b>Stokes State Forest and the Kittatinny Ridge:</b> the ridge runs south-west from High Point to the Delaware Water Gap; open ridge-top and lake-shore spots facing north are what you want, not the forest floor.</li><li><b>Delaware Water Gap:</b> the river cuts the ridge here, and Worthington State Forest sits on the New Jersey side. Watch out for the valley walls: you need a view north, not into the hillside.</li><li><b>Jenny Jump State Forest:</b> the United Astronomy Clubs of New Jersey (UACNJ) run their observatory here, about 1,100 feet up; New Jersey Skylands calls it one of the few dark-sky places left in the state. UACNJ holds free public programs every Saturday evening from April through October, with a talk at 8 pm and observing until 10:30 pm, weather permitting.</li><li><b>Pine Barrens:</b> Wharton State Forest, the largest in the state, is very dark, but it needs more activity than the north-west. Worth it only in the biggest storms, and only with a clear view north over a field, lake or cranberry bog.</li></ul><p>Face north with nothing tall in the way. Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'From New York City, Newark and Philadelphia', html: `<p>Most of New Jersey lives in the glow of two big cities, and in a severe storm the light, not the Kp, is what stops you. From north Jersey, drive north-west on I-80 or Route 15 and Route 23 towards Sussex County: every mile puts the New York glow further behind you. From south Jersey and Philadelphia, the choice is the Pine Barrens (dark but further south) or a longer drive north to the ridge (needs less Kp). On the night, a phone on night mode pointed north often shows red or pink that the eye sees only as a faint grey glow. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure.</p>` },
    { h: 'Plan for park hours and the cold', html: `<p>New Jersey sets park hours park by park, and many day-use areas close at sunset, so check the hours of the exact place on the state parks website before you set off, or use a campground in season or an organised night such as UACNJ’s. Roadside pull-offs on the ridge are only good if they are legal and safe to stop in. In winter the ridge is colder and windier than the cities, and the National Weather Service wind chill chart shows that 10°F with a 15 mph wind already feels like −7°F, so dress for standing still and watch from the car between bright spells.</p>` },
    { h: 'Best time and season', html: `<p>Look from late August to April, between about 10 pm and 2 am, though in a storm it can appear any time it is dark. Active nights tend to be a little more common around the spring and autumn equinoxes, and the nights around new moon are best. The <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. For the neighbours, see <a href="/guides/northern-lights-new-york/">northern lights in New York</a> and <a href="/guides/northern-lights-pennsylvania/">Pennsylvania</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in New Jersey?', `Yes, but only in strong to severe geomagnetic storms. By our model High Point needs about Kp ${k.fmtKp(kpOf('highpoint'))}, the New York side of the state about Kp ${k.fmtKp(nyc(k))}, the Pine Barrens about Kp ${k.fmtKp(kpOf('wharton'))} and Cape May about Kp ${k.fmtKp(kpOf('capemay'))}.`],
    ['Will the northern lights be visible in New Jersey tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdicts for New York City and Philadelphia check NOAA’s aurora model and the cloud forecast, and the spot table compares each New Jersey place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in New Jersey to see the northern lights?', 'The north-west: High Point State Park, Stokes State Forest and the Kittatinny Ridge in Sussex County need the least geomagnetic activity in the state and are far from the New York City glow.'],
    ['Can you see the northern lights in the Pine Barrens?', `Only in the biggest storms. Wharton State Forest is very dark, but by our model it needs about Kp ${k.fmtKp(kpOf('wharton'))}, about ${gap('highpoint', 'wharton')} more than High Point.`],
    ['Which direction should I look?', 'North. Away from the biggest storms the aurora sits low on the northern horizon, so a ridge top, lake shore or open field with a clear view north is best.'],
  ],
  sources: [
    ['NOAA SWPC: space weather scales (G3–G4 aurora, storm frequency)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['NJDEP: High Point Monument and High Point State Park', 'https://nj.gov/dep/parksandforests/historic/highpointmonument.html'],
    ['UACNJ: free public astronomy programs at Jenny Jump State Forest', 'https://uacnj.org/pubprograms.php'],
    ['National Weather Service: wind chill chart', 'https://www.weather.gov/safety/cold-wind-chill-chart'],
    ['NASA Earth Observatory: historic geomagnetic storm, May 2024', 'https://science.nasa.gov/earth/earth-observatory/historic-geomagnetic-storm-dazzles-152815'],
  ],
  related: ['northern-lights-new-york', 'northern-lights-pennsylvania', 'northern-lights-usa'],
};
