// Target: "northern lights cruise alaska" (Keyword Planner, United States, 1K–10K; measured 2026-12-12 by the main
// session). Chosen 2026-12-12 (10x batch, round 2) from that measurement.
// SERP check 2026-12-12 (web search): Princess, NCL, Holland America and Celebrity blog/FAQ pages, Afar, a USA Today
// list. They disagree (Holland America: "very rare"; Princess/Celebrity: September) and none gives the hours of
// darkness at each port on real sailing dates or the Kp each port needs. Ours computes both with the site's sun and
// geomagnetic model, says plainly that June and July sailings get no dark sky, and covers the inland cruisetour
// and the winter state ferry.
import { geomagneticLatitude, sunAltitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const PORTS = [
  ['Vancouver, BC', 49.29, -123.11], ['Seattle', 47.61, -122.33], ['Ketchikan', 55.34, -131.64], ['Sitka', 57.05, -135.33],
  ['Juneau', 58.30, -134.42], ['Icy Strait Point (Hoonah)', 58.13, -135.44], ['Skagway', 59.46, -135.31],
  ['Glacier Bay', 58.67, -136.90], ['Hubbard Glacier', 60.02, -139.50], ['Seward', 60.10, -149.44], ['Whittier', 60.77, -148.68],
  ['Denali (cruisetour)', 63.73, -148.91], ['Fairbanks (cruisetour)', 64.84, -147.72],
].map(([name, lat, lon]) => ({ name, lat, lon, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));
const DATES = [[3, 25], [4, 10], [4, 25], [5, 21], [6, 15], [7, 15], [8, 1], [8, 15], [8, 25]]; // [month index, day]
const LABEL = ['25 Apr', '10 May', '25 May', '21 Jun', '15 Jul', '15 Aug', '1 Sep', '15 Sep', '25 Sep'];
// Hours with the sun more than 12° below the horizon on one local day (same test as the city pages).
function darkHours(p, y, m, d) {
  const start = Date.UTC(y, m, d) - Math.round(p.lon / 15) * HOUR;
  let h = 0;
  for (let q = 0; q < 96; q++) if (sunAltitude(start + q * 15 * 60e3, p.lat, p.lon) < -12) h += 0.25;
  return Math.round(h * 2) / 2;
}
// The season this page is about: this year's until the end of September, then next year's.
const season = (now) => { const d = new Date(now); return d.getUTCMonth() >= 9 ? d.getUTCFullYear() + 1 : d.getUTCFullYear(); };
const port = (n) => PORTS.find((p) => p.name.startsWith(n));

export default {
  slug: 'northern-lights-cruise-alaska',
  kind: 'where',
  published: '2026-12-12',
  nav: 'Northern lights on an Alaska cruise',
  dek: 'Which Alaska sailings get dark enough for the aurora, port by port, the Kp each port needs, and the inland and winter options.',
  title: 'Northern Lights Cruise Alaska: Which Months Get Dark',
  description: 'Can you see the northern lights on an Alaska cruise? Dark hours per port by sailing date, the Kp each needs, why September wins and June never does.',
  h1: 'Northern lights on an Alaska cruise: which sailings get dark',
  lede: 'A northern lights cruise to Alaska is possible, but only at the edges of the season. The ports sit close to the auroral oval, so the aurora itself is often there; what is missing in summer is darkness. From late May to late July the sky over Juneau, Skagway and Glacier Bay never gets properly dark. Below: the dark hours at each port on real sailing dates, the Kp each port needs, and which sailings give you a fair chance.',
  cities: (c) => ['anchorage-alaska', 'fairbanks-alaska', 'vancouver-canada', 'seattle-washington'].includes(c.slug),
  live: (k) => {
    const y = season(k.now);
    const head = LABEL.map((l) => `<th class="num">${l}</th>`).join('');
    const rows = PORTS.map((p) => `<tr><td>${k.esc(p.name)}</td><td class="num">${p.kp <= 0 ? 'any' : k.fmtKp(p.kp)}</td>${DATES.map(([m, d]) => { const h = darkHours(p, y, m, d); return `<td class="num">${h === 0 ? '<span class="muted">0</span>' : h >= 4 ? `<b>${h}</b>` : h}</td>`; }).join('')}</tr>`).join('');
    const list = ['anchorage-alaska', 'fairbanks-alaska', 'vancouver-canada', 'seattle-washington'].map((s) => k.cities.find((c) => c.slug === s)).filter(Boolean);
    return `<h2 class="h3">Dark hours at each port, ${y} cruise season</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Port</th><th class="num">Kp needed</th>${head}</tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Hours a night with the sun more than 12° below the horizon (nautical darkness, when faint aurora becomes visible), computed for each port with the same sun model as our forecasts. Bold = 4 hours or more. Kp needed: the Kp at which the aurora should show on the northern horizon from a dark spot, from each port’s geomagnetic latitude (<a href="${k.href('/about/#kp-needed')}">how it works</a>); "any" means the port is under the oval on a quiet night.</p>
<h2 class="h3">Tonight in Alaska and the home ports</h2>${k.cityBoard(list)}`;
  },
  sections: (k) => {
    const y = season(k.now);
    const jn = port('Juneau'), sk = port('Skagway'), kt = port('Ketchikan'), va = port('Vancouver'), se = port('Seattle'), fa = port('Fairbanks');
    return [
      { h: 'Can you see the northern lights on an Alaska cruise?', html: `<p>Sometimes, on the right sailing. Holland America says most Alaska cruises sail from May through September, when daylight lasts late into the evening, and calls a sighting from a ship <b>very rare</b>; it names early May and late September as the best windows. Princess points to September. The table above shows why they say that: on ${y}’s dates, Juneau gets ${darkHours(jn, y, 4, 25)} dark hours on 25 May, ${darkHours(jn, y, 5, 21)} on the solstice and ${darkHours(jn, y, 6, 15)} in mid-July, then ${darkHours(jn, y, 7, 15)} by mid-August and ${darkHours(jn, y, 8, 15)} by mid-September. The further north the port, the shorter the summer night: Ketchikan, the southernmost, still gets about ${darkHours(kt, y, 6, 15)} dark hours in mid-July, Skagway none from late May to late July, and Seward and Whittier none until early August.</p><p>So: a June or July cruise has essentially no chance, whatever the space weather does. A sailing from about mid-August, and better from September, has several dark hours a night. Holland America’s 2027 season runs from April through September.</p>` },
      { h: 'The ports are close to the aurora; the problem is light and cloud', html: `<p>Southeast Alaska is closer to the auroral oval than its latitude suggests. By our model Juneau needs about Kp ${k.fmtKp(jn.kp)} and Skagway Kp ${k.fmtKp(sk.kp)}: ordinary quiet-to-unsettled activity, not a storm. Even Ketchikan needs only about Kp ${k.fmtKp(kt.kp)}. The home ports are different: Vancouver needs about Kp ${k.fmtKp(va.kp)} and Seattle Kp ${k.fmtKp(se.kp)}, which takes a geomagnetic storm.</p><p>Cloud is the bigger enemy. The Inside Passage runs through the Tongass, a temperate rainforest; the National Park Service says Ketchikan averages about 165 inches of rain a year. A clear September night at sea is a gift, not a given. If the <a href="${k.href('/guides/kp-index-forecast/')}">Kp forecast</a> is high and the sky clears, go on deck.</p>` },
      { h: 'Watching from the ship', html: `<p>Get away from the ship’s lights: the bow or a dark corner of an open deck, not a balcony lit by the cabin next door. Give your eyes 15 to 20 minutes. Look north first, but a ship turns, so check the whole sky. A phone on night mode needs something steady; on a moving ship, short exposures of a second or two work better than long ones, at higher ISO. The <a href="${k.href('/guides/northern-lights-cruise-norway/')}">Norway coastal cruise guide</a> has more on photographing from a moving deck, and the <a href="${k.href('/camera-settings/')}">camera settings calculator</a> gives a starting point.</p>` },
      { h: 'The better bet: add the land part', html: `<p>Interior Alaska is under the oval and its winters are dry. Both big lines sell cruisetours that add the interior: Princess lists 28 cruisetours for 2027 with its own wilderness lodges near Denali, and Holland America pairs its cruises with stays at its Denali Lodge. In September, Denali gets about ${darkHours(port('Denali'), y, 8, 15)} dark hours on the 15th and Fairbanks about ${darkHours(fa, y, 8, 15)}, and Fairbanks needs no storm at all (it sits under the oval). Explore Fairbanks gives its aurora season as 21 August to 21 April and says the aurora shows on about four of five clear, dark nights. A few nights inland at the end of a late-August or September trip does more for your odds than any choice of ship. See the <a href="${k.href('/guides/northern-lights-alaska/')}">Alaska guide</a> and the <a href="${k.href('/trips/fairbanks/')}">Fairbanks trip page</a>.</p>` },
      { h: 'In winter: no cruise ships, but the state ferry sails', html: `<p>The big lines’ Alaska seasons end in late September (Holland America’s 2027 season runs April through September). The Alaska Marine Highway, the state ferry, keeps sailing: its winter schedule for 2026/27 runs from 1 October 2026 to 30 April 2027, and the proposed pattern for that winter includes the route from Bellingham, Washington, up the Inside Passage to Skagway. It is a working ferry, not a cruise: few sailings, simple cabins, and the same rainforest cloud. But the nights are long, and Southeast Alaska needs only a low Kp. Check the final schedule with the Alaska Marine Highway before planning around it.</p><p>For a winter cruise with long nights under the oval, look at Norway instead: <a href="${k.href('/guides/northern-lights-cruise/')}">northern lights cruises compared</a> puts Alaska next to Norway, Iceland, Greenland and the round trips from Britain.</p>` },
    ];
  },
  faq: (k) => [
    ['Can you see the northern lights on an Alaska cruise?', 'Only on sailings with dark nights: roughly late April to early May and mid-August to late September. From late May to late July the ports get little or no real darkness. Holland America calls a sighting from a ship very rare; cloud is common in the Inside Passage.'],
    ['What is the best month for a northern lights cruise to Alaska?', 'September. By mid-September Juneau and Skagway get about 8 dark hours a night, the ports need only a low Kp, and you can add a few nights inland at Denali or Fairbanks, where the aurora season starts on 21 August.'],
    ['Can you see the northern lights on a June or July Alaska cruise?', 'Practically no. Around the June solstice and through mid-July, Juneau, Skagway, Glacier Bay and the Gulf of Alaska ports never get dark enough for the aurora, even if it is there.'],
    ['Are there winter cruises to Alaska for the northern lights?', 'Not on the big cruise lines, which sail from about late April to late September. The state ferry, the Alaska Marine Highway, runs a winter schedule from October to April, including the Inside Passage route from Bellingham.'],
    ['Can you see the northern lights from Vancouver or Seattle?', `Only during a geomagnetic storm. By our model Vancouver needs about Kp ${k.fmtKp(port('Vancouver').kp)} and Seattle about Kp ${k.fmtKp(port('Seattle').kp)}, against about Kp ${k.fmtKp(port('Juneau').kp)} for Juneau.`],
  ],
  sources: [
    ['Holland America: can you see the northern lights on an Alaska cruise?', 'https://www.hollandamerica.com/en/us/faq/destinations/alaska/northern-lights-alaska-cruise'],
    ['Holland America: 2027 Alaska season (April through September)', 'https://www.hollandamerica.com/en/au/news/2025/August/news-08072025-Alaska-2027'],
    ['Princess Cruises: best time to see the northern lights on an Alaska cruise', 'https://www.princess.com/en-us/cruise-destinations/alaska-cruises/alaska-cruise-tips/things-to-do-in-alaska/best-time-to-see-northern-lights-on-an-alaska-cruise'],
    ['Princess Cruises: 2027 Alaska season and cruisetours', 'https://www.princess.com/en-us/news/news-releases/2025/08/princess-cruises-unveils-2027-alaska-season-with-return-of-star-princess'],
    ['National Park Service: Ketchikan (rainfall)', 'https://www.nps.gov/anch/planyourvisit/ketchikan-alaska.htm'],
    ['Explore Fairbanks: aurora season', 'https://www.explorefairbanks.com/explore-the-area/aurora-season/'],
    ['Alaska DOT&PF: winter 2026/27 ferry schedule', 'https://dot.alaska.gov/comm/pressbox/arch2026/PR26-0022.shtml'],
    ['Alaska Marine Highway: winter 2026/27 schedule patterns (proposed)', 'https://dot.alaska.gov/amhs/doc/winter_considerations_2026-2027.pdf'],
  ],
  related: ['northern-lights-cruise', 'northern-lights-alaska', 'northern-lights-cruise-norway', 'best-country-to-see-northern-lights'],
};
