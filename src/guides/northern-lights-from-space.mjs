// Target: "northern lights from space" (1K–10K), "aurora borealis from iss" (100–1K). Keyword Planner, United States,
// "discover new keywords" pull by the main session, 2026-12-12.
// SERP check 2026-12-12 (web search): NASA Earth Observatory image pages (one photo each), NASA image galleries, news
// write-ups of astronaut photos. They show pictures; none explains the geometry (how high the aurora is compared with
// the station, how far an astronaut can see it), or why the station so often meets the southern aurora and only meets
// the northern one over Canada. Ours: that geometry from NOAA and NASA numbers, a diagram drawn to scale, and a live
// table, from the site's own IGRF apex model and NOAA's Kp, of how close each of the station's turning points comes to
// the auroral oval right now. No photographs (text, table and an SVG diagram only).
import { geomagneticLatitude, ovalBoundary } from '../model.mjs';

const R = 6371, ISS_KM = 400, INC = 51.6, KM_PER_DEG = 111.2;
// Ground distance at which a point at height h2 is still above the horizon of an observer at height h1 (km).
const sightKm = (h1, h2) => Math.round(R * (Math.acos(R / (R + h1)) + Math.acos(R / (R + h2))));
const SIGHT_110 = sightKm(ISS_KM, 110), SIGHT_250 = sightKm(ISS_KM, 250);
// The station's turning points (its farthest north and south) at 30° steps of longitude, with what lies below.
const TURNS = [
  [-180, 'the Bering Sea', 'the South Pacific'], [-150, 'the Gulf of Alaska', 'the South Pacific'], [-120, 'British Columbia', 'the South Pacific'],
  [-90, 'northern Ontario', 'the southeast Pacific'], [-60, 'Labrador', 'the Falkland Islands area'], [-30, 'the North Atlantic', 'the South Atlantic'],
  [0, 'the London area', 'the South Atlantic'], [30, 'Ukraine and Belarus', 'the Southern Ocean, south of Africa'], [60, 'the Russia–Kazakhstan border', 'the southern Indian Ocean'],
  [90, 'southern Siberia', 'the southern Indian Ocean'], [120, 'the Russia–China border', 'the Southern Ocean, south of Australia'], [150, 'the Sea of Okhotsk', 'the Southern Ocean, south of Tasmania'],
].map(([lon, north, south]) => ({ lon, north, south, mN: geomagneticLatitude(INC, lon), mS: Math.abs(geomagneticLatitude(-INC, lon)) }));
const best = (key) => TURNS.reduce((a, b) => (b[key] > a[key] ? b : a));
const bestN = best('mN'), bestS = best('mS');
const worstN = TURNS.reduce((a, b) => (b.mN < a.mN ? b : a));
const lonLabel = (lon) => (lon === 0 ? '0°' : lon === -180 ? '180°' : lon < 0 ? `${-lon}° W` : `${lon}° E`);

