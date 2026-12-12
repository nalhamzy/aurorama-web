// Target: "auroral oval" (Keyword Planner worldwide 1K–10K; KP pull 2026-12-10).
// SERP 2026-12-10: UAF Geophysical Institute (1981 Alaska Science Forum), Britannica, NASA outreach, Australian
// BoM space weather, ESA image, research papers. Good definitions, but none gives a usable Kp-to-latitude table
// with real places or shows the oval live. /guides/aurora-map/ is the map page; this page explains the oval.
import { ovalBoundary, geomagneticLatitude } from '../model.mjs';

const HOUR = 3600e3;
// Our model: the oval's night-side equatorward edge sits at 66.5 - 1.8*Kp magnetic latitude (model.mjs), and the
// aurora can be seen low on the horizon from about 4 degrees further out: 62.5 - 1.8*Kp (geo.mjs kpNeededFor).
const seenTo = (kp) => 62.5 - 1.8 * kp;
const MAG_FAI = geomagneticLatitude(64.84, -147.72).toFixed(1); // Fairbanks
const MAG_ARK = geomagneticLatitude(64.54, 40.54).toFixed(1); // Arkhangelsk, Russia

export default {
  slug: 'auroral-oval',
  kind: 'live',
  published: '2026-12-10',
  nav: 'The auroral oval',
  dek: 'What the auroral oval is, why it rings the magnetic pole, and how far it reaches at each Kp, with real places.',
  title: 'Auroral Oval: What It Is and How Far It Reaches at Each Kp',
  description: 'The auroral oval explained: why it circles the magnetic pole, why it sits lower at night, and how far it reaches at Kp 0 to 9, with real cities, live.',
  h1: 'The auroral oval: what it is and how far it reaches',
  lede: 'The auroral oval is the ring around each magnetic pole where the aurora happens: a band of glow, a few degrees of latitude wide, that is there day and night and grows toward the equator when geomagnetic activity rises. Where you stand relative to it decides whether the aurora is overhead, low on the horizon or out of sight. Below: the oval right now, and how far it reaches at every Kp level, with real places.',
  live: (k) => {
    const kp = k.space.live.kpEstimate(k.now);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const line = seenTo(kp);
    const inside = k.cities.filter((c) => c.north && Math.abs(c.magLat) >= line);
    const dots = k.cities.filter((c) => c.north).map((c) => ({ ...c, cls: Math.abs(c.magLat) >= ovalBoundary(kp) ? 'go' : Math.abs(c.magLat) >= line ? 'maybe' : 'no', label: c.place, href: k.href(c.path) }));
    const cur = Math.max(0, Math.min(9, Math.floor(kp)));
    const rows = Array.from({ length: 10 }, (_, n) => {
      const lo = seenTo(n);
      const ex = k.cities.filter((c) => Math.abs(c.magLat) >= lo && Math.abs(c.magLat) < lo + 1.8)
        .sort((a, b) => Math.abs(a.magLat) - Math.abs(b.magLat)).slice(0, 4)
        .map((c) => `<a href="${k.href(c.path)}">${k.esc(c.name)}</a>`).join(', ');
      return `<tr${n === cur ? ' style="font-weight:700"' : ''}><td class="num">${n}${n === cur ? ' <span class="small muted">(now)</span>' : ''}</td><td class="num">${ovalBoundary(n).toFixed(1)}°</td><td class="num">${lo.toFixed(1)}°</td><td>${ex || '<span class="muted">none of our 164 places</span>'}</td></tr>`;
    }).join('');
    return `<p class="lead">Kp is ${kp.toFixed(1)} now and NOAA’s highest forecast for the next 24 hours is ${peak.toFixed(1)}. At Kp ${kp.toFixed(1)} our model puts the oval’s night-side edge at about ${ovalBoundary(kp).toFixed(1)}° magnetic latitude, and the aurora can be seen low on the horizon down to about ${line.toFixed(1)}°. That takes in ${inside.length} of the ${k.cities.filter((c) => c.north).length} northern places we cover.</p>
<figure class="mapfig">${k.polarMap({ rays: k.rays, north: true, rot: -45, dots, title: 'The northern auroral oval now' })}<figcaption class="small muted">The northern oval now, seen from above the North Pole, from NOAA’s OVATION model (green rays). Notice it is centred off the geographic pole, toward Greenland and Canada. Dots, by our Kp rule at the current Kp: green under the oval’s edge, amber close enough to see it low on the horizon, grey out of reach. Cloud is not counted here; for tonight’s cloud-checked verdicts see the <a href="${k.href('/guides/aurora-map/')}">live aurora map</a>.</figcaption></figure>
<h2 class="h3">How far the oval reaches at each Kp</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th class="num">Kp</th><th class="num">Oval edge (overhead)</th><th class="num">Seen low on the horizon to</th><th>Places that come into view at this Kp</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Latitudes are magnetic (modified-apex) latitudes, north or south. The oval edge is 66.5 − 1.8 × Kp and the visibility line 62.5 − 1.8 × Kp, the rule of thumb behind every "Kp needed" on this site (<a href="${k.href('/about/#kp-needed')}">how it is worked out</a>). Places listed sit just inside the visibility line for that Kp, so at a lower Kp they are out of reach. A rule of thumb for the night side of the oval; real storms are lumpier.</p>`;
  },
  sections: [
    { h: 'What the auroral oval is', html: `<p>The aurora is not a random glow that appears over the Arctic: it lives in two rings, one around each pole. The University of Alaska Fairbanks Geophysical Institute describes them as twin halos, each a band of faint auroral glow with the visible arcs and curtains embedded in it, pivoting around the geomagnetic poles, which lie near Thule in Greenland and Vostok in Antarctica. NOAA puts the usual viewing zone between about 60 and 75 degrees of latitude, north and south, with the light itself forming 80 to 500 km above the ground.</p><p>The oval is always there, day and night, summer and winter. What changes is its size and brightness, and whether it is dark where it passes. The aurora under it can only be seen at night; in summer the midnight sun hides it entirely at auroral latitudes. Astronauts see the oval from the side: see <a href="/guides/northern-lights-from-space/">the northern lights from space</a>.</p>` },
    { h: 'Why an oval around the magnetic pole?', html: `<p>Earth’s magnetic field guides the electrons that make the aurora, and NOAA describes how that guidance shapes it into two ovals, approximately centred on the magnetic poles. The particles travel along field lines and come down into the atmosphere where those lines meet it, in a ring at high magnetic latitude, rather than spreading evenly over the polar cap.</p><p>Because the ring is centred on the magnetic pole and not the geographic one, it sits at different geographic latitudes around the world. The northern magnetic pole lies on the Greenland and Canadian side of the Arctic, so the oval dips further south over Alaska, Canada and Iceland than over Scandinavia and Siberia. Fairbanks in Alaska, at 64.8°N, is at ${MAG_FAI}° magnetic latitude and sits under the oval most nights; Arkhangelsk in Russia, at 64.5°N, is at only ${MAG_ARK}° and needs some activity to see it. Magnetic latitude, not the latitude on your map, is the number that matters, which is why every place on this site has its own.</p>` },
    { h: 'How the oval grows with the Kp index', html: `<p>In quiet conditions, the Geophysical Institute notes, the ovals contract toward the poles and become narrow; during active conditions they grow in diameter and widen, and during major storms NOAA describes them expanding away from the poles. The Kp index (0 to 9), a three-hourly measure of how disturbed the magnetic field is, tracks that growth.</p><p>Our model uses a straight-line rule: the oval’s night-side edge sits at about <b>66.5° minus 1.8° per Kp step</b> of magnetic latitude, so each step moves it roughly 200 km toward the equator. Because the aurora is so high, you can see its top from about 4° beyond that edge, low on the horizon, which gives the visibility line in the table: <b>62.5° minus 1.8° per Kp</b>. Australia’s Bureau of Meteorology draws a similar equatorward visibility line beyond its modelled oval, assuming an aurora height of 150 km. Turned round, that is how each place’s "Kp needed" on this site is worked out. Every city’s number is on the <a href="/kp-index/">Kp index page</a>.</p>` },
    { h: 'Day side and night side', html: `<p>The oval is not a perfect circle centred on the pole. The Geophysical Institute explains that both ovals are displaced toward the night side of the Earth, so they reach lower latitudes at night than in the day. Over Alaska, for example, the day side of the oval usually lies about 500 km north of the Beaufort Sea coast, while at night it extends down over the land.</p><p>Since the Earth turns under the oval, which stays fixed facing the Sun, a place at the right magnetic latitude slides under the bulging night side each evening. That is one reason displays tend to peak in the hours around local midnight, and why a forecast for "tonight" is really a forecast for where the night side will reach. The rule of thumb in the table above describes that night side.</p>` },
    { h: 'How NOAA models the oval: OVATION', html: `<p>The live oval on this page and on most aurora apps comes from NOAA’s <b>OVATION</b> model, an empirical model of aurora intensity developed at the Johns Hopkins University Applied Physics Laboratory. It takes the solar-wind speed and magnetic field measured at the L1 point, about 1.5 million km sunward of Earth, and predicts the oval 30 to 90 minutes ahead: the time the solar wind takes to reach us. When that data is missing it falls back on the Kp index, with no lead time. NOAA estimates viewing probability as rising in a straight line with the modelled intensity.</p><p>OVATION shows where the aurora is, not whether your sky is clear. For that, the <a href="/guides/aurora-map/">live aurora map</a> puts tonight’s cloud-checked verdicts for 164 places on both ovals, and <a href="/check/">check your spot</a> does it for wherever you are.</p>` },
  ],
  faq: [
    ['What is the auroral oval?', 'A ring around each geomagnetic pole where the aurora occurs: a band of faint glow with the visible arcs and curtains embedded in it. It is there at all times, and grows toward the equator when geomagnetic activity rises.'],
    ['Why is the auroral oval centred on the magnetic pole?', 'Because Earth’s magnetic field guides the charged particles that cause the aurora. They follow field lines down into the atmosphere in a ring around the magnetic pole, which is offset from the geographic pole toward Greenland and Canada in the north.'],
    ['How big is the auroral oval?', 'On quiet nights its night-side edge sits near 66° magnetic latitude and it is narrow. In our model the edge moves about 1.8° of latitude, roughly 200 km, toward the equator with each step of the Kp index, reaching about 50° at Kp 9.'],
    ['Why is the aurora oval lower at night?', 'Both ovals are displaced toward the night side of the Earth, so they reach lower latitudes at night than during the day. As the Earth turns, your location passes under the bulging night side in the hours around midnight.'],
    ['Where can I see the auroral oval live?', 'The map at the top of this page shows the northern oval from NOAA’s OVATION model, refreshed every hour. Our live aurora map shows both hemispheres with tonight’s cloud-checked verdicts for 164 places.'],
  ],
  sources: [
    ['UAF Geophysical Institute: the auroral oval', 'https://www.gi.alaska.edu/alaska-science-forum/auroral-oval'],
    ['NOAA SWPC: aurora', 'https://www.spaceweather.gov/phenomena/aurora'],
    ['NOAA SWPC: aurora 30-minute forecast (OVATION)', 'https://www.spaceweather.gov/products/aurora-30-minute-forecast'],
    ['NOAA SWPC: planetary K-index', 'https://www.spaceweather.gov/products/planetary-k-index'],
    ['Australian Bureau of Meteorology: auroral oval and the limits of visibility', 'https://sws.bom.gov.au/Aurora/3/1'],
  ],
  related: ['aurora-map', 'what-causes-the-northern-lights', 'geomagnetic-storm-today', 'northern-lights-from-space'],
};
