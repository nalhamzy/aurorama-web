// Target: "northern lights cruise" (Keyword Planner 2026-12-09: 1K–10K US and 1K–10K worldwide, Medium competition;
// research/market-scans/2026-12-09-affiliate-sites/.../keyword_volumes.md). Held on 12-12 morning ("no sourced cruise
// seasons gathered"); written 2026-12-12 evening once the Alaska guide existed.
// SERP check 2026-12-12 (web search): AAA, Afar, Cruise Critic, The Points Guy, Hurtigruten, Fred. Olsen, Planet Cruise,
// Yahoo/AOL lists. All are lists of sailings; none puts the routes side by side with how dark each port gets by month
// or the Kp each port needs, none counts how many nights of a round trip are actually spent under the auroral oval,
// and none says that an Antarctica cruise sails in near-constant daylight. Ours computes all three with the site's
// sun and geomagnetic model. The Norway coastal route and Alaska have their own guides; this page compares and links.
import { geomagneticLatitude, sunAltitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const pt = (name, lat, lon) => ({ name, lat, lon, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) });
const ROUTES = [
  ['UK round trips to Arctic Norway', [pt('London Tilbury', 51.46, 0.36), pt('Kristiansund', 63.11, 7.73), pt('Tromsø', 69.65, 18.96), pt('Alta', 69.97, 23.27)]],
  ['Norway coastal route (Bergen–Kirkenes)', [pt('Bergen', 60.39, 5.32), pt('Bodø', 67.28, 14.40), pt('Honningsvåg', 70.98, 25.97)]],
  ['Iceland', [pt('Reykjavík', 64.15, -21.94), pt('Akureyri', 65.68, -18.09)]],
  ['Greenland', [pt('Nuuk', 64.18, -51.72), pt('Ilulissat', 69.22, -51.10)]],
  ['Svalbard', [pt('Longyearbyen', 78.22, 15.65)]],
  ['Alaska Inside Passage', [pt('Juneau', 58.30, -134.42), pt('Skagway', 59.46, -135.31)]],
  ['Antarctica (southern lights)', [pt('Ushuaia', -54.80, -68.30), pt('Port Lockroy (Antarctic Peninsula)', -64.83, -63.49)]],
];
const ALL = ROUTES.flatMap(([, ps]) => ps);
const P = (n) => ALL.find((p) => p.name.startsWith(n));
const MONTHS = [[0, 'Jan'], [2, 'Mar'], [4, 'May'], [6, 'Jul'], [8, 'Sep'], [10, 'Nov']];
// Hours with the sun more than 12° below the horizon on one local day (same test as the city pages and cruise guides).
function darkHours(p, y, m, d) {
  const start = Date.UTC(y, m, d) - Math.round(p.lon / 15) * HOUR;
  let h = 0;
  for (let q = 0; q < 96; q++) if (sunAltitude(start + q * 15 * 60e3, p.lat, p.lon) < -12) h += 0.25;
  return Math.round(h * 2) / 2;
}
// Worked example: Ambassador Cruise Line A22904, "Arctic Norway & Northern Lights Explorer", 14 nights round trip from
// London Tilbury on Ambition, 15–29 March 2029 (itinerary as listed on the operator page, read 2026-12-12).
const EXAMPLE = [
  ['Day 1, 15 Mar', 'London Tilbury', P('London Tilbury'), 15],
  ['Day 4, 18 Mar', 'Kristiansund', P('Kristiansund'), 18],
  ['Day 6, 20 Mar', 'Tromsø', P('Tromsø'), 20],
  ['Days 7–8, 21–22 Mar', 'Alta (overnight)', P('Alta'), 21],
  ['Day 9, 23 Mar', 'Harstad', pt('Harstad', 68.80, 16.54), 23],
  ['Day 10, 24 Mar', 'Bodø', P('Bodø'), 24],
  ['Day 12, 26 Mar', 'Ålesund', pt('Ålesund', 62.47, 6.15), 26],
];
const kpText = (k, kp) => (kp <= 0 ? 'any' : kp > 9 ? 'beyond 9' : k.fmtKp(kp));
const LIVE_CITIES = ['tromso-norway', 'alta-norway', 'bodo-norway', 'reykjavik-iceland', 'akureyri-iceland', 'anchorage-alaska', 'ushuaia-argentina'];

