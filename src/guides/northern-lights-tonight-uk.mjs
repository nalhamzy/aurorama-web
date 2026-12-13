// Target: "northern lights tonight uk" (KP worldwide 10K–100K, low competition, rising),
// "northern lights scotland" (1K–10K), "northern lights forecast uk" (1K–10K). Keyword Planner, 2026-12-09.
// Refresh 2026-12-13: hub links to the Scotland, England, Wales, Ireland and Shetland & Orkney guides (written after
// this page); a table of how often each city's storm level comes round (NOAA G-scale days per cycle, via kpOdds) and
// its dark hours in December vs June; AuroraWatch UK's four alert levels as Lancaster University words them
// (aurorawatch.lancs.ac.uk/alerts/, read 2026-12-13).
import { kpOdds } from '../geo.mjs';

const HOUR = 3600e3;
const UK = (c) => c.country === 'United Kingdom' || c.country === 'Ireland';

export default {
  slug: 'northern-lights-tonight-uk',
  published: '2026-12-09',
  updated: '2026-12-13',
  nav: 'Northern lights tonight in the UK',
  dek: 'A live verdict for 14 UK and Irish cities, the Kp each one needs, and the dark-sky spots worth the drive.',
  title: 'Northern Lights Tonight UK: Live Forecast by City',
  description: 'Will the northern lights be visible in the UK tonight? A live GO, MAYBE or NO for 14 UK and Irish cities, the Kp each needs, and the best dark-sky spots.',
  h1: 'Northern lights tonight in the UK',
  lede: 'Will you see the northern lights in the UK tonight? Most nights the aurora stays over the Arctic and nobody in Britain sees it. A few times a year a geomagnetic storm pushes it far enough south for Scotland, and on rare nights for all of the UK. Below is tonight\'s answer for each city, worked out hourly from NOAA data and the local cloud forecast.',
  cities: UK,
  live: (k) => {
    const list = k.by(UK).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const on = list.filter((c) => k.results.get(c.slug)?.tonight.verdict !== 'no');
    const north = list[0];
    const summary = on.length
      ? `${on.length} of ${list.length} places are on GO or MAYBE tonight: ${on.slice(0, 5).map((c) => k.esc(c.name)).join(', ')}${on.length > 5 ? ' and more' : ''}.`
      : `No UK or Irish city is on GO or MAYBE tonight. The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}, and even ${k.esc(north.name)}, the easiest city here, needs about Kp ${k.fmtKp(north.kpNeeded)}.`;
    const darkJun = list.filter((c) => c.darkByMonth[5] === 0);
    const odds = `<h2 class="h3">How often each city’s storm comes round, and how dark it gets</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Place</th><th class="num">Kp needed</th><th>How often</th><th class="num">Dark hours, Dec / Jun</th></tr></thead><tbody>${list.map((c) => `<tr><td><a href="${k.href(c.path)}">${k.esc(c.name)}</a></td><td class="num">${k.fmtKp(c.kpNeeded)}</td><td class="small">${k.esc(kpOdds(c.kpNeeded).short)}</td><td class="num">${c.darkByMonth[11]} / ${c.darkByMonth[5] === 0 ? '<span class="muted">0</span>' : c.darkByMonth[5]}</td></tr>`).join('')}</tbody></table></div>
<p class="small muted">How often: NOAA’s count of storm days at that level in an 11-year solar cycle, spread over the years; they bunch up around solar maximum. Dark hours: hours with the sun more than 12° below the horizon on the 15th of the month, computed for each city. In June ${darkJun.length ? `${darkJun.map((c) => k.esc(c.name)).join(', ')} never get${darkJun.length === 1 ? 's' : ''} that dark at all` : 'every city gets at least a little darkness'}, which is why the UK season effectively stops in summer.</p>`;
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}${odds}<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: [
    { h: 'Why the UK only sees it during storms', html: '<p>The aurora lives in a ring around the magnetic pole called the auroral oval. On a quiet night its southern edge runs over northern Norway and Iceland, well north of Shetland. When a burst of solar wind hits Earth, the oval widens and slides south. The Kp index (0 to 9) measures how far.</p><p>The table above gives the Kp each city needs for a glow low on the northern horizon. Roughly: <b>Kp 4–5</b> reaches the north of Scotland (Inverness, Aberdeen), <b>Kp 5–6</b> the Central Belt, Newcastle and Belfast, <b>Kp 7</b> northern England and Dublin, <b>Kp 7½</b> the Midlands, and <b>Kp 8</b> or more Wales and southern England. Kp 5 or more counts as a geomagnetic storm, so outside the far north of Scotland the UK depends on storms. <a href="/kp-index/">Every city\'s number</a>.</p>' },
    { h: 'Guides for each part of the UK and Ireland', html: '<p>This page is the quick answer for tonight. Each nation has its own guide with the Kp every dark-sky spot needs and where to go:</p><ul><li><a href="/guides/northern-lights-scotland/">Northern lights in Scotland</a>: four cities and the spots from Shetland to Galloway.</li><li><a href="/guides/northern-lights-shetland-orkney/">Shetland and Orkney</a>: the most northerly islands, the “mirrie dancers”, and dark hours by month.</li><li><a href="/guides/northern-lights-england/">Northern lights in England</a>: seven cities and the dark-sky places from Kielder to the South Downs.</li><li><a href="/guides/northern-lights-wales/">Northern lights in Wales</a>: Cardiff and the Welsh dark-sky sites from Anglesey and Eryri to Gower.</li><li><a href="/guides/northern-lights-ireland/">Northern lights in Ireland</a>: Dublin, Belfast and the viewing spots on both sides of the border.</li></ul>' },
    { h: 'Where to watch: the darkest places', html: '<p>Getting away from street lights matters as much as the storm. These places have official dark-sky status or famously dark skies:</p><ul><li><b>Scotland:</b> Galloway Forest Park, the UK\'s first Dark Sky Park; the north coast of Caithness and Sutherland; the Cairngorms; Shetland and Orkney, where the aurora has its own name, the "mirrie dancers".</li><li><b>England:</b> Northumberland International Dark Sky Park around Kielder; the North York Moors; Exmoor; the South Downs for southern storms.</li><li><b>Wales:</b> Eryri (Snowdonia) and Bannau Brycheiniog (Brecon Beacons), both International Dark Sky Reserves.</li><li><b>Northern Ireland and Ireland:</b> the north Antrim coast, Donegal\'s Inishowen peninsula, and Mayo\'s dark-sky park.</li></ul><p>Pick somewhere with a clear, low view to the north: a beach, a hilltop or a loch shore. Hills to the north hide the glow, because from the UK the aurora usually sits low on the horizon.</p>' },
    { h: 'What it will look like', html: '<p>From the UK the aurora is usually a pale grey-green glow or faint pillars low in the north. Your eyes see little colour in dim light; a phone camera on night mode sees far more, which is why photos look brighter than what people remember. During big storms, like the ones on 10 May 2024 and 10 October 2024, it turns red and pink and climbs overhead, even over southern England.</p><p>Give your eyes 15 to 20 minutes away from screens and lights. Take a few test shots toward the north: if the photo shows green or pink that you can\'t see, the aurora is there.</p>' },
    { h: 'Best time and season', html: '<p>The best hours are usually 10 pm to 2 am, but during a storm the aurora can show any time it is dark. The season runs from about late August to April. In June and early July, northern Scotland never gets fully dark (Shetland calls it the "simmer dim"), so even a storm is hard to see. The weeks around the equinoxes in March and September tend to bring more storms.</p>' },
    { h: 'UK aurora alerts', html: '<p><b>AuroraWatch UK</b>, run by Lancaster University, issues alerts from geomagnetic measurements in the UK. In its own words:</p><div class="tablewrap"><table class="kptable"><thead><tr><th>Level</th><th>What AuroraWatch UK says it means</th></tr></thead><tbody><tr><td>Green</td><td>No significant activity. Aurora unlikely by eye or camera anywhere in the UK.</td></tr><tr><td>Yellow</td><td>Minor activity. Aurora may be visible by eye from Scotland, and by camera from Scotland, northern England and Northern Ireland.</td></tr><tr><td>Amber</td><td>Possible aurora. Likely visible by eye from Scotland, northern England and Northern Ireland, possibly elsewhere; photographs likely from anywhere in the UK.</td></tr><tr><td>Red</td><td>Aurora likely by eye and camera from anywhere in the UK.</td></tr></tbody></table></div><p>AuroraWatch UK adds that local conditions still have to be right. The <b>Met Office</b> publishes a space weather forecast with an aurora outlook. Both tell you about activity; neither knows whether your street is cloudy. That is what the verdicts above add. For what the storm levels mean, see <a href="/guides/geomagnetic-storm-today/">geomagnetic storm today</a>. The <a href="/app/">Aurorama app</a> sends one push when your exact spot turns GO.</p>' },
  ],
  faq: [
    ['Will the northern lights be visible in the UK tonight?', 'The table at the top of this page answers that for 14 cities, updated every hour from NOAA\'s aurora model and the local cloud forecast. Most nights the answer is no: outside the north of Scotland the UK needs a geomagnetic storm, Kp 5 or more, plus a clear, dark sky.'],
    ['What Kp do you need to see the northern lights in the UK?', 'For a glow on the northern horizon from a dark spot: about Kp 4–5 for Inverness and Aberdeen, Kp 5 for Edinburgh and Glasgow, Kp 6 for Newcastle and Belfast, Kp 7 for Manchester, Leeds, Liverpool and Dublin, Kp 7½ for Birmingham, and Kp 8 or more for Cardiff, Bristol and London.'],
    ['Which direction should I look?', 'North. From the UK the aurora usually appears low on the northern horizon first. During strong storms it can climb overhead and even appear to the south.'],
    ['Where is the best place to see the northern lights in the UK?', 'The far north of Scotland, Shetland and Orkney get it most often. Further south, the dark-sky parks in Galloway, Northumberland, Eryri and the Brecon Beacons give the best view when a storm is strong enough.'],
    ['Why do photos show more than my eyes?', 'In dim light the eye loses most of its colour vision. A phone on night mode collects light for several seconds and records colours the eye cannot, so a faint grey glow can show up green or pink.'],
  ],
  sources: [
    ['AuroraWatch UK (Lancaster University)', 'https://aurorawatch.lancs.ac.uk/'],
    ['AuroraWatch UK: alert levels', 'https://aurorawatch.lancs.ac.uk/alerts/'],
    ['NOAA SWPC: space weather scales (storm days per cycle)', 'https://www.swpc.noaa.gov/noaa-scales-explanation'],
    ['Met Office: auroras', 'https://weather.metoffice.gov.uk/learn-about/space-weather/auroras'],
    ['British Geological Survey: viewing the aurora', 'https://geomag.bgs.ac.uk/education/viewing_aurora.html'],
    ['NOAA SWPC: planetary K-index forecast', 'https://www.swpc.noaa.gov/products/3-day-forecast'],
    ['DarkSky International: places', 'https://darksky.org/what-we-do/international-dark-sky-places/'],
  ],
  related: ['northern-lights-scotland', 'northern-lights-england', 'geomagnetic-storm-today'],
};
