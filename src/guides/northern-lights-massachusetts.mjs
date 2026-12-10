// Target: "northern lights massachusetts" (Keyword Planner worldwide 1K–10K), pulled 2026-12-09/10.
// SERP 2026-12-10: CBS Boston forecast-map articles, Patch, Time Out Boston and Boston.com storm-night pieces. They
// say "get away from city lights", but none names a viewing spot with a Kp or notes that the islands need more than
// the Berkshires. Live verdict for Boston (and Hartford for the Connecticut Valley) plus a computed Kp per spot.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const MA = (c) => c.region === 'Massachusetts' && c.country === 'United States';

// Viewing spots, easiest first (geomagnetic latitude, not map latitude, decides). [key, name, lat, lon, note]
const SPOTS = [
  ['greylock', 'Mount Greylock, the Berkshires', 42.64, -73.17, 'Highest point in the state; summit roads close for winter.'],
  ['plum', 'Plum Island, Newbury', 42.75, -70.80, 'Barrier beach in the far north-east, open sea to the north-east.'],
  ['quabbin', 'Quabbin Reservoir, central Massachusetts', 42.38, -72.28, 'Large, lightly built-up watershed; check gate hours.'],
  ['race', 'Race Point, Provincetown', 42.08, -70.21, 'Tip of Cape Cod; open Atlantic to the north.'],
  ['marconi', 'Marconi Beach, Wellfleet (Cape Cod National Seashore)', 41.89, -69.96, 'Site of the Seashore’s star parties.'],
  ['aquinnah', 'Aquinnah, Martha’s Vineyard', 41.35, -70.83, 'West tip of the Vineyard, far from mainland towns.'],
  ['nantucket', 'Nantucket', 41.28, -70.10, 'Dark island skies, but the furthest south of all.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const boston = (k) => k.by((c) => c.slug === 'boston-massachusetts')[0]?.kpNeeded ?? kpOf('race');

export default {
  slug: 'northern-lights-massachusetts',
  published: '2026-12-10',
  nav: 'Northern lights in Massachusetts',
  dek: 'Tonight’s verdict for Boston, the Kp each Massachusetts spot from Mount Greylock to Nantucket needs, and where to go.',
  title: 'Northern Lights Massachusetts: Tonight & Best Spots',
  description: 'Can you see the northern lights in Massachusetts tonight? A live verdict for Boston and the Kp each spot from Mount Greylock to Cape Cod needs.',
  h1: 'Northern lights in Massachusetts: tonight and where to look',
  lede: 'You can see the northern lights in Massachusetts during strong geomagnetic storms, best from the Berkshires, the north shore and the outer beaches of Cape Cod. On an ordinary night the aurora stays over Canada; it takes a strong storm to bring it low into the northern sky here, and Boston’s glow hides all but the brighter displays. Below is tonight’s answer, updated every hour from NOAA data and the cloud forecast, and the Kp each Massachusetts viewing spot needs.',
  cities: MA,
  live: (k) => {
    const list = k.by((c) => MA(c) || c.slug === 'hartford-connecticut').sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Massachusetts spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even the easiest spots in Massachusetts, Mount Greylock and Plum Island, need about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not a Massachusetts aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Massachusetts viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How strong a storm does Massachusetts need?', html: `<p>By our model the Kp index (0 to 9) must reach about <b>${k.fmtKp(kpOf('greylock'))} in the Berkshires, on the north shore and around the Quabbin</b>, <b>${k.fmtKp(boston(k))} in <a href="/northern-lights/boston-massachusetts/">Boston</a> and on outer Cape Cod</b>, and <b>${k.fmtKp(kpOf('nantucket'))} on Martha’s Vineyard and Nantucket</b>. That is a strong (G3) storm for the north and west of the state and close to a severe (G4) one for the islands, which lie furthest south.</p><p>NOAA’s storm scale counts about 200 G3 storms per 11-year solar cycle, on about 130 days, and about 100 G4 storms, on about 60 days, most of them in the years around solar maximum, which NASA and NOAA announced in October 2024. The G5 storm of 10–11 May 2024, the strongest in over two decades, reached Kp 9, more than any spot in the state needs. Watch the <a href="/kp-index/">live Kp index</a> for the next one.</p>` },
    { h: 'Where to watch in Massachusetts', html: `<ul><li><b>The Berkshires:</b> Mount Greylock is the highest point in Massachusetts and, by our model, among the easiest places in the state. The auto roads to the summit close for the winter season, so outside the summer months use a lower field or overlook with an open view north, and check the state park’s notices.</li><li><b>Plum Island and the north shore:</b> the most northerly coast in the state, with open sea to the north-east. Much of the island is protected land, so check which parking areas are open after dark.</li><li><b>Quabbin Reservoir:</b> the large, lightly settled watershed in central Massachusetts is one of the darker areas between Worcester and the Connecticut Valley. Check gate hours before you go.</li><li><b>Outer Cape Cod:</b> the Cape Cod National Seashore holds its star parties at Marconi Beach in Wellfleet, which the park describes as about two miles from highway lights. At Race Point in Provincetown you look north over open Atlantic, with Boston’s glow off to the west across the bay.</li><li><b>Martha’s Vineyard and Nantucket:</b> dark island skies; Nantucket’s Maria Mitchell Association runs public stargazing at its Loines Observatory. But the islands sit furthest south, so they need the biggest storms.</li></ul><p>Face north with nothing tall in the way. Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'Can you see it from Boston?', html: `<p>Only in big storms, and best by camera. Boston needs about Kp ${k.fmtKp(boston(k))}, and the city’s light hides faint displays. When a storm is on, get to a shore or hill with a dark view north (Plum Island is about an hour north), point a phone north on night mode and check the photo: it often shows red or pink that the eye sees as faint grey. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure.</p>` },
    { h: 'Weather, season and the best hours', html: `<p>Cloud decides most storm nights. Coastal storms and sea fog can cover the Cape and islands while the Berkshires are clear, and the other way round, so compare the live verdicts above (Boston for the east, Hartford for the Connecticut Valley) before choosing where to drive.</p><p>Look from late August to April, between about 10 pm and 2 am, though in a storm the aurora can appear any time it is dark. Moonless nights are best. The <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. Further north the odds improve quickly: see <a href="/guides/northern-lights-maine/">northern lights in Maine</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Massachusetts?', `Yes, during strong geomagnetic storms. By our model Mount Greylock and Plum Island need about Kp ${k.fmtKp(kpOf('greylock'))}, Boston and outer Cape Cod about Kp ${k.fmtKp(boston(k))}, and Nantucket about Kp ${k.fmtKp(kpOf('nantucket'))}.`],
    ['Will the northern lights be visible in Massachusetts tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdict for Boston checks NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in Massachusetts to see the northern lights?', 'Somewhere dark with an open view north: the Berkshires around Mount Greylock, Plum Island on the north shore, the Quabbin area, or the outer beaches of Cape Cod such as Race Point and Marconi Beach.'],
    ['Can you see the northern lights on Cape Cod?', `Yes, in strong storms. Outer Cape Cod needs about Kp ${k.fmtKp(kpOf('race'))}; its beaches are dark and Race Point faces north over open sea. A phone camera usually shows more colour than the eye.`],
    ['Which direction should I look?', 'North. Away from the biggest storms the aurora sits low on the northern horizon, so a hilltop or a north-facing beach is best.'],
  ],
  sources: [
    ['National Park Service: Cape Cod National Seashore Dark Sky Festival', 'https://www.nps.gov/caco/planyourvisit/dark-sky-festival.htm'],
    ['Maria Mitchell Association (Loines Observatory, Nantucket)', 'https://www.mariamitchell.org/'],
    ['NOAA SWPC: space weather scales (storm frequency)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['NASA Earth Observatory: historic geomagnetic storm, May 2024', 'https://science.nasa.gov/earth/earth-observatory/historic-geomagnetic-storm-dazzles-152815'],
  ],
  related: ['northern-lights-maine', 'northern-lights-new-york', 'geomagnetic-storm-today'],
};
