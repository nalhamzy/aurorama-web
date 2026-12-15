// Target: "northern lights ontario" (no Keyword Planner band yet: main session to measure; Canada is a core market
// in BRIEF.md and the Canada guide only gives Ontario two lines). Live-data page (verdicts + Kp per dark-sky place),
// so allowed without a 1K band under keyword-map.md's rule. Written 2026-12-15 (blog + SEO run).
// SERP 2026-12-15 (web search): Northern Ontario Travel, Destination Canada, Destination Ontario, blogTO. All list
// places; none says how strong a storm each place needs, that Thunder Bay needs a smaller one than Ottawa, or
// how much a two-hour drive north of Toronto changes the odds. Ours: Kp per place from the site's model, NOAA's
// storm-day counts, dark hours per place, and tonight's verdict for Toronto, Ottawa and Thunder Bay.
import { makeSpots, stateLive, kpTxt, kpAt } from '../state-guide.mjs';
import { kpOdds, darkHoursByMonth } from '../geo.mjs';

const SLUGS = ['toronto-canada', 'ottawa-canada', 'thunder-bay-canada'];
const ON = (c) => SLUGS.includes(c.slug);
const SPOTS = makeSpots([
  ['moosonee', 'Moosonee', 51.28, -80.64, 'Near James Bay; by train from Cochrane or by plane (Destination Ontario).'],
  ['quetico', 'Quetico Provincial Park', 48.63, -91.23, 'International Dark-Sky Park since 2021; camping all year.'],
  ['pukaskwa', 'Pukaskwa National Park', 48.6, -86.3, 'Lake Superior shore near Heron Bay; Highway 17 runs north of it.'],
  ['giant', 'Sleeping Giant Provincial Park', 48.4, -88.8, 'East of Thunder Bay, with year-round camping.'],
  ['superior', 'Lake Superior Provincial Park', 47.35, -84.65, 'Dark-Sky Preserve (2018), Ontario’s second provincial park to get it.'],
  ['killarney', 'Killarney Provincial Park', 46.01, -81.4, 'Ontario’s first provincial park with Dark-Sky Preserve status.'],
  ['manitoulin', 'Manitoulin Eco Park, Tehkummah', 45.66, -81.98, 'Canada’s first RASC commercial Dark-Sky Preserve.'],
  ['algonquin', 'Algonquin Provincial Park (Highway 60)', 45.55, -78.6, 'Over 7,500 km² of lakes and forest.'],
  ['bruce', 'Bruce Peninsula National Park', 45.23, -81.53, 'Dark-Sky Preserve (2009) near Tobermory, open all year.'],
  ['torrance', 'Torrance Barrens, Muskoka', 44.94, -79.51, 'Dark-sky preserve about two hours north of Toronto.'],
  ['frontenac', 'North Frontenac (Plevna)', 44.96, -76.98, 'The first municipality in Canada with Dark-Sky Preserve status.'],
  ['pelee', 'Point Pelee National Park', 41.96, -82.52, 'Dark-Sky Preserve (2006) at the southern tip of mainland Canada.'],
]);
const kp = (key) => SPOTS.find((s) => s.key === key).kp;
const city = (k, slug, lat, lon) => k.by((c) => c.slug === slug)[0]?.kpNeeded ?? kpAt(lat, lon);
const tor = (k) => city(k, 'toronto-canada', 43.7, -79.4);
const ott = (k) => city(k, 'ottawa-canada', 45.4, -75.7);
const tby = (k) => city(k, 'thunder-bay-canada', 48.4, -89.2);
const dark = (lat, lon) => darkHoursByMonth({ lat, lon });
const odds = (x) => kpOdds(x).short.replace(/^G\d storms: /, '');

