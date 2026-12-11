// Target: "northern lights wyoming" (Keyword Planner worldwide 100–1K), 2026-12-11.
// SERP 2026-12-11: Only In Your State (three posts), a tour-operator page, radio-station storm photos, Wyoming
// Stargazing. They point at Yellowstone and Grand Teton, but none gives a Kp per place, notices that Devils Tower and
// Sheridan need less activity than Yellowstone, or says which park roads are open on a winter night.
// Live verdict for Cheyenne plus a computed Kp for Wyoming spots.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor, kpOdds } from '../geo.mjs';

const HOUR = 3600e3;
const WY = (c) => c.region === 'Wyoming' && c.country === 'United States';

// Viewing spots, easiest first. [key, name, lat, lon, note]
const SPOTS = [
  ['devils', 'Devils Tower, Joyner Ridge', 44.6, -104.73, 'NPS calls the ridge one of the best views of the Tower, with very little light pollution.'],
  ['sheridan', 'Sheridan (outside town)', 44.8, -106.96, 'Open ranch country below the east face of the Bighorns.'],
  ['bighorns', 'Bighorn Mountains, Burgess Junction', 44.77, -107.53, 'High plateau on US 14 over Granite Pass.'],
  ['lamar', 'Lamar Valley, Yellowstone', 44.9, -110.22, 'On the one Yellowstone road open to cars all winter.'],
  ['oldfaithful', 'Old Faithful, Yellowstone', 44.46, -110.83, 'Reached only by snowcoach or snowmobile in winter.'],
  ['teton', 'Grand Teton, Antelope Flats', 43.66, -110.68, 'Open sagebrush flats east of the Tetons, near US 89/191.'],
  ['casper', 'Casper Mountain', 42.74, -106.32, 'Above the city, the state’s second-largest.'],
  ['lander', 'Lander and the Wind River Range', 42.83, -108.73, 'Foothill town on the east side of the Wind Rivers.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }))
  .sort((a, b) => a.kp - b.kp);
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const cheyenne = (k) => k.by((c) => c.slug === 'cheyenne-wyoming')[0]?.kpNeeded ?? kpOf('lander');
const gap = (a, b) => (Math.round((kpOf(b) - kpOf(a)) * 10) / 10).toFixed(1);

export default {
  slug: 'northern-lights-wyoming',
  published: '2026-12-10',
  nav: 'Northern lights in Wyoming',
  dek: 'Tonight’s verdict for Cheyenne, the Kp each Wyoming spot needs from Devils Tower to the Tetons, and which park roads are open on a winter night.',
  title: 'Northern Lights Wyoming: Tonight’s Forecast & Best Spots',
  description: 'Can you see the northern lights in Wyoming tonight? Live verdict for Cheyenne, the Kp each spot needs, and why Devils Tower beats Yellowstone on odds.',
  h1: 'Northern lights in Wyoming: tonight and where to look',
  lede: 'You can see the northern lights in Wyoming in moderate to strong geomagnetic storms, and the north-east of the state gets them first: by our model Devils Tower and Sheridan need less activity than Yellowstone, and Cheyenne needs the most. Below is tonight’s answer for Cheyenne, updated every hour from NOAA data and the cloud forecast, and the Kp each Wyoming viewing spot needs.',
  cities: WY,
  live: (k) => {
    const list = k.by(WY).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Wyoming spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even ${k.esc(SPOTS[0].name)}, the easiest spot in Wyoming, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not a Wyoming aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)} <span class="small muted">(${s.kp.toFixed(1)})</span></td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td><td class="small">${k.esc(kpOdds(s.kp).short)}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Wyoming’s viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th><th>How often</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon. The figure in brackets is the unrounded value. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it. "How often" uses NOAA’s count of storm days per 11-year solar cycle.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How often can you see it from Wyoming?', html: `<p>By our model the Kp index (0 to 9) must reach about <b>${k.fmtKp(kpOf('devils'))} at Devils Tower</b> and <b>${k.fmtKp(kpOf('sheridan'))} around Sheridan</b>, <b>${k.fmtKp(kpOf('lamar'))} in Yellowstone’s Lamar Valley</b>, <b>${k.fmtKp(kpOf('teton'))} in Grand Teton</b>, <b>${k.fmtKp(kpOf('casper'))} on Casper Mountain</b> and <b>${k.fmtKp(cheyenne(k))} in <a href="/northern-lights/cheyenne-wyoming/">Cheyenne</a></b>. A Kp of 6 is a moderate (G2) storm, which NOAA counts on about 360 days per 11-year solar cycle and says has been seen “as low as New York and Idaho”; a Kp of 7 is a strong (G3) storm, on about 130 days. These days cluster around solar maximum, and the cycle is now past its peak.</p><p>The aurora is centred on the geomagnetic pole, not the geographic one, and over the western United States the lines of equal geomagnetic latitude slope down from north-east to south-west. That is why Devils Tower, in the north-east corner, needs about ${gap('devils', 'oldfaithful')} less Kp than Old Faithful at the same latitude, and why Cheyenne in the south-east needs the most in the state. In the G5 storm of 10–11 May 2024, the strongest in over two decades, NASA’s satellite view showed the aurora over Wyoming. Watch the <a href="/kp-index/">live Kp index</a>.</p>` },
    { h: 'Where to watch in Wyoming', html: `<ul><li><b>Devils Tower:</b> the lowest Kp of our spots. The National Park Service says Joyner Ridge, reached by a gravel road, has one of the best views of the Tower with very little light pollution, and the monument holds night sky programs through the year when the weather allows. Check access hours with the park before a late visit.</li><li><b>Sheridan and the Bighorn Mountains:</b> the plains below the Bighorns face north over open ranch land, a short drive from town, and the high plateau around Burgess Junction is far from any city. Stay low or on a plowed highway in winter (see below).</li><li><b>Yellowstone:</b> very dark and high, with a middling Kp. In winter the Lamar Valley, on the road from Gardiner to Cooke City, is the part you can drive to at night.</li><li><b>Grand Teton:</b> the park says it has minimal light pollution and treats its night sky as a resource to protect. The aurora sits to the north, behind or beside the range depending on where you stand, so open flats east of the peaks give the widest northern view.</li><li><b>Central and southern Wyoming:</b> Casper Mountain, the Wind River country around Lander and the open high desert need more activity, and Cheyenne needs the most.</li></ul><p>Face north with nothing tall in the way. Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'Winter roads in the parks and mountains', html: `<p>The darkest places close first. In Yellowstone, the National Park Service says the only road generally open year-round to regular vehicles runs from the North Entrance at Gardiner, Montana, through Mammoth and Tower Junction to Cooke City, and most other park roads close to cars from early November to late April; the rest of the park is reached by guided snowcoach or snowmobile from mid-December to mid-March. In Grand Teton, the Teton Park Road is closed to vehicles from 1 November to 30 April between Taggart Lake Trailhead and Signal Mountain Lodge, while US 89/191 and US 26/287 are plowed for winter travel from Jackson to Flagg Ranch. In the Bighorns, WYDOT closes the scenic US 14A between Burgess Junction and Lovell for the winter, at about the end of November, and reopens it in late spring; US 14 over Granite Pass is the winter route. Check WYDOT’s 511 road reports before any night drive.</p>` },
    { h: 'Cold, wind and what to bring', html: `<p>Wyoming winter nights are long, clear and very cold, and wind makes them dangerous: the National Weather Service wind chill chart shows that at 0°F with a 15 mph wind the wind chill is −19°F and exposed skin can freeze in 30 minutes. Keep a full tank, a winter kit and extra layers in the car, tell someone where you are going, and watch from the car between bright spells. Snow on the ground helps: it reflects the faint glow and makes a good photo foreground. A phone on night mode pointed north often shows red or pink that the eye sees as grey; our <a href="/camera-settings/">camera settings calculator</a> gives the exposure.</p>` },
    { h: 'Best time and season', html: `<p>Look from late August to April, between about 10 pm and 2 am, though in a storm it can appear any time it is dark. Autumn nights are dark, the park roads are still open until the end of October, and active nights tend to be a little more common around the equinoxes; the nights around new moon are best. The <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. North of the border the odds improve: see <a href="/guides/northern-lights-montana/">northern lights in Montana</a> and <a href="/guides/northern-lights-south-dakota/">South Dakota</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Wyoming?', `Yes, in moderate to strong geomagnetic storms. By our model Devils Tower needs about Kp ${k.fmtKp(kpOf('devils'))}, Yellowstone’s Lamar Valley about Kp ${k.fmtKp(kpOf('lamar'))}, Grand Teton about Kp ${k.fmtKp(kpOf('teton'))} and Cheyenne about Kp ${k.fmtKp(cheyenne(k))}.`],
    ['Will the northern lights be visible in Wyoming tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdict for Cheyenne checks NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in Wyoming to see the northern lights?', 'For the lowest Kp, the north-east: Devils Tower and the country around Sheridan. For the darkest sky, Yellowstone and Grand Teton, which need a little more activity and have limited road access in winter.'],
    ['Can you see the northern lights in Yellowstone in winter?', `Yes, in a storm, but you can only drive the north of the park. The road from Gardiner to Cooke City, through the Lamar Valley, is the one generally open to cars all winter, and the Lamar Valley needs about Kp ${k.fmtKp(kpOf('lamar'))} by our model.`],
    ['Which direction should I look?', 'North. Away from the biggest storms the aurora sits low on the northern horizon, so an open valley, plain or ridge with a clear view north is best.'],
  ],
  sources: [
    ['NOAA SWPC: space weather scales (G2–G3 aurora, storm frequency)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['NPS: Yellowstone park roads and winter access', 'https://www.nps.gov/yell/planyourvisit/parkroads.htm'],
    ['NPS: Grand Teton roads and seasonal closures', 'https://www.nps.gov/grte/planyourvisit/roads.htm'],
    ['NPS: Devils Tower night sky viewing', 'https://www.nps.gov/deto/planyourvisit/night-sky-viewing.htm'],
    ['National Weather Service: wind chill chart', 'https://www.weather.gov/safety/cold-wind-chill-chart'],
  ],
  related: ['northern-lights-montana', 'northern-lights-south-dakota', 'northern-lights-usa'],
};
