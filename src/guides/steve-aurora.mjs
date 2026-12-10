// Target: "steve aurora" (Keyword Planner worldwide 1K–10K), pulled 2026-12-10.
// SERP 2026-12-10: NASA 2018 feature, National Geographic, University of Calgary, Eos, news. They explain the
// discovery; none says where STEVE-type displays could show tonight or what Kp the places it was photographed need.
// Ours: the facts from MacDonald et al. 2018 (Science Advances, read via PMC) and Nishimura et al. 2019 (AGU release),
// the Kp our model gives for the places named in those studies, and tonight's GO/MAYBE sub-auroral cities.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

// Places where STEVE was photographed in the sources. [name, lat, lon, source]
const SEEN = [
  ['Regina, Saskatchewan', 50.45, -104.61, 'First photographed by Notanee Bourassa, 25 July 2016 (NASA)'],
  ['Prince George, British Columbia', 53.92, -122.75, 'Alberta Aurora Chasers photo, 10 April 2018 (AGU)'],
  ['Starland County, Alberta', 51.75, -112.3, 'Named in the University of Calgary release'],
  ['Exshaw, near Canmore, Alberta', 51.06, -115.17, 'Named in the University of Calgary release'],
  ['Invermere, British Columbia', 50.51, -116.03, 'Named in the University of Calgary release'],
  ['Keller, Washington', 48.08, -118.68, 'Photo by Rocky Raybell, 8 May 2016 (AGU)'],
].map(([name, lat, lon, note]) => ({ name, note, magLat: Math.abs(geomagneticLatitude(lat, lon)), kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }))
  .sort((a, b) => a.kp - b.kp);
const SUB = (c) => c.north && c.kpNeeded >= 2 && c.kpNeeded <= 6;
const lo = Math.min(...SEEN.map((s) => s.kp)), hi = Math.max(...SEEN.map((s) => s.kp));

