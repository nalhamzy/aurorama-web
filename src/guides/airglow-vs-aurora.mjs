// Target: "airglow" (Keyword Planner worldwide 1K–10K), pulled 2026-12-10.
// SERP 2026-12-10: NASA Earth Observatory images, Universe Today, Wikipedia, NPS. They explain airglow; none tells a
// reader standing under a green glow tonight whether the Kp is high enough for it to be aurora where they are.
// Ours: the physics from NASA/NPS/Lancaster, a side-by-side checklist, and a live "aurora or airglow?" helper that
// compares the current Kp with each example city's Kp needed.

const HOUR = 3600e3;
const EXAMPLES = ['tromso-norway', 'reykjavik-iceland', 'edinburgh-scotland', 'minneapolis-minnesota', 'seattle-washington', 'chicago-illinois', 'new-york-new-york', 'london-uk', 'hobart-australia'];

function call(kp, need) {
  if (need <= 1) return ['Aurora likely', 'Under the auroral oval: some aurora shows on most clear, dark nights. Airglow is there too, but much fainter.'];
  if (kp >= need) return ['Probably aurora', 'The Kp is high enough. A glow low toward the pole that has an edge, rays or changes within minutes is aurora.'];
  if (kp >= need - 1.5) return ['Could be either', 'Close to the Kp needed. Look for rays and movement, and compare the poleward sky with the opposite side.'];
  return ['Probably airglow', 'The Kp is well short of what this place needs. A faint green band, often in any direction, is most likely airglow (or light pollution).'];
}

