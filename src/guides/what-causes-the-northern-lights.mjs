// Target: "what causes the northern lights" (Keyword Planner worldwide 10K–100K, low competition), with
// "what causes the aurora borealis". Keyword Planner, 2026-12-09.
// SERP 2026-12-10 (gl=us): AI Overview present; RMG, HX, NASA JPL, PBS video. All are static explainers.
// Ours adds what is driving the aurora right now (live wind, Bz, Kp) and the colour/altitude numbers.
const HOUR = 3600e3;

export default {
  slug: 'what-causes-the-northern-lights',
  published: '2026-12-10',
  nav: 'What causes the northern lights',
  dek: 'The solar wind, Earth’s magnetic field and the upper atmosphere, step by step, with what is driving the aurora right now.',
  title: 'What Causes the Northern Lights? The Science, Step by Step',
  description: 'What causes the northern lights? How the solar wind, Earth’s magnetic field and the air make the aurora, why it has colours, and what’s driving it now.',
  h1: 'What causes the northern lights?',
  lede: 'What causes the northern lights? Charged particles from the Sun, carried by the solar wind, get steered by Earth’s magnetic field into the upper atmosphere near the poles. There they hit oxygen and nitrogen 100 to 300 km up and make them glow, the way electricity makes a neon sign glow. Here is each step, why the colours differ, and what the Sun is doing right now.',
  live: (k) => {
    const kp = k.space.live.kpFresh(k.now) ? k.space.live.kpNow : null;
    const speed = k.space.live.speed;
    const bz = [...(k.space.live.bz ?? [])].sort((a, b) => a[0] - b[0]).at(-1)?.[1];
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 72 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const wind = speed == null ? 'The solar-wind speed is not available this hour.'
      : speed >= 600 ? `The solar wind is fast right now, ${Math.round(speed)} km/s, well above the usual 300 to 450 km/s: a coronal hole stream or a CME is passing.`
        : speed >= 450 ? `The solar wind is a little faster than usual, ${Math.round(speed)} km/s.`
          : `The solar wind is calm, ${Math.round(speed)} km/s, about its usual speed.`;
    const field = bz == null ? '' : bz <= -5 ? ` Its magnetic field points south (Bz ${bz.toFixed(1)} nT), which lets energy into Earth’s magnetic field: good for aurora.`
      : bz < 0 ? ` Its magnetic field points slightly south (Bz ${bz.toFixed(1)} nT).` : ` Its magnetic field points north (Bz +${bz.toFixed(1)} nT), which keeps most of the energy out.`;
    const result = kp == null ? '' : ` The result: Kp ${kp.toFixed(1)}, ${kp >= 5 ? 'a geomagnetic storm, with the aurora pushed toward the mid-latitudes' : kp >= 4 ? 'active, with the aurora a little south of its usual band' : 'quiet, with the aurora confined to the Arctic and Antarctic'}. NOAA’s highest Kp in the next three days is ${peak.toFixed(1)}.`;
    return `<h2 class="h3">What is driving the aurora right now</h2><p class="lead">${k.esc(wind + field + result)}</p>
<dl class="glance">
  <div><dt>Solar wind</dt><dd>${speed == null ? '–' : `${Math.round(speed)} km/s`}</dd></div>
  <div><dt>Bz</dt><dd>${bz == null ? '–' : `${bz.toFixed(1)} nT`}</dd></div>
  <div><dt>Kp now</dt><dd>${kp == null ? '–' : kp.toFixed(1)}</dd></div>
  <div><dt>Peak Kp, 3 days</dt><dd>${peak.toFixed(1)}</dd></div>
</dl><p class="small muted">Updated ${k.esc(new Date(k.now).toUTCString().slice(17, 22))} UTC from NOAA SWPC real-time solar-wind and Kp data.</p>`;
  },
  sections: [
    { h: '1. The Sun sends out the solar wind', html: `<p>The Sun’s outer atmosphere, the corona, is so hot (over a million degrees) that it constantly boils off a thin stream of charged particles, mostly electrons and protons. This <b>solar wind</b> blows past Earth at 300 to 800 km/s and carries a piece of the Sun’s magnetic field with it. Two things make it stronger: <b>coronal holes</b>, open patches in the corona that release fast wind for days, and <b>coronal mass ejections (CMEs)</b>, billion-tonne clouds of plasma that reach Earth in one to four days. Big displays almost always follow a CME.</p>` },
    { h: '2. Earth’s magnetic field catches some of it', html: `<p>Earth’s magnetic field, the magnetosphere, deflects most of the solar wind. The key is the direction of the wind’s own magnetic field, called <b>Bz</b>. When it points south, opposite to Earth’s field at the front of the magnetosphere, the two connect (magnetic reconnection) and energy pours in. The night side of the magnetosphere stretches into a long tail, stores the energy, and then snaps back in bursts called <b>substorms</b>, firing electrons down the field lines toward both poles. A substorm is when a quiet arc suddenly brightens and starts to dance.</p><p>The same recipe, an atmosphere plus energetic particles steered by a magnetic field, works elsewhere too: see <a href="/guides/aurora-on-other-planets/">aurora on other planets</a>.</p>` },
    { h: '3. Why it happens near the poles', html: `<p>Earth’s magnetic field lines dive into the ground near the magnetic poles, so the incoming particles land in two rings, one around each magnetic pole: the <b>auroral ovals</b>. The northern one gives the aurora borealis, the southern one the aurora australis, usually at the same time. The rings sit roughly 2,500 km from each magnetic pole, which puts them over northern Norway, Iceland, Alaska and northern Canada. When more energy arrives, they widen toward the equator. You can watch them on the <a href="/guides/aurora-map/">live aurora map</a>.</p>` },
    { h: '4. Why the colours differ', html: `<p>The particles hit atoms and molecules in the thin upper atmosphere and leave them excited; as they settle, they give off light at fixed colours:</p><ul><li><b>Green</b> (557.7 nm): oxygen at about 100 to 250 km. The most common colour, because the eye is most sensitive to green.</li><li><b>Red</b> (630 nm): oxygen above about 250 km, where the air is thin enough for this slow glow. Seen in strong storms and from far away, as the top of a display.</li><li><b>Blue and violet:</b> nitrogen, lower down, often along the bottom edge of active curtains.</li><li><b>Pink and purple:</b> a mix of red or blue with green, often at the lower fringe during bright displays.</li></ul><p>Phone cameras pick up these colours better than the eye, which is why photos look so vivid. See <a href="/camera-settings/">camera settings</a> for the exposure to use.</p>` },
    { h: 'How often, and when', html: `<p>The Sun follows an 11-year cycle of activity. The current one, solar cycle 25, reached its maximum around October 2024 according to NASA and NOAA, and big CMEs remain common for a few years after the peak. That is why storms like those of 10 May and 10 October 2024 brought the aurora to places that rarely see it. In the Arctic, some aurora is overhead on most clear, dark nights whatever the cycle. Further south you need a storm; see <a href="/guides/geomagnetic-storm-today/">geomagnetic storm today</a> for the live level, and the <a href="/kp-index/">Kp each city needs</a>.</p>` },
  ],
  faq: [
    ['What causes the northern lights in simple terms?', 'Charged particles from the Sun are steered by Earth’s magnetic field toward the poles, where they hit oxygen and nitrogen high in the atmosphere and make them glow.'],
    ['Why are the northern lights green?', 'Green comes from oxygen atoms about 100 to 250 km up, which glow at 557.7 nanometres when struck. It is also the colour the human eye is most sensitive to, so it dominates what we see.'],
    ['Are the northern and southern lights caused by the same thing?', 'Yes. The same particles reach both magnetic poles along Earth’s field lines, so the aurora borealis and aurora australis usually happen at the same time, as near mirror images.'],
    ['Do solar flares cause the northern lights?', 'Not directly. Flares are bursts of light and radiation. The aurora comes from the solar wind and especially coronal mass ejections, which often, but not always, launch with a big flare.'],
    ['Can the northern lights be seen every night?', 'Under the auroral oval, in northern Norway, Iceland, Alaska or northern Canada, some aurora is present on most nights; you need darkness and a clear sky to see it. Further south it takes a geomagnetic storm.'],
  ],
  sources: [
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['NOAA SWPC: coronal mass ejections', 'https://www.swpc.noaa.gov/phenomena/coronal-mass-ejections'],
    ['NASA: solar cycle 25 has reached its maximum (2024)', 'https://science.nasa.gov/science-research/heliophysics/nasa-noaa-sun-reaches-maximum-phase-in-11-year-solar-cycle/'],
    ['Royal Museums Greenwich: what causes the northern lights', 'https://www.rmg.co.uk/stories/topics/what-causes-northern-lights-aurora-borealis-explained'],
  ],
  related: ['aurora-map', 'geomagnetic-storm-today', 'southern-lights-aurora-australis', 'aurora-on-other-planets'],
};
