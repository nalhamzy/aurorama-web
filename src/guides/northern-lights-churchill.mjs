// Target: "northern lights churchill" / "churchill manitoba northern lights" (Keyword Planner worldwide 1K–10K),
// pulled 2026-12-11. SERP 2026-12-11: Travel Manitoba, Destination Canada, tour operators (Natural Habitat,
// Frontiers North), Road Scholar, Expedia. None gives a live verdict or compares Churchill with the rest of
// Manitoba; few spell out the polar bear rules for walking out at night. Ours does both, with computed Kp.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor, kpOdds, km } from '../geo.mjs';

const HOUR = 3600e3;
const MB = ['churchill-canada', 'winnipeg-canada'];
const CHURCHILL = (c) => MB.includes(c.slug);
const HOME = { lat: 58.77, lon: -94.17 };

// Manitoba places from Hudson Bay south, to show how much easier the aurora is in Churchill. [key, name, lat, lon, note]
const SPOTS = [
  ['cnsc', 'Churchill Northern Studies Centre', 58.73, -93.82, 'Research station outside town with an aurora dome and viewing deck.'],
  ['town', 'Churchill townsite', 58.77, -94.17, 'On Hudson Bay at the mouth of the Churchill River.'],
  ['gillam', 'Gillam', 56.35, -94.7, 'On the rail line south of Churchill.'],
  ['thompson', 'Thompson', 55.74, -97.86, 'Where the drive north ends and the train to Churchill continues.'],
  ['flinflon', 'Flin Flon', 54.77, -101.88, 'Mining town on the Saskatchewan border.'],
  ['gimli', 'Gimli (Lake Winnipeg)', 50.63, -96.99, 'Lake shore north of Winnipeg, a dark northern view over water.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, lat, lon, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const city = (k, slug) => k.by((c) => c.slug === slug)[0]?.kpNeeded;
const kpCell = (k, kp) => (kp <= 0 ? '0 <span class="small muted">(any dark night)</span>' : k.fmtKp(kp));
const WPG_KM = Math.round(km(HOME, { lat: 49.9, lon: -97.14 }) / 10) * 10;

export default {
  slug: 'northern-lights-churchill',
  published: '2026-12-10',
  nav: 'Northern lights in Churchill',
  dek: 'Tonight’s verdict for Churchill and Winnipeg, why Churchill sits under the oval, the best months, and the polar bear rules for night viewing.',
  title: 'Northern Lights Churchill: Tonight’s Forecast & When to Go',
  description: 'Northern lights in Churchill, Manitoba tonight: live verdict, why the town sits under the auroral oval, the best months, and polar bear safety at night.',
  h1: 'Northern lights in Churchill, Manitoba: tonight and when to go',
  lede: 'The northern lights in Churchill, Manitoba, are about as reliable as anywhere you can reach in Canada: the town on Hudson Bay sits under the auroral oval, so any clear, dark night can bring a display without a geomagnetic storm. What decides your night is the cloud, the moon and, in autumn, the polar bears. Below is tonight’s verdict, updated every hour from NOAA data and the cloud forecast, and how Churchill compares with the rest of Manitoba.',
  cities: CHURCHILL,
  live: (k) => {
    const list = k.by(CHURCHILL).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const ch = k.results.get('churchill-canada')?.tonight.verdict;
    const summary = ch && ch !== 'no'
      ? `Churchill is on ${ch === 'go' ? 'GO' : 'MAYBE'} tonight. The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}; under the oval even a low Kp can bring aurora overhead.`
      : `Churchill is not on GO or MAYBE tonight, which there almost always means cloud, daylight or a bright moon rather than a quiet sun. The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${kpCell(k, s.kp)}</td><td>${k.esc(kpOdds(s.kp).short)}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Churchill against the rest of Manitoba</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Place</th><th class="num">Kp needed</th><th>How often, on clear dark nights</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed comes from each place’s geomagnetic latitude, with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); 0 means the place sits under the auroral oval, so even a quiet night can bring aurora. Cloud, moonlight and town lights still decide what you see.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'Why Churchill sees the aurora so often', html: `<p>Churchill is at 58.8° N on the map, the same as southern Norway, but its geomagnetic latitude is about 67°, because the geomagnetic pole sits over the Canadian Arctic. That puts the town under the auroral oval, the ring where the aurora lives on an ordinary night. By our model it needs a Kp of ${kpCell(k, city(k, 'churchill-canada') ?? kpOf('town'))}, against about ${k.fmtKp(city(k, 'winnipeg-canada') ?? kpOf('gimli'))} for <a href="/northern-lights/winnipeg-canada/">Winnipeg</a>, ${WPG_KM} km to the south. Travel Manitoba says Churchill has over 300 nights of aurora activity a year; the limit is how many of those are dark and clear.</p><p>Being so far inside the oval has one twist: on very active nights the oval swells south past the town, so the brightest band can sit in the southern sky or right overhead. Look all around, not only north. The <a href="/northern-lights/churchill-canada/">Churchill hourly forecast</a> has the night-by-night detail.</p>` },
    { h: 'When to go', html: `<p>Travel Manitoba and the Churchill Northern Studies Centre both name <b>February and March</b> as the best months: long nights, more clear skies, and the polar bears are out on the sea ice. December and January have even longer nights; Travel Manitoba warns that winter temperatures reach about −30 °C before windchill. Travel Manitoba gives <b>September to November</b> as the second best window, when nights are dark again and you can combine aurora with a polar bear trip, but it overlaps the polar bear season (below). From May to July the sky is too bright. On any night, activity is often best between about 10 pm and 2 am; the nights around new moon give the darkest sky.</p>` },
    { h: 'Polar bear safety on aurora nights', html: `<p>Churchill is a town where a polar bear can turn up on the street, and aurora watching means being outside in the dark. Parks Canada’s rules for the area:</p><ul><li><b>October and November</b> have the highest risk of an encounter; <b>December to July</b> the lowest. Bears can still be met at any time of year.</li><li>Never walk in dark or dimly lit areas, and do not walk alone. In autumn, after 10 pm, groups of three or fewer should take a taxi or have a driver.</li><li>Do not walk or bike out of town from September to November. For the shoreline or anywhere beyond town, go with a local operator and follow their instructions.</li><li>Check outside before you leave a building, and stay close to a vehicle or building you can get into.</li><li>Report a bear in or near town to the Polar Bear Alert line, <b>204-675-2327</b> (204-675-BEAR).</li></ul><p>This is the real reason most visitors watch from a heated dome, a lodge or a tundra vehicle rather than a dark beach: it lets you stay out half the night safely.</p>` },
    { h: 'Where to watch', html: `<p>The <b>Churchill Northern Studies Centre</b>, a non-profit research station about 23 km outside town, runs a six-day Winter Skies learning vacation in February and March (5–10 March 2027 is listed at $3,200 CAD, including meals, rooms and local transport). It has an indoor aurora dome and an outdoor viewing platform, and switches off its building lights when the aurora appears. Tour operators in town run heated domes, yurts and lounges outside town. If you cannot travel, the Centre streams a live aurora camera on Explore.org; our <a href="/guides/aurora-webcams/">aurora webcams guide</a> lists it with other live skies.</p>` },
    { h: 'Getting there', html: `<p>There are no roads to Churchill. Calm Air flies from Winnipeg in about two hours. VIA Rail’s train from Winnipeg takes about 48 hours, leaving Winnipeg on Sundays and Tuesdays; you can also drive to Thompson, about eight hours north of Winnipeg, and take the train from there, about 16 hours. Check current schedules with VIA Rail before you plan. For a road-accessible place under the oval, compare <a href="/trips/yellowknife/">Yellowknife</a>. Use our <a href="/camera-settings/">camera settings calculator</a> for the exposure, and pack hand warmers for camera batteries.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Churchill?', `Yes, on most clear, dark nights from about September to April. Churchill sits under the auroral oval, so by our model it needs a Kp of ${kpCell(k, city(k, 'churchill-canada') ?? kpOf('town')).replace(/<[^>]+>/g, '')}: no geomagnetic storm is required.`],
    ['What is the best month to see the northern lights in Churchill?', 'February and March, according to Travel Manitoba and the Churchill Northern Studies Centre: long, often clear nights, and the polar bears are out on the sea ice. Late August to November also works but overlaps the bear season.'],
    ['Is it safe to watch the northern lights in Churchill?', 'Yes, if you follow the polar bear rules: never walk alone or in dark areas, take a taxi after 10 pm in autumn, do not leave town on foot from September to November, and watch from a lodge, dome or tour vehicle. Report bears in town to 204-675-2327.'],
    ['How do you get to Churchill for the northern lights?', 'By plane or train only: Calm Air flies from Winnipeg in about two hours, and VIA Rail’s train from Winnipeg takes about two days. There is no road.'],
    ['Will the northern lights be visible in Churchill tonight?', 'The verdict at the top answers that, updated every hour from NOAA’s aurora model and the cloud forecast. In Churchill the aurora is present on most dark nights, so cloud and moonlight usually decide it.'],
  ],
  sources: [
    ['Travel Manitoba: northern lights in Churchill', 'https://www.travelmanitoba.com/blog/where-when-and-how-to-see-northern-lights-in-churchill-manitoba/'],
    ['Churchill Northern Studies Centre: Winter Skies learning vacation', 'https://churchillscience.ca/visit/learning-vacations/winter-skies/'],
    ['Parks Canada: avoiding polar bear encounters in Churchill', 'https://parks.canada.ca/lhn-nhs/mb/prince/securite-safety/ours-bear/ours-bear1'],
    ['Parks Canada: Polar Bear Alert Program', 'https://parks.canada.ca/lhn-nhs/mb/prince/securite-safety/ours-bear/ours-bear4'],
    ['Travel Manitoba: getting to Churchill', 'https://www.travelmanitoba.com/churchill/plan/getting-there/'],
  ],
  related: ['northern-lights-canada', 'aurora-webcams', 'auroral-oval'],
};
