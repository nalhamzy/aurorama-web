// Target: "northern lights alberta" (no Keyword Planner band yet: main session to measure). Live-data page (verdicts
// + Kp per dark-sky place), so allowed without a 1K band under keyword-map.md's rule. Written 2026-12-15.
// Must not compete with northern-lights-banff (Banff/Jasper lakes): this page is the province, prairies and north,
// and links there for the mountain spots.
// SERP 2026-12-15 (web search): Travel Alberta, Destination Canada, thebanffblog, Visit Calgary, Narcity, Daily Hive,
// rove.me. Lists of places; none gives a Kp per place, says that Edmonton needs no storm at all, or shows that the
// north never gets dark in June. Ours: Kp per place from the site's model, dark hours, and tonight's verdicts.
import { makeSpots, stateLive, kpTxt, kpAt } from '../state-guide.mjs';
import { darkHoursByMonth } from '../geo.mjs';

const SLUGS = ['edmonton-canada', 'calgary-canada', 'banff-canada'];
const AB = (c) => SLUGS.includes(c.slug);
const SPOTS = makeSpots([
  ['wood', 'Wood Buffalo National Park (Pine Lake)', 59.55, -112.25, 'The world’s largest Dark Sky Preserve, on the NWT border.'],
  ['fmm', 'Fort McMurray', 56.73, -111.38, 'Aurora Borealis Indigenous Village is about 120 km north-west (Travel Alberta).'],
  ['laclabiche', 'Sir Winston Churchill Provincial Park, Lac La Biche', 54.83, -111.98, 'An island park about 220 km north-east of Edmonton.'],
  ['beaver', 'Beaver Hills (Elk Island National Park)', 53.6, -112.87, 'Dark Sky Preserve about 43 km east of Edmonton.'],
  ['jasper', 'Jasper National Park (town)', 52.87, -118.08, 'Dark Sky Preserve; Dark Sky Festival every October.'],
  ['cross', 'Ann and Sandy Cross Conservation Area', 50.89, -114.2, 'RASC Nocturnal Preserve about 36 km south-west of Calgary.'],
  ['cypress', 'Cypress Hills Interprovincial Park (Elkwater)', 49.66, -110.3, 'Alberta’s first Dark Sky Preserve, shared with Saskatchewan.'],
  ['waterton', 'Waterton Lakes National Park', 49.05, -113.91, 'Part of Waterton-Glacier International Dark Sky Park.'],
]);
const kp = (key) => SPOTS.find((s) => s.key === key).kp;
const city = (k, slug, lat, lon) => k.by((c) => c.slug === slug)[0]?.kpNeeded ?? kpAt(lat, lon);
const edm = (k) => city(k, 'edmonton-canada', 53.5, -113.5);
const cal = (k) => city(k, 'calgary-canada', 51.0, -114.1);
const dark = (lat, lon) => darkHoursByMonth({ lat, lon });
const under = (k, x) => (x <= 1 ? 'no storm at all' : `about Kp ${kpTxt(k, x)}`);

