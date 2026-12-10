// Target: "northern lights norway" (Keyword Planner worldwide 10K–100K, medium competition), with
// "northern lights forecast norway". Keyword Planner, 2026-12-09.
// Ranking pages are Visit Norway, tour operators and travel listicles: good on places, no live data, and none says
// what Kp the south needs. Ours gives the Norwegian cities a live verdict and each spot a computed Kp.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const NOR = (c) => c.country === 'Norway';

// Viewing spots that are not city pages, north to south. Kp needed comes from the same model as the city pages.
const SPOTS = [
  ['North Cape / Nordkapp (Finnmark)', 71.17, 25.78, 'Cliff plateau at 71° N, open Barents Sea to the north.'],
  ['Kirkenes (Finnmark)', 69.73, 30.05, 'Far east, by the Russian border; drier, colder inland air.'],
  ['Lyngen Alps (Troms)', 69.58, 20.22, 'Peaks and fjords east of Tromsø, away from the city glow.'],
  ['Senja (Troms)', 69.35, 17.45, 'Norway’s second-largest island; outer coast facing north-west.'],
  ['Andenes, Andøya (Vesterålen)', 69.32, 16.12, 'Home of Andøya Space, which launches rockets into the aurora.'],
  ['Narvik (Nordland)', 68.44, 17.43, 'Fjord town with mountains and the railway to Abisko.'],
  ['Mo i Rana (Nordland)', 66.31, 14.14, 'Just south of the Arctic Circle.'],
  ['Røros (Trøndelag)', 62.57, 11.38, 'Cold, clear mountain town, one of the coldest places in Norway.'],
  ['Lillehammer (Innlandet)', 61.11, 10.47, 'Inland valley north of Oslo.'],
  ['Bergen (Vestland)', 60.39, 5.32, 'West coast; head up out of the city for a dark northern view.'],
  ['Stavanger (Rogaland)', 58.97, 5.73, 'South-west coast; needs a storm.'],
  ['Kristiansand (Agder)', 58.15, 8.0, 'Norway’s southern tip; needs a strong storm.'],
].map(([name, lat, lon, note]) => ({ name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));

export default {
  slug: 'northern-lights-norway',
  published: '2026-12-10',
  nav: 'Northern lights in Norway',
  dek: 'Tonight’s verdict for Tromsø, Alta, Lofoten, Bodø, Trondheim and Oslo, and the Kp each spot needs.',
  title: 'Northern Lights Norway: Tonight’s Forecast & Where to Go',
  description: 'Northern lights forecast for Norway: live verdicts for Tromsø, Alta, Lofoten, Bodø, Trondheim and Oslo, the Kp each spot needs, and when to go.',
  h1: 'Northern lights in Norway: tonight’s forecast and where to go',
  lede: 'The northern lights in Norway are a nightly event above the Arctic Circle and a storm-night event in the south. Tromsø, Alta, Lofoten and Bodø sit under the auroral oval, so on a clear, dark night the aurora is almost always there; Trondheim needs a small boost and Oslo, Bergen and Kristiansand need a geomagnetic storm. Below is tonight’s verdict for each Norwegian city we cover, updated every hour from NOAA data and the cloud forecast, and the Kp each viewing spot needs.',
  cities: NOR,
  live: (k) => {
    const list = k.by(NOR).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const south = SPOTS.filter((s) => s.kp > 0);
    const southReach = south.filter((s) => s.kp <= peak);
    const summary = `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. North of the Arctic Circle that is not the limit: the aurora shows on any clear, dark night, so the cloud forecast decides. ${southReach.length
      ? `In the south it is enough for ${southReach.length} of the ${south.length} spots in the table, as far south as ${k.esc(southReach.at(-1).name)}, if the sky is clear.`
      : `In the south it is not enough: even Røros needs about Kp ${k.fmtKp(south[0].kp)}.`}`;
    const kpCell = (kp) => (kp <= 0 ? '0 <span class="small muted">(any dark night)</span>' : k.fmtKp(kp));
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${kpCell(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Norway’s viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages; it is the Kp at which the aurora should show low on the northern horizon. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: [
    { h: 'Where to see the northern lights in Norway', html: `<p>Everything north of the Arctic Circle, which crosses Norway just north of Mo i Rana, lies under or close to the auroral oval. There the question is not whether the aurora is out but whether you can see it through the clouds.</p><ul><li><b><a href="/northern-lights/tromso-norway/">Tromsø</a>:</b> the main hub, with an airport, hotels and dozens of chase tours that drive toward clearer skies, sometimes into Finland. Our <a href="/trips/tromso/">Tromsø trip guide</a> covers when to go and what to book.</li><li><b>Lyngen Alps and Senja:</b> dramatic mountains and fjords within a couple of hours of Tromsø, with far less light.</li><li><b><a href="/northern-lights/alta-norway/">Alta</a> and Finnmark:</b> further from the open coast, so often drier and clearer than Tromsø. North Cape and Kirkenes sit further north and east.</li><li><b><a href="/northern-lights/svolvaer-norway/">Lofoten</a>, Vesterålen and Bodø:</b> beaches and peaks facing the sea; milder but cloudier.</li><li><b>Svalbard:</b> so far north that the oval usually lies to the south on the night side, but in the polar night the aurora can be seen in the middle of the day.</li></ul>` },
    { h: 'Can you see the northern lights in Oslo and southern Norway?', html: `<p>Yes, during geomagnetic storms. The model puts <b>Trondheim at about Kp 1</b>, <b>Røros at about 1½</b>, <b>Lillehammer at about 2½</b>, <b>Oslo and Bergen at about 3</b>, <b>Stavanger at about 3½</b> and <b>Kristiansand at about 4½</b> for the aurora low in the north. Big storms, such as 10–11 May 2024 and 10 October 2024, put it high over Oslo and the whole south. Get out of the city lights and face north; a phone photo will often show colour the eye cannot. See all the numbers on the <a href="/kp-index/">Kp index page</a>, and use the <a href="/camera-settings/">camera settings calculator</a> for the exposure.</p>` },
    { h: 'Best time of year: dark nights and the polar night', html: `<p>Visit Norway puts the season from late August to late March, with the most activity around the spring and autumn equinoxes. Outside that window the north is too bright: in Tromsø the midnight sun lasts from about 20 May to 22 July, and the nights either side stay light. From late November to mid-January the sun does not rise in Tromsø at all; that polar night gives the longest dark hours, though it is not pitch black at midday, more a blue twilight.</p><p>Look between about 6 pm and 2 am. Around Tromsø the darkest hours, and often the best displays, come near local midnight. A bright moon washes out faint aurora but lights up the landscape for photos.</p>` },
    { h: 'Weather matters more than the Kp in the north', html: `<p>The Gulf Stream keeps the Norwegian coast mild but cloudy. Inland and to the east (Alta, the Finnmark plateau, the valleys toward Finland and Sweden) the air is usually drier and clearer, which is why tour operators chase east when the coast is overcast. That is why each verdict above checks the local cloud forecast from MET Norway hour by hour, not just the aurora. Compare the Norwegian cities with Abisko and Finnish Lapland on the <a href="/guides/aurora-map/">aurora map</a>, or get one alert when your exact spot turns GO with the <a href="/app/">Aurorama app</a>.</p>` },
  ],
  faq: [
    ['Where is the best place to see the northern lights in Norway?', 'Tromsø and the area around it, including the Lyngen Alps and Senja, then Alta, Lofoten, Vesterålen and Bodø. All lie under the auroral oval, where the aurora shows on most clear, dark nights; Alta and inland Finnmark are often clearer than the coast.'],
    ['When is the northern lights season in Norway?', 'From late August to late March in the north, according to Visit Norway, with the most activity around the equinoxes. From late April to mid-August the northern nights are too bright, and in Tromsø the sun does not set at all from about 20 May to 22 July.'],
    ['Can you see the northern lights in Oslo?', 'Sometimes. Oslo needs about Kp 3 to see the aurora low in the north from a dark place outside the city, and a strong storm for it to climb high in the sky. The live table at the top shows tonight’s verdict.'],
    ['What Kp index do you need in Tromsø?', 'Almost none. Tromsø sits under the auroral oval, so the aurora is usually visible on any clear, dark night, even at Kp 1 or 2. Higher Kp makes it brighter and more active.'],
    ['Is there a northern lights forecast for Norway?', 'Yes. This page gives an hourly verdict for the Norwegian cities we cover, combining NOAA’s aurora model with MET Norway’s cloud forecast. The Tromsø Geophysical Observatory also publishes live magnetometer data from Norwegian stations.'],
  ],
  sources: [
    ['Visit Norway: northern lights', 'https://www.visitnorway.com/things-to-do/nature-attractions/northern-lights/'],
    ['Visit Tromsø: when and where to see the northern lights', 'https://www.visittromso.no/northern-lights/when-and-where-to-see-the-Northern-Lights'],
    ['Tromsø Geophysical Observatory (UiT)', 'https://www.tgo.uit.no/'],
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['NOAA SWPC: 3-day Kp forecast', 'https://www.swpc.noaa.gov/products/3-day-forecast'],
  ],
  related: ['aurora-map', 'geomagnetic-storm-today', 'what-causes-the-northern-lights'],
};
