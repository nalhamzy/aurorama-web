// Target: "northern lights bc" + "northern lights british columbia" (no Keyword Planner band yet: main session to
// measure). Live-data page (verdicts + Kp per viewing place), so allowed without a 1K band under keyword-map.md's
// rule. Written 2026-12-15.
// SERP 2026-12-15 (web search): Supernatural BC (Destination BC), wherever family, rove.me, Vancouver Is Awesome,
// BC Living, Narcity, BC Magazine. Lists of places along the Alaska Highway and Highway 16; none says how strong a
// storm each place needs, that Fort Nelson and Liard sit under the oval's edge while Vancouver needs a G1 storm, or
// that the far north has no real darkness from May to July. Ours: Kp per place, dark hours, tonight's Vancouver verdict.
import { makeSpots, stateLive, kpTxt, kpAt } from '../state-guide.mjs';
import { kpOdds, darkHoursByMonth } from '../geo.mjs';

const BC = (c) => c.slug === 'vancouver-canada';
const SPOTS = makeSpots([
  ['liard', 'Liard River Hot Springs', 59.42, -126.1, 'Alaska Highway; Supernatural BC calls it a bucket-list stop.'],
  ['muncho', 'Muncho Lake Provincial Park', 58.93, -125.77, 'Alaska Highway lake; Northern Rockies Lodge is on its shore.'],
  ['nelson', 'Fort Nelson', 58.81, -122.7, 'The main town on the northern Alaska Highway.'],
  ['dawson', 'Dawson Creek (Mile 0)', 55.76, -120.24, 'Start of the Alaska Highway, Peace River Country.'],
  ['smithers', 'Smithers', 54.78, -127.17, 'Dry, cold valley east of the Coast Range; direct flights from Vancouver.'],
  ['pg', 'Prince George', 53.92, -122.75, 'BC’s geographic centre; dark spots just outside town.'],
  ['cariboo', 'Williams Lake (Cariboo)', 52.14, -122.14, 'Cariboo and Chilcotin: wide skies, little light pollution.'],
  ['okanagan', 'Vernon (north Okanagan)', 50.27, -119.27, 'Supernatural BC: an occasional spectacular show, not often.'],
  ['victoria', 'Victoria (Vancouver Island)', 48.43, -123.37, 'South end of the island, looking north over the Strait.'],
]);
const kp = (key) => SPOTS.find((s) => s.key === key).kp;
const van = (k) => k.by(BC)[0]?.kpNeeded ?? kpAt(49.3, -123.1);
const dark = (lat, lon) => darkHoursByMonth({ lat, lon });
const MUNCHO = [58.93, -125.77];
const noDark = () => dark(...MUNCHO).map((h, i) => (h === 0 ? i : -1)).filter((i) => i >= 0);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default {
  slug: 'northern-lights-bc',
  published: '2026-12-15',
  nav: 'Northern lights in BC',
  dek: 'Tonight’s verdict for Vancouver and the Kp every BC viewing place needs, from Liard River Hot Springs to Victoria, with dark hours by season.',
  title: 'Northern Lights BC: Tonight’s Forecast & Where to Go',
  description: 'Northern lights in BC tonight: live verdict for Vancouver, the Kp each place needs from the Alaska Highway to Victoria, and when the north is dark enough.',
  h1: 'Northern lights in BC: tonight and where to go',
  lede: 'The northern lights in BC (British Columbia) split the province in two. Along the Alaska Highway, from Fort Nelson to Liard River Hot Springs, the edge of the auroral oval is close on an ordinary night, so a clear, dark sky is all you need. Prince George and Smithers need about Kp 2½, the Okanagan about Kp 4, and Vancouver about Kp 5, a geomagnetic storm. Below is tonight’s verdict for Vancouver, updated every hour, and the Kp each BC viewing place needs.',
  cities: BC,
  live: (k) => stateLive(k, { state: 'BC', inState: BC, spots: SPOTS, dark: true }),
  sections: (k) => [
    { h: 'How strong a storm each part of BC needs', html: `<p>By our model, which works from each place’s geomagnetic latitude, British Columbia falls into four bands:</p><ul><li><b>The far north-east</b> (Fort Nelson, Muncho Lake, Liard River): no storm at all. The oval’s edge reaches these places on most clear, dark nights, so the cloud and the season decide it.</li><li><b>Peace River and the north-central interior</b> (Dawson Creek about Kp ${kpTxt(k, kp('dawson'))}, Prince George and Smithers about Kp ${kpTxt(k, kp('pg'))}): ordinary activity, many nights each season from a dark spot.</li><li><b>The southern interior</b> (Cariboo about Kp ${kpTxt(k, kp('cariboo'))}, north Okanagan about Kp ${kpTxt(k, kp('okanagan'))}): still no storm needed, but a livelier night, so a few nights a month in winter.</li><li><b>The south coast</b> (<a href="${k.href('/northern-lights/vancouver-canada/')}">Vancouver</a> about Kp ${kpTxt(k, van(k))}, Victoria about Kp ${kpTxt(k, kp('victoria'))}): a ${kpOdds(van(k)).band} storm or more, which by NOAA’s count comes round ${kpOdds(van(k)).short.replace(/^G\d storms: /, '')} for Vancouver’s level, and fewer for Victoria’s.</li></ul><p>Supernatural BC says the same in words: Vancouver Island residents and “even lucky Vancouverites” have seen “a soft green glow on the horizon”. When a big storm comes, it is much more: on 11 May 2024 Global News ran a gallery headed “Northern lights paint brilliant display over B.C.” after the G5 storm of 10 May.</p>` },
    { h: 'The Alaska Highway: BC’s aurora country', html: `<p>Supernatural BC (Destination BC) sends aurora hunters up the Alaska Highway, from Mile 0 at Dawson Creek to Liard River Hot Springs. Its picks:</p><ul><li><b>Dawson Creek</b>, in the Peace River Country, with wide-open skies; a base camp for the drive north.</li><li><b>Muncho Lake Provincial Park</b>, where Northern Rockies Lodge sits on the shore and the lights can reflect in the lake.</li><li><b>Liard River Hot Springs</b>, where, Supernatural BC says, some visitors have watched the northern lights for hours and even seen a rare red aurora.</li></ul><p>Supernatural BC says visitors report sightings at Muncho Lake year round. Our sun model is stricter: on the 15th of ${noDark().map((i) => MONTHS[i]).join(', ').replace(/, ([^,]*)$/, ' and $1')} the sun there never sinks 12° below the horizon, so only a bright display shows through the twilight. From mid-August the nights come back fast: ${dark(...MUNCHO)[7]} dark hours on 15 August, ${dark(...MUNCHO)[8]} on 15 September and ${dark(...MUNCHO)[11]} on 15 December. Winter driving here is long and remote; check DriveBC before you go.</p>` },
    { h: 'Prince George, Smithers and the interior', html: `<p>Highway 16 crosses the middle of the province at about Kp ${kpTxt(k, kp('pg'))}. Supernatural BC suggests dark spots just outside <b>Prince George</b>, such as a viewing platform on the Salmon River, Teapot Mountain and the Prince George Astronomical Society observatory, and recommends <b>Smithers</b> for its dry, cold climate east of the Coast Range, which gives more clear nights. Further south, the <b>Cariboo and Chilcotin</b> offer clear skies with little light pollution, and communities north of Okanagan Lake “occasionally” see a show. If you live in the interior, it is worth checking the forecast on any clear winter night, not just storm nights.</p>` },
    { h: 'When to look, and how to know it is coming', html: `<p>Supernatural BC puts the best season at December to March, with cold, clear nights and the most hours of darkness, and says that around midnight is showtime. In Vancouver the dark hours run from ${dark(49.27, -123.12)[11]} a night in December to ${dark(49.27, -123.12)[5]} in June; in the far north from ${dark(...MUNCHO)[11]} to none. Pick nights near new moon and a place with a low, open view north: from the south coast the aurora sits low on the horizon, so the North Shore mountains can hide a faint display from much of Vancouver; a beach or a ferry deck with a low view north does better.</p><p>NOAA’s <a href="${k.href('/guides/kp-index-forecast/')}">3-day Kp forecast</a> and storm watches give the first warning (<a href="${k.href('/guides/northern-lights-alerts/')}">which alert to set for your city</a>). They do not know about BC’s winter cloud; the verdict above does, and the <a href="${k.href('/app/')}">Aurorama app</a> sends one push when your own spot turns GO. Across the border: <a href="${k.href('/guides/northern-lights-washington/')}">northern lights in Washington State</a>; further north: <a href="${k.href('/guides/northern-lights-whitehorse/')}">Whitehorse and the Yukon</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in BC?', `Yes. In the far north-east, around Fort Nelson, Muncho Lake and Liard River, the aurora shows on most clear, dark nights. Prince George needs about Kp ${kpTxt(k, kp('pg'))} and Vancouver about Kp ${kpTxt(k, van(k))}, a geomagnetic storm.`],
    ['Where is the best place to see the northern lights in BC?', 'The Alaska Highway in the north-east: Fort Nelson, Muncho Lake Provincial Park and Liard River Hot Springs. Closer to the south, Prince George, Smithers and the Cariboo need only ordinary activity.'],
    ['Can you see the northern lights in Vancouver?', `Only during a geomagnetic storm, about Kp ${kpTxt(k, van(k))} by our model, and best from a dark beach with a low view north. It happened during the G5 storm of 10 to 11 May 2024.`],
    ['When is the best time to see the northern lights in BC?', 'December to March, around midnight, per Supernatural BC. In the far north there is little or no real darkness from mid-May to late July, so the season there runs from mid-August to April.'],
    ['Will the northern lights be visible in BC tonight?', 'The tables at the top of this page answer that for Vancouver and nine viewing places, updated every hour from NOAA’s aurora model, the Kp forecast and the cloud forecast.'],
  ],
  sources: [
    ['Supernatural BC (Destination BC): best places in BC to see the northern lights', 'https://www.supernaturalbc.com/stories/best-places-in-bc-to-see-the-northern-lights/'],
    ['Global News: Northern lights paint brilliant display over B.C., 11 May 2024', 'https://globalnews.ca/news/10490018/northern-lights-aurora-borealis-bc/'],
    ['NOAA SWPC: space weather scales (storm days per cycle)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['Space Weather Canada: geomagnetic forecast by zone', 'https://spaceweather.gc.ca/forecast-prevision/short-court/zone-en.php'],
    ['DriveBC: road conditions', 'https://www.drivebc.ca/'],
  ],
  related: ['northern-lights-canada', 'northern-lights-whitehorse', 'northern-lights-washington'],
};