export default {
  slug: 'northern-lights-alberta',
  published: '2026-12-15',
  nav: 'Northern lights in Alberta',
  dek: 'Tonight’s verdict for Edmonton, Calgary and Banff, the Kp each Alberta dark sky preserve needs, and the months the north never gets dark.',
  title: 'Northern Lights Alberta: Tonight in Edmonton & Calgary',
  description: 'Northern lights in Alberta tonight: live verdict for Edmonton, Calgary and Banff, and the Kp each dark sky preserve needs, from Wood Buffalo to Waterton.',
  h1: 'Northern lights in Alberta: tonight and where to look',
  lede: 'The northern lights in Alberta are common, not rare. The edge of the auroral oval runs across the north of the province, so Wood Buffalo, Fort McMurray and Lac La Biche see it on most clear, dark nights; Edmonton needs only about Kp 1½ and Calgary about Kp 3, which is ordinary activity, not a storm. What stops you is cloud, the moon, city light and the short summer nights. Below is tonight’s verdict for Edmonton, Calgary and Banff, updated every hour, and the Kp each Alberta dark sky place needs.',
  cities: AB,
  live: (k) => stateLive(k, { state: 'Alberta', inState: AB, spots: SPOTS, dark: true }),
  sections: (k) => [
    { h: 'Why Alberta sees it so often', html: `<p>The aurora follows the magnetic pole, not the geographic one, and the magnetic pole sits over the Canadian Arctic, north of Alberta. That moves the whole province “up” in aurora terms. <a href="${k.href('/northern-lights/calgary-canada/')}">Calgary</a>, at 51° N, needs about Kp ${kpTxt(k, cal(k))}; London, at the same latitude, needs about Kp ${kpTxt(k, kpAt(51.51, -0.13))}. Our model splits Alberta into three bands:</p><ul><li><b>The north</b> (Wood Buffalo, Fort McMurray, Lac La Biche): ${under(k, kp('fmm'))}. The oval itself is overhead or close on a quiet night, so the forecast that matters is the cloud.</li><li><b>Edmonton and the parkland</b> (<a href="${k.href('/northern-lights/edmonton-canada/')}">Edmonton</a> about Kp ${kpTxt(k, edm(k))}, Beaver Hills ${kpTxt(k, kp('beaver'))}, Jasper ${kpTxt(k, kp('jasper'))}): low Kp nights are enough from a dark spot with a view north.</li><li><b>Calgary and the south</b> (Calgary ${kpTxt(k, cal(k))}, Ann and Sandy Cross ${kpTxt(k, kp('cross'))}, Cypress Hills ${kpTxt(k, kp('cypress'))}, Waterton ${kpTxt(k, kp('waterton'))}): still ordinary activity, Kp 3 to 4, so a few nights a month in season rather than a few a year.</li></ul><p>Big storms simply put the aurora overhead instead of on the horizon. Mount Royal University in Calgary notes that the May and October 2024 storms were seen across much of North America, “even in large cities with a lot of light pollution”.</p>` },
    { h: 'Where to watch: Alberta’s dark sky places', html: `<p>Travel Alberta counts five designated Dark Sky Preserves in the province and recommends September to March. In the table above, from north to south:</p><ul><li><b>Wood Buffalo National Park</b>, on the border with the Northwest Territories, is the world’s largest Dark Sky Preserve. Andrew Lake Lodge runs night-sky photography workshops in late August and September.</li><li><b>Sir Winston Churchill Provincial Park</b> at Lac La Biche, about 220 km north-east of Edmonton, is Alberta’s only provincial park on an island; Travel Alberta calls it a designated northern lights hot spot.</li><li><b>Beaver Hills</b>, a 43 km drive east of Edmonton, takes in parts of Elk Island National Park and Cooking Lake Blackfoot Provincial Recreation Area: the darkest sky within easy reach of the capital.</li><li><b>Jasper National Park</b> is a Dark Sky Preserve with a ten-day Dark Sky Festival every October; the mountain lakes in Jasper and Banff each have their own Kp in our <a href="${k.href('/guides/northern-lights-banff/')}">Banff and Jasper guide</a>.</li><li><b>Near Calgary:</b> the Ann and Sandy Cross Conservation Area, about 36 km south-west of the city, is a RASC Nocturnal Preserve with guided night walks.</li><li><b>The south:</b> Cypress Hills, Alberta’s first Dark Sky Preserve, spans the Saskatchewan border; Waterton Lakes is part of Waterton-Glacier, the first International Dark Sky Park to span an international border (see <a href="${k.href('/guides/northern-lights-montana/')}">Montana</a> for the US side).</li></ul>` },
    { h: 'The catch: summer nights in the north', html: `<p>Alberta’s north is so far north that in June the sun never sinks 12° below the horizon, and faint aurora is lost in the twilight. By our sun model, on 15 June Wood Buffalo and Fort McMurray get ${dark(59.55, -112.25)[5]} hours of real darkness and Lac La Biche ${dark(54.83, -111.98)[5]}; Edmonton gets ${dark(53.55, -113.49)[5]} and Calgary ${dark(51.05, -114.07)[5]}. By 15 August the north is back to about ${dark(56.73, -111.38)[7]} dark hours, and in December all of Alberta gets 13 or more. So the season in the north runs from late August to mid-April; in Calgary you can look in any month, but May to July nights are short.</p><p>In season, look from about 10 pm to 2 am. The University of Alberta’s AuroraWatch says that around midnight is often a particularly good time. A bright moon washes out weaker displays, so the week either side of new moon is best (<a href="${k.href('/guides/northern-lights-full-moon/')}">aurora and the full moon</a>).</p>` },
    { h: 'Alberta’s own aurora alerts', html: `<p>Alberta has a local alert service. <b>AuroraWatch</b>, run by the University of Alberta, monitors geomagnetic activity in the Edmonton area, publishes the chance of seeing an aurora each day, and sends email alerts; the university’s Folio recommends signing up as the first step. Mount Royal University also points aurora watchers to the <b>Alberta Aurora Chasers</b> group. NOAA adds the <a href="${k.href('/guides/kp-index-forecast/')}">3-day Kp forecast</a> and storm watches.</p><p>All of these measure the magnetic field, not your sky: an alert can come under cloud or in daylight. The verdicts above add the cloud forecast for each city, and the <a href="${k.href('/app/')}">Aurorama app</a> does it for your exact spot and sends one push when it turns GO. More of Canada: <a href="${k.href('/guides/northern-lights-canada/')}">northern lights in Canada</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Alberta?', `Yes, often. The north of the province sees them on most clear, dark nights; Edmonton needs only about Kp ${kpTxt(k, edm(k))} and Calgary about Kp ${kpTxt(k, cal(k))}, which is ordinary activity rather than a storm.`],
    ['Where is the best place to see the northern lights in Alberta?', 'The further north the better: Wood Buffalo National Park, Fort McMurray and Lac La Biche. Near the cities, Beaver Hills and Elk Island east of Edmonton and the Ann and Sandy Cross Conservation Area south-west of Calgary are dark sky places with views north.'],
    ['Can you see the northern lights in Calgary?', `Yes, a few nights a month in season. Calgary needs about Kp ${kpTxt(k, cal(k))} by our model. Get out of the city glow and face north; the verdict at the top of this page says whether tonight is one of those nights.`],
    ['What is the best month to see the northern lights in Alberta?', 'September to March, per Travel Alberta. In the north, June and July are too bright: Fort McMurray gets no real darkness in mid-June. December and January give the longest nights, September and March often milder ones.'],
    ['Is there a northern lights alert for Alberta?', 'Yes. The University of Alberta’s AuroraWatch sends email alerts based on geomagnetic activity near Edmonton. It does not check your cloud; the Aurorama app checks the cloud and darkness at your spot before it alerts you.'],
  ],
  sources: [
    ['Travel Alberta: the best places to see the northern lights in Alberta', 'https://www.travelalberta.com/articles/the-best-places-to-see-the-northern-lights-in-alberta'],
    ['University of Alberta Folio: the science behind the surge in northern lights (AuroraWatch)', 'https://www.ualberta.ca/en/folio/2025/05/the-science-behind-the-surge-in-northern-lights.html'],
    ['Mount Royal University: the year of the aurora (2024)', 'https://www.mtroyal.ca/AboutMountRoyal/MediaRoom/Stories/2024/12/the-year-of-the-aurora.htm'],
    ['Parks Canada: Dark-Sky Preserves (Elk Island, Jasper, Waterton-Glacier, Wood Buffalo)', 'https://parks.canada.ca/voyage-travel/experiences/ciel-sky.aspx'],
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['Space Weather Canada: geomagnetic forecast by zone', 'https://spaceweather.gc.ca/forecast-prevision/short-court/zone-en.php'],
  ],
  related: ['northern-lights-canada', 'northern-lights-banff', 'northern-lights-montana'],
};
