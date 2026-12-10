// Target: "northern lights iceland" (Keyword Planner worldwide 10K–100K; KP pull 2026-12-10).
// SERP 2026-12-10: Visit Iceland, Inspired by Iceland, Guide to Iceland, Perlan, tour operators, travel media.
// They list spots and the season, but none reads the Icelandic Met Office forecast for you, gives a computed Kp
// per spot, or says where in the sky to look tonight. /trips/iceland/ is the tours page; this is the forecast and
// self-drive page.
import { geomagneticLatitude, ovalBoundary } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const ISL = (c) => c.country === 'Iceland';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Viewing spots by region. [name, lat, lon, note]. Magnetic latitude and Kp needed come from the site's model.
const SPOTS = [
  ['Grótta lighthouse, Seltjarnarnes', 64.164, -22.022, 'Reykjavík area: the darkest shore within the capital.'],
  ['Þingvellir National Park', 64.256, -21.13, 'Reykjavík area: rift valley and lake, under an hour’s drive.'],
  ['Vík í Mýrdal', 63.42, -19.01, 'South coast: black beaches and sea stacks.'],
  ['Jökulsárlón glacier lagoon', 64.05, -16.18, 'South-east: icebergs below Vatnajökull.'],
  ['Kirkjufell, Grundarfjörður', 64.94, -23.31, 'Snæfellsnes peninsula, west Iceland.'],
  ['Ísafjörður', 66.07, -23.13, 'Westfjords: the far north-west.'],
  ['Lake Mývatn', 65.6, -17.0, 'North: inland lake, an hour east of Akureyri.'],
  ['Húsavík', 66.04, -17.34, 'North coast, facing open sea to the north.'],
  ['Egilsstaðir', 65.27, -14.39, 'East Iceland, inland by Lagarfljót.'],
].map(([name, lat, lon, note]) => {
  const mag = Math.abs(geomagneticLatitude(lat, lon));
  return { name, note, mag, kp: kpNeededFor(mag) };
});
const byMag = [...SPOTS].sort((a, b) => a.mag - b.mag);

