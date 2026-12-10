// Target: "northern lights poland" (Keyword Planner worldwide 100–1K), pulled 2026-12-10.
// SERP 2026-12-10: Polskie Radio and TVP World storm-night news, commercial forecast sites (auroraforecast.me,
// aurorahunt.app) giving one Kp band for "northern" and "southern" Poland, a Polish travel blog. None gives a Kp per
// place or names the two Polish dark-sky parks with their real distance from the aurora. Ours: live verdict for Warsaw,
// computed Kp for the Baltic coast, Masuria, Poznań, the Izera and Bieszczady dark-sky parks and Kraków.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const PL = (c) => c.country === 'Poland';
const kpAt = (lat, lon) => kpNeededFor(Math.abs(geomagneticLatitude(lat, lon)));

// Viewing spots, north to south. [key, name, lat, lon, note]
const SPOTS = [
  ['rozewie', 'Jastrzębia Góra and Cape Rozewie', 54.83, 18.32, 'The northernmost point of Poland; open Baltic to the north.'],
  ['leba', 'Łeba and Słowiński National Park', 54.76, 17.55, 'Dunes, lakes and a long unlit beach facing north.'],
  ['hel', 'Hel Peninsula', 54.61, 18.8, 'A narrow spit with the open sea on its northern side.'],
  ['gdansk', 'Gdańsk and the Tricity', 54.35, 18.65, 'Drive out to the coast or the Kashubian lakes for darker sky.'],
  ['masuria', 'Masurian lakes, near Mikołajki', 53.8, 21.57, 'Few towns; lake shores give a low northern horizon.'],
  ['szczecin', 'Szczecin', 53.43, 14.55, 'The north-west; the Szczecin Lagoon lies to the north.'],
  ['poznan', 'Poznań', 52.41, 16.93, 'Photographed low in the north on 19–20 January 2026.'],
  ['izera', 'Izera Dark Sky Park (Orle, Hala Izerska)', 50.84, 15.37, 'Polish-Czech dark-sky park, declared in 2009.'],
  ['krakow', 'Kraków', 50.06, 19.94, 'Southern Poland: only the most extreme storms.'],
  ['bieszczady', 'Bieszczady Starry Sky Park (Wołosate)', 49.07, 22.68, 'Poland’s darkest sky, but its far south-east corner.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpAt(lat, lon) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const warsaw = (k) => k.by((c) => c.slug === 'warsaw-poland')[0]?.kpNeeded ?? kpAt(52.23, 21.01);
const kpTxt = (k, kp) => (kp > 9 ? 'beyond 9' : k.fmtKp(kp));

export default {
  slug: 'northern-lights-poland',
  published: '2026-12-10',
  nav: 'Northern lights in Poland',
  dek: 'Tonight’s verdict for Warsaw, the Kp each Polish spot from the Baltic coast to the Bieszczady needs, and where to go.',
  title: 'Northern Lights Poland: Tonight & Where to See Zorza',
  description: 'Can you see the northern lights in Poland tonight? Live verdict for Warsaw and the Kp each spot needs, from Hel and Łeba to the Izera and Bieszczady parks.',
  h1: 'Northern lights in Poland (zorza polarna): tonight and where to look',
  lede: 'You can see the northern lights in Poland, the zorza polarna, a few nights a year, and the Baltic coast gets far more chances than the mountains in the south. Poland only sees the aurora during geomagnetic storms, so the useful question is how strong tonight’s storm is and where you stand. Below is tonight’s verdict for Warsaw, updated every hour from NOAA data and the cloud forecast, and the Kp each Polish viewing spot needs.',
  cities: PL,
  live: (k) => {
    const list = k.by(PL).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Polish spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even the northern tip of the coast at Jastrzębia Góra, the easiest place in Poland, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not a Polish aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${kpTxt(k, s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed across Poland, north to south</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Place</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each place’s geomagnetic latitude with the same model as our city pages (<a href="${k.href('/about/#kp-needed')}">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon to the eye. A camera picks it up at a lower Kp. "Beyond 9" means past the top of the Kp scale by our model: only the most extreme storms reach it. "In reach" compares each place with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How strong a storm Poland needs', html: `<p>Poland lies south of the auroral oval, the ring around the magnetic pole where the aurora shows on an ordinary night, so it needs a geomagnetic storm to push the oval south. By our model the Kp index (0 to 9) must reach about <b>${k.fmtKp(kpOf('rozewie'))} on the coast from Jastrzębia Góra to Łeba and Hel</b>, <b>${k.fmtKp(kpOf('gdansk'))} in Gdańsk</b>, <b>${k.fmtKp(kpOf('masuria'))} in Masuria</b> and <b>${k.fmtKp(kpOf('szczecin'))} in Szczecin</b>. <a href="${k.href('/northern-lights/warsaw-poland/')}">Warsaw</a> needs about Kp ${k.fmtKp(warsaw(k))} and Poznań about ${k.fmtKp(kpOf('poznan'))}. The Izera Mountains need about ${kpTxt(k, kpOf('izera'))}, and Kraków and the Bieszczady sit ${kpOf('krakow') > 9 ? 'beyond the top of the scale' : `at about Kp ${k.fmtKp(kpOf('krakow'))}`}.</p><p>So the coast is not just a little better than the south: it needs a storm two to three Kp steps weaker, and storms get much rarer with every step. Kp 5 and up counts as a geomagnetic storm; Kp 6 and above comes a handful of times a year near the top of the solar cycle, which peaked in late 2024. Watch the <a href="${k.href('/kp-index/')}">live Kp index</a> for the next one.</p>` },
    { h: 'Where to watch: the coast first, then the dark-sky parks', html: `<ul><li><b>The Baltic coast:</b> Jastrzębia Góra and Cape Rozewie, the northernmost point of Poland, then the beaches at Łeba and the Słowiński National Park dunes, and the Hel Peninsula. Here the open sea gives the lowest, cleanest northern horizon in the country, and it is the part of Poland closest to the aurora.</li><li><b>Masuria and Kashubia:</b> lake country with few towns. A lake shore that faces north works almost as well as the sea.</li><li><b>Izera Dark Sky Park (Izerski Park Ciemnego Nieba):</b> declared on 4 November 2009 by three Polish and three Czech institutions, led by the Astronomical Institute of the University of Wrocław, and the first cross-border park of its kind. It covers just under 75 km², on the Polish side along the High Izera ridge around Hala Izerska and the settlement of Orle. Superb darkness, but in the far south-west, so it needs a severe storm.</li><li><b>Bieszczady Starry Sky Park (Park Gwiezdnego Nieba Bieszczady):</b> set up in March 2013 over about 1,138 km² of the Polish part of the East Carpathian Biosphere Reserve, including Bieszczady National Park. Its partners include Bieszczady National Park, the state forests and two Kraków universities, and it exists to keep the sky over this thinly settled corner as dark as it is. For the aurora it is the hardest corner of the country: only an extreme storm reaches it.</li></ul><p>Neither park is a DarkSky International certified place; both were set up by Polish (and Czech) parks, foresters and universities. Whichever you pick, face north with nothing tall in the way. From Poland the aurora usually sits low on the horizon.</p>` },
    { h: 'Recent storms seen from Poland', html: `<p>During the extreme (G5) storm of 10–11 May 2024, Polskie Radio reported sightings from the Baltic coast, from Roztocze in the east and from the western regions, and IMGW-PIB, the national weather service, shared a photo taken from Kasprowy Wierch in the Tatras. On the night of 19–20 January 2026 another severe storm brought it back: a researcher at Adam Mickiewicz University photographed faint structures low over the northern horizon near Poznań between 22:00 and 23:00, a sight he called extremely rare at that latitude.</p><p>Those were exceptional nights. Most Polish aurora nights are weaker storms that reach only the coast and the north, and many are seen first on a phone. For why central European sightings are so often red, see our <a href="${k.href('/guides/northern-lights-germany/')}">Germany guide</a>, which faces the same Baltic.</p>` },
    { h: 'What to expect, and how to catch it', html: `<p>From Poland the aurora is usually a grey or reddish glow low in the north, with far more colour in photos than to the eye. Point a phone north on night mode: if the photo shows colour you cannot see, the aurora is there. Our <a href="${k.href('/camera-settings/')}">camera settings calculator</a> gives the exposure. NOAA advises getting away from city lights and says the best aurora is usually within an hour or two of midnight.</p><p>Look from late August to mid-April, when the nights are long and dark; around midsummer the sky over the Baltic barely gets dark enough. Cloud, not the storm, ends most attempts, so on a storm night check the verdict above or test a specific spot with <a href="${k.href('/check/')}">check your spot</a>, and be ready to drive to where the sky is clear. For a trip to where the aurora is overhead most clear nights, see <a href="${k.href('/trips/finnish-lapland/')}">Finnish Lapland</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Poland?', `Yes, during geomagnetic storms. By our model the Baltic coast needs about Kp ${k.fmtKp(kpOf('rozewie'))}, Gdańsk about Kp ${k.fmtKp(kpOf('gdansk'))}, Warsaw about Kp ${k.fmtKp(warsaw(k))}, and Kraków and the Bieszczady only see it in the most extreme storms. A phone camera picks it up at a lower Kp than the eye.`],
    ['Will the northern lights be visible in Poland tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdict for Warsaw checks NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in Poland to see the northern lights?', 'The Baltic coast: Jastrzębia Góra and Cape Rozewie, Łeba and the Słowiński National Park, and the Hel Peninsula. They are the furthest north and have an open sea horizon. Masuria’s lake shores come next.'],
    ['Is the Bieszczady dark sky park good for the northern lights?', 'It has one of the darkest skies in Poland, which is ideal for stars, but it is in the far south-east, the hardest part of the country for the aurora. By our model it needs a storm beyond the top of the Kp scale, so only extreme storms such as May 2024 reach it.'],
    ['What is the northern lights called in Polish?', 'Zorza polarna. During storms Polish media and the IMGW-PIB weather service report sightings under that name.'],
  ],
  sources: [
    ['NOAA SWPC: tips on viewing the aurora', 'https://www.spaceweather.gov/content/tips-viewing-aurora'],
    ['Polskie Radio: northern lights in Poland, May 2024', 'https://www.polskieradio.pl/395/7784/artykul/3376487,northern-lights-in-poland-and-not-only-in-the-north'],
    ['Adam Mickiewicz University (MARIVEL): aurora near Poznań, January 2026', 'https://marivel.amu.edu.pl/?p=3625'],
    ['Park Gwiezdnego Nieba Bieszczady: about the park', 'https://www.gwiezdnebieszczady.pl/o-inicjatywe/'],
    ['Lesy ČR / Czech Ministry of the Environment: Izera Dark-Sky Park leaflet', 'https://mzp.gov.cz/system/files/2025-03/SOPS-jizerska_oblast_tmave_oblohy-20180122.pdf'],
  ],
  related: ['northern-lights-germany', 'geomagnetic-storm-today', 'northern-lights-naked-eye-vs-camera'],
};
