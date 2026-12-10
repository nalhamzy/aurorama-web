// Target: "northern lights ireland" (Keyword Planner worldwide 10K–100K, low competition, rising), with
// "northern lights ireland tonight" and "northern lights ireland forecast". Keyword Planner, 2026-12-09.
// SERP 2026-12-10 (gl=ie): Met Éireann, Facebook/Instagram alert groups, Ireland.com, MagIE, thin app pages.
// None gives a per-place Kp; most say "Kp 4" or "Kp 5" for all of Ireland. Ours computes it per spot.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const IRL = (c) => c.country === 'Ireland' || c.slug === 'belfast-uk';

// Viewing spots across the island, north to south. Kp needed comes from the same model as the city pages.
const SPOTS = [
  ['Malin Head, Inishowen (Donegal)', 55.38, -7.37, 'Ireland’s most northerly point; open sea to the north.'],
  ['Causeway Coast (Antrim)', 55.24, -6.51, 'Dark cliffs and beaches facing due north.'],
  ['Bloody Foreland (Donegal)', 55.13, -8.28, 'Remote north-west coast, very little light.'],
  ['OM Dark Sky Park, Davagh Forest (Tyrone)', 54.73, -6.88, 'Northern Ireland’s first Dark Sky Park.'],
  ['Mayo Dark Sky Park, Wild Nephin (Mayo)', 54.03, -9.83, 'Gold-tier International Dark Sky Park.'],
  ['Connemara coast (Galway)', 53.45, -9.95, 'Low northern horizon over the Atlantic bays.'],
  ['Boyne Valley (Meath)', 53.69, -6.47, 'Close to Dublin; lit up in the May 2024 storm.'],
  ['Kerry Dark Sky Reserve (Kerry)', 51.87, -10.2, 'Gold-tier International Dark Sky Reserve.'],
].map(([name, lat, lon, note]) => ({ name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));

export default {
  slug: 'northern-lights-ireland',
  published: '2026-12-10',
  nav: 'Northern lights in Ireland',
  dek: 'Tonight’s verdict for Dublin and Belfast, the Kp each Irish viewing spot needs, and where to go.',
  title: 'Northern Lights Ireland: Tonight’s Forecast & Best Spots',
  description: 'Can you see the northern lights in Ireland tonight? Live verdicts for Dublin and Belfast, the Kp each spot from Malin Head to Kerry needs, and where to go.',
  h1: 'Northern lights in Ireland: tonight and where to look',
  lede: 'Can you see the northern lights in Ireland? Yes, a few nights a year, and more often from the north coast than the south. The aurora reaches Ireland only when a geomagnetic storm pushes it south, so the question is always how strong tonight’s storm is and where you stand. Below is tonight’s answer, updated every hour from NOAA data and the cloud forecast, and the Kp each viewing spot needs.',
  cities: IRL,
  live: (k) => {
    const list = k.by(IRL).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even Malin Head, the easiest spot in Ireland, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not an Irish aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Ireland’s best viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages; it is the Kp at which the aurora should show low on the northern horizon. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: [
    { h: 'How often can you see it from Ireland?', html: `<p>Ireland sits about 50 to 53 degrees geomagnetic latitude, south of where the aurora lives on a normal night. It needs the Kp index (0 to 9) to climb to about <b>5½ at Malin Head and the Antrim coast</b>, <b>6 to 6½ in Sligo, Tyrone and Mayo</b>, <b>7 in Galway and Dublin</b>, and <b>8 in Kerry and Cork</b>. Kp 5 and up counts as a geomagnetic storm.</p><p>Storms of Kp 6 or more come a handful of times a year near the top of the solar cycle, which peaked in late 2024, and less often as it winds down. Big storms such as 10–11 May 2024 and 10 October 2024 put the aurora over the whole island, including Dublin and the Boyne Valley. Watch Belfast and <a href="/northern-lights/dublin-ireland/">Dublin</a> on the live table above, or compare with <a href="/guides/northern-lights-tonight-uk/">the UK forecast</a>.</p>` },
    { h: 'Where to watch: the darkest places', html: `<ul><li><b>Inishowen and Malin Head, Donegal:</b> the most northerly land in Ireland and the first place to see it. Five Finger Strand and the Malin Head signal tower both face open sea.</li><li><b>Causeway Coast, Antrim:</b> Dunluce, Ballintoy and the beaches near the Giant’s Causeway give a low north horizon.</li><li><b>OM Dark Sky Park, Davagh Forest, Tyrone:</b> Northern Ireland’s first Dark Sky Park, with an observatory on site.</li><li><b>Mayo Dark Sky Park, Wild Nephin:</b> one of the darkest skies in Europe, with gold-tier status from DarkSky International.</li><li><b>Kerry International Dark Sky Reserve:</b> superb darkness, but far south, so it needs a big storm.</li></ul><p>Whichever you pick, face north with nothing tall in the way: a beach, a headland or a lake shore. From Ireland the aurora usually stays low on the horizon.</p>` },
    { h: 'What it looks like from Ireland', html: `<p>Most Irish sightings are a grey-green glow or soft pale pillars low in the north. In dim light the eye sees little colour, while a phone on night mode, holding the shutter open for a few seconds, records the green and pink. So take a test photo toward the north: if the photo shows colour you cannot see, the aurora is there. During strong storms it climbs higher and turns red and pink, bright enough to see from a town. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure for your phone or camera.</p>` },
    { h: 'Best time and season', html: `<p>Look from late August to mid-April, between about 10 pm and 2 am, though in a storm it can appear any time it is dark. Around midsummer the north of Ireland never gets fully dark, so even a storm is hard to see. A bright moon washes out faint displays; the nights around new moon are best. Clouds are the biggest problem in Ireland, which is why each verdict above also checks the local cloud forecast.</p>` },
    { h: 'Irish aurora alerts', html: `<p><b>MagIE</b>, the magnetic network of Ireland run by the Dublin Institute for Advanced Studies, shows live magnetometer readings and a local K-index from Irish stations. <b>Met Éireann</b> explains what causes the aurora and when to look. Community groups such as Aurora Alerts Ireland share sightings as they happen. None of them checks the cloud over your spot; the verdicts above do, and the <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. For what the storm levels mean, see <a href="/guides/geomagnetic-storm-today/">geomagnetic storm today</a>.</p>` },
  ],
  faq: [
    ['Can you see the northern lights in Ireland?', 'Yes, during geomagnetic storms. The north coast (Donegal and Antrim) sees it a few times a year from about Kp 5½; Dublin needs about Kp 7, and Kerry and Cork about Kp 8. On quiet nights, which are most nights, it is not visible from Ireland.'],
    ['Will the northern lights be visible in Ireland tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdicts for Dublin and Belfast check NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in Ireland to see the northern lights?', 'Malin Head and the Inishowen peninsula in Donegal, because they are the furthest north. The Antrim coast, the OM Dark Sky Park in Tyrone and the Mayo Dark Sky Park are also excellent, with very dark skies.'],
    ['What time is best to see the northern lights in Ireland?', 'Usually between 10 pm and 2 am, from late August to mid-April. During a strong storm it can show from nightfall onward.'],
    ['Which direction should I look?', 'North. From Ireland the aurora normally sits low on the northern horizon, so find a view with nothing tall in the way.'],
  ],
  sources: [
    ['Met Éireann: the northern lights', 'https://www.met.ie/education/the-northern-lights'],
    ['MagIE: the magnetic network of Ireland (DIAS)', 'https://www.magie.ie/'],
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['NOAA SWPC: 3-day Kp forecast', 'https://www.swpc.noaa.gov/products/3-day-forecast'],
    ['DarkSky International: dark sky places', 'https://darksky.org/what-we-do/international-dark-sky-places/'],
  ],
  related: ['northern-lights-tonight-uk', 'geomagnetic-storm-today', 'aurora-map'],
};
