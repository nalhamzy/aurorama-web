// Target: "northern lights north dakota" (Keyword Planner worldwide 100–1K), 2026-12-10.
// SERP 2026-12-10: ND Tourism’s northern lights guide, Visit Grand Forks, travel listicles. They name Theodore
// Roosevelt NP and "get out of town" but none gives a Kp per place or compares the Turtle Mountains with Bismarck.
// Live verdicts for Fargo and Bismarck plus a computed Kp for North Dakota spots, from the same model as the city pages.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor, kpOdds } from '../geo.mjs';

const HOUR = 3600e3;
const ND = (c) => c.region === 'North Dakota' && c.country === 'United States';

// Viewing spots, easiest first. [key, name, lat, lon, note]
const SPOTS = [
  ['pembina', 'Pembina Gorge, near Walhalla', 48.98, -98.05, 'River valley in the north-east corner, ringed by forest.'],
  ['turtle', 'Turtle Mountains: Mystical Horizons, near Bottineau', 48.98, -100.6, 'Hilltop sundial site near the Manitoba border.'],
  ['gforks', 'Grand Forks (outside town)', 47.92, -97.03, 'Red River Valley: flat farmland in every direction.'],
  ['minot', 'Minot (outside town)', 48.23, -101.3, 'Prairie around the state’s fourth city.'],
  ['crowflies', 'Crow Flies High Butte, near New Town', 47.98, -102.49, 'Overlook above Lake Sakakawea, named by ND Tourism.'],
  ['sakakawea', 'Lake Sakakawea State Park, Pick City', 47.51, -101.44, 'South shore of the reservoir, by Garrison Dam.'],
  ['thronorth', 'Theodore Roosevelt National Park, North Unit', 47.59, -103.39, 'Badlands plateaus; Oxbow Overlook at the end of the scenic drive.'],
  ['throsouth', 'Theodore Roosevelt National Park, South Unit (Medora)', 46.92, -103.53, 'Buck Hill, a drive-up high point on the scenic loop.'],
  ['sheyenne', 'Sheyenne National Grassland', 46.45, -97.25, 'Open prairie south-west of Fargo.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }))
  .sort((a, b) => a.kp - b.kp);
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const city = (k, slug, fallback) => k.by((c) => c.slug === slug)[0]?.kpNeeded ?? fallback;

export default {
  slug: 'northern-lights-north-dakota',
  published: '2026-12-10',
  nav: 'Northern lights in North Dakota',
  dek: 'Tonight’s verdict for Fargo and Bismarck, the Kp each North Dakota spot needs, and how to stay safe on a winter night out.',
  title: 'Northern Lights North Dakota: Tonight’s Forecast & Spots',
  description: 'Can you see the northern lights in North Dakota tonight? Live verdicts for Fargo and Bismarck, the Kp each spot needs, and winter cold safety.',
  h1: 'Northern lights in North Dakota: tonight and where to look',
  lede: 'North Dakota is one of the best states in the lower 48 for the northern lights: by our model the Turtle Mountains and the Pembina Gorge need only ordinary activity, and even Bismarck needs just a minor storm. Below is tonight’s answer for Fargo and Bismarck, updated every hour from NOAA data and the cloud forecast, and the Kp each North Dakota viewing spot needs.',
  cities: ND,
  live: (k) => {
    const list = k.by(ND).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} North Dakota spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even the ${k.esc(SPOTS[0].name)}, the easiest spot in North Dakota, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is a quiet night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td><td class="small">${k.esc(kpOdds(s.kp).short)}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at North Dakota’s best viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th><th>How often</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it. "How often" uses NOAA’s count of storm days per 11-year solar cycle.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How often can you see it from North Dakota?', html: `<p>More often than almost anywhere else in the lower 48. The geomagnetic pole sits on the Canadian side of the Arctic, so the northern Plains are closer to the auroral oval than their latitude suggests. By our model the Kp index (0 to 9) must reach about <b>${k.fmtKp(kpOf('pembina'))} in the Pembina Gorge and the Turtle Mountains</b>, <b>${k.fmtKp(kpOf('gforks'))} around Grand Forks and Minot</b>, <b>${k.fmtKp(city(k, 'fargo-north-dakota', kpOf('thronorth')))} in <a href="/northern-lights/fargo-north-dakota/">Fargo</a> and the park’s North Unit</b> and <b>${k.fmtKp(city(k, 'bismarck-north-dakota', kpOf('throsouth')))} in <a href="/northern-lights/bismarck-north-dakota/">Bismarck</a> and Medora</b>.</p><p>A Kp of 4 is ordinary activity, not a storm, and comes round on many nights each season; a Kp of 5 is a minor (G1) storm, which NOAA counts on about 900 days per 11-year solar cycle. The state’s commerce department claims “up to 50 viewable nights per year”; we have not seen the data behind that figure. In the G5 storm of 10–11 May 2024, NASA’s satellite view showed the aurora over the Dakotas. Watch the <a href="/kp-index/">live Kp index</a>.</p>` },
    { h: 'Where to watch in North Dakota', html: `<ul><li><b>Theodore Roosevelt National Park:</b> the National Park Service says the park is over 30 miles from the nearest large city, that you can drive up to viewing areas on top of plateaus in both units, and that the northern lights may occasionally be visible. It also warns that light from oil and gas development around the park shows in some areas. The North Unit is the easier of the two by our model.</li><li><b>Turtle Mountains and the Pembina Gorge:</b> the far north of the state and the lowest Kp numbers in our table. Mystical Horizons, a hilltop sundial site near Bottineau, and the Pembina Gorge north-west of Walhalla, where <a href="https://parkrec.nd.gov/pembina-gorge-state-park" rel="noopener">North Dakota Parks</a> describes the largest continuous, undisturbed forest in the state, are both named by the state for night skies.</li><li><b>Lake Sakakawea:</b> the third-largest man-made reservoir in the US. Lake Sakakawea State Park sits on its south shore by Garrison Dam, and Crow Flies High Butte near New Town overlooks it; both give a long view over open water.</li><li><b>Red River Valley:</b> around Fargo and Grand Forks the land is flat in every direction, so any dark field road a few miles from town gives a clear northern horizon.</li></ul><p><a href="https://www.ndtourism.com/north-dakota-northern-lights-guide" rel="noopener">North Dakota Tourism</a> advises going at least 20 to 30 miles outside any town. Test a spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'Flat horizons: why North Dakota works', html: `<p>Away from the biggest storms the aurora sits low in the north, often as a grey-green arc a little above the horizon. Most of the state has no hills, trees or buildings to hide that strip of sky, which is a real advantage over forested or mountain states. The drawback is wind: an open prairie offers no shelter, and the wind chill on a winter night is the real limit on how long you can stay out. A car parked facing north lets you watch from the warm and step out when the display brightens.</p>` },
    { h: 'Winter cold: staying safe', html: `<p>The longest, darkest nights come with dangerous cold. The National Weather Service wind chill chart shows that at 0°F with a 15 mph wind the wind chill is −19°F and exposed skin can freeze in 30 minutes; colder air or stronger wind cuts that time sharply. Before a winter aurora drive: check the NWS forecast for wind chill warnings, tell someone where you are going, keep a full tank and a winter kit (blankets, extra layers, a shovel, a charged phone) in the car, and cover all exposed skin. Rural roads can drift shut quickly; North Dakota’s 511 road report shows closures.</p><p>For photos in the cold, keep spare batteries in an inside pocket; our <a href="/camera-settings/">camera settings calculator</a> gives the exposure. The <a href="/app/">Aurorama app</a> sends an alert when your location turns GO, so you only go out when it is worth it.</p>` },
    { h: 'Best time and season', html: `<p>Look from late August to April, between about 10 pm and 2 am, though in a storm it can appear any time it is dark. Autumn and early spring nights are dark and far milder than January, and active nights tend to be a little more common around the equinoxes; the nights around new moon are best. For the neighbouring states, see <a href="/guides/northern-lights-minnesota/">northern lights in Minnesota</a> and <a href="/guides/northern-lights-montana/">Montana</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in North Dakota?', `Yes, and more often than in most of the lower 48. By our model the Turtle Mountains and the Pembina Gorge need about Kp ${k.fmtKp(kpOf('turtle'))}, Fargo about Kp ${k.fmtKp(city(k, 'fargo-north-dakota', kpOf('thronorth')))} and Bismarck about Kp ${k.fmtKp(city(k, 'bismarck-north-dakota', kpOf('throsouth')))}.`],
    ['Will the northern lights be visible in North Dakota tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdicts for Fargo and Bismarck check NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in North Dakota to see the northern lights?', 'Theodore Roosevelt National Park, for its dark sky and plateau overlooks, and the far north of the state (the Turtle Mountains and the Pembina Gorge), which needs the least geomagnetic activity. Anywhere 20 to 30 miles from a town with a clear view north works.'],
    ['Can you see the northern lights from Fargo or Bismarck?', `Yes, in moderate activity: about Kp ${k.fmtKp(city(k, 'fargo-north-dakota', kpOf('thronorth')))} in Fargo and ${k.fmtKp(city(k, 'bismarck-north-dakota', kpOf('throsouth')))} in Bismarck by our model. City light hides faint displays, so drive a few miles out to a dark field with a view north.`],
    ['Is it safe to watch the aurora in a North Dakota winter?', 'Yes, with care. Check the National Weather Service for wind chill warnings, tell someone your plans, carry a winter kit and a full tank, cover exposed skin, and watch from the car between bright spells.'],
  ],
  sources: [
    ['NOAA SWPC: space weather scales (storm frequency)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['NPS: Theodore Roosevelt National Park, lightscape and night sky', 'https://www.nps.gov/thro/learn/nature/lightscape.htm'],
    ['North Dakota Parks and Recreation: Lake Sakakawea State Park', 'https://parkrec.nd.gov/lake-sakakawea-state-park'],
    ['National Weather Service: wind chill chart', 'https://www.weather.gov/safety/cold-wind-chill-chart'],
    ['NASA Earth Observatory: historic geomagnetic storm, May 2024', 'https://science.nasa.gov/earth/earth-observatory/historic-geomagnetic-storm-dazzles-152815'],
  ],
  related: ['northern-lights-minnesota', 'northern-lights-montana', 'northern-lights-usa'],
};