export default {
  slug: 'steve-aurora',
  kind: 'learn',
  published: '2026-12-10',
  nav: 'STEVE, the aurora that is not an aurora',
  dek: 'The purple ribbon found by Alberta aurora chasers: what it is, where and when it shows, and how to photograph it.',
  title: 'STEVE Aurora: What It Is, Where to See It & How to Shoot It',
  description: 'STEVE, the purple sky ribbon found by Alberta aurora chasers: what the 2018 study showed, why it is not an aurora, where it shows and how to shoot it.',
  h1: 'STEVE: the purple “aurora” that is not an aurora',
  lede: 'STEVE is a narrow ribbon of purple or mauve light that crosses the sky from east to west, south of the usual aurora, often with a row of green “picket fence” streaks below it. Aurora chasers in Alberta photographed it for years before scientists explained it in 2018, and it turned out not to be an aurora at all. Here is what it is, where it shows, and which places are in the zone tonight.',
  live: (k) => {
    const kpNow = k.space.live.kpFresh(k.now) ? k.space.live.kpNow : null;
    const list = k.by(SUB).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const on = list.filter((c) => (k.results.get(c.slug)?.tonight?.verdict ?? 'no') !== 'no');
    const head = on.length
      ? `${on.length} of the ${list.length} sub-auroral cities we track (Kp needed between 2 and 6) are on GO or MAYBE tonight. On nights like this a STEVE arc is possible after a burst of aurora activity, though most active nights bring none.`
      : `None of the ${list.length} sub-auroral cities we track (Kp needed between 2 and 6) is on GO or MAYBE tonight, so a STEVE sighting there is unlikely. STEVE comes on active nights, when the aurora itself is in reach.`;
    const kpLine = kpNow == null ? 'The live Kp reading is not available this hour.' : `Kp now: ${kpNow.toFixed(1)}.`;
    const rows = SEEN.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${s.magLat.toFixed(1)}°</td><td class="num">${k.fmtKp(s.kp)}</td></tr>`).join('');
    return `<p class="lead">${k.esc(head)} ${k.esc(kpLine)}</p>
${on.length ? k.cityBoard(on) : ''}
<h2 class="h3">Where STEVE was photographed, and the Kp those places need</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Place</th><th class="num">Geomagnetic latitude</th><th class="num">Kp needed for aurora</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Geomagnetic latitude and Kp needed come from the same model as our city pages (<a href="${k.href('/about/')}#kp-needed">how Kp needed works</a>). They tell you when ordinary aurora reaches a place; there is no forecast for STEVE itself, so treat a GO or MAYBE in these latitudes as “worth watching for”, not as a STEVE prediction.</p>`;
  },
  sections: (k) => [
    { h: 'How amateur photographers found it', html: `<p>Sky photographers had been catching the odd purple streak for decades, and members of the <b>Alberta Aurora Chasers</b> Facebook group had nicknamed it “Steve”. In 2016 the group shared their photos with Eric Donovan of the University of Calgary and Elizabeth MacDonald of NASA, who ran the Aurorasaurus citizen-science project. On 25 July 2016, near midnight, Notanee Bourassa photographed it over Regina, Saskatchewan, while the European Space Agency’s Swarm satellite happened to fly straight through it.</p><p>The results appeared in <i>Science Advances</i> on 14 March 2018 (MacDonald et al., “New science in plain sight”). The team kept the chasers’ name and gave it a backronym: <b>Strong Thermal Emission Velocity Enhancement</b>. Chris Ratzlaff, who runs the Facebook group, was a co-author.</p>` },
    { h: 'Why STEVE is not an aurora', html: `<p>An aurora is defined by particles, electrons and protons, raining down into the atmosphere and making its gases glow. The 2018 team found no evidence of particles falling into STEVE. What Swarm measured instead, 450 km up, was a very narrow, very fast westward river of ions: about 5.5 km/s at the brightest point, with electrons heated to about 6,000 K. That is a known phenomenon called a <b>subauroral ion drift</b> (SAID), studied since the 1970s but never before linked to visible light.</p><p>A 2019 study led by Toshi Nishimura (<i>Geophysical Research Letters</i>) added the mechanism: the flowing charged particles collide and the friction heats the gas until it glows, much as the filament of an old incandescent bulb does, the comparison the AGU release makes. The 2018 paper had already noted that the mauve colour does not match the wavelengths of ordinary electron aurora.</p><p>The <b>picket fence</b> is different. These short green streaks, often seen below the purple ribbon, are caused by energetic electrons from thousands of kilometres up hitting the atmosphere, much like a regular aurora, but far south of the usual auroral zone. They appear in both hemispheres at once.</p>` },
    { h: 'Where and when STEVE shows', html: `<ul><li><b>South of the aurora.</b> In the 2016 event the arc sat near 59.5° geomagnetic latitude, about 4° closer to the equator than the main auroral oval, and about half a degree wide. The University of Calgary says it can be seen from southern Ontario and Michigan north through Canada to Alaska. The places it was photographed in the studies need Kp ${k.fmtKp(lo)} to ${k.fmtKp(hi)} for ordinary aurora by our model (table above).</li><li><b>After a substorm.</b> SAIDs appear after the expansion phase of a substorm, the burst when a quiet arc suddenly brightens and dances. The 2018 paper found STEVE typically on nights of strong substorms or storms. So if you are watching a good display from southern Canada or the northern United States, keep looking once it calms down.</li><li><b>For about an hour.</b> NASA says STEVE lasts from 20 minutes to an hour; the 2016 event ran just over an hour.</li><li><b>Spring and autumn.</b> SAIDs are more common around the equinoxes than in summer or winter, and the citizen-science reports of STEVE follow the same pattern.</li></ul>` },
    { h: 'How to recognise and photograph STEVE', html: `<p><b>What to look for:</b> a thin ribbon of pale purple or mauve light running east to west across the sky, south of the main aurora, with a beginning and an end rather than a ring. It is faint to the eye, so let a photo confirm the colour. If green vertical streaks appear beneath it like fence posts, that is the picket fence.</p><p><b>Camera:</b> use the widest lens you have, since the ribbon can cross the whole sky; a fisheye or a vertical panorama catches it best. Start from your usual aurora settings (our <a href="/camera-settings/">camera settings calculator</a> gives a starting exposure) and shorten the exposure if the picket fence is showing, because its streaks change from frame to frame. A phone on a tripod in night mode records it too. Note the time and place of each shot: Aurorasaurus and the research teams use those reports.</p>` },
    { h: 'STEVE and the aurora forecast', html: `<p>No one forecasts STEVE directly yet. What you can follow is the aurora activity that comes before it: the <a href="/kp-index/">live Kp index</a>, the solar wind (see <a href="/guides/solar-wind-speed-and-bz/">solar wind speed and Bz</a>) and the verdict for your city. By our model <a href="/northern-lights/calgary-canada/">Calgary</a> and <a href="/northern-lights/winnipeg-canada/">Winnipeg</a> sit at about the same geomagnetic latitude as Regina and the Alberta spots in the table above. The <a href="/app/">Aurorama app</a> sends one alert when your sky turns GO, which is when to start watching.</p>` },
  ],
  faq: [
    ['What does STEVE stand for?', 'Strong Thermal Emission Velocity Enhancement. It is a backronym: Alberta aurora chasers first called it Steve, and the scientists who described it in 2018 kept the name.'],
    ['Is STEVE an aurora?', 'Not in the strict sense. Aurora is made by particles falling into the atmosphere; STEVE is gas heated by a very fast, narrow flow of ions called a subauroral ion drift. The green picket fence below it is aurora-like, caused by falling electrons.'],
    ['What colour is STEVE?', 'Mostly mauve or purple, often with green picket-fence streaks beneath it. It is faint, so a camera shows the colour better than the eye.'],
    ['Where can you see STEVE?', 'South of the usual auroral zone, mostly reported from southern Canada and the northern United States: the University of Calgary says from southern Ontario and Michigan north to Alaska.'],
    ['When does STEVE appear?', 'On active nights, typically after a substorm, and it lasts about 20 minutes to an hour. Reports are more common around the spring and autumn equinoxes.'],
  ],
  sources: [
    ['NASA: mystery of purple lights in sky solved with help from citizen scientists (2018)', 'https://www.nasa.gov/science-research/heliophysics/mystery-of-purple-lights-in-sky-solved-with-help-from-citizen-scientists/'],
    ['MacDonald et al. 2018, Science Advances: New science in plain sight (full text, PMC)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5851661/'],
    ['AGU: scientists discover what powers celestial phenomenon STEVE (2019)', 'https://news.agu.org/press-release/scientists-discover-what-powers-celestial-phenomenon-steve/'],
    ['University of Calgary: space physicists and citizen scientists shed light on STEVE', 'https://www.ucalgary.ca/news/space-physicists-and-citizen-scientists-shed-light-mystery-steve'],
  ],
  related: ['northern-lights-canada', 'northern-lights-naked-eye-vs-camera', 'northern-lights-colors'],
};
