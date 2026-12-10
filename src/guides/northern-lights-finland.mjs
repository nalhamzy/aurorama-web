// Target: "northern lights finland" (Keyword Planner worldwide 10K–100K; KP pull 2026-12-10).
// SERP 2026-12-10: Visit Finland, FMI "Auroras in Finland", finland.fi, Finnair, tour operators and blogs. They
// repeat FMI's odds and list Lapland resorts; none gives a per-place Kp, live verdicts or dark hours by month.
// /trips/finnish-lapland/ is the tours and igloo page; this is the country-wide forecast and where-to-go page.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const FIN = (c) => c.country === 'Finland';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Viewing spots, north to south. [key, name, lat, lon, note]. Kp needed comes from the same model as the city pages.
const SPOTS = [
  ['utsjoki', 'Utsjoki and the Teno river', 69.91, 27.03, 'Finland’s northernmost village, on the Norwegian border.'],
  ['kilpis', 'Kilpisjärvi and Saana fell', 69.05, 20.79, 'Far north-west fells; FMI’s best odds in Finland.'],
  ['inari', 'Inari and Lake Inari', 68.91, 27.03, 'Huge frozen lake with a wide, flat horizon.'],
  ['saariselka', 'Saariselkä', 68.42, 27.41, 'Fell resort near Ivalo airport.'],
  ['pallas', 'Pallas fells (Pallas-Yllästunturi National Park)', 68.05, 24.07, 'Treeless fell tops above the forest.'],
  ['yllas', 'Ylläs (Äkäslompolo)', 67.6, 24.15, 'Ski resort village south of Pallas.'],
  ['ruka', 'Ruka and Kuusamo', 66.17, 29.14, 'Fell resort near the Russian border, south of Lapland.'],
  ['oulu', 'Oulu', 65.01, 25.47, 'City on the Gulf of Bothnia; the sea faces north-west.'],
  ['kuopio', 'Kuopio (Lakeland)', 62.89, 27.68, 'Lake district of central Finland.'],
  ['tampere', 'Tampere', 61.5, 23.76, 'Inland city between two big lakes.'],
  ['nuuksio', 'Nuuksio National Park (near Helsinki)', 60.31, 24.5, 'Forest and lakes just west of Helsinki and Espoo.'],
  ['turku', 'Turku', 60.45, 22.27, 'South-west coast and archipelago.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const city = (k, slug) => k.by((c) => c.slug === slug)[0];

export default {
  slug: 'northern-lights-finland',
  published: '2026-12-10',
  nav: 'Northern lights in Finland',
  dek: 'Tonight’s verdict for Lapland and Helsinki, the Kp each Finnish spot needs, dark hours by month and FMI’s aurora service.',
  title: 'Northern Lights Finland: Tonight’s Forecast & Where to Go',
  description: 'Northern lights in Finland tonight: live verdicts from Ivalo to Helsinki, the Kp each spot needs, FMI’s odds for Lapland vs the south, and dark hours.',
  h1: 'Northern lights in Finland: tonight, where to go and when',
  lede: 'The northern lights in Finland are an almost nightly sight in Lapland and an occasional one on the south coast. The Finnish Meteorological Institute puts the odds on a dark, cloudless night at about three in four at Kilpisjärvi, about one in two at the Lapland resorts, one in four around Oulu and only about once a month in Helsinki. Below is tonight’s verdict for the Finnish cities we cover, updated every hour from NOAA data and the cloud forecast, and the Kp each viewing spot needs.',
  cities: FIN,
  live: (k) => {
    const list = k.by(FIN).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const south = SPOTS.filter((s) => s.kp > 0);
    const southReach = south.filter((s) => s.kp <= peak);
    const summary = `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. In Lapland that is not the limit: the spots from Utsjoki down to Ruka sit under the auroral oval, so the cloud forecast decides. ${southReach.length
      ? `Further south it is enough for ${southReach.length} of the ${south.length} spots in the table, as far south as ${k.esc(southReach.at(-1).name)}, if the sky is clear and dark.`
      : `Further south it is not enough: even ${k.esc(south[0].name)} needs about Kp ${k.fmtKp(south[0].kp)}.`}`;
    const kpCell = (kp) => (kp <= 0 ? '0 <span class="small muted">(any dark night)</span>' : k.fmtKp(kp));
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${kpCell(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    const darkList = ['ivalo-finland', 'rovaniemi-finland', 'helsinki-finland'].map((s) => city(k, s)).filter(Boolean);
    const dark = darkList.length ? `<h2 class="h3">Dark hours a night, by month</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Place</th>${MONTHS.map((m) => `<th class="num">${m}</th>`).join('')}</tr></thead><tbody>${darkList.map((c) => `<tr><td><a href="${k.href(c.path)}">${k.esc(c.name)}</a></td>${c.darkByMonth.map((h) => `<td class="num">${h === 0 ? '<span class="muted">0</span>' : h}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
<p class="small muted">Hours with the sun more than 12° below the horizon on the 15th of each month, computed for each place. Below about 12° the sky is dark enough for most aurora; 0 means it never gets that dark.</p>` : '';
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Finland’s viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages (<a href="${k.href('/about/#kp-needed')}">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon, and 0 means the spot sits under the oval. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
${dark}
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How often you see it, north to south', html: `<p>The Finnish Meteorological Institute (FMI) gives the chance of seeing aurora on a <b>dark and cloudless</b> night: about <b>75% of nights at Kilpisjärvi</b>, roughly <b>50% in Lapland</b> (it names the ski resorts Ylläs, Levi and Saariselkä), roughly <b>25% in central Finland</b> such as Oulu and Kuusamo, and <b>about once a month on the south coast</b>, around Helsinki and Turku. FMI notes that Finland lies on the southern rim of the auroral oval, which is why the odds fall so fast as you go south.</p><p>Our model agrees in Kp terms. Everything from Utsjoki down to Ruka needs no storm at all (Kp 0 in the table), Oulu needs about Kp ${k.fmtKp(kpOf('oulu'))}, Kuopio about Kp ${k.fmtKp(kpOf('kuopio'))}, Tampere about Kp ${k.fmtKp(kpOf('tampere'))}, and <a href="/northern-lights/helsinki-finland/">Helsinki</a> and Turku about Kp ${k.fmtKp(city(k, 'helsinki-finland')?.kpNeeded ?? kpOf('turku'))}. Anything below Kp 5 is ordinary activity, not a geomagnetic storm, so the south does get its chances; it just needs them to fall on a clear, dark night.</p>` },
    { h: 'Where to watch, from Utsjoki to Helsinki', html: `<ul><li><b>Utsjoki and Kilpisjärvi:</b> the far north and the far north-west, with the best odds in the country and the fewest people. Kilpisjärvi sits among bare fells on the Swedish and Norwegian border.</li><li><b>Inari, Saariselkä and Ivalo:</b> Lake Inari freezes into a vast open horizon. Saariselkä is the resort base, with Ivalo airport nearby. <a href="/northern-lights/ivalo-finland/">Ivalo forecast</a>.</li><li><b>Levi, Ylläs and Pallas:</b> fell resorts in western Lapland. Climb above the tree line or walk out onto a frozen lake to get away from slope lights. <a href="/northern-lights/levi-finland/">Levi forecast</a>.</li><li><b>Rovaniemi:</b> the biggest base, on the Arctic Circle, with the most tours and hotels but more town light; drive or walk out to a riverbank or lake.</li><li><b>Ruka-Kuusamo and Oulu:</b> just south of Lapland, about one clear night in four by FMI’s numbers.</li><li><b>Lakeland and the south:</b> lake shores facing north, away from town, such as Nuuksio National Park for Helsinki. Here you need a storm.</li></ul><p>Tours, glass igloos and where to stay are on our <a href="/trips/finnish-lapland/">Finnish Lapland trip guide</a>; our <a href="/guides/glass-igloos-northern-lights/">glass igloos guide</a> compares the igloo hotels across the Arctic.</p>` },
    { h: 'Darkness and cloud by month', html: `<p>Finland needs two things to line up: a dark sky and a clear one. The dark-hours table above shows the first. Ivalo gets no proper darkness from about mid-April to mid-August, while Helsinki gets a few dark hours again from August. From October to February the far north has 10 to 16 dark hours a night.</p><p>Cloud is the harder part. Finland’s climate guide, maintained by FMI and other public agencies, says cloud cover is abundant, especially in autumn and winter: clear days are most common in May and June and fewest in November and December. So the darkest months are also the cloudiest. That is why FMI calls <b>March and early April</b> the best time in northern Finland: the nights are still long and the skies clear more often. September and October are a good second choice, with dark nights back and unfrozen lakes for reflections.</p><p>On any night, FMI says displays typically peak around midnight, and a couple of hours either side.</p>` },
    { h: 'FMI’s aurora service and alerts', html: `<p>FMI runs a free <b>auroras and space weather</b> page fed by its magnetometer stations across Finland. It shows the <b>R-index</b>, how fast the magnetic field is changing over 10 minutes, for each station. Each station has two thresholds: past the lower one, auroras are possible but usually faint (yellow bars and squares); past the higher one, they are very likely and often striking (red bars and rhombuses). When the station nearest you turns red, FMI’s advice is to go out and look.</p><p>FMI’s page shows what is happening now; it does not check your cloud. The verdicts at the top add the local cloud forecast and darkness for each city, and the <a href="/app/">Aurorama app</a> sends one alert when your exact spot turns GO. For the bigger picture, see the <a href="/kp-index/">Kp index</a>.</p>` },
    { h: 'Seeing it from Helsinki and the south coast', html: `<p>From Helsinki the aurora usually sits low over the northern horizon, a grey-green glow to the eye that a phone on night mode shows in colour. You need about Kp ${k.fmtKp(city(k, 'helsinki-finland')?.kpNeeded ?? kpOf('turku'))} and a view north without city light: Nuuksio’s lakes, or a shore outside town. Strong storms push it higher and turn it red and pink, bright enough to see from the city itself. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure.</p>` },
  ],
  faq: (k) => [
    ['Where is the best place to see the northern lights in Finland?', 'The far north: Kilpisjärvi, Utsjoki, Inari and Saariselkä. The Finnish Meteorological Institute puts the chance on a dark, cloudless night at about 75% at Kilpisjärvi and about 50% at the Lapland resorts.'],
    ['Can you see the northern lights in Helsinki?', `Sometimes. FMI says about once a month on average on dark, cloudless nights on the south coast. By our model Helsinki needs about Kp ${k.fmtKp(city(k, 'helsinki-finland')?.kpNeeded ?? kpOf('turku'))}, with a dark view to the north.`],
    ['When is the best time to see the northern lights in Finland?', 'From late August to early April. FMI names March and early April as the best time in northern Finland, because the nights are still long and skies are clearer than in midwinter. On any night, look around midnight.'],
    ['Will the northern lights be visible in Finland tonight?', 'The tables at the top answer that, updated every hour: live verdicts for Ivalo, Levi, Rovaniemi and Helsinki check NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Is there a Finnish aurora alert?', 'Yes. FMI’s auroras and space weather page shows magnetometer readings for stations across Finland, turning yellow when auroras are possible and red when they are very likely. It does not check clouds, so pair it with a cloud forecast.'],
  ],
  sources: [
    ['Finnish Meteorological Institute: auroras in Finland', 'https://en.ilmatieteenlaitos.fi/auroras-in-finland'],
    ['Finnish Meteorological Institute: auroras and space weather', 'https://en.ilmatieteenlaitos.fi/auroras-and-space-weather'],
    ['Climateguide.fi: present climate, 30-year mean values', 'https://www.climateguide.fi/articles/present-climate-30-year-mean-values'],
    ['Visit Finland: northern lights', 'https://www.visitfinland.com/en/things-to-do/northern-lights/'],
    ['NOAA SWPC: 3-day Kp forecast', 'https://www.spaceweather.gov/products/3-day-forecast'],
  ],
  related: ['glass-igloos-northern-lights', 'northern-lights-sweden', 'northern-lights-norway'],
};