export default {
  slug: 'northern-lights-cruise',
  kind: 'where',
  published: '2026-12-12',
  nav: 'Northern lights cruises compared',
  dek: 'Norway, the UK round trips, Iceland, Greenland, Svalbard, Alaska and Antarctica side by side: how dark each gets by month and the Kp each port needs.',
  title: 'Northern Lights Cruise: Which Routes Actually Get Dark',
  description: 'Northern lights cruises compared: dark hours by month and the Kp needed at ports in Norway, Iceland, Greenland, Svalbard, Alaska and Antarctica.',
  h1: 'Northern lights cruises compared: which routes get dark, and how far north',
  lede: 'A northern lights cruise works when two things line up: the ship spends its nights under or near the auroral oval, and those nights are dark. Most cruise marketing talks about the first and skips the second. Below, every common route is side by side: the Kp each port needs for the aurora to show, and how many hours of real darkness it gets in each season, computed with the same model as our hourly city forecasts. Then a worked example of a 14-night round trip from London, and why an Antarctica cruise is not a southern lights cruise.',
  cities: (c) => LIVE_CITIES.includes(c.slug),
  live: (k) => {
    const y = new Date(k.now).getUTCFullYear();
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const head = MONTHS.map(([, l]) => `<th class="num">${l}</th>`).join('');
    const rows = ROUTES.map(([route, ps]) => `<tr><th colspan="${MONTHS.length + 3}" class="small">${k.esc(route)}</th></tr>${ps.map((p) => `<tr><td>${k.esc(p.name)}</td><td class="num">${kpText(k, p.kp)}</td><td class="num">${p.kp <= peak ? '<b>in reach</b>' : '<span class="muted">no</span>'}</td>${MONTHS.map(([m]) => { const h = darkHours(p, y, m, 15); return `<td class="num">${h === 0 ? '<span class="muted">0</span>' : h >= 6 ? `<b>${h}</b>` : h}</td>`; }).join('')}</tr>`).join('')}`).join('');
    const list = LIVE_CITIES.map((s) => k.cities.find((c) => c.slug === s)).filter(Boolean);
    return `<h2 class="h3">Cruise ports compared: Kp needed and dark hours on the 15th of each month</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Port</th><th class="num">Kp needed</th><th class="num">Next 24 h</th>${head}</tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Dark hours: hours with the sun more than 12° below the horizon on the 15th of the month, ${y} (nautical darkness, when faint aurora becomes visible); bold = 6 hours or more. Kp needed: the Kp at which the aurora should show low on the poleward horizon from a dark spot, from each port’s geomagnetic latitude (<a href="${k.href('/about/#kp-needed')}">how it works</a>); "any" means the port lies under the oval on a quiet night, "beyond 9" means past the top of the Kp scale. "Next 24 h" compares it with NOAA’s highest Kp forecast for the next 24 hours (now ${peak.toFixed(1)}); cloud can still spoil it.</p>
<h2 class="h3">Tonight at ports with a forecast page</h2>${k.cityBoard(list)}`;
  },
  sections: (k) => {
    const y = new Date(k.now).getUTCFullYear();
    const tr = P('Tromsø'), lyr = P('Longyearbyen'), lock = P('Port Lockroy'), ush = P('Ushuaia'), jn = P('Juneau'), ak = P('Akureyri'), il = P('Ilulissat');
    const exRows = EXAMPLE.map(([day, name, p, d]) => `<tr><td>${k.esc(day)}</td><td>${k.esc(name)}</td><td class="num">${kpText(k, p.kp)}</td><td class="num">${darkHours(p, 2029, 2, d)}</td></tr>`).join('');
    return [
      { h: 'Which northern lights cruise route is best?', html: `<p>Read the table above in two steps. First the <b>Kp needed</b>: Tromsø, Alta, Honningsvåg, Reykjavík, Akureyri, Nuuk, Ilulissat and Longyearbyen all show "any", meaning the aurora is overhead or on the horizon on an ordinary quiet night. Bergen needs about Kp ${k.fmtKp(P('Bergen').kp)}, Juneau about Kp ${k.fmtKp(jn.kp)}, and the Thames at London Tilbury about Kp ${k.fmtKp(P('London Tilbury').kp)}, which takes a severe storm.</p><p>Then the <b>dark hours</b>. Under the oval the aurora is there; you need night to see it. Tromsø gets ${darkHours(tr, y, 0, 15)} dark hours on 15 January and ${darkHours(tr, y, 8, 15)} on 15 September, but none from about mid-April to the end of August. That gives a simple ranking for a cruise taken in the dark season, September to March: the <b>Norway routes</b> (coastal or a round trip that reaches Tromsø and Alta) and <b>Iceland</b> combine a low Kp with long nights; <b>Greenland</b> and <b>Svalbard</b> are just as far inside the oval but get no darkness at all in summer, so the sailing month decides; <b>Alaska</b> needs a little activity and its cruise season is mostly in the light months; <b>Antarctica</b> is sailed in its summer daylight.</p>` },
      { h: 'Worked example: a 14-night round trip from London', id: 'worked-example', html: `<p>Round trips from British ports sell as "northern lights cruises" every winter. Ambassador Cruise Line’s A22904, "Arctic Norway &amp; Northern Lights Explorer", is typical: 14 nights from London Tilbury on <i>Ambition</i>, 15 to 29 March 2029, as listed on the line’s page on 12 December 2026. Its port days, with our model’s numbers for each date:</p>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Day</th><th>Port</th><th class="num">Kp needed</th><th class="num">Dark hours</th></tr></thead><tbody>${exRows}</tbody></table></div>
<p>Darkness is not the problem in March: every port gets 7 to 10 dark hours. Position is. The ship calls at ports under the auroral oval on days 6 to 10 (Tromsø, two days in Alta, Harstad, Bodø), so <b>about five of the fourteen nights</b> are spent where an ordinary night will do. The rest are at sea or in ports further south: our model gives about Kp 5½ for the middle of the North Sea, about Kp 7½ off the English coast, and Kp ${k.fmtKp(P('Kristiansund').kp)} at Kristiansund. On this sailing it takes five days to reach Tromsø and five more to get home from Bodø. Before you book any of these cruises, count the nights north of the Arctic Circle; a longer cruise does not always mean more of them. The overnight call in Alta matters too: it is a night in port, so you can join a land tour that drives away from the town lights and toward clear sky.</p>` },
      { h: 'Norway: the coastal route versus a round trip', html: `<p>The Norway coastal route between Bergen and Kirkenes, sailed by Hurtigruten and Havila Voyages, spends more of its nights in the north than a round trip from Britain, because it does not have to cross the North Sea first. Both lines offer a free voyage if no aurora is recorded on an eligible sailing; the terms differ and are summarised in our <a href="${k.href('/guides/northern-lights-cruise-norway/')}">Norway coastal cruise guide</a>, with the Kp needed at every port from Bergen to Kirkenes. A round trip from Britain suits people who do not want to fly. Fred. Olsen, for one, names Tromsø and Alta among the places its northern lights cruises reach and runs stargazing sessions on deck with astronomers from Go Stargazing.</p>` },
      { h: 'Iceland, Greenland and Svalbard: inside the oval, but when?', html: `<p>Iceland sits under the oval: Reykjavík and Akureyri need no storm at all by our model. Check the month of any Iceland sailing: by our model Akureyri has no dark hours from about late April to late August, about ${darkHours(ak, y, 8, 15)} on 15 September and ${darkHours(ak, y, 9, 15)} on 15 October. Some small-ship sailings are timed for that edge: Adventure Life sells one on the Ocean Diamond, calling at Akureyri, that pitches September whales and the aurora together; its page says the time between September and March offers the best chance.</p><p>Greenland’s west coast is deeper inside the oval still: Ilulissat lies at a geomagnetic latitude of about ${Math.round(Math.abs(geomagneticLatitude(il.lat, il.lon)))}°. But by our model it has no dark hours from about mid-April to the end of August and about ${darkHours(il, y, 8, 15)} on 15 September, so only the last sailings of the summer can work. Svalbard is the extreme case: by our model Longyearbyen gets no nautical darkness at all from about 21 March to 23 September, so a summer Svalbard expedition is a polar bear and glacier trip, not an aurora one. The winter there is a different story; see the <a href="${k.href('/guides/northern-lights-svalbard/')}">Svalbard guide</a>.</p>` },
      { h: 'Alaska: close to the oval, sailed in the light', html: `<p>Juneau needs only about Kp ${k.fmtKp(jn.kp)}, but the big lines sail Alaska from about April to September (Holland America’s 2027 season), and from late May to late July the Inside Passage never gets properly dark. Holland America calls a sighting from a ship very rare. The <a href="${k.href('/guides/northern-lights-cruise-alaska/')}">Alaska cruise guide</a> has dark hours at 13 ports on 9 sailing dates, and the case for adding a few nights inland at Denali or Fairbanks.</p>` },
      { h: 'Can you see the southern lights on an Antarctica cruise?', html: `<p>Rarely, and not when most ships sail. The International Association of Antarctica Tour Operators says 98% of tourism voyages go to the Antarctic Peninsula during the seven-month austral summer, October to April, mostly from Ushuaia. Two things work against the aurora there. The first is daylight: by our model Port Lockroy on the Peninsula has no nautical darkness from about the end of October to mid-February, ${darkHours(lock, y, 9, 15)} dark hours on 15 October and ${darkHours(lock, y, 2, 15)} on 15 March. The second is position: the southern auroral oval is centred on the geomagnetic pole, which lies off the coast south of Australia, far from South America. The Peninsula sits at a geomagnetic latitude of only about ${Math.round(Math.abs(geomagneticLatitude(lock.lat, lock.lon)))}° and needs about Kp ${k.fmtKp(lock.kp)}; Ushuaia, at about ${Math.round(Math.abs(geomagneticLatitude(ush.lat, ush.lon)))}°, is beyond the top of the Kp scale by our model.</p><p>So a southern lights sighting on an Antarctica cruise needs a storm on one of the few dark nights at the very start or end of the season. For the aurora australis, Tasmania and the south of New Zealand are far better bets; see the <a href="${k.href('/guides/southern-lights-aurora-australis/')}">southern lights guide</a> and <a href="${k.href('/guides/aurora-australis-tasmania/')}">Tasmania</a>.</p>` },
      { h: 'How to choose a northern lights cruise', html: `<ul><li><b>Sail in the dark season.</b> For the Arctic routes that is September to March; check the table for your exact port and month.</li><li><b>Count the nights under the oval,</b> not the length of the cruise. In the table, those are the ports with "any" or a Kp of 1 or less.</li><li><b>Prefer overnight port calls in the north.</b> A night in Tromsø or Alta lets you join a land tour that can drive toward clear sky, which a ship cannot do.</li><li><b>Check the moon.</b> A voyage near new moon gives darker skies; see <a href="${k.href('/guides/northern-lights-full-moon/')}">the full moon guide</a>.</li><li><b>Read any promise’s terms</b> before you count on it; the Norway guide sets them out.</li><li><b>On board,</b> watch from a dark open deck, not a lit balcony, and give your eyes 15 to 20 minutes. The <a href="${k.href('/camera-settings/')}">camera settings calculator</a> gives a starting exposure; keep exposures short on a moving ship.</li></ul><p>Comparing a cruise with a land trip? The <a href="${k.href('/guides/northern-lights-tours/')}">tours guide</a> and the <a href="${k.href('/guides/best-country-to-see-northern-lights/')}">best country guide</a> put the land bases side by side.</p>` },
    ];
  },
  faq: (k) => [
    ['What is the best northern lights cruise?', 'For the best odds, a voyage that spends many nights in Arctic Norway between September and March: the Bergen–Kirkenes coastal route, or a round trip that reaches Tromsø and Alta. Those ports lie under the auroral oval and get long nights in that season. Cloud is still the main risk.'],
    ['What month is best for a northern lights cruise?', 'For Norway, Iceland and the UK round trips, September to March, when the Arctic ports get dark. Mid-November to mid-January has the longest nights; September, October and March still give several dark hours. For Alaska, September; for Greenland, the last sailings of the summer, in September.'],
    ['Can you see the northern lights on a cruise from the UK?', `Yes, on the nights the ship spends in Arctic Norway. On a typical 14-night round trip from London about five nights are spent at ports under the oval. Near Britain the aurora needs a storm: about Kp ${k.fmtKp(P('London Tilbury').kp)} on the Thames by our model.`],
    ['Can you see the northern lights on a Svalbard or Greenland cruise?', 'Not on a midsummer sailing. Both lie inside the auroral oval, but Longyearbyen gets no real darkness from about late March to late September, and Ilulissat none from about mid-April to the end of August (by our model). Only sailings from about September have dark hours.'],
    ['Can you see the southern lights from an Antarctica cruise?', `Rarely. Most voyages sail to the Antarctic Peninsula between October and April, and from about the end of October to mid-February the Peninsula has no real darkness. It also lies far from the southern geomagnetic pole, so it needs a geomagnetic storm (about Kp ${k.fmtKp(P('Port Lockroy').kp)} by our model).`],
  ],
  sources: [
    ['Ambassador Cruise Line: A22904 Arctic Norway & Northern Lights Explorer (itinerary, read 12 Dec 2026)', 'https://www.ambassadorcruiseline.com/cruise/a22904-arctic-norway-northern-lights-explorer/'],
    ['Fred. Olsen Cruise Lines: northern lights cruises', 'https://www.fredolsencruises.com/natural-phenomena-cruises/northern-lights-cruises'],
    ['Adventure Life: Northern Lights and Whales Express (Iceland)', 'https://www.adventure-life.com/iceland/cruises/13676/northern-lights-and-whales-express-tour'],
    ['IAATO: Overview of Antarctic vessel tourism, 2023-24 season (ATCM 46 IP 102)', 'https://iaato.org/system/files/2025-01/ATCM46_ip102_rev1_e_IAATO-Overview-of-Antarctic-Vessel-Tourism-The-2023-24-Season-and-Preliminary-Estimates-for-2024-25.pdf'],
    ['Holland America: can you see the northern lights on an Alaska cruise?', 'https://www.hollandamerica.com/en/us/faq/destinations/alaska/northern-lights-alaska-cruise'],
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['NOAA SWPC: 3-day Kp forecast', 'https://www.swpc.noaa.gov/products/3-day-forecast'],
  ],
  related: ['northern-lights-cruise-norway', 'northern-lights-cruise-alaska', 'northern-lights-svalbard', 'southern-lights-aurora-australis'],
};
