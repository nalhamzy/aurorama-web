// Target: "aurora borealis" (Keyword Planner worldwide 100K–1M, low, KP pull 2026-12-09) via "what is the aurora
// borealis" and "aurora borealis meaning" (1K–10K, KP 2026-12-10). The definition hub: what it is, the name, where and
// when, borealis vs australis. The physics lives in what-causes-the-northern-lights, so this page links there rather
// than repeating it (one primary keyword per page).
const HOUR = 3600e3;

export default {
  slug: 'what-is-the-aurora-borealis',
  kind: 'learn',
  published: '2026-12-10',
  updated: '2026-12-21',
  nav: 'What is the aurora borealis?',
  dek: 'The aurora borealis in plain words: what it is, where the name comes from, where and when to see it, and where it is right now.',
  title: 'What Is the Aurora Borealis? Meaning, Where & When',
  description: 'What is the aurora borealis? The northern lights in plain words: what they are, what the name means, where and when to see them, and where they are now.',
  h1: 'What is the aurora borealis?',
  lede: 'What is the aurora borealis? It is the scientific name for the northern lights: curtains, arcs and glows of green, red and purple light in the night sky, made when particles from the Sun strike the upper atmosphere around the North Pole. Its twin around the South Pole is the aurora australis, the southern lights. Here is what it is, where the name comes from, where and when you can see it, and where it is right now.',
  live: (k) => {
    const kp = k.space.live.kpEstimate(k.now);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const north = k.cities.filter((c) => c.north);
    const go = north.filter((c) => k.results.get(c.slug)?.tonight.verdict === 'go');
    const maybe = north.filter((c) => k.results.get(c.slug)?.tonight.verdict === 'maybe');
    const link = (c) => `<a href="${k.href(c.path)}">${k.esc(c.name)}</a>`;
    const where = go.length || maybe.length
      ? `Tonight the aurora borealis is a GO in ${go.length ? go.slice(0, 6).map(link).join(', ') : 'none of our places'}${maybe.length ? `, and a MAYBE in ${maybe.slice(0, 6).map(link).join(', ')}` : ''}.`
      : 'Tonight no northern place we track is on GO or MAYBE, because of cloud, daylight or a quiet sun.';
    // How far south the oval's edge reaches at the 24-hour peak, from each place's own Kp threshold.
    const inReach = north.filter((c) => c.kpNeeded <= peak).sort((a, b) => b.kpNeeded - a.kpNeeded);
    const reach = inReach.length
      ? ` At that peak the edge of the oval reaches ${inReach.length} of the ${north.length} northern places we track; the farthest south of them is ${link(inReach[0])} (needs Kp ${k.fmtKp(inReach[0].kpNeeded)}).`
      : '';
    return `<p class="lead">Kp is ${kp.toFixed(1)} now, with a high of ${peak.toFixed(1)} forecast in the next 24 hours.${reach} ${where}</p><figure class="mapfig">${k.polarMap({ rays: k.rays, north: true, rot: -45, dots: north.map((c) => ({ ...c, cls: k.results.get(c.slug)?.tonight.verdict ?? 'no', label: c.place, href: k.href(c.path) })), title: 'The aurora borealis now' })}<figcaption class="small muted">The northern auroral oval from NOAA’s latest OVATION model, with tonight’s verdicts. Bigger version: the <a href="${k.href('/guides/aurora-map/')}">live aurora map</a>.</figcaption></figure>`;
  },
  sections: [
    { h: 'The aurora borealis in one paragraph', html: `<p>The Sun sends out a constant stream of charged particles, the solar wind. Earth’s magnetic field steers some of them toward the magnetic poles, where they hit oxygen and nitrogen 100 to 300 km up. Those gases glow, the way a neon tube does: oxygen green and red, nitrogen blue and purple. The glow forms a ring around each magnetic pole, the auroral oval, which grows and moves south when the solar wind is strong. The step-by-step physics is in <a href="/guides/what-causes-the-northern-lights/">what causes the northern lights</a>, and the colours in <a href="/guides/northern-lights-colors/">northern lights colors</a>.</p>` },
    { h: 'What the name means', html: `<p><i>Aurora</i> is the Roman goddess of the dawn and <i>boreas</i> the Greek north wind, so aurora borealis means "northern dawn". The name is usually credited to Galileo, who used it in 1619, perhaps because a red aurora low in the north can look like a sunrise in the wrong place. The southern lights are the aurora australis, from the Latin for "southern". Many northern peoples had their own names: in Finnish it is <i>revontulet</i>, "fox fires", from a tale of an Arctic fox sweeping sparks off the snow with its tail.</p>` },
    { h: 'Where you can see it', html: `<p>On most nights the aurora borealis sits over a band about 2,000 to 3,000 km from the north magnetic pole: northern Norway, Sweden and Finland, Iceland, Greenland, Alaska and northern Canada. Places such as <a href="/northern-lights/tromso-norway/">Tromsø</a>, Abisko, Fairbanks and Yellowknife see it on many clear nights each season. During geomagnetic storms the oval expands south, over Scotland, the northern United States, Germany and beyond; during extreme storms like 10 May 2024 it was seen as far south as Mexico and southern Europe. Each city’s threshold is on the <a href="/kp-index/">Kp index page</a>.</p>` },
    { h: 'When you can see it', html: `<p>The aurora happens day and night, all year, but it is only visible in a dark sky. In the far north that means roughly September to March, when nights are long enough; in the midnight-sun months it is invisible there. The best hours are usually around 10 pm to 2 am, and clear skies matter as much as solar activity. More in <a href="/guides/best-time-to-see-the-northern-lights/">the best time to see the northern lights</a>.</p>` },
    { h: 'The aurora borealis in numbers', html: `<ul>
<li><b>Colours from two oxygen lines.</b> The common green is oxygen light at 557.7 nm; the deep red higher up is oxygen at 630.0 nm. Nitrogen adds the blue and purple fringes. Why the eye and a camera see them differently: <a href="/guides/northern-lights-naked-eye-vs-camera/">naked eye vs camera</a>.</li>
<li><b>From Sun to sky in 15 hours to several days.</b> NOAA says the fastest Earth-directed coronal mass ejections arrive in as little as 15 to 18 hours and slower ones take several days, which is why big aurora nights are forecast one to three days ahead. More in <a href="/guides/what-is-a-cme/">what is a CME</a>.</li>
<li><b>Kp 0 to 9, every three hours.</b> The Kp index measures how disturbed Earth’s magnetic field is. NOAA calls Kp 5 a G1 (minor) storm and Kp 9 a G5 (extreme) storm. In the model behind this site, each step of Kp moves the oval’s edge about 1.8° of magnetic latitude, roughly 200 km, toward the equator. Your town’s number is on the <a href="/kp-index/">Kp index page</a>.</li>
<li><b>Solar maximum.</b> On 15 October 2024 NASA, NOAA and the Solar Cycle Prediction Panel announced that the Sun had reached the maximum period of solar cycle 25, which could continue for about a year. Big storms stay possible well after the peak, as the 10 May 2024 G5 storm showed. Details in <a href="/guides/solar-maximum-solar-cycle-25/">solar maximum</a>.</li>
</ul>` },
    { h: 'Aurora borealis vs aurora australis', html: `<p>They are the same phenomenon in two hemispheres, fed by the same solar wind, so they usually appear at the same time and roughly mirror each other. The northern lights are far better known because much more land and many more people lie under the northern oval. The southern oval mostly sits over Antarctica and the Southern Ocean and reaches Tasmania, New Zealand and southern South America only during storms. See the <a href="/guides/southern-lights-aurora-australis/">southern lights guide</a>.</p>` },
  ],
  faq: [
    ['What is the aurora borealis in simple terms?', 'It is the northern lights: light in the night sky made when particles from the Sun hit gases high in Earth’s atmosphere near the North Pole and make them glow.'],
    ['What is the difference between the aurora borealis and the northern lights?', 'None. Aurora borealis is the scientific name; northern lights is the everyday name for the same thing.'],
    ['What does aurora borealis mean?', 'Northern dawn: Aurora was the Roman goddess of the dawn and Boreas the Greek god of the north wind. Galileo is usually credited with the name, in 1619.'],
    ['Where is the best place to see the aurora borealis?', 'Under the auroral oval: northern Norway (Tromsø, Lofoten), Swedish and Finnish Lapland (Abisko, Rovaniemi), Iceland, Alaska (Fairbanks) and northern Canada (Yellowknife, Whitehorse), on clear, dark nights between September and March.'],
    ['How fast does the aurora borealis arrive after a solar eruption?', 'NOAA says the fastest Earth-directed coronal mass ejections reach Earth in as little as 15 to 18 hours; slower ones take several days. That is why strong aurora nights can be forecast one to three days ahead.'],
    ['What Kp do you need to see the aurora borealis?', 'It depends on where you are. Under the auroral oval (Tromsø, Fairbanks, Yellowknife) almost any Kp will do on a clear, dark night. Mid-latitude places need a storm: NOAA calls Kp 5 a G1 storm and Kp 9 a G5 storm. Our Kp index page lists the number for each city.'],
    ['Is the aurora borealis dangerous?', 'No. It happens 100 km or more above the ground and poses no danger to people watching it. Strong geomagnetic storms can affect satellites, radio and power grids, which space weather forecasters monitor.'],
  ],
  sources: [
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['NOAA SWPC: aurora 30-minute forecast', 'https://www.swpc.noaa.gov/products/aurora-30-minute-forecast'],
    ['Royal Museums Greenwich: what causes the northern lights', 'https://www.rmg.co.uk/stories/topics/what-causes-northern-lights-aurora-borealis-explained'],
    ['UAF Geophysical Institute: aurora forecast', 'https://www.gi.alaska.edu/monitors/aurora-forecast'],
    ['NOAA SWPC: coronal mass ejections', 'https://www.swpc.noaa.gov/phenomena/coronal-mass-ejections'],
    ['NOAA SWPC: space weather scales (G1–G5)', 'https://www.swpc.noaa.gov/noaa-scales-explanation'],
    ['NASA: Sun reaches maximum phase in 11-year solar cycle (15 Oct 2024)', 'https://science.nasa.gov/science-research/heliophysics/nasa-noaa-sun-reaches-maximum-phase-in-11-year-solar-cycle/'],
  ],
  related: ['what-causes-the-northern-lights', 'aurora-map', 'northern-lights-colors'],
};
