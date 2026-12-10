// Target: "northern lights minnesota" (Keyword Planner worldwide 1K–10K, low competition), 2026-12-10.
// SERP 2026-12-10: Explore Minnesota (several list pages), National Geographic (Voyageurs), AAA, Axios, Star Tribune,
// Bell Museum. They name good places but none says how strong a storm each place needs. Ours computes the Kp per
// spot with the same model as the city pages, plus live verdicts for Duluth and Minneapolis.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const MN = (c) => c.region === 'Minnesota';

// Viewing spots, north to south. Kp needed comes from the same model as the city pages.
const SPOTS = [
  ['Northwest Angle, Lake of the Woods', 49.35, -95.07, 'Northernmost point of the lower 48 states.'],
  ['Voyageurs National Park, Rainy Lake', 48.6, -93.4, 'International Dark Sky Park since 2020.'],
  ['Gunflint Trail, Cook County', 48.1, -90.75, 'Road into the Boundary Waters from Grand Marais.'],
  ['Boundary Waters, Ely entry', 47.9, -91.87, 'International Dark Sky Sanctuary since 2020.'],
  ['Grand Marais, North Shore', 47.75, -90.33, 'Harbor and breakwall facing Lake Superior.'],
  ['Split Rock Lighthouse, North Shore', 47.2, -91.37, 'Lake Superior shore north-east of Duluth.'],
  ['Itasca State Park', 47.24, -95.21, 'Mississippi headwaters, far from big towns.'],
  ['St. Cloud area', 45.56, -94.16, 'Central Minnesota, an hour from the Twin Cities.'],
  ['Afton State Park, St. Croix', 44.85, -92.78, 'Darker sky within an hour of Minneapolis–St. Paul.'],
  ['Rochester area', 44.02, -92.47, 'South-east Minnesota.'],
].map(([name, lat, lon, note]) => ({ name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));

export default {
  slug: 'northern-lights-minnesota',
  published: '2026-12-10',
  nav: 'Northern lights in Minnesota',
  dek: 'Tonight’s verdict for Duluth and Minneapolis, the Kp each Minnesota viewing spot needs, and where to go.',
  title: 'Northern Lights Minnesota: Tonight’s Forecast & Best Spots',
  description: 'Can you see the northern lights in Minnesota tonight? Live verdicts for Duluth and Minneapolis, and the Kp each spot from Voyageurs to Rochester needs.',
  h1: 'Northern lights in Minnesota: tonight and where to look',
  lede: 'Can you see the northern lights in Minnesota? Yes, and more often than almost anywhere else in the lower 48 states: the Canadian border country sees them on many ordinary active nights, and even Minneapolis gets them in a moderate storm. The further north you drive, the weaker the storm you need. Below is tonight’s answer, updated every hour from NOAA data and the cloud forecast, and the Kp each Minnesota viewing spot needs.',
  cities: MN,
  live: (k) => {
    const list = k.by(MN).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Minnesota spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even ${k.esc(SPOTS[0].name)}, the easiest spot in Minnesota, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not a Minnesota aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Minnesota’s best viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages; it is the Kp at which the aurora should show low on the northern horizon. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: [
    { h: 'How often can you see it from Minnesota?', html: `<p>Northern Minnesota lies at 56 to 58 degrees geomagnetic latitude, about as close to the aurora’s usual zone as the lower 48 states get. By our model the Kp index (0 to 9) must reach about <b>2½ to 3 on the Canadian border</b> (the Northwest Angle and Voyageurs), <b>3½ in the Boundary Waters and on the North Shore</b>, <b>4 in <a href="/northern-lights/duluth-minnesota/">Duluth</a></b>, <b>4½ around St. Cloud</b>, <b>5 in <a href="/northern-lights/minneapolis-minnesota/">Minneapolis</a></b> and <b>5½ in Rochester</b>.</p><p>Kp 5 is a G1 storm, which NOAA counts about 1,700 times per 11-year solar cycle, and the border country catches the aurora on many nights below storm level. So a northern Minnesota trip in the dark months has a real chance on any active week, while the Twin Cities need a storm. Big storms such as 10–11 May 2024 and 10 October 2024 lit up the whole state. Watch the <a href="/kp-index/">live Kp index</a> for the next one.</p>` },
    { h: 'Where to watch in Minnesota', html: `<ul><li><b>Voyageurs National Park:</b> certified as an International Dark Sky Park in December 2020 and named DarkSky International’s 2026 International Dark Sky Place of the Year. The park suggests the upper parking lot at the Rainy Lake Visitor Center, the Ash River Visitor Center grounds and the Meadwood Road day-use area, all with open views north.</li><li><b>Boundary Waters Canoe Area Wilderness:</b> designated an International Dark Sky Sanctuary in 2020, one of the darkest places in the eastern United States. Most of it is reached only by canoe, so for a night trip the entry points near Ely and along the Gunflint Trail are the practical edge.</li><li><b>North Shore and Cook County:</b> Grand Marais harbor, Split Rock and the state parks along Highway 61 look out over Lake Superior. The lake lies to the south-east of that shore, so pick a spot with an open north view, such as a lake on the Gunflint Trail.</li><li><b>Northwest Angle:</b> the northernmost point of the lower 48, needing the weakest storm of anywhere in Minnesota, but a long drive through Manitoba or a crossing of Lake of the Woods.</li><li><b>Near the Twin Cities:</b> Afton State Park and other parks east and north of the metro cut the city glow. In Minneapolis itself only a strong storm shows through the light pollution.</li></ul><p>A local tip that works anywhere: stand on the south shore of a lake so you look north across open water. Test your own spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'Minneapolis or drive north?', html: `<p>From the Twin Cities the aurora needs about Kp 5 and has to fight the city glow, so on most nights it shows only to a camera, as a green or pink tint low in the north. Driving north helps twice: the Kp you need drops and the sky gets darker. St. Cloud needs about Kp 4½, Duluth, about two and a half hours up I-35, about 4, and the North Shore and Ely about 3½. If the forecast peaks near Kp 5, an hour or two out of the metro is enough; if it only reaches 4, head for the North Shore or the border.</p>` },
    { h: 'What it looks like, and the best time', html: `<p>On an ordinary active night in northern Minnesota the aurora is a pale green arc low in the north, sometimes with moving rays. The eye sees little colour in dim light, while a phone on night mode, holding the shutter open for a few seconds, records the green, so take a test photo toward the north. In strong storms it climbs overhead and turns red and pink. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure for your phone or camera.</p><p>Look from late August to April, between about 10 pm and 2 am, though in a storm it can appear any time it is dark. Winter nights are longest, but bring proper cold-weather gear for the north. A bright moon washes out faint displays, so the nights around new moon are best, and each verdict above checks the cloud forecast, because a forecast storm under cloud shows nothing.</p>` },
    { h: 'Getting an alert', html: `<p>A display in the north can start and fade within an hour, and the forecast can change faster than a long drive. The verdicts above combine NOAA’s aurora model with the cloud forecast for Duluth and Minneapolis, and the <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. Heading east, see <a href="/guides/northern-lights-michigan/">northern lights in Michigan</a>.</p>` },
  ],
  faq: [
    ['Can you see the northern lights in Minnesota?', 'Yes. By our model the Canadian border country (the Northwest Angle and Voyageurs) needs only about Kp 2½ to 3, the Boundary Waters and North Shore about 3½, Duluth about 4 and Minneapolis about 5.'],
    ['Will the northern lights be visible in Minnesota tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdicts for Duluth and Minneapolis check NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in Minnesota to see the northern lights?', 'Voyageurs National Park and the Boundary Waters: both are certified dark-sky places close to the Canadian border. The North Shore of Lake Superior and the Gunflint Trail in Cook County are also excellent and easier to reach.'],
    ['Can you see the northern lights from Minneapolis?', 'Sometimes. It needs about Kp 5, a minor geomagnetic storm, and the city glow hides faint displays, so a camera often sees it when your eyes do not. Driving an hour or two north or east to a dark park helps a lot.'],
    ['What time is best to see the northern lights in Minnesota?', 'Usually between 10 pm and 2 am, from late August to April, on a clear night with little moonlight. During a strong storm it can show from nightfall onward.'],
  ],
  sources: [
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['NOAA SWPC: space weather scales (storm frequency)', 'https://www.swpc.noaa.gov/noaa-scales-explanation'],
    ['NPS: northern lights at Voyageurs National Park', 'https://www.nps.gov/voya/learn/nature/northern-lights.htm'],
    ['NPS: Voyageurs named 2026 International Dark Sky Place of the Year', 'https://www.nps.gov/voya/learn/news/voyageurs-national-park-named-international-dark-sky-place-of-the-year.htm'],
    ['MPR News: Boundary Waters designated a dark sky sanctuary (2020)', 'https://www.mprnews.org/story/2020/09/11/boundary-waters-designated-a-dark-sky-sanctuary'],
  ],
  related: ['northern-lights-michigan', 'northern-lights-canada', 'geomagnetic-storm-today'],
};
