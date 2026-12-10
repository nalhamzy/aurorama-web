// Target: "northern lights russia" (Keyword Planner worldwide 1K–10K; KP pull 2026-12-10).
// SERP 2026-12-10: tour operators and travel blogs (Russiable, Culture Trip, RBTH, Visit Russia listicles) that list
// Murmansk, Teriberka and the Khibiny with a generic season and no numbers. Ours: the Kp each Russian place needs
// from the site's model (which shows why Siberia at the same latitude needs more than the Kola Peninsula), the
// polar night computed from the sun for each place, and the live Murmansk verdict. Neutral, no tour links.
import { geomagneticLatitude, sunAltitude } from '../model.mjs';
import { kpNeededFor, kpOdds } from '../geo.mjs';

const HOUR = 3600e3;
const RU = (c) => c.country === 'Russia';
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// [key, name, lat, lon, note], Kola Peninsula first, then east across the Arctic, then the big cities for context.
const SPOTS = [
  ['teriberka', 'Teriberka, Barents Sea coast', 69.16, 35.14, 'Fishing village on the open Arctic coast, about 130 km by road from Murmansk.'],
  ['lovozero', 'Lovozero, central Kola Peninsula', 68.0, 35.0, 'Inland village in the middle of the peninsula, away from the coast.'],
  ['kirovsk', 'Kirovsk and the Khibiny mountains', 67.61, 33.67, 'Mountain town and ski area; avalanche terrain in winter.'],
  ['arkhangelsk', 'Arkhangelsk, White Sea', 64.54, 40.54, 'Large city on the Northern Dvina, south of the Arctic Circle.'],
  ['naryanmar', 'Naryan-Mar, Nenets', 67.64, 53.0, 'Small town on the Pechora, north of the Arctic Circle.'],
  ['vorkuta', 'Vorkuta, Komi', 67.5, 64.03, 'Arctic town at the northern end of the Urals.'],
  ['salekhard', 'Salekhard, Yamal', 66.53, 66.6, 'On the Arctic Circle, east of the Urals.'],
  ['norilsk', 'Norilsk, Taymyr', 69.35, 88.2, 'Industrial city in northern Siberia.'],
  ['tiksi', 'Tiksi, Laptev Sea (Yakutia)', 71.64, 128.87, 'Remote Arctic port in Yakutia.'],
  ['yakutsk', 'Yakutsk, Yakutia', 62.03, 129.73, 'Capital of Yakutia, far south of the Arctic coast.'],
  ['petrozavodsk', 'Petrozavodsk, Karelia', 61.79, 34.36, 'On Lake Onega, south of the Kola Peninsula.'],
  ['spb', 'St Petersburg', 59.94, 30.31, 'Needs an active night; city light hides faint displays.'],
  ['moscow', 'Moscow', 55.75, 37.62, 'Only during geomagnetic storms.'],
].map(([key, name, lat, lon, note]) => ({ key, name, lat, lon, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))), polar: polarNight(lat, lon) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const spot = (key) => SPOTS.find((s) => s.key === key);

// Days in the 2026–27 winter on which the sun never clears the horizon (refraction included), from the same
// sun model as the city pages. Returns { from, to } as day labels, or null if the sun rises every day.
function polarNight(lat, lon) {
  const days = [];
  for (let d = 0; d < 110; d++) {
    const start = Date.UTC(2026, 10, 1 + d) - Math.round(lon / 15) * HOUR;
    let max = -90;
    for (let q = 0; q < 144; q++) max = Math.max(max, sunAltitude(start + q * 10 * 60e3, lat, lon));
    if (max < -0.833) days.push(new Date(Date.UTC(2026, 10, 1 + d)));
  }
  if (!days.length) return null;
  const f = (x) => `${x.getUTCDate()} ${MON[x.getUTCMonth()]}`;
  return { from: f(days[0]), to: f(days.at(-1)), n: days.length };
}

const MURMANSK_PN = polarNight(68.97, 33.07);
const pnText = (p) => (p ? `from about ${p.from} to ${p.to}` : 'not at all');
const pn = (key) => {
  const p = spot(key).polar;
  return p ? `from about ${p.from} to ${p.to}` : 'none';
};

