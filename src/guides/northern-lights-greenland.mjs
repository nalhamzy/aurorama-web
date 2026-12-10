// Target: "northern lights greenland" (Keyword Planner worldwide 1K–10K, low competition; KP pull 2026-12-10).
// SERP 2026-12-10: Visit Greenland, Air Greenland, tour operators, travel blogs. None has live data, and none
// says that the far north (Qaanaaq, Upernavik) sits poleward of the oval. Ours gives Kangerlussuaq a live verdict
// and every town its geomagnetic latitude from the site's model, so the reader can see where the oval falls.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const GRL = (c) => c.country === 'Greenland';
// North of about this geomagnetic latitude the night-side oval usually lies to the south of you.
const POLEWARD = 75;

// Towns from south to north. Geomagnetic latitude and Kp come from the same model as the city pages.
const SPOTS = [
  ['Narsarsuaq (South Greenland)', 61.16, -45.42, 'Airport by the fjords; earliest dark nights in August.'],
  ['Qaqortoq (South Greenland)', 60.72, -46.03, 'Largest town in the south, mildest climate.'],
  ['Nuuk (capital)', 64.18, -51.72, 'Small enough that you can see it from town.'],
  ['Tasiilaq (East Greenland)', 65.61, -37.64, 'Mountains and fjords; snowy, windy climate.'],
  ['Sisimiut (West Greenland)', 66.94, -53.67, 'Coast town north of the Arctic Circle.'],
  ['Ittoqqortoormiit (East Greenland)', 70.48, -21.97, 'Remote, by Scoresby Sound.'],
  ['Ilulissat (Disko Bay)', 69.22, -51.1, 'Icefjord town; dog sledding in winter.'],
  ['Uummannaq (North-west)', 70.67, -52.12, 'Island town in the north-west fjords.'],
  ['Upernavik (North-west)', 72.79, -56.15, 'Far north, close to the oval’s poleward edge.'],
  ['Qaanaaq (Avannaata)', 77.47, -69.23, 'One of the most northerly towns in the world.'],
].map(([name, lat, lon, note]) => {
  const mag = Math.abs(geomagneticLatitude(lat, lon));
  return { name, note, mag, kp: kpNeededFor(mag) };
});

const magOf = (name) => Math.round(SPOTS.find((s) => s.name.startsWith(name)).mag);