export default {
  slug: 'airglow-vs-aurora',
  kind: 'learn',
  published: '2026-12-10',
  nav: 'Airglow vs aurora',
  dek: 'The faint glow the whole sky gives off every night: what airglow is, and how to tell it from the aurora tonight.',
  title: 'Airglow vs Aurora: How to Tell the Night Sky’s Glows Apart',
  description: 'What airglow is, why it photographs green like the aurora, and how to tell them apart by direction, movement and Kp, with a live aurora-or-airglow check.',
  h1: 'Airglow vs aurora: what is that green glow?',
  lede: 'Airglow is a faint light the upper atmosphere gives off all over the world, every night, often in the same oxygen green as the aurora. Cameras pick it up easily, so a green night-sky photo taken far from the poles is not always the aurora. Here is what it is, how to tell the two apart, and, from tonight’s live Kp, which one you are more likely looking at.',
  live: (k) => {
    const fresh = k.space.live.kpFresh(k.now) ? k.space.live.kpNow : null;
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 12 * HOUR);
    const ahead = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const kp = fresh ?? ahead;
    const list = EXAMPLES.map((s) => k.cities.find((c) => c.slug === s)).filter(Boolean);
    const rows = list.map((c) => {
      const [word, why] = call(kp, c.kpNeeded);
      const v = k.VERDICT[k.results.get(c.slug)?.tonight?.verdict ?? 'no'];
      return `<tr><td><a href="${k.href(c.path)}">${k.esc(c.name)}</a></td><td class="num">${k.fmtKp(c.kpNeeded)}</td><td><b>${k.esc(word)}</b><br><span class="small muted">${k.esc(why)}</span></td><td><span class="pill ${v.cls} pill-s">${v.shape} ${v.word}</span></td></tr>`;
    }).join('');
    const head = fresh == null
      ? `The live Kp reading is not available this hour, so this uses NOAA’s highest forecast Kp for the next 12 hours: ${ahead.toFixed(1)}.`
      : `Kp now: ${fresh.toFixed(1)}${ahead > fresh ? `, forecast to reach ${ahead.toFixed(1)} in the next 12 hours` : ''}.`;
    return `<p class="lead">${k.esc(head)} The table compares it with the Kp each example city needs for aurora.</p>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Place</th><th class="num">Kp needed</th><th>A glow seen there now is…</th><th>Aurora verdict tonight</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed comes from each city’s geomagnetic latitude (<a href="${k.href('/about/')}#kp-needed">how it works</a>). “Could be either” means within 1.5 of the Kp needed. The verdict column adds the cloud forecast and darkness. For any other place, use <a href="${k.href('/check/')}">check your spot</a>.</p>`;
  },
  sections: [
    { h: 'What airglow is', html: `<p>Airglow is light from chemical reactions high in the atmosphere, a form of chemiluminescence. In the daytime, sunlight breaks molecules apart and energises atoms; at night they recombine and give that energy back as light. NASA describes it as a thin glowing layer around the whole planet that never switches off. It is very faint, about a billion times fainter than sunlight, so it is easier to see from the International Space Station than from the ground.</p><p>Each gas glows in its own colours at its own height:</p><ul><li><b>Green, 557.7 nm:</b> atomic oxygen, about 95 to 100 km up. The brightest airglow seen from the ground, and the same oxygen line as green aurora.</li><li><b>Red, 630.0 nm:</b> also atomic oxygen, the same red line as high red aurora, and one of the lines NASA’s ICON satellite used to measure winds in the upper atmosphere.</li><li><b>Yellow-orange:</b> sodium, about 85 to 90 km up.</li><li><b>Red:</b> hydroxyl (OH), at about the same height as the sodium.</li></ul><p>The strongest emissions come from a layer between about 85 and 95 km. Its brightness changes with solar ultraviolet and the season, and it is often banded: waves in the atmosphere, some set off by thunderstorms hundreds of kilometres away, ripple the layer the way a stone ripples a pond. NASA has satellite images of such ripples spreading across Texas after a storm in April 2012.</p>` },
    { h: 'How to tell airglow from aurora', html: `<p>Both are mostly oxygen green and both sit around 100 km up, so colour alone does not settle it. Airglow and aurora are not related, though: the aurora is driven by the solar wind and Earth’s magnetic field, airglow by everyday sunlight. These checks do separate them:</p>
<div class="tablewrap"><table class="kptable"><thead><tr><th></th><th>Airglow</th><th>Aurora</th></tr></thead><tbody>
<tr><td><b>Direction</b></td><td>Any direction away from town lights, usually 10–20° above the horizon</td><td>Toward the pole (north in the northern hemisphere) unless the storm is big or you are under the oval</td></tr>
<tr><td><b>Shape</b></td><td>Smooth and fairly uniform; can be banded or wispy</td><td>Structured: arcs with an edge, rays, curtains</td></tr>
<tr><td><b>Movement</b></td><td>Bands drift and change over minutes</td><td>Can brighten, ripple and change within seconds</td></tr>
<tr><td><b>To the eye</b></td><td>Usually colourless and very faint</td><td>From faint grey to bright green and red</td></tr>
<tr><td><b>Where</b></td><td>Everywhere on Earth, every night</td><td>Around the magnetic poles; further out only in storms</td></tr>
<tr><td><b>Kp index</b></td><td>Not related</td><td>Only reaches your latitude when the Kp is high enough</td></tr>
</tbody></table></div>
<p class="small muted">Based on the US National Park Service and Lancaster University’s AuroraWatch UK.</p><p>The quickest test is the last row. If the glow is green on your phone but the Kp is far below what your place needs, it is almost certainly airglow. The <a href="/guides/northern-lights-naked-eye-vs-camera/">naked eye vs camera</a> guide explains why phones show both so strongly, and <a href="/guides/northern-lights-colors/">northern lights colours</a> what each aurora colour means.</p>` },
    { h: 'Other night-sky lights that get mistaken for aurora', html: `<ul><li><b>Light pillars.</b> Vertical columns of light standing above streetlights or other ground lights on very cold nights. They come from ice crystals in the air reflecting the lights, the same way the National Weather Service explains sun pillars at sunrise and sunset. Tell: each pillar sits over a light source, and they appear whatever the Kp.</li><li><b>Noctilucent clouds.</b> Thin, rippled clouds about 80 km up, the highest clouds on Earth. They form in summer, usually at high latitudes, and shine after sunset because they are high enough to still catch sunlight. NASA notes they have been reported further from the poles in recent decades. Tell: they appear in summer twilight, when the sky never gets fully dark, and look like rippled clouds.</li><li><b>Zodiacal light.</b> A faint cone of light rising from the horizon, sunlight scattered by dust in the solar system. Seen at dark sites in the west after evening twilight or in the east before dawn, best in spring and autumn. Tell: it points along the path of the Sun, not toward the pole.</li><li><b>Light pollution.</b> An orange or grey dome over a town, in a fixed direction, every night. Compare a photo with one taken on a quiet night.</li></ul>` },
    { h: 'Seeing and photographing airglow', html: `<p>Airglow is worth seeing for its own sake. From a really dark site with no moon, let your eyes adapt for 20 minutes or more and look 10 to 20 degrees above the horizon: the sky there is not black but faintly luminous, and sometimes you can make out broad bands. A camera on a tripod with a 15 to 30 second exposure at high ISO will often show green and sometimes red bands; our <a href="/camera-settings/">camera settings calculator</a> gives a starting exposure. At mid-latitudes, some aurora photographs posted after quiet nights show airglow, so if you want to know which one you caught, compare the photo time with the <a href="/kp-index/">Kp index</a> for that hour.</p>` },
  ],
  faq: [
    ['What is airglow?', 'A faint light given off by the upper atmosphere worldwide, every night. Atoms and molecules energised by sunlight during the day release that energy as light, mostly oxygen green at about 95 to 100 km up.'],
    ['Is airglow the same as the aurora?', 'No. Both can glow in the same oxygen green and red, but airglow is chemical light powered by everyday sunlight and covers the whole sky, while the aurora is driven by the solar wind and sits around the magnetic poles.'],
    ['Can you see airglow with the naked eye?', 'Only faintly, from a dark site without moonlight, and usually without colour: a smooth glow a little above the horizon, sometimes in bands. A camera shows it much more clearly, often green.'],
    ['Why is my night-sky photo green if there is no aurora?', 'Most likely airglow. Cameras pick up its green oxygen light easily. If the Kp index was well below what your location needs, the green is airglow, not aurora.'],
    ['What colour is airglow?', 'Mostly green from oxygen at 557.7 nm, with red from oxygen at 630.0 nm and from hydroxyl, and yellow-orange from sodium.'],
  ],
  sources: [
    ['US National Park Service: natural light in the night sky', 'https://www.nps.gov/subjects/nightskies/natural-light-in-night-sky.htm'],
    ['Lancaster University AuroraWatch UK: what is airglow?', 'https://wp.lancs.ac.uk/aurorawatchuk/2016/11/04/what-is-airglow/'],
    ['NASA Earth Observatory: airglow over the Indian Ocean', 'https://science.nasa.gov/earth/earth-observatory/airglow-over-the-indian-ocean-147367/'],
    ['NASA Earth Observatory: waves in airglow', 'https://science.nasa.gov/earth/earth-observatory/waves-in-airglow-79817/'],
    ['NASA: noctilucent clouds', 'https://science.nasa.gov/missions/aim/nasa-noctilucent-clouds'],
  ],
  related: ['northern-lights-naked-eye-vs-camera', 'northern-lights-colors', 'steve-aurora'],
};
