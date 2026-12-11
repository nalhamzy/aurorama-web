// Target: "northern lights scotland" (Keyword Planner worldwide 1K–10K, low; KP pulls 2026-12-09 and 12-10).
// The UK guide covers "northern lights tonight uk"; this page is Scotland's own: Kp per spot from Shetland to
// Galloway (from the model), Scotland's dark-sky places, the simmer dim, and Scottish alert sources.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const SCOT = (c) => ['inverness-scotland', 'aberdeen-scotland', 'edinburgh-scotland', 'glasgow-uk'].includes(c.slug);
const SPOTS = [
  ['Shetland (Lerwick)', 60.15, -1.15, 'Britain’s best odds; the aurora is the "mirrie dancers" here.'],
  ['Orkney (Kirkwall)', 58.98, -2.96, 'Low, open horizons over the sea to the north.'],
  ['Caithness coast (Dunnet Head)', 58.67, -3.38, 'Mainland Britain’s most northerly point.'],
  ['Durness (Sutherland)', 58.57, -4.75, 'Remote north coast beaches, almost no light.'],
  ['Isle of Lewis', 58.2, -6.4, 'Outer Hebrides; very dark, often windy and clear between showers.'],
  ['Moray Firth coast', 57.7, -3.3, 'North-facing beaches from Lossiemouth to Findhorn.'],
  ['Isle of Skye', 57.4, -6.2, 'Dark skies with mountain and coast foregrounds.'],
  ['Tomintoul and Glenlivet (Cairngorms)', 57.3, -3.3, 'International Dark Sky Park in the Cairngorms.'],
  ['Isle of Coll', 56.63, -6.55, 'International Dark Sky Community.'],
  ['Galloway Forest Park', 55.1, -4.5, 'The UK’s first International Dark Sky Park.'],
].map(([name, lat, lon, note]) => ({ name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));

export default {
  slug: 'northern-lights-scotland',
  published: '2026-12-10',
  nav: 'Northern lights in Scotland',
  dek: 'Tonight’s verdict for four Scottish cities and the Kp each spot from Shetland to Galloway needs.',
  title: 'Northern Lights Scotland: Tonight’s Forecast & Best Spots',
  description: 'Northern lights in Scotland tonight: live verdicts for Inverness, Aberdeen, Edinburgh and Glasgow, and the Kp each spot from Shetland to Galloway needs.',
  h1: 'Northern lights in Scotland: tonight and where to go',
  lede: 'Scotland is the best part of Britain for the northern lights. Shetland and the far north see them on many active nights each winter, and a moderate geomagnetic storm brings them to the whole country. Below is tonight’s answer for four Scottish cities, updated every hour from NOAA data and the cloud forecast, and the Kp each of Scotland’s best viewing spots needs.',
  cities: SCOT,
  live: (k) => {
    const list = k.by(SCOT).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}: enough for ${reach.length} of the ${SPOTS.length} spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, where the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even Shetland, the easiest place in Scotland, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is unlikely.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Scotland’s best viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed comes from each spot’s geomagnetic latitude, with the same model as our city pages: the Kp at which the aurora should show low on the northern horizon. "In reach" compares it with NOAA’s highest Kp for the next 24 hours; cloud can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: [
    { h: 'How often can you see it in Scotland?', html: `<p>The far north does not need a storm. Shetland needs only about Kp 3, Orkney, Caithness and the Outer Hebrides about Kp 3½ to 4, so on active but ordinary nights a glow on the northern horizon is common there through the winter. Skye, the Moray coast and the Cairngorms need about Kp 4½, as do <a href="/northern-lights/inverness-scotland/">Inverness</a> and <a href="/northern-lights/aberdeen-scotland/">Aberdeen</a>, and the Central Belt (<a href="/northern-lights/edinburgh-scotland/">Edinburgh</a>, Glasgow) about 5½, which is a minor geomagnetic storm. Galloway in the south-west needs about Kp 6. Every UK city is compared in the <a href="/guides/northern-lights-tonight-uk/">UK forecast</a>.</p>` },
    { h: 'Scotland’s dark-sky places', html: `<ul><li><b>Galloway Forest Park:</b> named the UK’s first International Dark Sky Park in 2009. It faces north across hills, so it needs a bigger storm, but the darkness is outstanding.</li><li><b>Tomintoul and Glenlivet, Cairngorms:</b> an International Dark Sky Park in the Cairngorms National Park, and further north than Galloway.</li><li><b>Isle of Coll:</b> an International Dark Sky Community in the Inner Hebrides.</li><li><b>Moffat:</b> a Dark Sky Community in Dumfriesshire, near Galloway.</li></ul><p>Away from these, the north coast from Durness to John o’ Groats, Orkney, Shetland and the Outer Hebrides are naturally dark and face open sea to the north, which is what matters most.</p>` },
    { h: 'When to look: avoid the simmer dim', html: `<p>From about late April to mid-August the far north of Scotland never gets fully dark; Shetlanders call the bright summer nights the "simmer dim". The aurora is still there, but you cannot see it. From late August to mid-April the nights are long enough, and the weeks around the September and March equinoxes tend to bring more storms. The best hours are usually 10 pm to 2 am. Scotland’s weather is the real obstacle: watch for clear spells behind weather fronts, and move east or west to find a gap. More in <a href="/guides/best-time-to-see-the-northern-lights/">the best time to see the northern lights</a>.</p>` },
    { h: 'What it looks like from Scotland', html: `<p>Usually a grey-green glow or faint pillars low over the northern horizon, which a phone on night mode shows as green and sometimes red. In strong storms, such as 10 May 2024 and 10 October 2024, it climbed high into the sky over all of Scotland with bright pinks and reds. Use our <a href="/camera-settings/">camera settings calculator</a> to photograph it.</p>` },
    { h: 'Scottish aurora alerts', html: `<p><b>AuroraWatch UK</b>, run by Lancaster University, issues alerts from UK magnetometer readings; an amber alert means the aurora is likely visible from Scotland. The <b>Met Office</b> publishes a daily space weather forecast with an aurora outlook. The British Geological Survey runs magnetometers at Lerwick and Eskdalemuir. None of these checks your local cloud; the verdicts above do, and the <a href="/app/">Aurorama app</a> sends one alert when your exact spot turns GO.</p>` },
  ],
  faq: [
    ['Can you see the northern lights in Scotland tonight?', 'The tables at the top of this page answer that, updated every hour: live verdicts for Inverness, Aberdeen, Edinburgh and Glasgow, and the Kp each viewing spot needs compared with NOAA’s highest forecast for the next 24 hours.'],
    ['Where is the best place to see the northern lights in Scotland?', 'Shetland and Orkney, then the north coast of Caithness and Sutherland and the Outer Hebrides. They are furthest north, very dark, and look north over open sea.'],
    ['What Kp do you need to see the northern lights in Scotland?', 'About Kp 3 in Shetland, 3½ to 4 in Orkney, Caithness and Lewis, 4½ around Inverness, Aberdeen, Skye and the Cairngorms, about 5½ in Edinburgh and Glasgow, and 6 in Galloway.'],
    ['What months can you see the northern lights in Scotland?', 'From late August to mid-April. In summer the far north never gets fully dark (the "simmer dim"), so the aurora is not visible even when it is active.'],
    ['What are the mirrie dancers?', 'The Shetland and Orkney name for the northern lights, from the old Scots word for merry dancers.'],
  ],
  sources: [
    ['AuroraWatch UK (Lancaster University)', 'https://aurorawatch.lancs.ac.uk/'],
    ['Met Office: auroras', 'https://weather.metoffice.gov.uk/learn-about/space-weather/auroras'],
    ['Met Office: space weather forecast', 'https://weather.metoffice.gov.uk/specialist-forecasts/space-weather'],
    ['British Geological Survey: viewing the aurora', 'https://geomag.bgs.ac.uk/education/viewing_aurora.html'],
    ['NOAA SWPC: 3-day Kp forecast', 'https://www.swpc.noaa.gov/products/3-day-forecast'],
  ],
  related: ['northern-lights-shetland-orkney', 'northern-lights-tonight-uk', 'northern-lights-ireland'],
};
