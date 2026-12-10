// Target: "northern lights wales" (Keyword Planner worldwide 100–1K), pulled 2026-12-10. The UK-wide page is
// /guides/northern-lights-tonight-uk/ and England has /guides/northern-lights-england/; this page is Wales only.
// SERP 2026-12-10: Visit Wales stargazing lists, wales.com, a retailer blog, newspaper storm-night pieces. They name
// the dark-sky reserves but give no Kp for any of them; ours computes it for each named Welsh site, Anglesey to Gower.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const WAL = (c) => c.slug === 'cardiff-uk';
const kpAt = (lat, lon) => kpNeededFor(Math.abs(geomagneticLatitude(lat, lon)));

// Named dark-sky sites in Wales, north to south. [key, name, lat, lon, note]
const SPOTS = [
  ['cemaes', 'Anglesey north coast, Cemaes', 53.41, -4.45, 'The most northerly coast in Wales, open Irish Sea to the north.'],
  ['penmon', 'Penmon Point, Anglesey', 53.31, -4.05, 'Trwyn Du lighthouse and Puffin Island; a Visit Wales stargazing pick.'],
  ['geirionydd', 'Llyn Geirionydd, Eryri IDSR', 53.12, -3.85, 'Lake in the north-east of Eryri, near Trefriw.'],
  ['dywarchen', 'Llyn y Dywarchen, Eryri IDSR', 53.06, -4.17, 'Small lake on the west side of Eryri, near Rhyd Ddu.'],
  ['groes', 'Bwlch y Groes, Eryri IDSR', 52.8, -3.62, 'High mountain pass in the south-east of Eryri.'],
  ['elan', 'Elan Valley IDSP, Craig Goch Dam', 52.32, -3.6, 'Upper dam of the Elan Valley estate, mid Wales.'],
  ['poppit', 'Poppit Sands, Pembrokeshire', 52.1, -4.69, 'Dark Sky Discovery Site on the Teifi estuary, by Cardigan Bay.'],
  ['usk', 'Usk Reservoir, Bannau Brycheiniog IDSR', 51.94, -3.72, 'Dark Sky Discovery Site in the quiet west of the park.'],
  ['broadhaven', 'Broad Haven South, Pembrokeshire', 51.61, -4.92, 'The darkest of Pembrokeshire’s Dark Sky Discovery Sites.'],
  ['gower', 'Gower (Penrhyn Gŵyr), Rhossili', 51.57, -4.29, 'International Dark Sky Community west of Swansea.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpAt(lat, lon) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const cardiff = (k) => k.by(WAL)[0]?.kpNeeded ?? kpAt(51.48, -3.18);

export default {
  slug: 'northern-lights-wales',
  published: '2026-12-10',
  nav: 'Northern lights in Wales',
  dek: 'Tonight’s verdict for Cardiff and the Kp each Welsh dark-sky site needs, from Anglesey and Eryri to the Elan Valley, the Bannau and Gower.',
  title: 'Northern Lights Wales: Tonight & the Best Dark Skies',
  description: 'Northern lights in Wales: tonight’s verdict for Cardiff and the Kp each dark-sky site needs, from Anglesey and Eryri to the Elan Valley, Bannau and Gower.',
  h1: 'Northern lights in Wales: tonight and the best dark skies',
  lede: 'You can see the northern lights in Wales during strong geomagnetic storms, and Anglesey and the north coast get more chances than the south. Wales has some of the darkest protected skies in Britain, but it lies far enough south that it needs a bigger storm than Scotland or northern England. Below is tonight’s verdict for Cardiff, updated every hour from NOAA data and the cloud forecast, and the Kp each Welsh dark-sky site needs.',
  cities: WAL,
  live: (k) => {
    const list = k.by(WAL);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Welsh sites below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even Anglesey’s north coast, the easiest place in Wales, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not a Welsh aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Wales’s dark-sky sites</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Place</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">IDSR: International Dark Sky Reserve. IDSP: International Dark Sky Park. Kp needed is worked out from each place’s geomagnetic latitude with the same model as our city pages (<a href="${k.href('/about/#kp-needed')}">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon to the eye. A camera picks it up at a lower Kp. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How strong a storm Wales needs', html: `<p>All of Wales lies south of the auroral oval on an ordinary night, so every Welsh sighting comes from a geomagnetic storm. By our model the Kp index (0 to 9) must reach about <b>${k.fmtKp(kpOf('cemaes'))} on Anglesey’s north coast</b>, <b>${k.fmtKp(kpOf('geirionydd'))} in northern Eryri</b>, <b>${k.fmtKp(kpOf('elan'))} in the Elan Valley</b>, <b>${k.fmtKp(kpOf('usk'))} in the Bannau Brycheiniog</b> and <b>${k.fmtKp(kpOf('broadhaven'))} in south Pembrokeshire and Gower</b>. <a href="${k.href('/northern-lights/cardiff-uk/')}">Cardiff</a> needs about Kp ${k.fmtKp(cardiff(k))}, and its city light hides the faint edge of a display.</p><p>Kp 7 and above counts as a strong storm, and every step up the scale is rarer than the last, so the step or so that separates Anglesey from the south coast matters: the north sees most Welsh sightings. Those are eye-level thresholds: a phone on night mode records the aurora a step or two lower. Watch the <a href="${k.href('/kp-index/')}">live Kp index</a> for the next storm.</p>` },
    { h: 'The dark-sky places, north to south', html: `<ul><li><b>Ynys Môn (Anglesey):</b> the most northerly land in Wales, and Visit Wales says the northern lights may be seen there in the winter months. The north coast around Cemaes looks straight out over the Irish Sea; Penmon Point, by the Trwyn Du lighthouse, faces Puffin Island and has an open view to the north-east.</li><li><b>Eryri (Snowdonia) International Dark Sky Reserve:</b> designated in 2015, about a tenth of Wales’s land area. Wales.com names Llyn y Dywarchen, Llyn Geirionydd and the Bwlch y Groes pass as stargazing spots. Mountains block the low northern sky from many valley floors, so pick a lake or pass with a clear view north.</li><li><b>Elan Valley International Dark Sky Park:</b> the whole 45,000-acre Elan Valley estate in mid Wales, designated in 2015. Visit Wales points to the Craig Goch and Claerwen dams and the visitor centre as places to stop.</li><li><b>Bannau Brycheiniog (Brecon Beacons) International Dark Sky Reserve:</b> the first in Wales, in 2013. Usk Reservoir, a Dark Sky Discovery Site in the quiet west of the park, is among its darkest spots.</li><li><b>Pembrokeshire and Gower:</b> Pembrokeshire has several Dark Sky Discovery Sites, including Poppit Sands, Newgale and Broad Haven South, the darkest of them. Gower is an International Dark Sky Community. Both are far south for the aurora and need a severe storm.</li></ul><p>For any of them, the rule is the same: from Wales the aurora sits low in the north, so a coast, a reservoir dam or a hilltop with nothing tall to the north beats a deep valley.</p>` },
    { h: 'Alerts and the Welsh weather', html: `<p><b>AuroraWatch UK</b>, run by Lancaster University, raises alerts from magnetometer readings. Its levels are written for the whole UK: at <b>amber</b> the aurora is likely visible by eye from Scotland, northern England and Northern Ireland, possibly elsewhere, and cameras should pick it up across the whole country; and at <b>red</b> the aurora is expected by eye and camera across the whole country, which is the level most of Wales needs to see it by eye. Because it measures what is happening now, an alert means go out now. The <b>Met Office</b> space weather forecast is the one to plan with a day or two ahead.</p><p>Cloud is the bigger obstacle in Wales than the storm. Cloud can differ a lot between the west coast, the mountains and the border country on the same night, so on a storm night do not commit to one spot. Check the verdict above, test a specific site with <a href="${k.href('/check/')}">check your spot</a>, and let the <a href="${k.href('/app/')}">Aurorama app</a> send one alert when your own location turns GO.</p>` },
    { h: 'What it looks like from Wales', html: `<p>Most Welsh sightings are a grey-green glow or pale pillars low in the north, with more colour in photos than to the eye; in the strongest storms the sky turns red and pink and the aurora climbs higher. Take a test photo toward the north: if it shows colour you cannot see, the aurora is there. Our <a href="${k.href('/camera-settings/')}">camera settings calculator</a> gives the exposure for your phone or camera. Look from late August to mid-April, usually between 10 pm and 2 am, and around new moon if you can. For the rest of Britain, see <a href="${k.href('/guides/northern-lights-tonight-uk/')}">northern lights tonight in the UK</a> and <a href="${k.href('/guides/northern-lights-england/')}">England</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Wales?', `Yes, during strong geomagnetic storms. By our model Anglesey’s north coast needs about Kp ${k.fmtKp(kpOf('cemaes'))}, Eryri about Kp ${k.fmtKp(kpOf('geirionydd'))}, the Elan Valley about Kp ${k.fmtKp(kpOf('elan'))}, and the Bannau Brycheiniog, Pembrokeshire and Cardiff about Kp ${k.fmtKp(kpOf('usk'))} to ${k.fmtKp(cardiff(k))}. A phone camera picks it up at a lower Kp than the eye.`],
    ['Will the northern lights be visible in Wales tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdict for Cardiff checks NOAA’s aurora model and the cloud forecast, and the site table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in Wales to see the northern lights?', 'Anglesey, especially its north coast, because it is the furthest north and looks over open sea. Northern Eryri comes next. The Elan Valley and the Bannau Brycheiniog are darker but further south, so they need a bigger storm.'],
    ['Can you see the northern lights in Cardiff?', `Only in severe storms: Cardiff needs about Kp ${k.fmtKp(cardiff(k))} by our model, and street light hides faint aurora. On a storm night, drive to a dark spot with a view north and point a phone north on night mode.`],
    ['Which AuroraWatch UK alert do you need in Wales?', 'Lancaster University’s AuroraWatch UK says that at amber cameras should pick up the aurora across the whole country, and at red it is likely visible by eye and camera from anywhere in the UK. Amber is worth a camera trip in Wales; red is the one for the eye.'],
  ],
  sources: [
    ['Eryri National Park: dark skies', 'https://eryri.gov.wales/discover/landscapes-and-wildlife/dark-skies/'],
    ['Wales.com: dark sky reserves in Wales', 'https://wales.com/visit/dark-skies-reserves-wales'],
    ['Visit Wales: stargazing in Wales', 'https://www.visitwales.com/inspire-me/days-out/stargazing-wales'],
    ['Elan Valley: dark skies', 'https://www.elanvalley.org.uk/visit/dark-skies'],
    ['AuroraWatch UK (Lancaster University): alert levels', 'https://aurorawatch.lancs.ac.uk/alerts/'],
  ],
  related: ['northern-lights-tonight-uk', 'northern-lights-england', 'geomagnetic-storm-today'],
};