export default {
  slug: 'northern-lights-iceland',
  published: '2026-12-10',
  nav: 'Northern lights in Iceland',
  dek: 'Tonight’s verdict for Reykjavík and Akureyri, where in the sky to look from nine spots, and how to read the Met Office forecast.',
  title: 'Northern Lights Iceland: Tonight’s Forecast & Best Spots',
  description: 'Northern lights in Iceland tonight: live verdicts for Reykjavík and Akureyri, the Kp each spot needs, how to read vedur.is, and safe self-drive tips.',
  h1: 'Northern lights in Iceland: tonight, where to go and how to read the forecast',
  lede: 'The northern lights in Iceland are rarely limited by the sun: the whole island sits under the auroral oval, so on a dark night with gaps in the cloud there is usually something to see. Cloud is the real forecast. Below is tonight’s verdict for Reykjavík and Akureyri, updated every hour from NOAA data and the cloud forecast, plus where in the sky to look from nine spots around the country.',
  cities: ISL,
  live: (k) => {
    const list = k.by(ISL).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const edge = ovalBoundary(peak);
    const over = SPOTS.filter((s) => s.mag >= edge);
    const on = list.filter((c) => k.results.get(c.slug)?.tonight.verdict !== 'no');
    const summary = `${on.length ? `${on.map((c) => k.esc(c.name)).join(' and ')} ${on.length > 1 ? 'are' : 'is'} on GO or MAYBE tonight.` : 'Neither Reykjavík nor Akureyri is on GO or MAYBE tonight, which in Iceland almost always means cloud or daylight rather than a quiet sun.'} The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}; at that level the oval’s night-side edge sits near ${edge.toFixed(1)}° magnetic latitude, ${over.length === SPOTS.length ? 'south of all nine spots below, so the aurora can reach overhead anywhere in Iceland' : over.length ? `so ${over.length} of the 9 spots below can have it overhead and the rest should look north` : 'just north of Iceland, so look to the northern sky'}.`;
    const where = (s) => (s.mag >= edge ? '<b>overhead possible</b>' : 'low in the north');
    const rows = byMag.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${s.mag.toFixed(1)}°</td><td class="num">${s.kp <= 0 ? '0 <span class="small muted">(any dark night)</span>' : k.fmtKp(s.kp)}</td><td>${where(s)}</td></tr>`).join('');
    const dark = list.length ? `<h2 class="h3">Dark hours a night, by month</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Place</th>${MONTHS.map((m) => `<th class="num">${m}</th>`).join('')}</tr></thead><tbody>${list.map((c) => `<tr><td><a href="${k.href(c.path)}">${k.esc(c.name)}</a></td>${c.darkByMonth.map((h) => `<td class="num">${h === 0 ? '<span class="muted">0</span>' : h}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
<p class="small muted">Hours with the sun more than 12° below the horizon on the 15th of each month, computed for each city; 0 means it never gets that dark.</p>` : '';
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Where to look tonight from nine Icelandic spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Magnetic latitude</th><th class="num">Kp needed</th><th>Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Magnetic latitude and Kp needed come from the same model as our city pages (<a href="${k.href('/about/#kp-needed')}">how it works</a>); every spot in Iceland is at Kp 0, under the oval. "Overhead possible" means the oval’s night-side edge, at NOAA’s highest Kp forecast for the next 24 hours, reaches the spot; otherwise the aurora is most likely low in the northern sky. Cloud still decides.</p>
${dark}
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'Why cloud, not Kp, decides in Iceland', html: `<p>By our model every part of Iceland sits between about ${byMag[0].mag.toFixed(0)}° and ${byMag.at(-1).mag.toFixed(0)}° magnetic latitude, inside the band where the auroral oval sits on an ordinary night. So the Kp needed is 0 everywhere: you do not need a storm. What a higher Kp changes is <b>where</b> the aurora appears. On quiet nights the oval runs north of the island and the aurora shows in the northern sky, closest to the Westfjords and the north coast. As Kp rises the oval slides south over Iceland and displays climb overhead, and in a storm they can fill the whole sky.</p><p>What stops you is weather. Atlantic fronts cross Iceland quickly and often cover one region while another stays clear, which is why the cloud map matters more here than anywhere else in this guide series. Watch <a href="/northern-lights/reykjavik-iceland/">Reykjavík</a> and <a href="/northern-lights/akureyri-iceland/">Akureyri</a> on the live table above.</p>` },
    { h: 'How to read the Icelandic Met Office aurora forecast', html: `<p>The Icelandic Met Office (Veðurstofa Íslands) publishes an aurora forecast at vedur.is with two parts:</p><ul><li><b>The cloud map.</b> Green areas are cloudy and white areas are clear. A slider steps through six days at 00, 06, 12 and 18 hours, so you can see where the gaps will be around midnight.</li><li><b>The activity number.</b> A 0 to 9 scale for midnight, in the box at the top right. In Iceland even the low end of that scale can bring a display, because the island is under the oval.</li></ul><p>The Met Office’s own advice is that the aurora needs dark and partly clear skies. Use the map to pick the region with white over it around midnight, then drive there before it closes. The verdicts on this page combine NOAA’s aurora model with an hourly cloud forecast for Reykjavík and Akureyri; the <a href="/check/">check your spot</a> tool does the same for any point in Iceland.</p>` },
    { h: 'Where to go, region by region', html: `<ul><li><b>Reykjavík area:</b> Grótta lighthouse on Seltjarnarnes is the classic city spot. For darker skies, Þingvellir National Park, under an hour inland, has a lake, the rift valley and several car parks off the road.</li><li><b>South coast:</b> Vík and Jökulsárlón give black beaches, sea stacks and icebergs as foregrounds. The south faces the sea, so look north over the mountains, or straight up on active nights.</li><li><b>Snæfellsnes:</b> Kirkjufell above Grundarfjörður is one of the most photographed aurora scenes in the country, on the north side of the peninsula.</li><li><b>Akureyri and the north:</b> Lake Mývatn and Húsavík sit further north, with the north coast facing open sea. Our <a href="/trips/iceland/">Iceland trip guide</a> covers tours and stays there and around Reykjavík.</li><li><b>Westfjords:</b> the highest magnetic latitude on the island and very little light, but long drives and mountain passes in winter. Ísafjörður has an airport.</li><li><b>East Iceland:</b> Egilsstaðir, inland, is the base for the east, a useful fallback when the cloud map shows gaps there and nowhere else.</li></ul>` },
    { h: 'Season and darkness', html: `<p>Visit Iceland gives the season as September to April, with activity often highest around the September and March equinoxes and the strongest displays usually around midnight. The dark-hours table above shows why: from May to August Reykjavík and Akureyri never get properly dark, while in December and January they have about 15 hours of darkness a night. Iceland lies just south of the Arctic Circle, so there is no polar night, but midwinter days are only a few hours long. A bright moon washes out faint displays; the nights around new moon are best.</p>` },
    { h: 'Driving to the aurora safely', html: `<p>Most visitors who chase the aurora on their own drive at night in winter, which is where the risk is. Safetravel, Iceland’s official safety site, is clear: <b>never stop your car on the road</b> to look at the sky, park only in a designated car park, and do not walk into the road to take photos; stopping on the road can lead to a fine or an accident. Before setting off, check the weather at vedur.is and road conditions and closures at umferdin.is, the Icelandic Road Administration’s traffic site (road.is redirects there), and check them again during the night, because conditions change quickly. Bring a headlamp or torch besides your phone, warm layers, food and a charged phone. If you would rather not drive, the trip guide lists tours with a free retry. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure once you are parked.</p>` },
  ],
  faq: (k) => [
    ['Will I see the northern lights in Iceland?', 'Most likely if you stay several nights between September and April and can move to wherever the sky is clear. The whole island sits under the auroral oval, so activity is rarely the problem; cloud and moonlight are.'],
    ['What Kp do you need to see the northern lights in Iceland?', `None in particular: by our model every spot in Iceland needs Kp 0, because it sits at about ${byMag[0].mag.toFixed(0)}° to ${byMag.at(-1).mag.toFixed(0)}° magnetic latitude, inside the oval. A higher Kp brings brighter displays and moves them overhead.`],
    ['Can you see the northern lights from Reykjavík?', 'Yes, on clear nights with good activity, from dark places like Grótta lighthouse. For fainter displays, drive out of the city glow, for example to Þingvellir National Park, and park only in a proper car park.'],
    ['How do I read the Icelandic aurora forecast?', 'On vedur.is, green on the map is cloud and white is clear sky; the 0 to 9 number at the top right is the expected activity at midnight. Pick a region that is white around midnight.'],
    ['Is it safe to drive at night to see the aurora in Iceland?', 'It can be, with care. Safetravel says never stop on the road, park only in designated car parks, and check the weather on vedur.is and road conditions on umferdin.is before and during the trip.'],
  ],
  sources: [
    ['Icelandic Met Office: aurora forecast', 'https://en.vedur.is/weather/forecasts/aurora/'],
    ['Safetravel: northern lights safety', 'https://safetravel.is/northern-lights-safety/'],
    ['Icelandic Road Administration: traffic info (umferdin.is)', 'https://umferdin.is/en'],
    ['Visit Iceland: the northern lights', 'https://www.visiticeland.com/the-northern-lights/'],
    ['NOAA SWPC: aurora', 'https://www.spaceweather.gov/phenomena/aurora'],
  ],
  related: ['aurora-map', 'northern-lights-greenland', 'northern-lights-norway'],
};
