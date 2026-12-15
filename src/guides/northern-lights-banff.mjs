// Target: "northern lights banff" (Keyword Planner worldwide 1K–10K), pulled 2026-12-11.
// SERP 2026-12-11: Banff & Lake Louise Tourism blog, thebanffblog.com, rove.me, hotel blogs. They list the same
// lakes but none says how strong a storm each needs or that Jasper needs less than Banff. Ours computes Kp per
// spot from the site's model and shows live verdicts for Banff and Calgary.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const SLUGS = ['banff-canada', 'calgary-canada'];
const ROCKIES = (c) => SLUGS.includes(c.slug);

// Viewing spots, north to south. [key, name, lat, lon, note]
const SPOTS = [
  ['pyramid', 'Pyramid Island, Jasper', 52.92, -118.1, 'Named by Parks Canada as a Dark-Sky Preserve viewing spot.'],
  ['jasperlake', 'Jasper Lake (Jasper)', 53.08, -118.0, 'Wide valley lake north-east of town; open view north.'],
  ['oldfort', 'Old Fort Point, Jasper', 52.87, -118.06, 'Short drive from Jasper town, above the river.'],
  ['athabasca', 'Toe of the Athabasca Glacier (Icefields Parkway)', 52.21, -117.23, 'Remote and high; winter road conditions vary.'],
  ['bow', 'Bow Lake (Icefields Parkway)', 51.68, -116.45, 'About 30 minutes north of Lake Louise.'],
  ['minnewanka', 'Lake Minnewanka (Banff)', 51.25, -115.5, 'The most popular Banff spot; busy on aurora nights.'],
  ['twojack', 'Two Jack Lake (Banff)', 51.23, -115.49, 'Minutes from town, open shoreline.'],
  ['cascade', 'Cascade Ponds (Banff)', 51.21, -115.53, 'Clear view to the north and ample parking.'],
  ['vermilion', 'Vermilion Lakes (Banff)', 51.18, -115.6, 'Closest to town; lights often rise over Mount Rundle.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const city = (k, slug) => k.by((c) => c.slug === slug)[0]?.kpNeeded;

export default {
  slug: 'northern-lights-banff',
  published: '2026-12-10',
  nav: 'Northern lights in Banff',
  dek: 'Tonight’s verdict for Banff and Calgary, the Kp each lake from Jasper to Vermilion needs, and how to read mountain weather.',
  title: 'Northern Lights Banff: Tonight’s Forecast & Best Lakes',
  description: 'Northern lights in Banff and Jasper tonight: live verdicts for Banff and Calgary, the Kp each lake needs, and why Jasper sees more aurora than Banff.',
  h1: 'Northern lights in Banff and Jasper: tonight and where to look',
  lede: 'You can see the northern lights in Banff a few nights a month in the dark season, and a little more often from Jasper, further north up the Icefields Parkway. The Rockies sit south of the auroral oval, so they need a modest rise in activity rather than a big storm, and the mountains themselves decide a lot: a lake with an open view north beats a deep valley. Below is tonight’s answer, updated every hour from NOAA data and the cloud forecast, and the Kp each lake needs.',
  cities: ROCKIES,
  live: (k) => {
    const list = k.by(ROCKIES).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Rockies spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even ${k.esc(SPOTS[0].name)}, the easiest spot below, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is unlikely in the Rockies unless activity beats the forecast.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at the Rockies’ best viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon. In the mountains a ridge to the north can hide that low glow, so a spot may need a little more. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How often can you see it from Banff and Jasper?', html: `<p>By our model the Kp index (0 to 9) must reach about <b>${k.fmtKp(city(k, 'banff-canada') ?? kpOf('vermilion'))} in <a href="/northern-lights/banff-canada/">Banff</a></b> and at Lake Minnewanka, <b>${k.fmtKp(kpOf('bow'))} at Bow Lake</b>, and <b>${k.fmtKp(kpOf('oldfort'))} around Jasper</b>. None of these is a storm: Kp 5 is where NOAA’s storm scale begins. Kp ${k.fmtKp(kpOf('pyramid'))} to ${k.fmtKp(kpOf('vermilion'))} is ordinary unsettled activity that comes round on many nights each season, which is why Banff sees the aurora far more often than cities at the same latitude in Europe.</p><p>Jasper does better than Banff for two reasons. It is about 250 km further north-west in a straight line, closer to the oval, and it is a Dark-Sky Preserve with strict lighting rules. <a href="/northern-lights/calgary-canada/">Calgary</a> needs about the same Kp as Banff, ${k.fmtKp(city(k, 'calgary-canada') ?? kpOf('vermilion'))}, but its city glow hides faint displays; drive out onto the prairie for a flat northern horizon. The live <a href="/kp-index/">Kp index</a> shows what is happening now.</p>` },
    { h: 'Where to watch in Banff and Lake Louise', html: `<ul><li><b>Vermilion Lakes:</b> the closest spot to town, reachable by car, bike or on foot. The aurora often rises over the Rundle range.</li><li><b>Lake Minnewanka and Two Jack Lake:</b> about ten minutes from town with wide-open sky to the north. Minnewanka is the most popular spot and gets busy on aurora nights. Park only in the designated lots; parking on the road across the dam is not allowed.</li><li><b>Cascade Ponds:</b> a clear view north, ample parking and a short walk to the picnic area.</li><li><b>Bow Lake:</b> about 30 minutes north of Lake Louise on the Icefields Parkway (Highway 93N), with dark skies and an open shore.</li></ul><p>Banff and Lake Louise Tourism asks visitors to carry bear spray all year, make noise walking to the shore, and use headlights with care when arriving or leaving so they do not shine into viewing areas.</p>` },
    { h: 'Jasper: the Dark-Sky Preserve', html: `<p>Jasper National Park was named a Dark-Sky Preserve by the Royal Astronomical Society of Canada on 26 March 2011. At over 11,000 km² it is the second-largest in the world. Parks Canada names four viewing spots: <b>Pyramid Island</b>, <b>Jasper Lake</b>, <b>Old Fort Point</b> and the <b>toe of the Athabasca Glacier</b>. Tourism Jasper holds the Jasper Dark Sky Festival every October, with talks and star parties. Because the town keeps its lights down, Jasper is the better base in the Rockies for a quiet-night aurora: our model puts Jasper at about Kp ${k.fmtKp(kpOf('oldfort'))}, against ${k.fmtKp(city(k, 'banff-canada') ?? kpOf('vermilion'))} for Banff.</p>` },
    { h: 'Mountain horizons and Rockies weather', html: `<p>Two things matter more in the Rockies than on the prairie. <b>The horizon:</b> at Kp ${k.fmtKp(kpOf('vermilion'))} the aurora sits low in the north, and a ridge rising a kilometre or more above the lake can hide it completely. Pick a lake or valley that opens to the north or north-east: Minnewanka, Jasper Lake and Bow Lake do; much of the Bow Valley floor does not. In a stronger storm the aurora climbs high enough to clear the peaks anywhere. <b>The cloud:</b> mountain weather changes fast, and one valley can be clear while the next is socked in. Each verdict above checks the local cloud forecast for Banff and Calgary, so compare the two; if Banff is cloudy and Calgary is clear, the clearing may be east of the mountains.</p>` },
    { h: 'Best time and what it looks like', html: `<p>Banff and Lake Louise Tourism gives October to May as the best chances, when nights are long and dark; late August and September also work on clear nights. Around midsummer the sky never gets fully dark at these latitudes. Activity is often best between about 10 pm and 2 am, and the nights around new moon are best. From Banff most displays are a grey-green arc or pale pillars low in the north; a phone on night mode, held still for a few seconds, records the green and pink that the eye sees as grey. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure, and the <a href="/guides/northern-lights-canada/">Canada guide</a> covers the rest of the country.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Banff?', `Yes, a few nights a month in the dark season. By our model Banff needs about Kp ${k.fmtKp(city(k, 'banff-canada') ?? kpOf('vermilion'))}, which is ordinary activity rather than a storm. You need a clear sky, darkness and a view north that is not blocked by mountains.`],
    ['Where is the best place to see the northern lights in Banff?', 'Lake Minnewanka and Two Jack Lake for an open view north close to town, Vermilion Lakes for the shortest trip, and Bow Lake on the Icefields Parkway for darker skies. Jasper National Park, a Dark-Sky Preserve, is better still.'],
    ['Is Jasper or Banff better for the northern lights?', `Jasper. It is further north, so it needs a lower Kp (about ${k.fmtKp(kpOf('oldfort'))} against ${k.fmtKp(city(k, 'banff-canada') ?? kpOf('vermilion'))} for Banff by our model), and it is a Dark-Sky Preserve with much less light pollution.`],
    ['What month is best for northern lights in Banff?', 'Any month from about October to May, when the nights are long, and on clear nights from late August. Winter has the longest nights; September and March can be milder. There is no single best month: clear skies and solar activity decide most nights.'],
    ['Will the northern lights be visible in Banff tonight?', 'The tables at the top answer that, updated every hour: the live verdicts for Banff and Calgary combine NOAA’s aurora model with the cloud forecast, and the spot table compares each lake’s Kp with the highest Kp forecast for the next 24 hours.'],
  ],
  sources: [
    ['Parks Canada: Jasper National Park Dark-Sky Preserve', 'https://parks.canada.ca/pn-np/ab/jasper/gestion-management/designation/cieletoile-darksky'],
    ['Banff & Lake Louise Tourism: aurora borealis in Banff National Park', 'https://www.banfflakelouise.com/blog/your-guide-experiencing-aurora-borealis-banff-national-park'],
    ['Space Weather Canada: zonal review and forecast', 'https://spaceweather.gc.ca/forecast-prevision/short-court/zone-en.php'],
    ['NOAA SWPC: aurora', 'https://www.spaceweather.gov/phenomena/aurora'],
    ['NOAA SWPC: space weather scales', 'https://www.spaceweather.gov/noaa-scales-explanation'],
  ],
  related: ['northern-lights-alberta', 'northern-lights-canada', 'northern-lights-montana'],
};
