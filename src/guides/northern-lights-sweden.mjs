// Target: "northern lights sweden" (Keyword Planner worldwide 1K–10K, low competition; KP pull 2026-12-10).
// SERP 2026-12-10: Visit Sweden, Swedish Lapland, tour operators and travel blogs. Good on places, no live data,
// and none says what Kp Stockholm, Gothenburg or Skåne needs. Ours gives the Swedish cities a live verdict and
// each viewing spot a Kp computed from the site's model. /trips/abisko/ is the tours page; this is the country page.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const SWE = (c) => c.country === 'Sweden';

// Viewing spots that are not city pages, north to south. Kp needed comes from the same model as the city pages.
const SPOTS = [
  ['Jukkasjärvi and the Icehotel', 67.85, 20.6, 'Village on the Torne River, 20 minutes from Kiruna.'],
  ['Gällivare and Dundret', 67.13, 20.66, 'Arctic town with its own mountain above the lights.'],
  ['Jokkmokk', 66.61, 19.82, 'Sámi town just north of the Arctic Circle.'],
  ['Luleå archipelago (Hindersön)', 65.55, 22.5, 'Frozen sea in winter, open northern horizon.'],
  ['Haparanda', 65.84, 24.14, 'Border town facing Tornio across the river.'],
  ['Östersund (Jämtland)', 63.18, 14.64, 'Inland lake town in central Sweden.'],
  ['Sundsvall', 62.39, 17.31, 'Mid-coast on the Gulf of Bothnia.'],
  ['Uppsala', 59.86, 17.64, 'University city north of Stockholm.'],
  ['Gothenburg', 57.71, 11.97, 'West coast; needs a storm.'],
  ['Malmö (Skåne)', 55.6, 13.0, 'Sweden’s southern tip; needs a strong storm.'],
].map(([name, lat, lon, note]) => ({ name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));

const at = (lat, lon) => kpNeededFor(Math.abs(geomagneticLatitude(lat, lon)));
const fmt = (k) => (k <= 0 ? '0' : String(Math.ceil(k * 2) / 2).replace('.5', '½'));
const KP_STHLM = fmt(at(59.33, 18.07));
const KP_GBG = fmt(at(57.71, 11.97));
const KP_MALMO = fmt(at(55.6, 13.0));
const KP_SUNDSVALL = fmt(at(62.39, 17.31));
const KP_UMEA = fmt(at(63.83, 20.26));
const KP_OSTERSUND = fmt(at(63.18, 14.64));

export default {
  slug: 'northern-lights-sweden',
  published: '2026-12-10',
  nav: 'Northern lights in Sweden',
  dek: 'Tonight’s verdict for Abisko, Kiruna, Luleå, Umeå and Stockholm, and the Kp each Swedish spot needs.',
  title: 'Northern Lights Sweden: Tonight’s Forecast & Where to Go',
  description: 'Northern lights in Sweden tonight: live verdicts for Abisko, Kiruna, Luleå, Umeå and Stockholm, the Kp each spot down to Skåne needs, and when to go.',
  h1: 'Northern lights in Sweden: tonight and where to go',
  lede: 'The northern lights in Sweden are a nightly event in Swedish Lapland and a storm-night event in the south. Abisko, Kiruna, Jokkmokk and Luleå sit under or beside the auroral oval, so on a clear, dark night the aurora is usually there; Umeå needs a small boost, and Stockholm, Gothenburg and Skåne need a geomagnetic storm. Below is tonight’s verdict for each Swedish city we cover, updated every hour from NOAA data and the cloud forecast, and the Kp each viewing spot needs.',
  cities: SWE,
  live: (k) => {
    const list = k.by(SWE).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const south = SPOTS.filter((s) => s.kp > 0);
    const southReach = south.filter((s) => s.kp <= peak);
    const summary = `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. In Swedish Lapland that is not the limit: the aurora shows on most clear, dark nights, so the cloud forecast decides. ${southReach.length
      ? `Further south it is enough for ${southReach.length} of the ${south.length} spots in the table, as far south as ${k.esc(southReach.at(-1).name)}, if the sky is clear.`
      : `Further south it is not enough: even ${k.esc(south[0].name)} needs about Kp ${k.fmtKp(south[0].kp)}.`}`;
    const kpCell = (kp) => (kp <= 0 ? '0 <span class="small muted">(any dark night)</span>' : k.fmtKp(kp));
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${kpCell(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Sweden’s viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages; it is the Kp at which the aurora should show low on the northern horizon, and 0 means the spot sits under the oval. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: [
    { h: 'Where to see the northern lights in Sweden', html: `<p>Arctic Sweden, which Visit Sweden describes as nearly a quarter of the country, lies under or right beside the auroral oval. There the question is cloud, not activity.</p><ul><li><b><a href="/northern-lights/abisko-sweden/">Abisko</a>:</b> a national park on Lake Torneträsk, about 100 km west of Kiruna, often called one of the best aurora spots in the world. The mountains along the Norwegian border put it in a rain shadow, with low rainfall, and it is often clear when the surrounding area is cloudy. The Aurora Sky Station sits on Mount Nuolja, reached by chairlift. Our <a href="/trips/abisko/">Abisko trip guide</a> covers how to get there and what to book.</li><li><b><a href="/northern-lights/kiruna-sweden/">Kiruna</a> and Jukkasjärvi:</b> Sweden’s northernmost city, with the airport, and 20 minutes away the Icehotel, built of snow and ice on the Torne River. Kiruna is also home to the Swedish Institute of Space Physics (IRF), which has photographed the sky with an all-sky camera since 1956 and publishes the latest image online.</li><li><b>Gällivare and Jokkmokk:</b> smaller towns south of Kiruna with very little light. Jokkmokk, just north of the Arctic Circle, holds its large Sámi winter market each February.</li><li><b><a href="/northern-lights/lulea-sweden/">Luleå</a> and its archipelago:</b> on the coast, the sea freezes in winter and once the ice is about half a metre thick, usually from January or early February, about 30 km of ice roads are ploughed out to islands such as Hindersön, Sandön and Junkön, with wide, low horizons and no town glow. Always follow local signs on the ice.</li></ul>` },
    { h: 'Can you see the northern lights in Stockholm and southern Sweden?', html: `<p>Yes, during geomagnetic storms. The model puts <a href="/northern-lights/umea-sweden/">Umeå</a> at about Kp ${KP_UMEA}, Östersund at about Kp ${KP_OSTERSUND}, Sundsvall at about Kp ${KP_SUNDSVALL}, <a href="/northern-lights/stockholm-sweden/">Stockholm</a> at about <b>Kp ${KP_STHLM}</b>, Gothenburg at about <b>Kp ${KP_GBG}</b> and Malmö at about <b>Kp ${KP_MALMO}</b> for the aurora low in the north. Visit Sweden notes it can be seen as far south as Skåne under the right conditions, and the G5 storm of 10–11 May 2024 put it over the whole country.</p><p>From the south it usually sits low on the northern horizon and looks like a grey or faint green glow to the eye, while a phone on night mode shows the colour. Get out of the city lights and face north, with a lake or the sea in front of you if you can. See every city on the <a href="/kp-index/">Kp index page</a>.</p>` },
    { h: 'When to go', html: `<p>Visit Sweden puts the season from September to March, starting around Kiruna in early September and sometimes running into early April; Swedish Lapland notes sightings as early as late August. From late April to mid-August the Lapland nights are too bright, and above the Arctic Circle the sun does not set at all around midsummer.</p><ul><li><b>September and October:</b> dark nights return, lakes are not yet frozen, and reflections make good photos.</li><li><b>December and January:</b> the longest nights; Visit Sweden calls January the peak. Expect deep cold inland.</li><li><b>February and March:</b> long nights, snow cover and more daylight for dog sledding or snowmobiling.</li></ul><p>Look between about 6 pm and 2 am; Visit Sweden says the most intense activity is often around 10 to 11 pm. A bright moon washes out faint aurora, so the nights around new moon are best. Our <a href="/guides/best-time-to-see-the-northern-lights/">best time guide</a> has dark hours by month.</p>` },
    { h: 'Tips for a Swedish aurora night', html: `<p>Dress for cold: layers, insulated boots, a hat and mittens, and spare batteries kept warm in a pocket. Let your eyes adjust for 15 to 20 minutes away from lights. If the cloud forecast is poor in Kiruna, check Abisko, which is often clearer, and the other way round; the verdicts above use MET Norway’s hourly cloud forecast for each place. Use our <a href="/camera-settings/">camera settings calculator</a> for the exposure. Compare Sweden with Tromsø and Finnish Lapland on the <a href="/guides/northern-lights-norway/">Norway guide</a> and the <a href="/guides/aurora-map/">aurora map</a>.</p>` },
  ],
  faq: [
    ['Where is the best place to see the northern lights in Sweden?', 'Abisko National Park, about 100 km west of Kiruna, because it lies under the auroral oval and in a rain shadow that often keeps it clear. Kiruna, Jukkasjärvi, Gällivare, Jokkmokk and the Luleå archipelago are also under or beside the oval.'],
    ['When is the northern lights season in Sweden?', 'From September to March, according to Visit Sweden, sometimes from late August and into early April. From late April to mid-August the nights in Swedish Lapland are too bright.'],
    ['Can you see the northern lights in Stockholm?', `Sometimes. Stockholm needs about Kp ${KP_STHLM} to see the aurora low in the north from a dark place outside the city, and a strong storm for it to climb high. The live table at the top shows tonight’s verdict.`],
    ['What Kp do you need in Abisko or Kiruna?', 'Almost none. Both sit under the auroral oval, so the aurora is usually visible on any clear, dark night, even at Kp 1 or 2. Higher Kp brings brighter, more active displays.'],
    ['What time is best to see the northern lights in Sweden?', 'Between about 6 pm and 2 am, with the strongest displays often around 10 to 11 pm, according to Visit Sweden. During a storm it can appear any time it is dark.'],
  ],
  sources: [
    ['Visit Sweden: the northern lights', 'https://visitsweden.com/the-northern-lights/'],
    ['Visit Sweden: Abisko and the northern lights', 'https://visitsweden.com/where-to-go/northern-sweden/swedish-lapland/abisko-and-northern-lights'],
    ['Swedish Lapland: northern lights', 'https://swedishlapland.com/northern-lights'],
    ['Swedish Institute of Space Physics: Kiruna all-sky camera', 'https://www.irf.se/en/forskning/kago/firmamentkamera/'],
    ['Visit Luleå: winter and ice roads', 'https://visitlulea.se/en/winter/'],
  ],
  related: ['northern-lights-norway', 'aurora-map', 'best-time-to-see-the-northern-lights'],
};
