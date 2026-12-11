// Target: "northern lights shetland" (Keyword Planner all locations 100–1K) and "northern lights orkney" (100–1K);
// KP pull 2026-12-12. Below the 1K line, so it is published as a live-data page (Kp per spot vs NOAA's 24-hour peak).
// SERP 2026-12-12 (gl=uk): no AI Overview; shetland.org, AuroraWatch UK's Shetland status, VisitScotland,
// auroraforecast.uk (one Kp for all Shetland), a Unst lodge, NorthLink. None gives a Kp per spot or the dark hours by month. The Scotland guide covers the whole country; this
// page is the two archipelagos only: a computed Kp for spots in both, dark hours by month from the sun model
// (the simmer dim), the Lerwick magnetometer, access in brief, and the alert sources.
// No city in the data is in Shetland or Orkney, so `cities` matches nothing and the live block is computed here.
import { geomagneticLatitude, sunAltitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// [key, name, lat, lon, note], north to south.
const SPOTS = [
  ['unst', 'Unst (Saxa Vord), Shetland', 60.82, -0.82, 'Britain’s most northerly inhabited island; two short ferries from Mainland.'],
  ['eshaness', 'Eshaness, Northmavine, Shetland', 60.49, -1.63, 'Cliffs and lighthouse with an open view north and west.'],
  ['lerwick', 'Lerwick, Shetland', 60.15, -1.15, 'The town; walk out of the streetlights to the north.'],
  ['sumburgh', 'Sumburgh Head, Shetland', 59.86, -1.27, 'South tip of Mainland, by the airport.'],
  ['fairisle', 'Fair Isle', 59.53, -1.63, 'Between Shetland and Orkney; tiny population, very dark.'],
  ['northron', 'North Ronaldsay, Orkney', 59.37, -2.43, 'International Dark Sky Community since 2021.'],
  ['birsay', 'Birsay, West Mainland, Orkney', 59.13, -3.32, 'North-west corner of Mainland Orkney, facing open sea.'],
  ['yesnaby', 'Yesnaby, West Mainland, Orkney', 59.03, -3.36, 'Sea cliffs on the west coast.'],
  ['brodgar', 'Ring of Brodgar, Orkney', 59.0, -3.23, 'Neolithic stone circle between two lochs; a popular foreground.'],
  ['kirkwall', 'Kirkwall, Orkney', 58.98, -2.96, 'The town; darker sky is a few minutes’ drive away.'],
].map(([key, name, lat, lon, note]) => ({ key, name, lat, lon, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));
const spot = (key) => SPOTS.find((s) => s.key === key);
const kpOf = (key) => spot(key).kp;

// Hours with the sun more than 12° below the horizon on the 15th of each month, from the city pages' sun model.
function darkHours(lat, lon, y, m) {
  const start = Date.UTC(y, m, 15, 12) - Math.round(lon / 15) * HOUR;
  let h = 0;
  for (let q = 0; q < 96; q++) if (sunAltitude(start + q * 15 * 60e3, lat, lon) < -12) h += 0.25;
  return h;
}
// July 2026 to June 2027.
const MONTHS = Array.from({ length: 12 }, (_, i) => {
  const m = (6 + i) % 12, y = 6 + i >= 12 ? 2027 : 2026;
  return { m, lerwick: darkHours(60.15, -1.15, y, m), kirkwall: darkHours(58.98, -2.96, y, m) };
});
const darkIn = (m) => MONTHS.find((x) => x.m === m);

export default {
  slug: 'northern-lights-shetland-orkney',
  published: '2026-12-12',
  kind: 'where',
  nav: 'Northern lights in Shetland and Orkney',
  dek: 'The mirrie dancers: the Kp each spot in Shetland and Orkney needs, dark hours by month, and how to get there.',
  title: 'Northern Lights Shetland & Orkney: Kp, Spots, Season',
  description: 'Northern lights in Shetland and Orkney: the Kp each spot from Unst to Kirkwall needs tonight, dark hours by month, the mirrie dancers and the best spots.',
  h1: 'Northern lights in Shetland and Orkney: the mirrie dancers',
  lede: 'The northern lights in Shetland and Orkney are seen more often than anywhere else in the UK, because the islands are the closest part of Britain to the auroral oval. Shetlanders call them the mirrie dancers. Below is the Kp each spot in both archipelagos needs, compared with NOAA’s forecast for the next 24 hours and updated every hour, and how many hours of real darkness each month gives you.',
  cities: () => false,
  live: (k) => {
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const sunNow = sunAltitude(k.now, 60.15, -1.15);
    const sky = sunNow < -12 ? 'It is dark in Lerwick right now.' : sunNow < -0.833 ? 'Lerwick is in twilight right now.' : 'It is daylight in Lerwick right now.';
    const summary = reach.length
      ? `${sky} The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}: enough for ${reach.length} of the ${SPOTS.length} spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, where the sky is clear and dark.`
      : `${sky} The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even Unst, the easiest spot in Britain, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is unlikely.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${k.esc(summary)}</p>
<h2 class="h3">Kp needed in Shetland and Orkney</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed comes from each spot’s geomagnetic latitude, with the same model as our city pages: the Kp at which the aurora should show low on the northern horizon (<a href="${k.href('/about/')}#kp-needed">how it works</a>). "In reach" compares it with NOAA’s highest Kp for the next 24 hours; cloud can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How often: the Kp Shetland and Orkney need', html: `<p>By our model, Unst and Eshaness need about <b>Kp ${k.fmtKp(kpOf('eshaness'))}</b>, Lerwick, Sumburgh and Fair Isle about <b>Kp ${k.fmtKp(kpOf('fairisle'))}</b>, and Orkney, from North Ronaldsay to Kirkwall, about <b>Kp ${k.fmtKp(kpOf('kirkwall'))}</b>. Those are active but ordinary levels, well short of a storm (G1 starts at Kp 5), so in Shetland a glow on the northern horizon is common on clear winter nights. For comparison, <a href="/northern-lights/inverness-scotland/">Inverness</a> needs about Kp ${k.fmtKp(k.by((c) => c.slug === 'inverness-scotland')[0]?.kpNeeded ?? 4.2)} and Edinburgh about ${k.fmtKp(k.by((c) => c.slug === 'edinburgh-scotland')[0]?.kpNeeded ?? 5.25)}. Most of the time what you see is a grey-green arc or pale beams low in the north, which a phone on night mode shows as green; in storms it climbs overhead with red and pink. Lerwick has its own magnetic observatory: the British Geological Survey has recorded the Earth’s field there since 1922.</p>` },
    { h: 'The mirrie dancers and the simmer dim', html: `<p>Promote Shetland gives the islands’ name for the aurora as the mirrie dancers, from the dialect word <i>mirr</i>, to shimmer. The other half of the local vocabulary is the simmer dim, the bright summer night. By the same sun model as our city pages, these are the hours of properly dark sky (sun more than 12° below the horizon) on the 15th of each month:</p><div class="tablewrap"><table class="kptable"><thead><tr><th>Month</th><th class="num">Lerwick</th><th class="num">Kirkwall</th></tr></thead><tbody>${MONTHS.map((x) => `<tr><td>${MON[x.m]}</td><td class="num">${x.lerwick.toFixed(1)} h</td><td class="num">${x.kirkwall.toFixed(1)} h</td></tr>`).join('')}</tbody></table></div><p>From mid-May to July there is little or no properly dark sky, so even a strong aurora is hard to see. Promote Shetland gives the season as mid-August to the end of April, with the best hours usually about 9 pm to 2 am; VisitScotland gives October to March as the core. Around midwinter Lerwick gets about ${darkIn(11).lerwick.toFixed(0)} dark hours a night. More on the season in <a href="/guides/best-time-to-see-the-northern-lights/">the best time to see the northern lights</a>.</p>` },
    { h: 'Where to look in Shetland', html: `<p>VisitScotland points to the Eshaness peninsula and the north coast of Mainland. Unst, two short ferry crossings north of Mainland, is Britain’s most northerly inhabited island and, with Eshaness, needs the lowest Kp in the table above. Promote Shetland’s advice applies anywhere: find a dark spot with a low horizon to the <b>north</b> (then check the north-west), within about 15 minutes of where you are, give your eyes at least 10 minutes without a torch, and stay out, because the aurora can fade and come back. A part-clear sky is still fine if the clear part is in the north. Locals share sightings in the Shetland Aurora Hunter group.</p>` },
    { h: 'Where to look in Orkney', html: `<p>VisitScotland says some of the best Orkney sightings have come from Birsay, Yesnaby and the west coast of Mainland, which face open sea to the north and west. <b>North Ronaldsay</b>, the most northerly island, was named an International Dark Sky Community in September 2021, after dark-sky measurements and a lighting plan with Orkney Islands Council. Elsewhere, a loch shore such as the Ring of Brodgar gives a foreground and reflections, and you are rarely more than a few minutes from darkness outside Kirkwall and Stromness.</p>` },
    { h: 'Getting there, and the alerts', html: `<p>NorthLink Ferries sails between Aberdeen and Lerwick, with regular calls at Orkney, and from Scrabster near Thurso to Stromness in about 90 minutes; Loganair flies to both archipelagos. A car or a hired bike matters more than where you stay, because the clearest sky can be at the other end of the island.</p><p><b>AuroraWatch UK</b> (Lancaster University) issues alerts from UK magnetometers. The <b>Met Office</b> space weather forecast gives a daily aurora outlook. Neither checks the cloud over your spot, and island weather changes fast, so watch for clear spells behind showers. The whole country, with live city verdicts, is on <a href="/guides/northern-lights-scotland/">northern lights in Scotland</a>; the <a href="/app/">Aurorama app</a> sends one alert when your spot turns GO.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Shetland?', `Yes, more often than anywhere else in the UK. By our model Shetland needs only about Kp ${k.fmtKp(kpOf('lerwick'))}, an active but ordinary night, so from mid-August to April a glow low in the north is common on clear, dark nights.`],
    ['Can you see the northern lights in Orkney?', `Yes. Orkney needs about Kp ${k.fmtKp(kpOf('kirkwall'))} by our model. VisitScotland names Birsay, Yesnaby and the west coast of Mainland as good spots, and North Ronaldsay is an International Dark Sky Community.`],
    ['What are the mirrie dancers?', 'The Shetland name for the northern lights. Promote Shetland explains it comes from the dialect word mirr, meaning to shimmer.'],
    ['When is the best time to see the northern lights in Shetland and Orkney?', 'From mid-August to April, best from October to March, usually between about 9 pm and 2 am. From May to July the simmer dim means the sky never gets properly dark.'],
    ['Which is better for the aurora, Shetland or Orkney?', `Shetland, slightly: it is further north and needs about Kp ${k.fmtKp(kpOf('lerwick'))} against Orkney’s ${k.fmtKp(kpOf('kirkwall'))}. Both are very dark away from Lerwick and Kirkwall, so on the night the clear sky matters more than the island.`],
  ],
  sources: [
    ['Promote Shetland: what are the mirrie dancers?', 'https://www.shetland.org/blog/what-are-the-mirrie-dancers'],
    ['VisitScotland: northern lights', 'https://www.visitscotland.com/things-to-do/nature-outdoors/northern-lights'],
    ['Orkney Islands Council: North Ronaldsay dark sky recognition', 'https://www.orkney.gov.uk/latest-news/north-ronaldsay-dark-sky-recognition'],
    ['British Geological Survey: Lerwick observatory', 'https://geomag.bgs.ac.uk/operations/lerwick.html'],
    ['AuroraWatch UK (Lancaster University)', 'https://aurorawatch.lancs.ac.uk/'],
    ['NorthLink Ferries: routes to Orkney and Shetland', 'https://www.northlinkferries.co.uk/'],
  ],
  related: ['northern-lights-scotland', 'northern-lights-tonight-uk', 'best-time-to-see-the-northern-lights'],
};
