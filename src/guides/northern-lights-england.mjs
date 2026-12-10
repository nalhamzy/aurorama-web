// Target: "northern lights england" (Keyword Planner worldwide 100–1K), pulled 2026-12-10. "Northern lights tonight
// uk" is covered by /guides/northern-lights-tonight-uk/ and Scotland by /guides/northern-lights-scotland/; this page
// is England only. SERP 2026-12-10: Which?, National Trust, Met Office, newspaper lists. They name the same dark-sky
// places but give one "Kp 5" for all of England; ours computes the Kp for each place, from Northumberland to the South Downs.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const ENG = (c) => c.country === 'United Kingdom' && !c.region && !['belfast-uk', 'cardiff-uk'].includes(c.slug);

// Dark places in England, north to south. [key, name, lat, lon, note]
const SPOTS = [
  ['bamburgh', 'Northumberland coast, Bamburgh', 55.61, -1.71, 'Open sea to the north and east.'],
  ['kielder', 'Kielder Water & Forest Park (Northumberland IDSP)', 55.23, -2.58, 'Gold-tier International Dark Sky Park; Kielder Observatory.'],
  ['ennerdale', 'Ennerdale, Lake District', 54.51, -3.36, 'Low Gillerthwaite, a Dark Sky Discovery Site, in the quietest western valley.'],
  ['whitby', 'North York Moors coast, near Whitby', 54.49, -0.61, 'Cliffs facing north-east over the North Sea.'],
  ['dalby', 'Dalby Forest, North York Moors IDSR', 54.28, -0.69, 'Milky Way class Dark Sky Discovery Site.'],
  ['dales', 'Yorkshire Dales IDSR, near Malham', 54.07, -2.15, 'High limestone country, few towns.'],
  ['kelling', 'Norfolk coast, Kelling Heath', 52.92, 1.15, 'Dark Sky Discovery Site; the sea is to the north.'],
  ['exmoor', 'Exmoor IDSR, Dunkery Beacon', 51.16, -3.59, 'Europe’s first International Dark Sky Reserve.'],
  ['cranborne', 'Cranborne Chase IDSR', 50.95, -1.95, 'Chalk downland in Wiltshire and Dorset.'],
  ['downs', 'South Downs IDSR, Devil’s Dyke', 50.88, -0.21, 'Dark downs just north of Brighton.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const city = (k, slug) => k.by((c) => c.slug === slug)[0]?.kpNeeded;

export default {
  slug: 'northern-lights-england',
  published: '2026-12-10',
  nav: 'Northern lights in England',
  dek: 'Tonight’s verdict for seven English cities, the Kp each dark-sky place from Kielder to the South Downs needs, and the alerts to trust.',
  title: 'Northern Lights England: Tonight & the Best Dark Skies',
  description: 'Northern lights in England: live verdicts from Newcastle to London, the Kp each dark-sky place from Kielder to the South Downs needs, and alerts to trust.',
  h1: 'Northern lights in England: tonight and the best dark skies',
  lede: 'You can see the northern lights in England a few nights a year, and the north-east sees them far more often than the south coast. England only gets the aurora during geomagnetic storms, so the useful question is how strong a storm your part of the country needs. Below is tonight’s answer for seven English cities, updated every hour from NOAA data and the cloud forecast, and the Kp each of England’s dark-sky places needs.',
  cities: ENG,
  live: (k) => {
    const list = k.by(ENG).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} English spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even the Northumberland coast, the easiest place in England, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not an English aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at England’s dark-sky places</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Place</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">IDSP: International Dark Sky Park. IDSR: International Dark Sky Reserve. Kp needed is worked out from each place’s geomagnetic latitude with the same model as our city pages (<a href="${k.href('/about/#kp-needed')}">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon to the eye. A camera picks it up at a lower Kp. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How strong a storm each part of England needs', html: `<p>England spans nearly six degrees of latitude, and that is the difference between a fairly common sighting and a rare one. By our model the Kp index (0 to 9) must reach about <b>${k.fmtKp(kpOf('bamburgh'))} on the Northumberland coast</b> and <b>${k.fmtKp(kpOf('kielder'))} at Kielder</b>, <b>${k.fmtKp(kpOf('dalby'))} on the North York Moors, the Yorkshire Dales and the Lake District</b>, <b>${k.fmtKp(kpOf('kelling'))} on the Norfolk coast</b>, and <b>${k.fmtKp(kpOf('exmoor'))} to ${k.fmtKp(kpOf('downs'))} on Exmoor, Cranborne Chase and the South Downs</b>. For the cities, <a href="${k.href('/northern-lights/newcastle-uk/')}">Newcastle</a> needs about Kp ${k.fmtKp(city(k, 'newcastle-uk') ?? kpOf('bamburgh'))}, Leeds and Manchester about ${k.fmtKp(city(k, 'leeds-uk') ?? kpOf('dales'))} to ${k.fmtKp(city(k, 'manchester-uk') ?? kpOf('dales'))}, Birmingham about ${k.fmtKp(city(k, 'birmingham-uk') ?? kpOf('kelling'))} and <a href="${k.href('/northern-lights/london-uk/')}">London</a> about ${k.fmtKp(city(k, 'london-uk') ?? kpOf('downs'))}.</p><p>Those are eye-level thresholds. A phone on night mode records the aurora a step or two lower, which is why storms like the G4 storm of 19 January 2026 produced photos from the Highlands to the south coast, including Cornwall and Devon, as the Met Office reported. Watch the <a href="${k.href('/kp-index/')}">live Kp index</a> for the next one.</p>` },
    { h: 'The dark-sky places, north to south', html: `<ul><li><b>Northumberland International Dark Sky Park:</b> all of Northumberland National Park and most of Kielder Water &amp; Forest Park, gold tier, the largest dark sky park in the UK at about 572 square miles. Kielder Observatory runs booked public nights. Visit Northumberland points to the Northumberland coast, with its open eastern and northern horizon, as the place where the aurora has been seen.</li><li><b>North York Moors and Yorkshire Dales International Dark Sky Reserves:</b> designated together in December 2020, over 3,500 km² of northern England. Dalby Forest, Sutton Bank and Danby Lodge are Dark Sky Discovery Sites on the Moors, and the coast from Ravenscar to Whitby faces the North Sea.</li><li><b>Lake District:</b> not a reserve, but most of the National Park is dark. Ennerdale and Wasdale in the west are among the quietest valleys, and the National Park Authority measured its brightest skies in central Keswick.</li><li><b>Norfolk coast:</b> Kelling Heath and Wiveton Downs are Dark Sky Discovery Sites, with the sea to the north, the best low horizon in eastern England.</li><li><b>Exmoor, Cranborne Chase and the South Downs:</b> three International Dark Sky Reserves in the south (Exmoor was the first in Europe, in 2011). Superb for stars, but far south for the aurora: they need a severe storm.</li></ul><p>Whichever you choose, face north with nothing tall in the way. From England the aurora usually sits low on the horizon, so a coast, a moor edge or a hilltop beats a valley floor.</p>` },
    { h: 'England’s two alert services', html: `<p><b>AuroraWatch UK</b>, run by Lancaster University, raises alerts from magnetometer readings across the UK. Its levels map neatly onto England: at <b>yellow</b> the aurora may be caught by camera in northern England; at <b>amber</b> it is likely visible by eye in northern England and photographs are likely from anywhere in the UK; at <b>red</b> it is expected by eye and camera across the whole country. Because it measures what is happening now, an AuroraWatch alert is a signal to go out, not a forecast.</p><p>The <b>Met Office</b> publishes the UK’s official space weather forecast, with a written aurora forecast for both hemispheres; use it to plan, and AuroraWatch to act. Neither checks the cloud over your spot. The verdicts above do, and the <a href="${k.href('/app/')}">Aurorama app</a> sends one alert when your exact location turns GO.</p>` },
    { h: 'What it looks like from England, and the weather', html: `<p>From England the aurora is usually a grey-green glow or pale pillars low in the north, with more colour in photos than to the eye; in strong storms it climbs higher and turns red and pink. Cloud is the bigger obstacle than the storm. Cloud can differ a lot between the west and the east coast, so on a storm night compare Newcastle, Leeds and Manchester in the table above before choosing where to drive, or test a specific spot with <a href="${k.href('/check/')}">check your spot</a>. Look from late August to mid-April, usually between 10 pm and 2 am, and around new moon if you can. For the rest of the UK, see <a href="${k.href('/guides/northern-lights-tonight-uk/')}">northern lights tonight in the UK</a> and <a href="${k.href('/guides/northern-lights-scotland/')}">Scotland</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in England?', `Yes, during geomagnetic storms. By our model the Northumberland coast needs about Kp ${k.fmtKp(kpOf('bamburgh'))}, Yorkshire and the Lake District about Kp ${k.fmtKp(kpOf('dalby'))}, Norfolk about Kp ${k.fmtKp(kpOf('kelling'))} and the south coast about Kp ${k.fmtKp(kpOf('downs'))}. A phone camera picks it up at a lower Kp than the eye.`],
    ['Will the northern lights be visible in England tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdicts for seven English cities check NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in England to see the northern lights?', 'Northumberland: the coast around Bamburgh and the International Dark Sky Park at Kielder are the most northerly dark places in England. The North York Moors coast and the Yorkshire Dales come next.'],
    ['Can you see the northern lights in London or the south of England?', `Only in severe storms. London needs about Kp ${k.fmtKp(city(k, 'london-uk') ?? kpOf('downs'))}, and city light hides faint displays. In big storms, such as January 2026, photos came from the south coast, so get to a dark spot like the South Downs and point a phone north.`],
    ['What does an AuroraWatch UK amber alert mean in England?', 'Lancaster University’s AuroraWatch UK says an amber alert means the aurora is likely visible by eye from northern England, Scotland and Northern Ireland, and photographs are likely from anywhere in the UK.'],
  ],
  sources: [
    ['AuroraWatch UK (Lancaster University): alert levels', 'https://aurorawatch.lancs.ac.uk/alerts/'],
    ['Met Office: space weather forecast', 'https://weather.metoffice.gov.uk/specialist-forecasts/space-weather'],
    ['Met Office: northern lights across the UK, January 2026', 'https://www.metoffice.gov.uk/blog/2026/pictures-of-the-northern-lights-in-january-2026'],
    ['Visit Northumberland: dark skies', 'https://www.visitnorthumberland.com/darkskies'],
    ['Yorkshire Dales National Park: dark sky reserve success', 'https://www.yorkshiredales.org.uk/dark-sky-reserve-success-for-national-parks/'],
  ],
  related: ['northern-lights-tonight-uk', 'northern-lights-scotland', 'geomagnetic-storm-today'],
};
