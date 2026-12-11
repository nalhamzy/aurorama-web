// Target: "northern lights connecticut" (Keyword Planner worldwide 1K–10K), 2026-12-11.
// SERP 2026-12-11: Patch, NBC Connecticut, Yahoo/CT Insider storm-night posts and a tour-operator page. They say
// "eastern or northwestern Connecticut" but none gives a Kp per place, notices that the shore faces the wrong way,
// or says that state parks close at sunset.
// Live verdict for Hartford plus a computed Kp for Connecticut spots.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor, kpOdds } from '../geo.mjs';

const HOUR = 3600e3;
const CT = (c) => c.region === 'Connecticut' && c.country === 'United States';

// Viewing spots. [key, name, lat, lon, note]
const SPOTS = [
  ['salisbury', 'Salisbury, Northwest Corner', 42.03, -73.43, 'Litchfield Hills at the New York and Massachusetts line, the state’s far north-west.'],
  ['norfolk', 'Norfolk, Litchfield Hills', 41.99, -73.2, 'High, rural hill town in the north of the Litchfield Hills.'],
  ['legion', 'American Legion State Forest, Barkhamsted', 41.94, -72.97, 'State forest with a campground, the legal way to be in a park after sunset.'],
  ['white', 'White Memorial Foundation, Litchfield', 41.72, -73.22, 'Where the Litchfield Hills Amateur Astronomy Club holds star parties.'],
  ['thompson', 'West Thompson Dam, Thompson (Quiet Corner)', 41.95, -71.9, 'The Last Green Valley holds night-sky programs in a dark field here.'],
  ['mashamoquet', 'Mashamoquet Brook State Park, Pomfret', 41.86, -71.98, 'Quiet Corner park with a campground.'],
  ['hammonasset', 'Hammonasset Beach State Park, Madison', 41.26, -72.55, 'On Long Island Sound: the open water faces south, the wrong way.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }))
  .sort((a, b) => a.kp - b.kp);
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const hartford = (k) => k.by((c) => c.slug === 'hartford-connecticut')[0]?.kpNeeded ?? kpOf('mashamoquet');

export default {
  slug: 'northern-lights-connecticut',
  published: '2026-12-10',
  nav: 'Northern lights in Connecticut',
  dek: 'Tonight’s verdict for Hartford, the Kp each Connecticut spot needs from the Northwest Corner to the shore, and why the shore faces the wrong way.',
  title: 'Northern Lights Connecticut: Tonight’s Forecast & Spots',
  description: 'Can you see the northern lights in Connecticut tonight? Live verdict for Hartford, the Kp each spot needs, and why the Litchfield Hills beat the shore.',
  h1: 'Northern lights in Connecticut: tonight and where to look',
  lede: 'You can see the northern lights in Connecticut only in strong geomagnetic storms, and where you stand matters: the Litchfield Hills in the north-west need the least activity and the Long Island Sound shore the most. Below is tonight’s answer for Hartford, updated every hour from NOAA data and the cloud forecast, and the Kp each Connecticut viewing spot needs.',
  cities: CT,
  live: (k) => {
    const list = k.by(CT).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Connecticut spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even ${k.esc(SPOTS[0].name)}, the easiest spot in Connecticut, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not a Connecticut aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)} <span class="small muted">(${s.kp.toFixed(1)})</span></td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td><td class="small">${k.esc(kpOdds(s.kp).short)}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Connecticut’s viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th><th>How often</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon. The figure in brackets is the unrounded value. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it. "How often" uses NOAA’s count of storm days per 11-year solar cycle.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How often can you see it from Connecticut?', html: `<p>By our model the Kp index (0 to 9) must reach about <b>${k.fmtKp(kpOf('salisbury'))} in the Northwest Corner</b> around Salisbury and Norfolk, <b>${k.fmtKp(hartford(k))} in <a href="/northern-lights/hartford-connecticut/">Hartford</a></b> and the Quiet Corner, and <b>${k.fmtKp(kpOf('hammonasset'))} on the Long Island Sound shore</b>. A Kp of 7 is a strong (G3) storm, which NOAA counts on about 130 days per 11-year solar cycle, and NOAA’s scale says G3 aurora has been seen “as low as Illinois and Oregon”, well south of Connecticut. A Kp of 8 is a severe (G4) storm, on about 60 days per cycle. These days cluster around solar maximum, and the cycle is now past its peak.</p><p>The state is small, so the spread is small: the whole of Connecticut sits within about ${(Math.round((kpOf('hammonasset') - kpOf('salisbury')) * 10) / 10).toFixed(1)} Kp. The aurora is centred on the geomagnetic pole, and over New England equal geomagnetic latitude runs from west-north-west to east-south-east, so the north-west corner gets it first and the eastern Quiet Corner, at the same latitude, needs about as much as Hartford. The G5 storm of 10–11 May 2024, the strongest in over two decades, reached Kp 9, enough for every spot in the table. Watch the <a href="/kp-index/">live Kp index</a>.</p>` },
    { h: 'Where to watch in Connecticut', html: `<ul><li><b>Litchfield Hills and the Northwest Corner:</b> the lowest Kp in the state, high ground and the fewest lights. Salisbury, Norfolk and the hills around them have open fields and hilltops facing north. The White Memorial Foundation in Litchfield hosts the Litchfield Hills Amateur Astronomy Club’s star parties.</li><li><b>Quiet Corner (north-east):</b> no Kp advantage over Hartford, but much darker. The Last Green Valley, the national heritage corridor around Thompson, Putnam and Pomfret, calls itself the last dark sky in the Boston-to-Washington corridor and runs night-sky programs in a dark field near West Thompson Dam.</li><li><b>Around Hartford:</b> drive north up the Connecticut River valley or west into the hills to put the city’s glow behind you, not in front.</li><li><b>Campgrounds:</b> Connecticut Visit names American Legion State Forest in Barkhamsted and Mashamoquet Brook State Park in Pomfret among the state campgrounds for a night under the stars; check their seasons before you go.</li></ul><p>Face north with nothing tall in the way. Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'Why the shore is the wrong way round', html: `<p>Connecticut’s coast faces south across Long Island Sound. The open water view that makes a beach good for sunsets and stars points away from the aurora, and when you turn round to face north you look inland across the I-95 towns and the glow of New Haven, Bridgeport or New London. The shore also needs the most activity in the state by our model, about Kp ${k.fmtKp(kpOf('hammonasset'))}. If you live on the coast, drive north, not to the beach. In a storm strong enough to reach the shore, a phone on night mode pointed north from a dark field will show more than your eyes: the camera often picks up red or pink that the eye sees as faint grey. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure.</p>` },
    { h: 'State parks close at sunset', html: `<p>Plan this before a storm night. Connecticut’s Department of Energy and Environmental Protection says state park and forest recreation areas are open “from sunrise until sunset”, and to vehicles from 8 a.m. to sunset, so a state park car park is not a legal place to wait for an aurora. Your options are a state campground while it is in season, an organised night such as a Last Green Valley program or a club star party, or public land and roadside pull-offs that are not closed at night. Never block a farm gate or a road, and tell someone where you are going.</p>` },
    { h: 'Best time and season', html: `<p>Look from late August to April, between about 10 pm and 2 am, though in a storm it can appear any time it is dark. Active nights tend to be a little more common around the spring and autumn equinoxes, and the nights around new moon are best. The <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. North of the border the odds improve: see <a href="/guides/northern-lights-massachusetts/">northern lights in Massachusetts</a> and <a href="/guides/northern-lights-new-york/">New York</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Connecticut?', `Yes, but only in strong geomagnetic storms. By our model the Northwest Corner needs about Kp ${k.fmtKp(kpOf('salisbury'))}, Hartford about Kp ${k.fmtKp(hartford(k))} and the Long Island Sound shore about Kp ${k.fmtKp(kpOf('hammonasset'))}.`],
    ['Will the northern lights be visible in Connecticut tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdict for Hartford checks NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in Connecticut to see the northern lights?', 'The Litchfield Hills in the Northwest Corner, around Salisbury and Norfolk, need the least activity. The Quiet Corner in the north-east, around Thompson and Pomfret, needs about as much as Hartford but is much darker.'],
    ['Can you see the northern lights from the Connecticut shore?', `Only in the biggest storms. The shore needs about Kp ${k.fmtKp(kpOf('hammonasset'))} by our model, and its open view faces south over Long Island Sound, away from the aurora. Drive inland and north instead.`],
    ['Are Connecticut state parks open at night?', 'Not for day visitors. Connecticut DEEP says state park and forest recreation areas are open from sunrise until sunset. Staying at a state campground in season, or joining an organised night-sky event, is the legal way to be there after dark.'],
  ],
  sources: [
    ['NOAA SWPC: space weather scales (G3–G4 aurora, storm frequency)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['CT DEEP: policies for state parks and forests (hours)', 'https://portal.ct.gov/DEEP/State-Parks/Policies---CT-State-Parks-and-Forests'],
    ['CTvisit: stargazing and astrotourism in Connecticut', 'https://ctvisit.com/articles/stargazing-astrotourism-connecticut'],
    ['The Last Green Valley: the night sky over the Last Green Valley', 'https://thelastgreenvalley.org/the-night-sky-over-the-last-green-valley'],
    ['NASA Earth Observatory: historic geomagnetic storm, May 2024', 'https://science.nasa.gov/earth/earth-observatory/historic-geomagnetic-storm-dazzles-152815'],
  ],
  related: ['northern-lights-massachusetts', 'northern-lights-new-york', 'northern-lights-usa'],
};
