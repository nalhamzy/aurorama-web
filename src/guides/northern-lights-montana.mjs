// Target: "northern lights montana" (Keyword Planner worldwide 1K–10K), 2026-12-10.
// SERP 2026-12-10: Visit Montana night-sky pages, radio-station listicles, tour-operator pages. They name Glacier
// and "get away from town" but none gives a Kp per place or says how much easier the Hi-Line is than Bozeman.
// Live verdicts for Great Falls and Billings plus a computed Kp for Montana spots, from the same model as the city pages.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const MT = (c) => c.region === 'Montana' && c.country === 'United States';

// Viewing spots, easiest first. [key, name, lat, lon, note]
const SPOTS = [
  ['glasgow', 'Hi-Line near Glasgow and Fort Peck Lake', 48.20, -106.64, 'Open prairie in the north-east with very few lights.'],
  ['havre', 'Hi-Line near Havre', 48.55, -109.68, 'Flat farmland close to the Canadian border.'],
  ['stmary', 'St. Mary, Glacier National Park (east side)', 48.745, -113.44, 'Open valley on the east side of the park; summer night-sky programs.'],
  ['apgar', 'Apgar and Lake McDonald, Glacier National Park', 48.53, -113.99, 'West entrance; the lake shore gives an open view up the lake.'],
  ['flathead', 'Flathead Lake, near Polson', 47.69, -114.16, 'Look north up the length of the lake toward Kalispell.'],
  ['medrocks', 'Medicine Rocks State Park, near Ekalaka', 46.04, -104.48, 'Montana’s first International Dark Sky Sanctuary.'],
  ['seeley', 'Seeley-Swan Valley', 47.18, -113.48, 'Lakes between the Swan and Mission ranges, north of Missoula.'],
  ['bozeman', 'Bozeman and Hyalite Canyon', 45.68, -111.04, 'The farthest south of these; needs the biggest storm.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const city = (k, slug) => k.by((c) => c.slug === slug)[0]?.kpNeeded;

export default {
  slug: 'northern-lights-montana',
  published: '2026-12-10',
  nav: 'Northern lights in Montana',
  dek: 'Tonight’s verdict for Great Falls and Billings, the Kp each Montana spot needs, from the Hi-Line to Glacier.',
  title: 'Northern Lights Montana: Tonight’s Forecast & Best Spots',
  description: 'Can you see the northern lights in Montana tonight? Live verdicts for Great Falls and Billings, and the Kp each spot, Hi-Line to Glacier, needs.',
  h1: 'Northern lights in Montana: tonight and where to look',
  lede: 'Can you see the northern lights in Montana? Yes, and as easily as anywhere in the lower 48: the Hi-Line along the Canadian border and Glacier National Park need only an active night, not even a full storm, and Great Falls, Billings and Bozeman a minor or moderate one. Below is tonight’s answer, updated every hour from NOAA data and the cloud forecast, and the Kp each Montana viewing spot needs.',
  cities: MT,
  live: (k) => {
    const list = k.by(MT).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Montana spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even the ${k.esc(SPOTS[0].name)}, the easiest spot in Montana, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not a Montana aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Montana’s best viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How often can you see it from Montana?', html: `<p>Montana lies closer to the magnetic pole than most of the lower 48, because the pole sits on the Canadian side of North America. By our model the Kp index (0 to 9) must reach about <b>${k.fmtKp(kpOf('glasgow'))} on the Hi-Line</b> around Glasgow and Havre, <b>${k.fmtKp(kpOf('stmary'))} in Glacier National Park</b>, <b>${k.fmtKp(city(k, 'great-falls-montana') ?? kpOf('flathead'))} in <a href="/northern-lights/great-falls-montana/">Great Falls</a></b>, <b>${k.fmtKp(kpOf('flathead'))} at Flathead Lake</b>, <b>${k.fmtKp(kpOf('medrocks'))} at Medicine Rocks</b>, <b>${k.fmtKp(city(k, 'billings-montana') ?? kpOf('bozeman'))} in <a href="/northern-lights/billings-montana/">Billings</a></b> and <b>${k.fmtKp(kpOf('bozeman'))} in Bozeman</b>.</p><p>That matters because the lower the Kp, the more often it happens. Kp 5 is a G1 “minor” storm on NOAA’s scale, and NOAA counts about 1,700 of those per 11-year solar cycle, on about 900 days; Kp 4 is below the storm scale altogether. So the north of the state gets chances many times a year, while south-western Montana waits for bigger storms. In the G5 storm of 10–11 May 2024 the whole state was in reach. Watch the <a href="/kp-index/">live Kp index</a> for the next one.</p>` },
    { h: 'Where to watch in Montana', html: `<ul><li><b>The Hi-Line:</b> the farm and prairie country along US Highway 2, from Havre to Glasgow and Fort Peck Lake, is the easiest part of Montana for the aurora: the most northerly, flat, with few towns and a clear northern horizon. Pull well off the road on a field access or at a fishing access site.</li><li><b>Glacier National Park:</b> with Canada’s Waterton Lakes National Park it forms the first trans-boundary International Dark Sky Park. The park runs summer night-sky programs at Apgar and St. Mary and occasional star parties at Logan Pass. Lake McDonald at Apgar and the open valley at St. Mary both give a wide view; check road status before heading up toward Logan Pass outside summer.</li><li><b>Flathead Lake and the Seeley-Swan:</b> on a clear night the lake shores and the lakes of the Seeley-Swan Valley give a low, open horizon in north-western Montana, away from Kalispell and Missoula.</li><li><b>Medicine Rocks State Park:</b> a 330-acre park near Ekalaka in the south-east and Montana’s first International Dark Sky Sanctuary. It is open year-round with day-use hours of 7 am to 10 pm, so camp at one of its first-come campsites to stay after dark.</li><li><b>Near Bozeman, Billings and Missoula:</b> drive out of town and find a hill or a reservoir with nothing tall to the north; Visit Montana names Hyalite Canyon near Bozeman and Canyon Ferry Reservoir near Helena as stargazing spots.</li></ul><p>Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'Cold, clouds and the drive', html: `<p>Montana’s aurora season is its cold season, so plan for winter driving and dress for hours standing still: insulated boots, layers and a thermos make the difference between watching a whole display and leaving after ten minutes. Clouds are the other obstacle, and they rarely cover the whole state at once. On a storm night, compare the verdicts above for Great Falls and Billings; if one says cloud and the other says GO, it can be worth driving toward the clear side.</p>` },
    { h: 'What it looks like and how to photograph it', html: `<p>On quiet nights from the Hi-Line the aurora is a pale grey-green arc low in the north that the eye can mistake for cloud. In stronger storms it brightens, climbs higher and shows rays and red tops. A phone on night mode, holding the shutter open for a few seconds, records colour the eye cannot see, so take a test photo toward the north whenever you are unsure. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure for your phone or camera.</p>` },
    { h: 'Best time and season', html: `<p>Look from late August to April, between about 10 pm and 2 am, though in a storm it can appear any time it is dark. Around midsummer the nights in northern Montana are short and never fully dark, which hides faint displays. Active nights tend to be more common around the spring and autumn equinoxes, and the nights around new moon are best. The <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. For the state to the west, see <a href="/guides/northern-lights-washington/">northern lights in Washington State</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Montana?', `Yes, often by lower-48 standards. By our model the Hi-Line needs about Kp ${k.fmtKp(kpOf('glasgow'))}, Glacier National Park about Kp ${k.fmtKp(kpOf('stmary'))}, Great Falls about Kp ${k.fmtKp(city(k, 'great-falls-montana') ?? kpOf('flathead'))}, Billings about Kp ${k.fmtKp(city(k, 'billings-montana') ?? kpOf('bozeman'))} and Bozeman about Kp ${k.fmtKp(kpOf('bozeman'))}.`],
    ['Will the northern lights be visible in Montana tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdicts for Great Falls and Billings check NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in Montana to see the northern lights?', 'The Hi-Line, the flat country along US Highway 2 from Havre to Glasgow, is the easiest. Glacier National Park, a certified International Dark Sky Park, adds dark skies and mountain scenery, and Medicine Rocks State Park in the south-east is Montana’s first International Dark Sky Sanctuary.'],
    ['Can you see the northern lights in Glacier National Park?', `Yes. By our model the park needs about Kp ${k.fmtKp(kpOf('stmary'))}, an active night below storm level, and its skies are protected as part of the Waterton-Glacier International Dark Sky Park. Pick an open shore or valley with a clear view north, such as Lake McDonald or St. Mary.`],
    ['Which direction should I look?', 'North. Away from the biggest storms the aurora sits low on the northern horizon, so a prairie, lake shore or hilltop with an open view north is best.'],
  ],
  sources: [
    ['NOAA SWPC: space weather scales (storm frequency)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['NPS: Glacier National Park night sky', 'https://www.nps.gov/glac/learn/nature/night-sky.htm'],
    ['Montana FWP: Medicine Rocks State Park', 'https://fwp.mt.gov/stateparks/medicine-rocks/'],
    ['Visit Montana: Montana’s night sky', 'https://www.visitmt.com/things-to-do/montanas-night-sky'],
  ],
  related: ['northern-lights-washington', 'northern-lights-minnesota', 'geomagnetic-storm-today'],
};
