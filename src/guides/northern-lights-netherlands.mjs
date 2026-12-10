// Target: "northern lights netherlands" (Keyword Planner worldwide 1K–10K), pulled 2026-12-10.
// SERP 2026-12-10: NL Times, DutchNews and IamExpat storm-night news items, National Geographic's Europe list.
// They say "go north, the Wadden Islands are best" but none gives a Kp per place, names the two Dark Sky Parks or
// uses KNMI's own numbers. Ours: live verdict for Amsterdam and a computed Kp from Schiermonnikoog to Limburg.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const NL = (c) => c.country === 'Netherlands';
const kpAt = (lat, lon) => kpNeededFor(Math.abs(geomagneticLatitude(lat, lon)));

// Viewing spots, north to south. [key, name, lat, lon, note]
const SPOTS = [
  ['schier', 'Schiermonnikoog', 53.48, 6.17, 'Small Wadden island with a wide North Sea beach to the north.'],
  ['boschplaat', 'De Boschplaat, Terschelling', 53.43, 5.45, 'The first Dutch Dark Sky Park (2015); no buildings at all.'],
  ['lauwersmeer', 'Lauwersmeer National Park (Friesland/Groningen)', 53.38, 6.19, 'Dark Sky Park since October 2016, with two sky platforms.'],
  ['texel', 'Texel', 53.08, 4.8, 'The largest Wadden island and the easiest to reach from the Randstad.'],
  ['dwingeloo', 'Dwingelderveld, Drenthe', 52.8, 6.4, 'Heath and fen national park far from the big cities.'],
  ['veluwe', 'Veluwe, Gelderland', 52.12, 5.85, 'Large forest and heath; the darkest skies in the middle of the country.'],
  ['limburg', 'Zuid-Limburg, near Maastricht', 50.85, 5.69, 'The far south; only the biggest storms reach it.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpAt(lat, lon) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const ROTTERDAM = kpAt(51.92, 4.48);
const GRONINGEN = kpAt(53.22, 6.57);
const amsterdam = (k) => k.by((c) => c.slug === 'amsterdam-netherlands')[0]?.kpNeeded ?? kpOf('veluwe');

export default {
  slug: 'northern-lights-netherlands',
  published: '2026-12-10',
  nav: 'Northern lights in the Netherlands',
  dek: 'Tonight’s verdict for Amsterdam, the Kp each Dutch viewing spot needs, from the Wadden Islands to Limburg.',
  title: 'Northern Lights Netherlands: Tonight’s Forecast & Spots',
  description: 'Can you see the northern lights in the Netherlands tonight? Live verdict for Amsterdam and the Kp each spot needs, from the Wadden Islands to Limburg.',
  h1: 'Northern lights in the Netherlands: tonight and where to look',
  lede: 'Can you see the northern lights in the Netherlands? Yes, during strong geomagnetic storms, which KNMI says bring it over large parts of the country about once or twice a year. The Dutch call it noorderlicht, and it usually shows as a glow low in the north over the Wadden Sea. Below is tonight’s answer for Amsterdam, updated every hour from NOAA data and the cloud forecast, and the Kp each Dutch viewing spot needs.',
  cities: NL,
  live: (k) => {
    const list = k.by(NL).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Dutch spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even Schiermonnikoog, the easiest place in the Netherlands, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not a Dutch aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at the best Dutch viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How often can you see it from the Netherlands?', html: `<p>The whole country is small, but it still spans a full Kp step. By our model the Kp index (0 to 9) must reach about <b>${k.fmtKp(kpOf('schier'))} on Schiermonnikoog and the other Wadden Islands</b>, <b>${k.fmtKp(GRONINGEN)} in Groningen and Drenthe</b>, <b>${k.fmtKp(amsterdam(k))} in <a href="/northern-lights/amsterdam-netherlands/">Amsterdam</a> and on the Veluwe</b>, <b>${k.fmtKp(ROTTERDAM)} in Rotterdam</b> and <b>${k.fmtKp(kpOf('limburg'))} in Zuid-Limburg</b>. That takes a strong storm (G3, Kp 7) on the islands, a severe one (G4, Kp 8) in Amsterdam, and close to the top of the scale in Limburg. NOAA counts about 200 G3 and 100 G4 storms per 11-year solar cycle.</p><p>KNMI, the Dutch meteorological institute, explains why: on an ordinary night the aurora sits over northern Scandinavia, too far away to see. In a geomagnetic storm it brightens and climbs to 300 to 400 km, high enough to be seen from more than 1,000 km away, and only a very strong storm brings the ring itself over the Netherlands. KNMI notes it has been seen strikingly often in recent years because of the solar maximum, and expects that to drop off again within a few years. Watch the <a href="/kp-index/">live Kp index</a> for the next storm.</p>` },
    { h: 'Recent Dutch aurora nights', html: `<p><b>10 May 2024</b> was the big one. KNMI reported the storm arriving from about 19:00 and peaking around 23:30, and almost the whole sky was coloured over the country, instead of the usual glow low on the northern horizon. KNMI rated its peak at 11.3 on the Hp30 index, against 8.7 for the April 2023 storm and about 11.7 for October 2003, the last comparable event.</p><p>On the night of <b>19–20 January 2026</b> a strong storm put a bright green band straight overhead and red and green glow in the north across large parts of the Netherlands. KNMI says storms like that come about once or twice a year. The lesson from both nights: when the storm is that strong, even Amsterdam and the south get a show, but most Dutch aurora nights are weaker and belong to the north coast.</p>` },
    { h: 'Where to watch: the Wadden Islands and dark sky parks', html: `<ul><li><b>De Boschplaat, Terschelling:</b> the nature reserve on the east of the island became the first International Dark Sky Park in the Netherlands in 2015. It has no buildings; evening walks and new-moon night excursions with Staatsbosbeheer can be booked at the VVV.</li><li><b>Lauwersmeer National Park:</b> named a Dark Sky Park in October 2016. The park lists three places to watch the sky: the Lauwersnest activity centre and the raised sky platforms Achter de Zwarten and Vlinderbalg.</li><li><b>Schiermonnikoog, Ameland, Vlieland and Texel:</b> any Wadden island beach looks north over open sea with no city glow, and the islands are the most northerly land in the country.</li><li><b>Drenthe and the north-east:</b> the Dwingelderveld and the countryside of Groningen and Drenthe are the darkest mainland skies in the north.</li></ul><p>Face north with nothing tall in the way: a dike, a beach or a lake shore. Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'From Amsterdam and the Randstad', html: `<p>Amsterdam needs about Kp ${k.fmtKp(amsterdam(k))}, and the glow of the Randstad hides all but the brightest displays. On a storm night, drive or cycle out to a dike or polder with an open northern view, such as the IJsselmeer shore or the North Holland coast, and point a phone north on night mode. The camera often picks up red or green that the eye reads as faint grey, so take a test shot before deciding there is nothing. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure.</p>` },
    { h: 'Best time and season', html: `<p>Look from late August to April, between about 10 pm and 2 am, though in a storm it can appear any time it is dark. In June and July the Netherlands never gets fully dark; the Lauwersmeer park notes the glow that stays in the north on summer nights. The nights around new moon are best, and North Sea cloud is the main obstacle, so each verdict above checks the local cloud forecast. The <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. For a near-certain sighting, see our <a href="/trips/tromso/">Tromsø trip guide</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in the Netherlands?', `Yes, during strong geomagnetic storms. By our model the Wadden Islands need about Kp ${k.fmtKp(kpOf('schier'))}, Amsterdam about Kp ${k.fmtKp(amsterdam(k))} and Zuid-Limburg about Kp ${k.fmtKp(kpOf('limburg'))}. KNMI says storms bright enough to be seen across large parts of the country come about once or twice a year.`],
    ['Will the northern lights be visible in the Netherlands tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdict for Amsterdam checks NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in the Netherlands to see the northern lights?', 'The Wadden Islands, because they are the most northerly land and look north over open sea. De Boschplaat on Terschelling and Lauwersmeer National Park are the two Dutch Dark Sky Parks.'],
    ['When were the northern lights last seen in the Netherlands?', 'Recent big nights include 10 May 2024, when almost the whole sky was coloured, and 19–20 January 2026, when a green band stood straight overhead. Smaller displays low in the north happen more often; check the live Kp chart above.'],
    ['Which direction should I look?', 'North. Except in the biggest storms the aurora sits low on the northern horizon, over the Wadden Sea and Scandinavia.'],
  ],
  sources: [
    ['KNMI: het noorderlicht', 'https://www.knmi.nl/kennis-en-datacentrum/uitleg/het-noorderlicht'],
    ['KNMI: noorderlicht komt zeldzaam zuidelijk (May 2024)', 'https://www.knmi.nl/over-het-knmi/nieuws/noorderlicht-komt-zeldzaam-zuidelijk-boven-nederland-door-zonnestorm'],
    ['KNMI: noorderlicht in grote delen van Nederland (January 2026)', 'https://www.knmi.nl/over-het-knmi/nieuws/noorderlicht-was-te-zien-in-grote-delen-van-nederland'],
    ['Nationaal Park Lauwersmeer: Dark Sky Park', 'https://www.np-lauwersmeer.nl/het-lauwersmeer/dark-sky-park/'],
    ['NOAA SWPC: space weather scales (storm frequency)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
  ],
  related: ['northern-lights-germany', 'northern-lights-tonight-uk', 'geomagnetic-storm-today'],
};
