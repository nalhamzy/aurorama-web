// Target: "aurora australis tasmania" (Keyword Planner all locations 1K–10K, low; "southern lights tasmania" and
// "northern lights tasmania" 1K–10K each; KP pull 2026-12-12). The Australia guide now links here for Tasmania.
// SERP 2026-12-12 (gl=au): AI Overview; Facebook group, Discover Tasmania, AuroraMe (Hobart), BoM SWS, australia.com,
// travel blogs. They list spots, but none gives a Kp per spot, the dark hours by season, or Hobart's cloud record.
// The Australia guide covers the country (mainland spots, city Kp); this page is Tasmania only: nine Tasmanian spots
// with a computed Kp, dark hours in Hobart from the sun model, BoM's Hobart cloud averages, and what each spot needs.
import { geomagneticLatitude, sunAltitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const TAS = (c) => ['hobart-australia', 'launceston-australia'].includes(c.slug);

// Viewing spots, south to north. [key, name, lat, lon, note]
const SPOTS = [
  ['cockle', 'Cockle Creek (Southwest National Park)', -43.58, 146.9, 'Where the road ends, at the gateway to Southwest National Park; two camping areas.'],
  ['bruny', 'Cape Bruny, South Bruny National Park', -43.49, 147.14, 'Southern Ocean views; car ferry from Kettering.'],
  ['southarm', 'South Arm Peninsula (Hope Beach)', -43.04, 147.53, 'South-facing surf beach, the quickest dark coast from Hobart.'],
  ['tessellated', 'Tessellated Pavement, Eaglehawk Neck', -43.03, 147.93, 'Rock-platform foreground on the Tasman Peninsula.'],
  ['kunanyi', 'kunanyi / Mount Wellington summit', -42.896, 147.237, '1,271 m above Hobart; check the road status first.'],
  ['plateau', 'Central Plateau (Great Lake, Miena)', -41.98, 146.72, 'High, cold and far from towns; its own weather.'],
  ['cradle', 'Cradle Mountain', -41.65, 145.95, 'Alpine foregrounds, but often cloudy.'],
  ['fires', 'Bay of Fires (north-east coast)', -41.2, 148.3, 'Look south along the beach; needs a stronger storm.'],
  ['stanley', 'Stanley (north-west coast)', -40.76, 145.3, 'The far north-west; needs a strong storm.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;

// Hours with the sun below -12° (properly dark) over one local day in Hobart, from the city pages' sun model.
function darkHours(y, m, d) {
  const lat = -42.88, lon = 147.33;
  const start = Date.UTC(y, m, d, 12) - Math.round(lon / 15) * HOUR;
  let h = 0;
  for (let q = 0; q < 96; q++) if (sunAltitude(start + q * 15 * 60e3, lat, lon) < -12) h += 0.25;
  return h;
}
const DARK_JUNE = darkHours(2027, 5, 21);
const DARK_DEC = darkHours(2026, 11, 21);

export default {
  slug: 'aurora-australis-tasmania',
  published: '2026-12-12',
  south: true,
  nav: 'Aurora australis in Tasmania',
  dek: 'Tonight’s verdicts for Hobart and Launceston, the Kp each Tasmanian spot needs, and how to beat the cloud.',
  title: 'Aurora Australis Tasmania: Tonight & Best Spots by Kp',
  description: 'Aurora australis in Tasmania tonight: live verdicts for Hobart and Launceston, the Kp each spot from Cockle Creek to Stanley needs, and the BoM alerts.',
  h1: 'Aurora australis in Tasmania: tonight, and the Kp each spot needs',
  lede: 'The aurora australis in Tasmania is seen more often than anywhere else in Australia, because the island is the closest part of the country to the southern auroral oval. It still takes a geomagnetic storm, a clear sky and a dark view to the south. Below are tonight’s verdicts for Hobart and Launceston, updated every hour from NOAA data and the cloud forecast, and the Kp each of nine Tasmanian viewing spots needs.',
  cities: TAS,
  live: (k) => {
    const list = k.by(TAS).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}: enough for ${reach.length} of the ${SPOTS.length} Tasmanian spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, where the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even ${k.esc(SPOTS[0].name)}, the easiest spot in Tasmania, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is unlikely.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Tasmania’s viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed comes from each spot’s geomagnetic latitude, with the same model as our city pages: the Kp at which the aurora should show low on the southern horizon (<a href="${k.href('/about/')}#kp-needed">how it works</a>). "In reach" compares it with NOAA’s highest Kp for the next 24 hours; cloud and moonlight can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How often, and what Kp Tasmania needs', html: `<p>The Australian Antarctic Division puts it plainly: Tasmania is the state where the aurora australis is most commonly seen, because it is closest to the normal position of the oval, and even so the chance of seeing it on any clear night is only about 1 to 2 per cent, rising near solar maximum. By our model the south of the state, from Cockle Creek and South Bruny up to <a href="/southern-lights/hobart-australia/">Hobart</a>, kunanyi and the South Arm Peninsula, needs about <b>Kp ${k.fmtKp(kpOf('cockle'))}</b>; the Central Plateau about <b>Kp ${k.fmtKp(kpOf('plateau'))}</b>; Cradle Mountain and <a href="/southern-lights/launceston-australia/">Launceston</a> about <b>Kp ${k.fmtKp(kpOf('cradle'))}</b>; and the north-east and north-west coasts, such as the Bay of Fires and Stanley, about <b>Kp ${k.fmtKp(kpOf('stanley'))}</b>. Kp 5 is a minor (G1) geomagnetic storm, so the south of the state needs one; the north needs a moderate (G2, Kp 6) storm or stronger. Watch the <a href="/kp-index/">live Kp index</a>.</p>` },
    { h: 'Where to watch in Tasmania', html: `<ul><li><b>Cockle Creek:</b> where the road ends at the gateway to Southwest National Park, about two hours south of Hobart via Huonville and Geeveston; the last stretch after Ida Bay is gravel. Parks and Wildlife Tasmania says a parks pass is needed, and there are two camping areas, so you can wait out a long night instead of driving back in the dark.</li><li><b>South Bruny National Park:</b> a 15-minute car ferry from Kettering, then sealed and unsealed roads to Cape Bruny and its lighthouse, the second oldest in Australia. The park asks drivers to avoid driving in reserves at night where possible because of wildlife, so arrive before dark and drive slowly.</li><li><b>South Arm Peninsula:</b> beaches such as Hope Beach face south across open water and are the fastest dark coast to reach from Hobart when an alert comes in late.</li><li><b>Tessellated Pavement, Eaglehawk Neck:</b> a flat, cracked rock platform that makes a striking foreground; keep well back from the water’s edge in a big swell.</li><li><b>kunanyi / Mount Wellington:</b> the 1,271 m summit puts you above Hobart’s lights. The Wellington Park Management Trust posts road and track updates; check them before driving up the Pinnacle Road, especially in winter.</li><li><b>Central Plateau:</b> the high, empty country around Great Lake and Miena is far from any city glow, but very cold in winter, and cloud there can differ completely from the coast.</li></ul><p>Whatever the spot, what matters is a low, clear horizon to the <b>south</b>. Test a spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'Cloud is the real obstacle', html: `<p>The Bureau of Meteorology’s long-term averages for Hobart (Ellerslie Road, 1893–2010) count about 41 clear days a year and about 172 cloudy days, and more cloudy days than clear ones in every month. Those counts come from 9 am and 3 pm observations, not from the night sky, but they make the point: in Tasmania, being able to move matters as much as the Kp. Most weather reaches Tasmania from the west, so on the same night the east and south-east coasts are often clearer than the west coast and the highlands. The verdicts above check the local cloud forecast for Hobart and Launceston; on a storm night compare them, and the <a href="/app/">Aurorama app</a> can alert you when your own spot turns GO.</p>` },
    { h: 'When to look', html: `<p>The aurora australis can come in any month, but the long winter nights give it far more time. By the same sun model as our city pages, Hobart has about ${DARK_JUNE.toFixed(0)} hours of properly dark sky (sun more than 12° below the horizon) around the June solstice, and about ${DARK_DEC.toFixed(0)} around the December solstice: summer is possible, just short. The Australian Antarctic Division notes that displays are more frequent near the equinoxes in late March and September, and that the most dramatic come when the aurora is overhead around midnight, which from Tasmania means a big storm. Avoid nights near full moon for faint displays. Our <a href="/guides/best-time-to-see-the-northern-lights/">best time guide</a> explains the cycle.</p>` },
    { h: 'Alerts: the Bureau of Meteorology and beyond', html: `<p>The Bureau of Meteorology’s Space Weather Services issue three aurora products: <b>Aurora Outlooks</b> 3 to 7 days ahead when a large active solar region is turning toward Earth, <b>Aurora Watches</b> up to 48 hours ahead after a significant CME or a geo-effective coronal hole, and <b>Aurora Alerts</b> while activity favourable for aurora is under way. You can subscribe to all three by email. None of them looks at the cloud over your spot. For the mainland, see <a href="/guides/northern-lights-australia/">southern lights in Australia</a>; for New Zealand and the rest of the southern hemisphere, the <a href="/guides/southern-lights-aurora-australis/">southern lights guide</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the aurora australis in Tasmania tonight?', 'The tables at the top of this page answer that, updated every hour: live verdicts for Hobart and Launceston from NOAA’s aurora model and the cloud forecast, and the Kp each Tasmanian spot needs compared with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place to see the aurora australis in Tasmania?', 'The far south: Cockle Creek, Cape Bruny on South Bruny Island, and south-facing beaches on the South Arm Peninsula. kunanyi / Mount Wellington gets you above Hobart’s lights when the summit road is open.'],
    ['What Kp do you need to see the aurora in Tasmania?', `By our model about Kp ${k.fmtKp(kpOf('cockle'))} from the far south up to Hobart, Kp ${k.fmtKp(kpOf('plateau'))} on the Central Plateau, Kp ${k.fmtKp(kpOf('cradle'))} at Cradle Mountain and Launceston, and Kp ${k.fmtKp(kpOf('stanley'))} on the north-east and north-west coasts.`],
    ['How often can you see the southern lights in Tasmania?', 'Not often. The Australian Antarctic Division estimates about a 1 to 2 per cent chance on any clear night, higher near solar maximum and around the March and September equinoxes.'],
    ['Is 2026 a good year to see the aurora australis in Tasmania?', 'Still a good one, though past the peak. The Royal Observatory of Belgium’s sunspot centre puts the peak of solar cycle 25 in October 2024, and the years just after a peak still bring strong storms: on 11 November 2025 a severe (G4) storm took the northern lights as far south as Utah and Pennsylvania, according to the USGS. The Australian Antarctic Division notes that aurora in Tasmania is more common around solar maximum. You still need a storm on the night, a clear sky and a dark view south.'],
    ['How do I get aurora alerts in Tasmania?', 'Subscribe to the Bureau of Meteorology’s Space Weather Services emails for Aurora Outlooks, Watches and Alerts, and use a forecast that checks the local cloud, because an alert says nothing about whether your sky is clear.'],
  ],
  sources: [
    ['Australian Antarctic Division: aurora', 'https://www.antarctica.gov.au/about-antarctica/ice-and-atmosphere/atmosphere/from-the-ground-to-space/aurora/'],
    ['Bureau of Meteorology: Space Weather Services, aurora', 'https://www.sws.bom.gov.au/Aurora'],
    ['Bureau of Meteorology: climate statistics, Hobart (Ellerslie Road)', 'https://www.bom.gov.au/climate/averages/tables/cw_094029.shtml'],
    ['Parks and Wildlife Tasmania: South Bruny National Park', 'https://parks.tas.gov.au/explore-our-parks/south-bruny-national-park'],
    ['Parks and Wildlife Tasmania: Cockle Creek', 'https://parks.tas.gov.au/explore-our-parks/southwest-national-park/cockle-creek'],
    ['SIDC, Royal Observatory of Belgium: solar cycle 25 reached its maximum in October 2024', 'https://sidc.be/article/solar-cycle-25-reached-its-maximum-october-2024'],
    ['USGS: severe magnetic storm, 11 November 2025', 'https://www.usgs.gov/programs/geomagnetism/science/severe-magnetic-storm-november-11-2025'],
    ['Wellington Park Management Trust (kunanyi / Mount Wellington)', 'https://www.wellingtonpark.org.au/'],
  ],
  related: ['northern-lights-australia', 'southern-lights-aurora-australis', 'aurora-australis-new-zealand'],
};