export default {
  slug: 'northern-lights-greenland',
  published: '2026-12-10',
  nav: 'Northern lights in Greenland',
  dek: 'Tonight’s verdict for Kangerlussuaq, where the oval sits over each Greenland town, and when to go.',
  title: 'Northern Lights Greenland: Tonight’s Forecast & Best Towns',
  description: 'Northern lights in Greenland: tonight’s verdict for Kangerlussuaq, where the auroral oval sits over Nuuk, Ilulissat, Tasiilaq and Qaanaaq, and when to go.',
  h1: 'Northern lights in Greenland: tonight and where to go',
  lede: 'The northern lights in Greenland are about as reliable as anywhere on Earth, because most of the inhabited coast lies right under the auroral oval. In Kangerlussuaq, Nuuk, Ilulissat and Tasiilaq, the aurora is out on most clear, dark nights from late August to April, so cloud and darkness decide, not the Kp index. The far north is different: Qaanaaq sits poleward of the oval. Here is tonight’s verdict for Kangerlussuaq, updated every hour from NOAA data and the cloud forecast, and where the oval falls over each town.',
  cities: GRL,
  live: (k) => {
    const list = k.by(GRL).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const t = list[0] ? k.results.get(list[0].slug)?.tonight : null;
    const kanger = !t ? '' : t.verdict === 'no'
      ? 'Kangerlussuaq is on NO tonight, which there almost always means cloud or too little darkness rather than a quiet sun.'
      : `Kangerlussuaq is on ${t.verdict === 'go' ? 'GO' : 'MAYBE'} tonight.`;
    const storm = peak >= 5
      ? ' That is storm level: the oval will grow and shift south, so the south coast (Narsarsuaq, Qaqortoq) gets bright displays overhead, while in the far north the aurora may sit lower in the southern sky.'
      : ' At that level the oval sits right over the west and east coasts, so any clear, dark sky from Narsarsuaq to Ilulissat has a good chance.';
    const summary = `${kanger} The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}.${storm}`;
    const where = (s) => (s.mag >= POLEWARD ? 'Often north of the oval: look south' : 'Under the oval: most clear, dark nights');
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${s.mag.toFixed(0)}°</td><td>${k.esc(where(s))}</td></tr>`).join('');
    return `<p class="lead">${k.esc(summary)}</p>${k.cityBoard(list)}
<h2 class="h3">Where the oval sits over each Greenland town</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Town</th><th class="num">Geomagnetic latitude</th><th>On a typical night</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Geomagnetic latitude comes from the same model as our city pages. Every town here needs Kp 0: the oval’s southern edge reaches it even on a quiet night. North of about ${POLEWARD}° geomagnetic the night-side oval usually lies to the south of you, so the aurora shows lower in the southern sky, and storms move it further away. Cloud and darkness still decide what you see.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: [
    { h: 'Why Greenland is so good, and why the far north is not better', html: `<p>The auroral oval is centred on the geomagnetic pole, which lies near north-west Greenland, by Canada’s Ellesmere Island. That puts the oval across the middle of Greenland: NOAA describes it as a band at roughly 60 to 75 degrees latitude, and every coastal town from Narsarsuaq (about ${magOf('Narsarsuaq')}° geomagnetic) to Ilulissat (about ${magOf('Ilulissat')}°) falls inside it.</p><p>Going further north does not help. <b>Qaanaaq</b>, at about ${magOf('Qaanaaq')}° geomagnetic, sits inside the polar cap, poleward of the oval on most nights. There the main aurora usually lies to the south, and a geomagnetic storm, which pushes the oval toward the equator, moves it further away rather than closer. The same is true of Svalbard. For the brightest, most frequent displays, the west coast from Nuuk to Disko Bay is the sweet spot.</p>` },
    { h: 'Where to go', html: `<ul><li><b><a href="/northern-lights/kangerlussuaq-greenland/">Kangerlussuaq</a>:</b> the international airport, just north of the Arctic Circle at the head of a long fjord, 25 km by road from the ice sheet. Its climate is very continental and dry (Visit Greenland gives 149 mm of precipitation a year and calm weather), and Visit Greenland says it gets more than 300 clear nights a year. Tours drive out to the ice sheet with Russell Glacier as a foreground. For about three decades from the early 1980s, the Sondrestrom radar outside town studied the auroral cusp and the edge of the polar cap.</li><li><b>Nuuk:</b> the capital, small enough that street lights barely compete with the aurora. The fjords bring more fog and overcast days than Kangerlussuaq.</li><li><b>Ilulissat and Disko Bay:</b> icebergs from the Ilulissat Icefjord as a foreground, and dog sledding in winter.</li><li><b>Tasiilaq (East Greenland):</b> jagged peaks and fjords, but a wetter, snowier climate and sudden piteraq winds in autumn and winter.</li><li><b>Narsarsuaq and South Greenland:</b> the mildest climate and the earliest dark nights, so the season starts in late summer.</li></ul>` },
    { h: 'When to go', html: `<p>Visit Greenland gives the season as late August to April; its Kangerlussuaq page says October to April for the best of winter. In summer the midnight sun means the sky never gets dark enough: in Qaanaaq it lasts from late April to mid-August. The south gets dark nights first, in August. In the far north, the polar night from mid-November to mid-February gives aurora at any hour, but usually low in the south.</p><p>Aurora can come at any time in the dark, and Visit Greenland suggests setting an alarm for the early hours. The nights around new moon are best for faint displays. Our <a href="/guides/best-time-to-see-the-northern-lights/">best time guide</a> explains the season month by month.</p>` },
    { h: 'Tips for a Greenland aurora night', html: `<p>Winter means deep cold inland: Visit Greenland gives Kangerlussuaq a winter mean of -16.6°C, so dress in layers with insulated boots, and keep camera batteries warm. In most towns a 15-minute walk gets you away from the lights. Point a phone north, or south in the far north, on night mode for a few seconds to check for colour. Use the <a href="/camera-settings/">camera settings calculator</a> for a proper camera, and compare Greenland with Iceland and Abisko on the <a href="/guides/aurora-map/">aurora map</a>.</p>` },
  ],
  faq: [
    ['Can you see the northern lights in Greenland?', 'Yes, and often. Most of Greenland’s towns, from Narsarsuaq in the south to Ilulissat on Disko Bay, lie under the auroral oval, so the aurora is out on most clear, dark nights from late August to April.'],
    ['Where is the best place in Greenland to see the northern lights?', 'Kangerlussuaq, because it sits under the oval and has a dry, continental climate with many clear nights. Nuuk, Sisimiut, Ilulissat and Tasiilaq are also under the oval, but their coastal weather is cloudier.'],
    ['Is the far north of Greenland better for the aurora?', 'No. Qaanaaq and the far north lie poleward of the auroral oval on most nights, so the aurora usually sits low in the southern sky, and storms push it further south. The west coast from Nuuk to Disko Bay is better.'],
    ['When is the northern lights season in Greenland?', 'From late August to April, according to Visit Greenland. In summer the midnight sun keeps the sky too bright, even though the aurora is still happening.'],
    ['What Kp do you need in Greenland?', 'None. Kangerlussuaq, Nuuk and the other towns sit under the oval, so aurora is possible even at Kp 0 or 1. Clear, dark skies are what matter.'],
  ],
  sources: [
    ['Visit Greenland: northern lights', 'https://visitgreenland.com/activities/northern-lights/'],
    ['Visit Greenland: Kangerlussuaq', 'https://visitgreenland.com/destinations/kangerlussuaq/'],
    ['Visit Greenland: weather and climate', 'https://visitgreenland.com/plan-your-trip/weather-and-climate/'],
    ['NOAA SWPC: aurora', 'https://www.spaceweather.gov/phenomena/aurora'],
    ['McCready and Heinselman: the Chatanika and Sondrestrom radars (History of Geo- and Space Sciences)', 'https://hgss.copernicus.org/articles/4/1/2013/'],
  ],
  related: ['aurora-map', 'northern-lights-norway', 'best-time-to-see-the-northern-lights'],
};