export default {
  slug: 'northern-lights-russia',
  published: '2026-12-10',
  nav: 'Northern lights in Russia',
  dek: 'Tonight’s verdict for Murmansk, the Kp each Russian place needs from Teriberka to Yakutsk, and the polar night.',
  title: 'Northern Lights Russia: Murmansk, Kola & Siberia',
  description: 'Northern lights in Russia: tonight’s verdict for Murmansk, the Kp each place from Teriberka and the Khibiny to Yakutsk and Moscow needs, and polar night.',
  h1: 'Northern lights in Russia: Murmansk, the Kola Peninsula and beyond',
  lede: 'The northern lights in Russia are seen most often on the Kola Peninsula around Murmansk, which sits right under the auroral oval, so some aurora is possible on most clear, dark nights from autumn to spring. Further east the picture changes: because the magnetic pole lies on the Canadian side of the Arctic, Siberian cities need more activity than their latitude suggests. Below is tonight’s verdict for Murmansk, updated every hour from NOAA data and the cloud forecast, and the Kp each Russian place needs.',
  cities: RU,
  live: (k) => {
    const list = k.by(RU).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const mur = list.find((c) => c.slug === 'murmansk-russia');
    const v = mur ? (k.results.get(mur.slug)?.tonight.verdict ?? 'no') : 'no';
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = `${v !== 'no' ? 'Murmansk is on GO or MAYBE tonight.' : 'Murmansk is not on GO or MAYBE tonight, which under the oval usually means cloud or a very quiet sky.'} The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}, enough for ${reach.length} of the ${SPOTS.length} places below${reach.length && reach.length < SPOTS.length ? `, as far south as ${k.esc(reach.reduce((a, b) => (b.kp > a.kp ? b : a)).name)}` : ''}, if the sky is clear and dark.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td>${k.esc(kpOdds(s.kp).short)}</td><td class="num">${s.polar ? `${s.polar.n} days` : '<span class="muted">none</span>'}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed across Russia</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Place</th><th class="num">Kp needed</th><th>How often, on clear dark nights</th><th class="num">Polar night</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each place’s geomagnetic latitude with the same model as our city pages (<a href="${k.href('/about/#kp-needed')}">how it works</a>); 0 means the place sits under the auroral oval. Polar night is the number of days in the 2026–27 winter when the sun does not rise there, from the same sun model. "In reach" compares Kp needed with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'Why the Kola Peninsula is the place', html: `<p>The auroral oval is centred on the geomagnetic pole, which sits over the Canadian Arctic, not the geographic pole. So the oval runs at a lower latitude over North America and a higher one over Siberia. The Kola Peninsula, next to northern Norway and Finland, is the part of Russia where the oval sits overhead: by our model <a href="/northern-lights/murmansk-russia/">Murmansk</a> needs about Kp ${k.fmtKp(kpOf('teriberka'))}, as does Teriberka, and the Khibiny around Kirovsk about Kp ${k.fmtKp(kpOf('kirovsk'))}, which means some aurora on most clear, dark nights in season.</p><p>East of the Urals the same latitude buys less. Norilsk, far north at 69°, is still close to the oval (about Kp ${k.fmtKp(kpOf('norilsk'))}), but Yakutsk at 62° needs about Kp ${k.fmtKp(kpOf('yakutsk'))}, while Fairbanks in Alaska, at 65°, sits under the oval. St Petersburg needs about Kp ${k.fmtKp(kpOf('spb'))} and Moscow about Kp ${k.fmtKp(kpOf('moscow'))}, a geomagnetic storm. The Polar Geophysical Institute, based in Murmansk and Apatity on the Kola Peninsula, publishes geophysical data and an auroral precipitation model online.</p>` },
    { h: 'Where to watch on the Kola Peninsula', html: `<ul><li><b>Teriberka:</b> a village on the Barents Sea coast with a wide, dark view north over the sea. Russia’s official Arctic tourism portal puts it about 130 km from Murmansk, a 3½ to 4-hour drive, and says the aurora can be seen from almost anywhere in the village, with the best period from late October to late March.</li><li><b>The Murmansk outskirts:</b> the city itself is bright; drive out of town, away from the lights along the Kola Bay, and face north.</li><li><b>Kirovsk and the Khibiny:</b> a mountain town near Apatity with slopes and frozen lakes as foreground. The Khibiny are avalanche terrain, studied since 1948 by Moscow State University’s field station in Kirovsk, so keep to roads and marked areas in winter.</li><li><b>Lovozero:</b> a small village inland, in the middle of the peninsula, far from city light.</li></ul><p>Wherever you stand, give your eyes 15 minutes to adapt. A phone on night mode, pointed north, picks up faint green that the eye reads as grey; our <a href="/camera-settings/">camera settings calculator</a> gives the exposure.</p>` },
    { h: 'Polar night and the season', html: `<p>From late August to early April the nights on the Kola Peninsula are dark enough. Around midwinter the sun does not rise at all: by the same sun model as our forecasts, the polar night runs ${pnText(MURMANSK_PN)} in Murmansk and ${pn('teriberka')} in Teriberka, and lasts about ${spot('kirovsk').polar ? `${spot('kirovsk').polar.n} days` : 'no days'} in Kirovsk, which lies further south. That does not mean 24 hours of aurora: midday still brings a few hours of twilight, and the aurora is usually most active in the hours around midnight. From late May to late July the opposite holds: the midnight sun, and no aurora to see.</p><p>February and March bring long nights with more daylight for travel. Clouds decide more nights than the sun does, which is why the Murmansk verdict above checks the local cloud forecast, and why our <a href="/guides/best-time-to-see-the-northern-lights/">best time guide</a> compares months for ten destinations.</p>` },
    { h: 'The rest of Arctic Russia', html: `<p>Naryan-Mar, Vorkuta and Salekhard, north of or on the Arctic Circle, sit under or close to the oval too (about Kp ${k.fmtKp(Math.max(kpOf('naryanmar'), kpOf('vorkuta'), kpOf('salekhard')))} by our model), so they see aurora on many clear nights. Norilsk and Tiksi lie further north still. These places are far apart and far from the usual aurora-travel routes. For comparison across the border, see our guides to <a href="/guides/northern-lights-norway/">northern Norway</a> and <a href="/trips/finnish-lapland/">Finnish Lapland</a>, which share the same part of the oval as Murmansk.</p><p>If you are planning a trip to Russia, check your own government’s current travel advice first.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Russia?', `Yes. The Kola Peninsula around Murmansk sits under the auroral oval, so by our model it needs about Kp ${k.fmtKp(kpOf('teriberka'))}: some aurora is possible on most clear, dark nights from late August to early April. Further south and east it takes more activity.`],
    ['Where is the best place to see the northern lights in Russia?', 'The Kola Peninsula: Teriberka on the Barents Sea coast, the dark country around Murmansk, Lovozero, and Kirovsk in the Khibiny mountains. Murmansk is the main base.'],
    ['When is the best time to see the northern lights in Murmansk?', `From late August to early April, on clear nights, usually between about 9 pm and 2 am. The polar night, when the sun does not rise, runs ${pnText(MURMANSK_PN)} in Murmansk by our sun model; February and March bring long nights with more daylight for travel.`],
    ['Can you see the northern lights in Moscow or St Petersburg?', `Sometimes. By our model St Petersburg needs about Kp ${k.fmtKp(kpOf('spb'))}, an active night rather than a storm, and Moscow about Kp ${k.fmtKp(kpOf('moscow'))}, a geomagnetic storm. In both, city light hides all but bright displays, so get out of town. A phone camera pointed north from a dark spot shows more than the eye.`],
    ['Why does Yakutsk need more activity than Fairbanks?', `The aurora forms around the geomagnetic pole, which lies over the Canadian Arctic. That puts the oval further south over Alaska and Canada and further north over Siberia, so Yakutsk at 62° north needs about Kp ${k.fmtKp(kpOf('yakutsk'))}, while Fairbanks at 65° sits under the oval.`],
  ],
  sources: [
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['Polar Geophysical Institute (Murmansk, Apatity): data', 'https://pgia.ru/lang/en/data'],
    ['Arctic Russia tourism portal: Teriberka', 'https://tourism.arctic-russia.ru/en/routes/teriberka-a-fishing-village-with-an-arctic-character/'],
    ['Moscow State University, Faculty of Geography: Khibiny station', 'https://www.eng.geogr.msu.ru/structure/stations/khibiny/'],
    ['NOAA SWPC: space weather scales', 'https://www.spaceweather.gov/noaa-scales-explanation'],
  ],
  related: ['northern-lights-norway', 'glass-igloos-northern-lights', 'aurora-map'],
};
