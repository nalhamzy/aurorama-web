// Target: "northern lights washington state" (Keyword Planner worldwide 1K–10K, low competition), 2026-12-10.
// SERP 2026-12-10: Seattle Met, Spokesman-Review, ParentMap, 1889 Magazine, Only In Your State, tour-operator
// pages. They list spots but none gives a Kp per place; most say "Kp 5 or 6" for the whole state.
// Washington STATE (Seattle, Spokane), not Washington DC: the matcher uses region === 'Washington' and the
// DC city has region 'Washington DC'. Kp per spot comes from the same model as the city pages.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const WA = (c) => c.region === 'Washington' && c.country === 'United States';

// Viewing spots, easiest first. [key, name, lat, lon, note]
const SPOTS = [
  ['okanogan', 'Okanogan Highlands, near Havillah', 48.93, -119.35, 'High plateau a few miles south of the Canadian border; very few lights.'],
  ['methow', 'Methow Valley, Winthrop', 48.47, -120.18, 'East of the Cascade crest, in the mountains’ rain shadow.'],
  ['spokane-mt', 'Mount Spokane State Park', 47.92, -117.11, '5,883 ft summit north-east of Spokane; check park hours.'],
  ['orcas', 'Mount Constitution, Orcas Island', 48.68, -122.84, 'Highest point in the San Juan Islands, in Moran State Park.'],
  ['deception', 'Deception Pass, Whidbey Island', 48.40, -122.65, 'Beaches and headlands well north of Seattle’s glow.'],
  ['dungeness', 'Dungeness Spit and Sequim shore', 48.15, -123.13, 'Faces due north across the Strait of Juan de Fuca.'],
  ['rainier', 'Sunrise, Mount Rainier National Park', 46.915, -121.64, '6,400 ft; the road is open only in summer and early autumn.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;

export default {
  slug: 'northern-lights-washington',
  published: '2026-12-10',
  nav: 'Northern lights in Washington State',
  dek: 'Tonight’s verdict for Seattle and Spokane, the Kp each Washington viewing spot needs, and where to go.',
  title: 'Northern Lights Washington State: Tonight & Best Spots',
  description: 'Can you see the northern lights in Washington State tonight? Live verdicts for Seattle and Spokane, and the Kp each spot, Okanogan to Rainier, needs.',
  h1: 'Northern lights in Washington State: tonight and where to look',
  lede: 'Can you see the northern lights in Washington State? Yes, on storm nights, and more easily than in most of the lower 48: the Okanogan and Spokane need only a minor storm, Seattle a little more. (This page is about Washington State in the Pacific Northwest; Washington DC needs a far bigger storm.) The harder part is cloud, especially west of the Cascades. Below is tonight’s answer, updated every hour from NOAA data and the cloud forecast, and the Kp each Washington viewing spot needs.',
  cities: WA,
  live: (k) => {
    const list = k.by(WA).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Washington spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even the ${k.esc(SPOTS[0].name)}, the easiest spot in Washington, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not a Washington aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Washington’s best viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages; it is the Kp at which the aurora should show low on the northern horizon. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => {
    const sea = k.by((c) => c.slug === 'seattle-washington')[0];
    const spo = k.by((c) => c.slug === 'spokane-washington')[0];
    return [
      { h: 'How often can you see it from Washington?', html: `<p>By our model the Kp index (0 to 9) must reach about <b>${k.fmtKp(kpOf('okanogan'))} in the Okanogan Highlands</b>, <b>${k.fmtKp(kpOf('methow'))} in the Methow Valley and on Mount Spokane</b>, <b>${k.fmtKp(spo?.kpNeeded ?? kpOf('spokane-mt'))} in <a href="/northern-lights/spokane-washington/">Spokane</a></b>, <b>${k.fmtKp(kpOf('dungeness'))} on Whidbey, the San Juans and the Strait shore</b>, <b>${k.fmtKp(sea?.kpNeeded ?? kpOf('deception'))} in <a href="/northern-lights/seattle-washington/">Seattle</a></b> and <b>${k.fmtKp(kpOf('rainier'))} at Sunrise on Mount Rainier</b>.</p><p>NOAA’s storm scale puts it plainly: in a G2 storm (Kp 6), it says, the aurora “has been seen as low as New York and Idaho”, and NOAA counts about 600 G2 storms per 11-year solar cycle. That covers all of Washington on a clear night. The G5 storm of 10–11 May 2024, the strongest in over two decades, reached Kp 9, far above what any part of the state needs. Watch the <a href="/kp-index/">live Kp index</a> for the next one.</p>` },
      { h: 'Where to watch in Washington', html: `<ul><li><b>Okanogan Highlands and the Methow Valley:</b> the best odds in the state. They are the most northerly high ground with few towns, and they sit east of the Cascade crest, in the mountains’ rain shadow, so they see clear nights more often than Puget Sound.</li><li><b>Mount Spokane State Park:</b> a 5,883 ft summit close to Spokane. Summit Road is normally open only from 1 July to 15 October, and the park lists summer hours to dusk and winter hours to 10 pm, so check before planning a late night.</li><li><b>San Juan Islands and Whidbey Island:</b> water and dark shorelines north of Seattle’s glow. Mount Constitution on Orcas Island is the highest point in the islands; Moran State Park, where it stands, lists its hours as until dusk, so a campsite there is the way to stay after dark.</li><li><b>Strait of Juan de Fuca shore:</b> Dungeness Spit and the Sequim shore face due north across the water, the view you want, and sit in the Olympic Mountains’ rain shadow. The Pacific beaches of the Olympic coast face west, so the aurora would be off to your right.</li><li><b>Sunrise, Mount Rainier:</b> at 6,400 ft the highest point in the park you can drive to, above much of the low cloud. The Sunrise Road usually opens in late June or early July and closes in late September or early October, so it only works for late-summer storms, and the National Park Service does not allow sleeping in your vehicle at the Sunrise parking area.</li></ul><p>Many Washington state parks close to day visitors at dusk, so check the hours or book a campsite. Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
      { h: 'Clouds: the real Washington problem', html: `<p>Western Washington’s wet season, from autumn through spring, brings long spells of low cloud, so even a strong storm can pass unseen from Seattle. The east side of the state is often clear when the west is not. On a storm night, check the verdicts above for Seattle and Spokane: if Seattle says cloud and Spokane says GO, the drive east over the passes can be worth it. Winter pass conditions matter too; the drive over the Cascades can be closed or need chains.</p>` },
      { h: 'What it looks like and how to photograph it', html: `<p>From Washington the aurora usually sits low in the north as a grey-green glow or pale pillars. In dim light the eye sees little colour, while a phone on night mode, holding the shutter open for a few seconds, records the green and pink. Take a test photo toward the north: if the photo shows colour you cannot see, the aurora is there. In big storms it climbs high and turns red and pink. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure for your phone or camera.</p>` },
      { h: 'Best time and season', html: `<p>Look from late August to April, between about 10 pm and 2 am, though in a storm it can appear any time it is dark. Around midsummer the nights in northern Washington are short and never fully dark, which hides faint displays. Active nights tend to be more common around the spring and autumn equinoxes. A bright moon washes out faint displays, so the nights around new moon are best. The <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO; for a guaranteed show, compare a trip to <a href="/trips/fairbanks/">Fairbanks</a> or see <a href="/guides/northern-lights-alaska/">northern lights in Alaska</a>.</p>` },
    ];
  },
  faq: (k) => {
    const sea = k.by((c) => c.slug === 'seattle-washington')[0];
    const spo = k.by((c) => c.slug === 'spokane-washington')[0];
    return [
      ['Can you see the northern lights in Washington State?', `Yes, during geomagnetic storms. By our model the Okanogan Highlands need about Kp ${k.fmtKp(kpOf('okanogan'))}, Spokane about Kp ${k.fmtKp(spo?.kpNeeded ?? kpOf('spokane-mt'))} and Seattle about Kp ${k.fmtKp(sea?.kpNeeded ?? kpOf('deception'))}. Clouds, not distance, are the usual reason people miss it, especially west of the Cascades.`],
      ['Will the northern lights be visible in Washington tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdicts for Seattle and Spokane check NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
      ['Where is the best place in Washington to see the northern lights?', 'The Okanogan Highlands and the Methow Valley: they are the furthest north and darkest, and east of the Cascades the sky is clear more often. Near Seattle, try Whidbey Island, the San Juan Islands or the Strait of Juan de Fuca shore near Sequim, which faces due north.'],
      ['Can you see the northern lights from Seattle?', `Sometimes. Seattle needs about Kp ${k.fmtKp(sea?.kpNeeded ?? kpOf('deception'))} and a clear night, and city lights hide the fainter part of a display. Drive north or onto the islands, away from the glow, and face north over water.`],
      ['Is this about Washington DC?', 'No. This page covers Washington State in the Pacific Northwest. Washington DC is much further south in geomagnetic terms and needs a severe storm; see its own city page for tonight’s verdict.'],
    ];
  },
  sources: [
    ['NOAA SWPC: space weather scales (storm frequency)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['NPS: Sunrise, Mount Rainier National Park', 'https://www.nps.gov/mora/planyourvisit/sunrise.htm'],
    ['Washington State Parks: Mount Spokane State Park', 'https://parks.wa.gov/find-parks/state-parks/mount-spokane-state-park'],
    ['NASA Earth Observatory: historic geomagnetic storm, May 2024', 'https://science.nasa.gov/earth/earth-observatory/historic-geomagnetic-storm-dazzles-152815'],
  ],
  related: ['northern-lights-alaska', 'northern-lights-canada', 'geomagnetic-storm-today'],
};
