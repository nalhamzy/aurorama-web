// Target: "northern lights cruise norway" (Keyword Planner worldwide 1K–10K, medium competition) and
// "hurtigruten northern lights" (100–1K), pulled 2026-12-09/10.
// SERP 2026-12-10: Hurtigruten and Havila sales pages, cruise-deal sites and travel magazines. None shows tonight’s
// aurora odds at the ports, none gives the Kp each port needs, and the "promise" terms are summarised loosely.
// Ours: live verdicts for the coastal cities we cover, a computed Kp per port, and both promises as read on their pages.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const COAST = new Set(['trondheim-norway', 'bodo-norway', 'svolvaer-norway', 'tromso-norway']);
const PORTS_CITY = (c) => c.country === 'Norway' && COAST.has(c.slug);

// Ports on the Bergen–Kirkenes coastal route, south to north. Kp needed comes from the same model as the city pages.
const PORTS = [
  ['Bergen', 60.39, 5.32, 'Start and end of the route.'],
  ['Ålesund', 62.47, 6.15, 'Art nouveau town at the mouth of the fjords.'],
  ['Kristiansund', 63.11, 7.73, 'Last port before Trondheim.'],
  ['Trondheim', 63.43, 10.40, 'Norway’s third-largest city.'],
  ['Rørvik', 64.86, 11.24, 'Islands of the Vikna coast.'],
  ['Sandnessjøen', 66.02, 12.63, 'Below the Seven Sisters peaks, just south of the Arctic Circle.'],
  ['Bodø', 67.28, 14.40, 'First city north of the Arctic Circle.'],
  ['Svolvær (Lofoten)', 68.23, 14.57, 'Main port of the Lofoten Islands.'],
  ['Stokmarknes (Vesterålen)', 68.56, 14.91, 'Home of the shipping company that started the coastal express in 1893.'],
  ['Harstad', 68.80, 16.54, 'Largest town in south Troms.'],
  ['Tromsø', 69.65, 18.96, 'Northern Norway’s biggest city.'],
  ['Hammerfest', 70.66, 23.68, 'Finnmark coast, one of the world’s northernmost towns.'],
  ['Honningsvåg (North Cape)', 70.98, 25.97, 'Port for the North Cape plateau.'],
  ['Vardø', 70.37, 31.11, 'Easternmost town in Norway, on an island.'],
  ['Kirkenes', 69.73, 30.05, 'Turning point, near the Russian border.'],
].map(([name, lat, lon, note]) => ({ name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));
const kpOf = (name) => PORTS.find((p) => p.name === name).kp;
const firstUnder = PORTS.find((p) => p.kp <= 0);

export default {
  slug: 'northern-lights-cruise-norway',
  kind: 'where',
  published: '2026-12-10',
  nav: 'Northern lights cruise in Norway',
  dek: 'The Bergen–Kirkenes coastal route, the Kp each port needs, tonight’s verdict along the coast, and what the Hurtigruten and Havila promises really say.',
  title: 'Northern Lights Cruise Norway: Ports, Odds & Promises',
  description: 'Northern lights cruise in Norway: tonight’s verdict on the coast, the Kp each port from Bergen to Kirkenes needs, and the Hurtigruten and Havila promises.',
  h1: 'Northern lights cruise in Norway: the coastal route, port by port',
  lede: 'A northern lights cruise in Norway usually means the coastal route between Bergen and Kirkenes, sailed by Hurtigruten and Havila Voyages, and from about the Arctic Circle north the ship is under the auroral oval, where the aurora is out on most dark nights. What decides your trip is cloud, the season and how many nights you spend in the north, not the brand of ship. Below is tonight’s verdict for the coastal cities we cover, updated every hour from NOAA data and the cloud forecast, and the Kp each port on the route needs.',
  cities: PORTS_CITY,
  live: (k) => {
    const list = k.by(PORTS_CITY).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const south = PORTS.filter((p) => p.kp > 0);
    const southReach = south.filter((p) => p.kp <= peak);
    const summary = `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. From ${k.esc(firstUnder.name)} north that is not the limit: the aurora shows on any clear, dark night, so the cloud forecast decides. ${southReach.length === south.length
      ? `It is also enough for the whole southern half of the route, down to ${k.esc(south[0].name)}.`
      : southReach.length
        ? `On the southern half of the route it reaches as far south as ${k.esc(southReach[0].name)}.`
        : `On the southern half of the route it is not enough: ${k.esc(south.at(-1).name)} needs about Kp ${k.fmtKp(south.at(-1).kp)}.`}`;
    const kpCell = (kp) => (kp <= 0 ? '0 <span class="small muted">(any dark night)</span>' : k.fmtKp(kp).replace(/^0½$/, '½'));
    const rows = PORTS.map((p) => `<tr><td>${k.esc(p.name)}<br><span class="small muted">${k.esc(p.note)}</span></td><td class="num">${kpCell(p.kp)}</td><td class="num">${p.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at the ports, Bergen to Kirkenes</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Port</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each port’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon, and 0 means the port lies under the oval. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'The coastal route and where the aurora starts', html: `<p>The classic northern lights cruise is not an ocean cruise but a coastal route: ships call at 34 ports between Bergen and Kirkenes, and a full round voyage takes about 12 days. Two companies sail it: Hurtigruten, whose coastal express began in 1893 with a Trondheim–Hammerfest service, and Havila Voyages. Hurtigruten also sells other lines along the coast, such as its North Cape Line and Arctic Line.</p><p>By our model the first days out of Bergen need a more active night than the north: <b>Bergen needs about Kp ${k.fmtKp(kpOf('Bergen'))}</b>, <b>Ålesund about ${k.fmtKp(kpOf('Ålesund'))}</b> and <b>Trondheim about ${k.fmtKp(kpOf('Trondheim'))}</b>. From <b>${k.esc(firstUnder.name)}</b> north the ports lie under the auroral oval, where the aurora shows on most clear, dark nights. So the nights that count are the ones spent between the Arctic Circle and Kirkenes: around <a href="/northern-lights/bodo-norway/">Bodø</a>, <a href="/northern-lights/svolvaer-norway/">Lofoten</a>, <a href="/northern-lights/tromso-norway/">Tromsø</a> and Finnmark. Check the timetable for which stretches you sail in the dark; a round voyage passes most ports once each way, at different hours.</p>` },
    { h: 'What a “northern lights promise” really says', html: `<p>Both lines offer a free voyage if no aurora is recorded on an eligible sailing. As their pages read on 10 December 2026:</p><ul><li><b>Hurtigruten:</b> covers voyages of 11 days or more (8 days or more for some 2027/2028 sailings) on its Coastal Express, North Cape Line and Arctic Line, departing between 20 September and 31 March. A sighting counts when it is recorded by the ship’s deck officers and announced on board, and the ship’s decision is final. If there is none, you get a 6-day southbound Classic coastal voyage in an inside twin cabin, full board, in the following season; it must be claimed and booked within 28 days of your return, and flights, transfers, excursions and onboard spending are not included.</li><li><b>Havila Voyages:</b> covers only the round voyage Bergen–Kirkenes–Bergen departing between 1 October and 31 March, and only if you switched on the ship’s northern lights warning system. The ship decides whether an aurora occurred, “regardless of weather conditions and actual visibility”. If none, you get a free 6- or 7-day one-way voyage in an inside cabin the following season, booked within one month of your return.</li></ul><p>Read that last part twice: a promise is not a guarantee that <i>you</i> see it. If the crew records a faint display through broken cloud at 3 am, the promise is used up whether or not it impressed you. Both companies change these terms from season to season, so read the current version on their own pages before booking.</p>` },
    { h: 'Best months for a northern lights cruise', html: `<p>Darkness sets the season. North of the Arctic Circle the nights are too bright from late April to mid-August, and in Tromsø the midnight sun lasts from about 20 May to 22 July. The promises above run from late September or October to the end of March, which matches the dark season. From late November to mid-January the sun does not rise in Tromsø at all, so the far north gets the longest dark hours, though the days are only blue twilight. Active nights tend to be more common around the September and March equinoxes, and the years either side of the 2024 solar maximum still bring frequent storms. A voyage that spends its nights in the north near new moon gives the darkest skies.</p>` },
    { h: 'Cloud: the coast versus inland', html: `<p>The Gulf Stream keeps the Norwegian coast mild, ice-free and often cloudy. Inland Finnmark and the valleys toward Finland and Sweden are drier and clearer, which is why land-based tours from Tromsø drive east when the coast is overcast. A coastal ship cannot do that: it keeps to a timetable of port calls, so on a cloudy stretch you wait for the next clear gap. The ship’s strength is the number of nights: a round voyage gives you many nights in the north, each a fresh chance, with an open deck and no streetlights. Compare the other cruise routes, including round trips from Britain, in <a href="/guides/northern-lights-cruise/">northern lights cruises compared</a>, or a land trip on our <a href="/trips/tromso/">Tromsø trip guide</a>, and see <a href="/guides/northern-lights-norway/">northern lights in Norway</a> for the inland spots.</p>` },
    { h: 'Photographing the aurora from a moving ship', html: `<p>A ship moves and its engine vibrates, so the long tripod exposures that work on land blur here. Use the widest lens you have, the widest aperture and a high ISO, and keep the exposure short (a few seconds at most) so the stars and the shore stay sharp. Brace the camera on the rail rather than a tripod. Phones on night mode often do well, because they stack many short frames. Our <a href="/camera-settings/">camera settings calculator</a> gives a starting exposure, and the <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO.</p>` },
  ],
  faq: (k) => [
    ['When is the best time for a northern lights cruise in Norway?', 'From late September or October to the end of March, when the northern nights are dark. Late November to mid-January gives the longest darkness; the months around the September and March equinoxes often bring more active nights.'],
    ['Is a northern lights sighting guaranteed on Hurtigruten?', 'No. Hurtigruten’s Northern Lights Promise gives a free 6-day coastal voyage the following season if no aurora is recorded by the ship’s deck officers on an eligible voyage of 11 days or more (8 days for some 2027/2028 sailings). Its own page says it cannot guarantee a sighting.'],
    ['What is the Havila northern lights promise?', 'Havila Voyages offers a free 6- or 7-day voyage the following season if no aurora occurs on a Bergen–Kirkenes–Bergen round voyage departing 1 October to 31 March. You must have switched on the onboard northern lights warning, and the ship decides whether an aurora occurred.'],
    ['Where on the coastal route are you most likely to see the aurora?', `North of the Arctic Circle: from ${firstUnder.name} through Lofoten, Tromsø and Finnmark to Kirkenes the route lies under the auroral oval. Bergen needs about Kp ${k.fmtKp(kpOf('Bergen'))} and Trondheim about Kp ${k.fmtKp(kpOf('Trondheim'))}, so the southern days need a more active night than the north.`],
    ['Is a cruise better than staying in Tromsø?', 'It depends on the weather. A ship gives you many nights in the north and a dark deck, but it keeps to a timetable. From Tromsø, tours can drive inland toward clearer skies on a cloudy night. Check tonight’s verdicts at the top of this page to see how the coast is doing.'],
  ],
  sources: [
    ['Hurtigruten: Northern Lights Promise and terms', 'https://www.hurtigruten.com/en/deals/northern-lights-promise'],
    ['Havila Voyages: Northern Lights Promise and terms', 'https://havilavoyages.com/offers/northern-lights-promise'],
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['NOAA SWPC: 3-day Kp forecast', 'https://www.swpc.noaa.gov/products/3-day-forecast'],
    ['NASA: the Sun reaches the maximum phase of its 11-year cycle', 'https://science.nasa.gov/science-research/heliophysics/nasa-noaa-sun-reaches-maximum-phase-in-11-year-solar-cycle/'],
  ],
  related: ['northern-lights-cruise', 'northern-lights-norway', 'glass-igloos-northern-lights', 'northern-lights-naked-eye-vs-camera'],
};