export default {
  slug: 'northern-lights-ontario',
  published: '2026-12-15',
  nav: 'Northern lights in Ontario',
  dek: 'Tonight’s verdict for Toronto, Ottawa and Thunder Bay, and the Kp each Ontario dark-sky park needs, from Moosonee to Point Pelee.',
  title: 'Northern Lights Ontario: Tonight’s Verdict & Best Spots',
  description: 'Northern lights in Ontario tonight: live verdict for Toronto, Ottawa and Thunder Bay, and the Kp each dark-sky park needs, from Moosonee to Point Pelee.',
  h1: 'Northern lights in Ontario: tonight and where to go',
  lede: 'You can see the northern lights in Ontario on many nights in the north and a few nights a month in cottage country, but Toronto needs a real geomagnetic storm. Ontario is a big province: Moosonee by James Bay needs about Kp 1½, Thunder Bay about Kp 3, Toronto about Kp 6 and Point Pelee about Kp 6½. Below is tonight’s verdict for Toronto, Ottawa and Thunder Bay, updated every hour, and the Kp each of Ontario’s dark-sky places needs.',
  cities: ON,
  live: (k) => stateLive(k, { state: 'Ontario', inState: ON, spots: SPOTS, dark: true }),
  sections: (k) => [
    { h: 'How strong a storm each part of Ontario needs', html: `<p>The aurora rings the magnetic pole, which sits over the Canadian Arctic, so in Ontario the odds fall quickly as you go south. Our model gives four bands:</p><ul><li><b>The far north</b> (Moosonee, about Kp ${kpTxt(k, kp('moosonee'))}): the edge of the auroral oval reaches it on ordinary nights. It is the one part of the province where you can plan a trip around the aurora rather than a storm.</li><li><b>Lake Superior and the north-west</b> (Quetico ${kpTxt(k, kp('quetico'))}, Pukaskwa ${kpTxt(k, kp('pukaskwa'))}, <a href="${k.href('/northern-lights/thunder-bay-canada/')}">Thunder Bay</a> ${kpTxt(k, tby(k))}, Lake Superior Provincial Park ${kpTxt(k, kp('superior'))}): ordinary activity, no storm needed, so many nights each season from a dark shore with a view north.</li><li><b>Georgian Bay, Algonquin and Muskoka</b> (Killarney ${kpTxt(k, kp('killarney'))}, Manitoulin ${kpTxt(k, kp('manitoulin'))}, Algonquin and the Bruce ${kpTxt(k, kp('bruce'))}, Torrance Barrens ${kpTxt(k, kp('torrance'))}): a minor (G1) storm. NOAA counts about 900 such days in an 11-year cycle, ${odds(kp('torrance'))}.</li><li><b>The cities and the south</b> (<a href="${k.href('/northern-lights/ottawa-canada/')}">Ottawa</a> ${kpTxt(k, ott(k))}, <a href="${k.href('/northern-lights/toronto-canada/')}">Toronto</a> ${kpTxt(k, tor(k))}, Point Pelee ${kpTxt(k, kp('pelee'))}): a moderate or strong storm (Toronto’s level comes round ${odds(tor(k))}), and you still need to get away from the lights.</li></ul><p>Latitude alone misleads here. Thunder Bay (48.4° N) needs a smaller storm than Ottawa (45.4° N) by about two Kp steps, not one, because it is also further west, closer to the magnetic pole. NOAA’s storm days bunch up around solar maximum, which NASA and NOAA said arrived in 2024; the cycle is now on its way down.</p>` },
    { h: 'Where to watch: Ontario’s dark-sky places', html: `<p>Destination Ontario lists these for the aurora and stargazing. All of them are in the table above with the Kp they need.</p><ul><li><b>Moosonee:</b> “For the best chance to view the Northern Lights, go north!” is Destination Ontario’s own advice. It is just under 20 km from James Bay and has no road: take Ontario Northland’s train from Cochrane or fly.</li><li><b>North of Superior:</b> Quetico Provincial Park became an International Dark-Sky Park in 2021. Sleeping Giant, east of Thunder Bay, and Pukaskwa National Park both camp all year; the aurora is often seen along Highway 17 on the North Shore.</li><li><b>Lake Superior Provincial Park</b> got Dark-Sky Preserve status in 2018, the second provincial park in Ontario to do so; its campsites are open May to October.</li><li><b>Killarney and Manitoulin:</b> Killarney was the first Ontario park awarded the preserve designation. Manitoulin Eco Park in Tehkummah was Canada’s first RASC-designated commercial Dark-Sky Preserve, about ten minutes from the Chi-Cheemaun ferry.</li><li><b>Within reach of Toronto:</b> Torrance Barrens near Gravenhurst, Bruce Peninsula National Park (a Dark-Sky Preserve since 2009, open all year) and Algonquin. East of the city, North Frontenac Township was the first municipality in Canada to earn Dark-Sky Preserve status.</li><li><b>The far south:</b> Point Pelee has been a Dark-Sky Preserve since 2006 and opens until midnight on some dark-sky nights. It is very dark but needs the biggest storm on this list.</li></ul><p>Whatever the place, pick a shore or open field with a clear, low view to the north. From southern Ontario the aurora usually sits low on the northern horizon, and trees or a hill to the north will hide it.</p>` },
    { h: 'Toronto and Ottawa: is the drive north worth it?', html: `<p>Yes, and the numbers say by how much. Toronto needs about Kp ${kpTxt(k, tor(k))}: that is a ${kpOdds(tor(k)).band} storm, which by NOAA’s count comes round ${odds(tor(k))}. Two hours north, Torrance Barrens needs about Kp ${kpTxt(k, kp('torrance'))}, a ${kpOdds(kp('torrance')).band} storm, which comes round ${odds(kp('torrance'))}: more than twice as often. Killarney needs about Kp ${kpTxt(k, kp('killarney'))}. On top of the lower bar you lose the city glow, which hides the faint red and green that a weaker storm gives.</p><p>It does happen in the cities. On 10 and 11 October 2024 the aurora was seen across southern Ontario (CTV News, “Northern Lights put on another dazzling display in southern Ontario”), and Mount Royal University notes that the May and October 2024 storms were visible over much of Canada and the US, “even in large cities with a lot of light pollution”. Both were severe-to-extreme storms. On an ordinary Kp 5 night, Toronto’s sky shows nothing to the eye, while a phone on night mode at a dark lakeshore may catch a glow (<a href="${k.href('/guides/northern-lights-naked-eye-vs-camera/')}">why the camera sees more</a>).</p>` },
    { h: 'When to look, and how to know it is coming', html: `<p>The aurora is there all year, but you need the sun at least 12° below the horizon to see it well. In Toronto that gives about ${dark(43.7, -79.4)[11]} dark hours a night in December and ${dark(43.7, -79.4)[5]} in June; at Moosonee it is ${dark(51.28, -80.64)[11]} and ${dark(51.28, -80.64)[5]}. Destination Ontario names fall, winter and early spring as the best seasons; look in the darkest part of the night, an hour or two after sunset toward midnight and beyond, and prefer nights near new moon.</p><p>For warnings: Space Weather Canada (Natural Resources Canada) rates its polar, auroral and sub-auroral zones as quiet, unsettled, active or stormy for the next 6 and 24 hours, updated every 15 minutes. NOAA posts the <a href="${k.href('/guides/kp-index-forecast/')}">3-day Kp forecast</a> and emails storm watches up to three days ahead (<a href="${k.href('/guides/northern-lights-alerts/')}">which alert to set for each city</a>). None of these checks your cloud; the verdicts above do, and the <a href="${k.href('/app/')}">Aurorama app</a> sends one push when your own spot turns GO. More of the country: <a href="${k.href('/guides/northern-lights-canada/')}">northern lights in Canada</a> and <a href="${k.href('/guides/northern-lights-quebec/')}">in Quebec</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Ontario?', `Yes. The far north (Moosonee, about Kp ${kpTxt(k, kp('moosonee'))}) and the Lake Superior shore (about Kp 3 to 3½) see it on many nights each season. Cottage country needs a minor storm, about Kp 4½ to 5, and Toronto about Kp ${kpTxt(k, tor(k))}.`],
    ['Where is the best place to see the northern lights in Ontario?', 'Moosonee near James Bay, then the north shore of Lake Superior: Quetico, Sleeping Giant, Pukaskwa and Lake Superior Provincial Park. Closer to Toronto, Killarney, Manitoulin Island, the Bruce Peninsula and Torrance Barrens are dark-sky preserves with views north.'],
    ['Can you see the northern lights in Toronto?', `Only during a geomagnetic storm, about Kp ${kpTxt(k, tor(k))} by our model, and much better from outside the city. It happened on 10 and 11 October 2024 and during the May 2024 storm. Torrance Barrens, two hours north, needs about one Kp step less.`],
    ['When is the best time to see the northern lights in Ontario?', 'From late summer to spring, on dark nights near new moon, from about an hour after full darkness to the early hours. Northern Ontario gets very little darkness in June, so the season there is September to April.'],
    ['Will the northern lights be visible in Ontario tonight?', 'The tables at the top of this page answer that for Toronto, Ottawa, Thunder Bay and twelve viewing places, updated every hour from NOAA’s aurora model, the Kp forecast and the cloud forecast.'],
  ],
  sources: [
    ['Destination Ontario: where to see the Northern Lights in Ontario', 'https://www.destinationontario.com/en-ca/articles/where-to-see-the-northern-lights-in-ontario'],
    ['Destination Ontario: best places for stargazing in Ontario', 'https://www.destinationontario.com/en-ca/articles/best-places-for-stargazing-ontario'],
    ['Parks Canada: Dark-Sky Preserves (Point Pelee, Bruce Peninsula, Fathom Five)', 'https://parks.canada.ca/voyage-travel/experiences/ciel-sky.aspx'],
    ['NOAA SWPC: space weather scales (storm days per cycle)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['Space Weather Canada: geomagnetic forecast by zone', 'https://spaceweather.gc.ca/forecast-prevision/short-court/zone-en.php'],
    ['CTV News Kitchener: Northern Lights in southern Ontario, 11 October 2024', 'https://ctvnews.ca/kitchener/article/northern-lights-put-on-another-dazzling-display-in-southern-ontario'],
    ['Mount Royal University: the year of the aurora (2024)', 'https://www.mtroyal.ca/AboutMountRoyal/MediaRoom/Stories/2024/12/the-year-of-the-aurora.htm'],
    ['NASA: the Sun has reached its solar maximum period (2024)', 'https://science.nasa.gov/science-research/heliophysics/nasa-noaa-sun-reaches-maximum-phase-in-11-year-solar-cycle/'],
  ],
  related: ['northern-lights-canada', 'northern-lights-quebec', 'northern-lights-michigan'],
};
