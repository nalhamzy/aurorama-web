// Target: "aurora borealis" (Keyword Planner worldwide 100K–1M, low, KP pull 2026-12-09) via "what is the aurora
// borealis" and "aurora borealis meaning" (1K–10K, KP 2026-12-10). The definition hub: what it is, the name, where and
// when, borealis vs australis. The physics lives in what-causes-the-northern-lights, so this page links there rather
// than repeating it (one primary keyword per page).
const HOUR = 3600e3;

export default {
  slug: 'what-is-the-aurora-borealis',
  kind: 'learn',
  published: '2026-12-10',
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
    return `<p class="lead">Kp is ${kp.toFixed(1)} now, with a high of ${peak.toFixed(1)} forecast in the next 24 hours. ${where}</p><figure class="mapfig">${k.polarMap({ rays: k.rays, north: true, rot: -45, dots: north.map((c) => ({ ...c, cls: k.results.get(c.slug)?.tonight.verdict ?? 'no', label: c.place, href: k.href(c.path) })), title: 'The aurora borealis now' })}<figcaption class="small muted">The northern auroral oval from NOAA’s latest OVATION model, with tonight’s verdicts. Bigger version: the <a href="${k.href('/guides/aurora-map/')}">live aurora map</a>.</figcaption></figure>`;
  },
  sections: [
    { h: 'The aurora borealis in one paragraph', html: `<p>The Sun sends out a constant stream of charged particles, the solar wind. Earth’s magnetic field steers some of them toward the magnetic poles, where they hit oxygen and nitrogen 100 to 300 km up. Those gases glow, the way a neon tube does: oxygen green and red, nitrogen blue and purple. The glow forms a ring around each magnetic pole, the auroral oval, which grows and moves south when the solar wind is strong. The step-by-step physics is in <a href="/guides/what-causes-the-northern-lights/">what causes the northern lights</a>, and the colours in <a href="/guides/northern-lights-colors/">northern lights colors</a>.</p>` },
    { h: 'What the name means', html: `<p><i>Aurora</i> is the Roman goddess of the dawn and <i>boreas</i> the Greek north wind, so aurora borealis means "northern dawn". The name is usually credited to Galileo, who used it in 1619, perhaps because a red aurora low in the north can look like a sunrise in the wrong place. The southern lights are the aurora australis, from the Latin for "southern". Many northern peoples had their own names: in Finnish it is <i>revontulet</i>, "fox fires", from a tale of an Arctic fox sweeping sparks off the snow with its tail.</p>` },
    { h: 'Where you can see it', html: `<p>On most nights the aurora borealis sits over a band about 2,000 to 3,000 km from the north magnetic pole: northern Norway, Sweden and Finland, Iceland, Greenland, Alaska and northern Canada. Places such as <a href="/northern-lights/tromso-norway/">Tromsø</a>, Abisko, Fairbanks and Yellowknife see it on many clear nights each season. During geomagnetic storms the oval expands south, over Scotland, the northern United States, Germany and beyond; during extreme storms like 10 May 2024 it was seen as far south as Mexico and southern Europe. Each city’s threshold is on the <a href="/kp-index/">Kp index page</a>.</p>` },
    { h: 'When you can see it', html: `<p>The aurora happens day and night, all year, but it is only visible in a dark sky. In the far north that means roughly September to March, when nights are long enough; in the midnight-sun months it is invisible there. The best hours are usually around 10 pm to 2 am, and clear skies matter as much as solar activity. More in <a href="/guides/best-time-to-see-the-northern-lights/">the best time to see the northern lights</a>.</p>` },
    { h: 'Aurora borealis vs aurora australis', html: `<p>They are the same phenomenon in two hemispheres, fed by the same solar wind, so they usually appear at the same time and roughly mirror each other. The northern lights are far better known because much more land and many more people lie under the northern oval. The southern oval mostly sits over Antarctica and the Southern Ocean and reaches Tasmania, New Zealand and southern South America only during storms. See the <a href="/guides/southern-lights-aurora-australis/">southern lights guide</a>.</p>` },
  ],
  faq: [
    ['What is the aurora borealis in simple terms?', 'It is the northern lights: light in the night sky made when particles from the Sun hit gases high in Earth’s atmosphere near the North Pole and make them glow.'],
    ['What is the difference between the aurora borealis and the northern lights?', 'None. Aurora borealis is the scientific name; northern lights is the everyday name for the same thing.'],
    ['What does aurora borealis mean?', 'Northern dawn: Aurora was the Roman goddess of the dawn and Boreas the Greek god of the north wind. Galileo is usually credited with the name, in 1619.'],
    ['Where is the best place to see the aurora borealis?', 'Under the auroral oval: northern Norway (Tromsø, Lofoten), Swedish and Finnish Lapland (Abisko, Rovaniemi), Iceland, Alaska (Fairbanks) and northern Canada (Yellowknife, Whitehorse), on clear, dark nights between September and March.'],
    ['Is the aurora borealis dangerous?', 'No. It happens 100 km or more above the ground and poses no danger to people watching it. Strong geomagnetic storms can affect satellites, radio and power grids, which space weather forecasters monitor.'],
  ],
  sources: [
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['NOAA SWPC: aurora 30-minute forecast', 'https://www.swpc.noaa.gov/products/aurora-30-minute-forecast'],
    ['Royal Museums Greenwich: what causes the northern lights', 'https://www.rmg.co.uk/stories/topics/what-causes-northern-lights-aurora-borealis-explained'],
    ['UAF Geophysical Institute: aurora forecast', 'https://www.gi.alaska.edu/monitors/aurora-forecast'],
  ],
  related: ['what-causes-the-northern-lights', 'aurora-map', 'northern-lights-colors'],
};