// Scale diagram: 1 px = 8 km. Earth's surface as an arc, the station at 400 km, an aurora curtain from 100 to 300 km.
function diagram() {
  const S = 8, Rp = R / S, cx = 320, cy = 250 + Rp;
  const at = (deg, km) => { const a = (deg * Math.PI) / 180; const r = Rp + km / S; return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; };
  const f = (p) => p.map((v) => v.toFixed(1)).join(',');
  const issDeg = -12, aurDeg = 11; // about 2,600 km of ground between them
  const iss = at(issDeg, ISS_KM), a0 = at(aurDeg, 100), a1 = at(aurDeg, 300);
  const arc = (km) => `M${f(at(-24, km))} A${(Rp + km / S).toFixed(1)},${(Rp + km / S).toFixed(1)} 0 0 1 ${f(at(24, km))}`;
  const groundKm = Math.round(((aurDeg - issDeg) * Math.PI / 180) * R);
  return `<figure><svg viewBox="0 0 640 290" width="100%" role="img" aria-label="Scale drawing: the space station at 400 km and an aurora from 100 to 300 km high, about ${groundKm.toLocaleString('en-US')} km away" style="display:block;max-width:640px;background:#0b1226;border:1px solid #222d52;border-radius:14px">
<defs><linearGradient id="cur" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#4dff9a"/><stop offset="0.55" stop-color="#4dff9a" stop-opacity="0.7"/><stop offset="1" stop-color="#ff5d73" stop-opacity="0.8"/></linearGradient></defs>
<path d="${arc(0)} L640,290 L0,290 Z" fill="#14305a"/>
<path d="${arc(100)}" fill="none" stroke="#3a4a7a" stroke-dasharray="3 4"/><path d="${arc(300)}" fill="none" stroke="#3a4a7a" stroke-dasharray="3 4"/><path d="${arc(ISS_KM)}" fill="none" stroke="#5a6aa0" stroke-dasharray="1 5"/>
<line x1="${a0[0].toFixed(1)}" y1="${a0[1].toFixed(1)}" x2="${a1[0].toFixed(1)}" y2="${a1[1].toFixed(1)}" stroke="url(#cur)" stroke-width="9" stroke-linecap="round"/>
<line x1="${iss[0].toFixed(1)}" y1="${iss[1].toFixed(1)}" x2="${a1[0].toFixed(1)}" y2="${a1[1].toFixed(1)}" stroke="#c9d3ff" stroke-dasharray="5 5"/>
<circle cx="${iss[0].toFixed(1)}" cy="${iss[1].toFixed(1)}" r="5" fill="#fff"/>
<text x="${(iss[0] - 10).toFixed(0)}" y="${(iss[1] - 12).toFixed(0)}" fill="#fff" font-size="13">Space station, ~400 km</text>
<text x="${(a1[0] + 12).toFixed(0)}" y="${(a1[1] + 4).toFixed(0)}" fill="#ff9aa8" font-size="12">red tops, ~300 km</text>
<text x="${(a0[0] + 12).toFixed(0)}" y="${(a0[1] + 4).toFixed(0)}" fill="#4dff9a" font-size="12">green base, ~100 km</text>
<text x="18" y="278" fill="#9fb0e0" font-size="12">Earth’s surface · dashed: 100 and 300 km · dotted: 400 km · drawn to scale, 1 px = 8 km</text>
</svg><figcaption class="small muted">To scale: the station and an aurora curtain about ${groundKm.toLocaleString('en-US')} km away along the ground. The station flies above the green base of the aurora and at about the height of its red tops, so astronauts see most of it from the side or from above.</figcaption></figure>`;
}

