// Target: "northern lights whitehorse" / "whitehorse northern lights" (Keyword Planner worldwide 1K–10K),
// pulled 2026-12-11. SERP 2026-12-11: Travel Yukon, Destination Canada, National Geographic, tour operators.
// They name spots but give no live verdict, no distances and nothing on how Dawson City compares. Ours adds the
// hourly verdict, a computed Kp and straight-line distance for each spot, and the Yukon winter-safety basics.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor, kpOdds, km } from '../geo.mjs';

const HOUR = 3600e3;
const WHITEHORSE = (c) => c.slug === 'whitehorse-canada';
const HOME = { lat: 60.72, lon: -135.05 };

// Viewing spots named by Travel Yukon, nearest first. [key, name, lat, lon, note]
const SPOTS = [
  ['schwatka', 'Schwatka Lake', 60.68, -135.03, 'Calm lakeside viewing at the edge of the city.'],
  ['grey', 'Grey Mountain road', 60.7, -134.97, 'Higher ground above the city lights after a short drive.'],
  ['chadburn', 'Chadburn Lake', 60.65, -134.95, 'Quiet lake south-east of downtown.'],
  ['sima', 'Mount Sima', 60.6, -134.99, 'Low light pollution, close to town.'],
  ['fish', 'Fish Lake', 60.69, -135.3, 'Lake in the hills west of the city.'],
  ['eclipse', 'Eclipse Nordic Hot Springs', 60.88, -135.36, 'Watch from a hot pool just outside Whitehorse.'],
  ['carcross', 'Carcross Desert and Bennett Lake', 60.17, -134.71, 'Open sky; Bennett Lake gives an unobstructed view north.'],
  ['kathleen', 'Kathleen Lake, Kluane National Park', 60.59, -137.21, 'Mountain lake near Haines Junction, almost no artificial light.'],
  ['dawson', 'Midnight Dome, Dawson City', 64.05, -139.4, 'Lookout above the Klondike town, deep under the oval.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, dist: km(HOME, { lat, lon }), kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const distOf = (key) => Math.round(SPOTS.find((s) => s.key === key).dist / 10) * 10;
const whKp = (k) => k.by(WHITEHORSE)[0]?.kpNeeded ?? kpOf('schwatka');
const kpCell = (k, kp) => (kp <= 0 ? '0 <span class="small muted">(any dark night)</span>' : k.fmtKp(kp));

export default {
  slug: 'northern-lights-whitehorse',
  published: '2026-12-10',
  nav: 'Northern lights in Whitehorse',
  dek: 'Tonight’s verdict for Whitehorse, the viewing spots around town with distances, Dawson City and Kluane, and how to handle Yukon cold.',
  title: 'Northern Lights Whitehorse: Tonight’s Forecast & Spots',
  description: 'Northern lights in Whitehorse tonight: an hourly verdict, the best spots near town with distances, Dawson City and Kluane, the season, and cold safety.',
  h1: 'Northern lights in Whitehorse, Yukon: tonight and where to go',
  lede: 'The northern lights in Whitehorse show on most clear, dark nights from late August to April, because the Yukon’s capital sits at the southern edge of the auroral oval. You do not need a storm here; you need a clear sky, a dark spot outside town and warm clothes. Below is tonight’s verdict, updated every hour from NOAA data and the cloud forecast, and the viewing spots Travel Yukon names, with how far each is from downtown.',
  cities: WHITEHORSE,
  live: (k) => {
    const list = k.by(WHITEHORSE);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const v = k.results.get('whitehorse-canada')?.tonight.verdict;
    const summary = v && v !== 'no'
      ? `Whitehorse is on ${v === 'go' ? 'GO' : 'MAYBE'} tonight. The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}; ${peak >= 4 ? 'that is active enough to bring the aurora high overhead.' : 'at the oval’s edge even that can bring aurora into the northern sky.'}`
      : `Whitehorse is not on GO or MAYBE tonight, which here usually means cloud, daylight or a bright moon rather than a quiet sun. The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${Math.round(s.dist)} km</td><td class="num">${kpCell(k, s.kp)}</td><td>${k.esc(kpOdds(s.kp).short)}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Viewing spots around Whitehorse and beyond</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">From downtown</th><th class="num">Kp needed</th><th>How often, on clear dark nights</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Distances are straight-line from downtown Whitehorse; roads are longer. Kp needed comes from each spot’s geomagnetic latitude, with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); 0 means the spot sits under the auroral oval, so even a quiet night can bring aurora.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'Why Whitehorse is so good for the aurora', html: `<p>Whitehorse is at 60.7° N, but its geomagnetic latitude is about 63°, which puts it right at the southern edge of the auroral oval. By our model it needs a Kp of ${kpCell(k, whKp(k))}: on quiet nights the aurora tends to sit in the northern sky, and as activity rises it moves overhead and then to the south. Dawson City, ${distOf('dawson')} km north-west in a straight line, is deeper inside the oval and sees it overhead more often. Travel Yukon gives late August to early April as the viewing season and 10 pm to 3 am as the best hours. See the <a href="/northern-lights/whitehorse-canada/">Whitehorse hourly forecast</a> for the night-by-night detail, and the <a href="/guides/northern-lights-canada/">Canada guide</a> for the rest of the country.</p>` },
    { h: 'Where to watch near Whitehorse', html: `<p>You do not have to go far to escape the city glow. Travel Yukon names <b>Schwatka Lake</b> for calm waterside views, <b>Grey Mountain</b> for higher ground after a short drive, <b>Chadburn Lake</b>, <b>Mount Sima</b> and <b>Fish Lake</b>, all within about ${distOf('fish')} km of downtown, and <b>Eclipse Nordic Hot Springs</b>, where you can watch from the pool. Further out:</p><ul><li><b>Carcross</b>, about ${distOf('carcross')} km south: the snow-covered Carcross Desert has open sky, and Bennett Lake an unobstructed view north.</li><li><b>Kluane National Park</b>, about ${distOf('kathleen')} km west near Haines Junction: Kathleen Lake sits among the mountains with almost no artificial light.</li><li><b>Dawson City</b>: the Midnight Dome lookout above town, or a soak at the Yukon Spa.</li></ul><p>Without a car, an evening tour is the simpler choice: operators pick up from downtown hotels and drive to private sites with heated tents or yurts. Travel Yukon suggests at least three nights to give the weather a chance. We do not repeat tours and lodges here; the <a href="/trips/yellowknife/">Yellowknife trip guide</a> covers the same kind of trip in the Northwest Territories, for comparison.</p>` },
    { h: 'Autumn or winter?', html: `<p><b>Mid-August to mid-October</b> brings milder nights, autumn colour and lakes that are not yet frozen, which can reflect the aurora. <b>Mid-October to early April</b> is the main season, with the longest nights and snow on the ground. There is no single best month: clear skies decide most nights. From late April to mid-August the nights are too bright. On any night, the days around new moon give the darkest sky, and a phone on night mode pointed north will show colour before your eyes do. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure.</p>` },
    { h: 'Cold and road safety', html: `<p>Yukon winter nights can be bitterly cold, and on an aurora night you will be standing still for hours. The Government of Yukon’s travel safety booklet advises:</p><ul><li>Check road conditions at 511yukon.ca or by calling 511 before you drive, and keep an emergency kit in the car.</li><li>Use winter tires (marked with a mountain and snowflake; ask the rental company), clear all snow off the car, and do not use cruise control.</li><li>There is no cell service outside communities: make a trip plan, tell someone where you are going, and carry a personal locator beacon or another way to call for help if you go beyond town.</li><li>Carry extra layers in the car even on a mild day; temperatures change a lot between day and night and from place to place. Refuel often, since fuel may not be available at your next stop.</li><li>Slow down for wildlife near the road, hard to see at night.</li></ul><p>Dress in layers with insulated boots, mittens and a hat, bring a thermos, and keep spare camera batteries warm in an inside pocket.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Whitehorse?', `Yes, on most clear, dark nights from late August to early April. Whitehorse sits at the southern edge of the auroral oval, so by our model it needs a Kp of ${kpCell(k, whKp(k)).replace(/<[^>]+>/g, '')}: no geomagnetic storm is needed.`],
    ['Where is the best place to see the northern lights near Whitehorse?', 'Travel Yukon names Schwatka Lake, Grey Mountain, Chadburn Lake, Mount Sima and Fish Lake, all a short drive from downtown, plus Eclipse Nordic Hot Springs. Further out, Carcross, Kathleen Lake in Kluane National Park and the Midnight Dome in Dawson City are darker still.'],
    ['What is the best month to see the northern lights in Whitehorse?', 'There is no single best month. Late August to mid-October gives milder nights and lake reflections; mid-October to early April gives the longest nights. Clear skies matter more than the month.'],
    ['Is Whitehorse or Yellowknife better for the northern lights?', 'Both sit at or under the auroral oval and see the aurora on most clear, dark nights. Yellowknife is a little deeper inside the oval and flatter; Whitehorse has mountains and lakes for photos and is easier to combine with Kluane and Dawson City. Compare tonight’s verdicts on both city pages.'],
    ['Will the northern lights be visible in Whitehorse tonight?', 'The verdict at the top answers that, updated every hour from NOAA’s aurora model and the cloud forecast. In Whitehorse the aurora is present on most dark nights, so cloud and moonlight usually decide it.'],
  ],
  sources: [
    ['Travel Yukon: where to see the northern lights in the Yukon', 'https://www.travelyukon.com/en/get-inspired/where-see-northern-lights-yukon'],
    ['Travel Yukon: northern lights season and viewing', 'https://www.travelyukon.com/en/trade/northern-lights'],
    ['Government of Yukon: Travel the Yukon safely (PDF)', 'https://www.travelyukon.com/sites/default/files/2026-05/YG-Tourism-Travel-the-Yukon-Safely-Booklet-EN.pdf'],
    ['511 Yukon: road conditions', 'https://511yukon.ca/'],
    ['Space Weather Canada: zonal review and forecast', 'https://spaceweather.gc.ca/forecast-prevision/short-court/zone-en.php'],
  ],
  related: ['northern-lights-canada', 'northern-lights-bc', 'northern-lights-alaska'],
};