export default {
  slug: 'northern-lights-from-space',
  kind: 'learn',
  published: '2026-12-12',
  nav: 'Northern lights from space',
  dek: 'How the aurora looks from the space station: the heights, how far astronauts can see it, and where the station meets the oval, live.',
  title: 'Northern Lights From Space: The Aurora Seen From the ISS',
  description: 'The northern lights from space: why the ISS flies at the aurora’s height, how far astronauts see it, and where its orbit meets the oval right now.',
  h1: 'The northern lights from space: what the ISS sees, and when',
  lede: 'From the International Space Station the aurora is not overhead, it is below and beside you: NOAA puts the aurora between 80 and 500 km up, and the station orbits at roughly 370 to 460 km. Astronauts look across and down onto the green curtains, with red tops reaching up toward their own height. Whether they see it on a given orbit depends on how close the station’s path comes to the auroral oval, which the table below works out live, and on the space weather.',
  live: (k) => {
    const fresh = k.space.live?.kpFresh?.(k.now);
    const slot = (k.space.kp?.slots ?? []).find((s) => k.now >= s.time && k.now < s.time + 3 * 3600e3);
    const kp = fresh ? k.space.live.kpNow : slot?.kp ?? 2;
    const edge = ovalBoundary(kp);
    const gap = (m) => { const d = edge - m; return d <= 0 ? '<b>over the oval</b>' : `${Math.round(d)}° · ${Math.round((d * KM_PER_DEG) / 100) * 100} km`; };
    const rows = TURNS.map((t) => `<tr><td>${lonLabel(t.lon)}</td><td>${k.esc(t.north.replace(/^the /, ''))}</td><td class="num">${t.mN.toFixed(0)}°</td><td class="num">${gap(t.mN)}</td><td>${k.esc(t.south.replace(/^the /, ''))}</td><td class="num">${t.mS.toFixed(0)}°</td><td class="num">${gap(t.mS)}</td></tr>`).join('');
    return `<p class="lead">Kp now: <b>${kp.toFixed(1)}</b>${fresh ? ' (NOAA estimate)' : ' (NOAA 3-hour forecast)'}. By our model, the equatorward edge of the auroral oval sits near <b>${edge.toFixed(1)}°</b> geomagnetic latitude.</p>
<h2 class="h3">Where the station’s orbit meets the auroral oval, right now</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Longitude</th><th>Farthest north, over</th><th class="num">Mag. lat.</th><th class="num">Gap to oval</th><th>Farthest south, over</th><th class="num">Mag. lat.</th><th class="num">Gap to oval</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">The station’s orbit is inclined 51.6°, so it turns back at 51.6° N and 51.6° S. Mag. lat.: the geomagnetic (IGRF apex) latitude of that turning point, the frame the aurora rings around. Gap: how far the oval’s equatorward edge (66.5° − 1.8 × Kp in our model) lies poleward of it; "over the oval" means the station passes above the aurora zone. From 400 km an aurora at 110 km stays above the horizon up to about ${SIGHT_110.toLocaleString('en-US')} km away, so even a gap of 20° (2,200 km) leaves it in view on the limb. Each orbit lands about 22.9° further west, so the turning points sweep every longitude within a day.</p>
${diagram()}`;
  },
  sections: (k) => [
    { h: 'Can you see the northern lights from space?', html: `<p>Yes, and astronauts photograph them often. NASA’s Earth Observatory has published many of their pictures: a green aurora over the southern Indian Ocean taken on 29 May 2010 from about 350 km up, during a geomagnetic storm most likely set off by a coronal mass ejection five days earlier, and curtains over Ontario, Canada, photographed by astronaut Randy Bresnik on 15 September 2017; the same page has a time-lapse from 28 September 2017 made of nearly 1,000 frames shot over 15 minutes. The colours are the ones you see from the ground: green from oxygen at about 558 nanometres, red from the longer 630-nanometre line (see <a href="${k.href('/guides/northern-lights-colors/')}">northern lights colours</a>).</p>` },
    { h: 'The heights: the station flies at the top of the aurora', html: `<p>NOAA’s Space Weather Prediction Center says the aurora typically forms 80 to 500 km above Earth’s surface. NASA gives the space station’s altitude as 370 to 460 km. The bright green part is near the bottom of that range and the faint red tops near the top, so from the station most of an aurora is below or level with you. That is why astronaut photos show the aurora as a glowing layer lying along the curve of the Earth rather than overhead. (Not every glow in those pictures is aurora: see <a href="${k.href('/guides/airglow-vs-aurora/')}">airglow vs aurora</a>.)</p><p>Height also sets how far the station can see. A point 400 km up has a horizon about ${sightKm(ISS_KM, 0).toLocaleString('en-US')} km away along the ground; an aurora 110 km up stays above that horizon out to about ${SIGHT_110.toLocaleString('en-US')} km, and its 250 km parts out to about ${SIGHT_250.toLocaleString('en-US')} km (simple sphere geometry with Earth’s radius of 6,371 km, ignoring refraction). So the aurora does not need to be under the station to be seen: it is visible on the limb from a long way off.</p>` },
    { h: 'Why the ISS meets the southern lights more often', id: 'south', html: `<p>The station’s orbit is inclined 51.6°, so it never flies farther north or south than 51.6° latitude. What matters for the aurora is geomagnetic latitude, and the two magnetic poles are not opposite each other. By our model the station gets closest to the northern oval over ${k.esc(bestN.north)}, where its turning point is at about ${bestN.mN.toFixed(0)}° geomagnetic, and farthest from it over ${k.esc(worstN.north)} (${worstN.mN.toFixed(0)}°). In the south it reaches about ${bestS.mS.toFixed(0)}° geomagnetic over ${k.esc(bestS.south)}, within about ${Math.max(0, 66.5 - bestS.mS).toFixed(0)}° of the southern oval’s edge even at Kp 0 and inside it from about Kp ${k.fmtKp((66.5 - bestS.mS) / 1.8)} (the edge is at 66.5° at Kp 0 and ${ovalBoundary(1).toFixed(1)}° at Kp 1 in our model).</p><p>So the station flies over the southern aurora on quiet nights, while over the north it needs some activity, about Kp ${k.fmtKp((66.5 - bestN.mN) / 1.8)} over Canada, to pass above the oval rather than look at it from the side. It fits the two NASA photos above: the southern one was taken over the southern Indian Ocean, the northern one over Ontario, close to where the station’s path comes nearest the northern oval. For the southern lights from the ground, see the <a href="${k.href('/guides/southern-lights-aurora-australis/')}">aurora australis guide</a>.</p>` },
    { h: 'The orbit, and why some nights are better', html: `<p>NASA’s orbit tutorial gives the station’s numbers: an inclination of 51.6°, 90 to 93 minutes an orbit, generally 15.5 to 15.9 orbits a day, and each orbit shifted about 22.9° of longitude to the west. So on any day the station crosses the high-latitude part of its path many times, at different longitudes each time, and only the passes on the night side can show the aurora well. A geomagnetic storm pushes the oval toward the equator, which brings it under more of those passes: at Kp 5 our model puts the oval’s edge at about ${ovalBoundary(5).toFixed(1)}° geomagnetic, close to the station’s northern turning points over North America. Check the <a href="${k.href('/guides/geomagnetic-storm-today/')}">geomagnetic storm page</a> and the <a href="${k.href('/guides/auroral-oval/')}">auroral oval guide</a> for where it is now.</p>` },
    { h: 'And from the ground?', html: `<p>The view from below is the one you can have. The same storm that lights up the station’s window can reach far south: the <a href="${k.href('/')}">city verdicts</a> say whether tonight is worth going out where you are, and the <a href="${k.href('/guides/aurora-map/')}">aurora map</a> shows the oval from above, the way an astronaut would see it, with your cloud cover on top. Curious about auroras beyond Earth? See <a href="${k.href('/guides/aurora-on-other-planets/')}">aurora on other planets</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights from space?', 'Yes. Astronauts on the International Space Station photograph auroras often; NASA’s Earth Observatory publishes many of the pictures. From the station the aurora appears as a glowing green layer below and beside you, with red tops reaching toward the station’s height.'],
    ['How high is the aurora compared with the ISS?', 'NOAA says the aurora typically forms 80 to 500 km up. NASA gives the station’s altitude as 370 to 460 km, so the station flies above the bright green part of the aurora and at about the height of its faint red tops.'],
    ['Does the ISS fly over the aurora?', `Sometimes. Its orbit only reaches 51.6° latitude. By our model it passes over the southern oval on quiet nights south of Australia (about ${bestS.mS.toFixed(0)}° geomagnetic), while over the north it gets closest above Canada (about ${bestN.mN.toFixed(0)}°) and needs some geomagnetic activity to pass over the oval.`],
    ['How far away can astronauts see the aurora?', `A long way. From 400 km up, an aurora 110 km high stays above the horizon out to about ${SIGHT_110.toLocaleString('en-US')} km along the ground, and its higher parts farther still, so astronauts often see it on the horizon without flying over it.`],
    ['Why are so many ISS aurora photos of the southern lights?', 'Because of where the magnetic poles are. The station’s farthest-south points south of Australia and in the southern Indian Ocean come much closer to the southern auroral oval than any of its northern points come to the northern one.'],
  ],
  sources: [
    ['NOAA SWPC: aurora (80 to 500 km)', 'https://www.spaceweather.gov/phenomena/aurora'],
    ['NASA: International Space Station reference (altitude, inclination)', 'https://www.nasa.gov/reference/international-space-station/'],
    ['NASA Johnson Space Center: space station orbit tutorial', 'https://eol.jsc.nasa.gov/Tools/orbitTutorial.htm'],
    ['NASA Earth Observatory: aurora australis observed from the ISS (2010)', 'https://science.nasa.gov/earth/earth-observatory/aurora-australis-observed-from-the-international-space-station-44348'],
    ['NASA Earth Observatory: cruising past the aurora borealis (2017)', 'https://science.nasa.gov/earth/earth-observatory/cruising-past-the-aurora-borealis-147984'],
    ['NOAA SWPC: planetary K-index', 'https://www.spaceweather.gov/products/planetary-k-index'],
  ],
  related: ['aurora-on-other-planets', 'auroral-oval', 'airglow-vs-aurora', 'southern-lights-aurora-australis'],
};
