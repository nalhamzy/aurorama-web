// Target: "northern lights colors" (Keyword Planner worldwide 1K–10K, low; KP pull 2026-12-10) with "red aurora"
// and "pink northern lights". Ours: colour by altitude with wavelengths, why the eye sees grey, and a live note on
// which colour each place on GO/MAYBE tonight is likely to see (overhead green vs red low on the horizon).
const HOUR = 3600e3;

export default {
  slug: 'northern-lights-colors',
  kind: 'learn',
  published: '2026-12-10',
  nav: 'Northern lights colors',
  dek: 'Why the aurora is green, red, pink or purple, how high each colour glows, and why cameras see more than eyes.',
  title: 'Northern Lights Colors: Green, Red, Pink and Purple',
  description: 'Northern lights colors explained: green and red from oxygen, blue and purple from nitrogen, how high each glows, and why red auroras mean a storm.',
  h1: 'Northern lights colors: what each one means',
  lede: 'The northern lights colors come from the gases in the upper atmosphere. Oxygen glows green between about 100 and 250 km up and red above that; nitrogen adds blue, violet and the pink fringe at the bottom of bright curtains. Which colours you see depends on how strong the display is, where you stand, and whether you look with your eyes or a camera.',
  live: (k) => {
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const on = k.cities.filter((c) => (k.results.get(c.slug)?.tonight.verdict ?? 'no') !== 'no').sort((a, b) => a.kpNeeded - b.kpNeeded);
    const under = on.filter((c) => c.kpNeeded <= peak - 2);
    const edge = on.filter((c) => c.kpNeeded > peak - 2);
    const link = (c) => `<a href="${k.href(c.path)}">${k.esc(c.name)}</a>`;
    const parts = [];
    if (under.length) parts.push(`<li><b>Under or near the oval, likely green, possibly overhead:</b> ${under.slice(0, 8).map(link).join(', ')}.</li>`);
    if (edge.length) parts.push(`<li><b>Near the edge, likely a low glow on the horizon, where the red top layer shows best on camera:</b> ${edge.slice(0, 8).map(link).join(', ')}.</li>`);
    return `<h2 class="h3">Tonight’s colours</h2><p class="lead">NOAA’s highest Kp for the next 24 hours is ${peak.toFixed(1)}. ${on.length ? `${on.length} of our 164 places are on GO or MAYBE tonight.` : 'None of our 164 places is on GO or MAYBE tonight, so the aurora stays over the polar regions.'}</p>${parts.length ? `<ul>${parts.join('')}</ul>` : ''}<p class="small muted">A rough guide from each place’s distance to the forecast oval; a sudden substorm can bring pinks and purples anywhere on the list.</p>`;
  },
  sections: [
    { h: 'Green: oxygen, 100 to 250 km up', html: `<p>Most aurora is green, at a wavelength of 557.7 nanometres, from oxygen atoms struck by incoming electrons. Green dominates for two reasons: at that height oxygen is plentiful and has time to release the light before bumping into another molecule, and the human eye is most sensitive to green-yellow light. A quiet arc, a twisting curtain and the pulsing patches after a substorm are usually all green.</p>` },
    { h: 'Red: oxygen high up, and the sign of a storm', html: `<p>Above about 250 km, oxygen glows red (630 nm). This emission is slow, so it only survives where the air is thin enough that the atom is not knocked out of its excited state first. Red sits on top of most displays but is faint, so you usually only notice it in strong storms, when more energy reaches those heights.</p><p>That is also why people far from the aurora zone often see red. From Germany, northern Italy or Texas during an extreme storm such as 10 May 2024, you are looking at the top of an aurora that is hundreds of kilometres away, so the high red layer is what rises above your horizon. Deep red, featureless glows during big storms can also be stable auroral red (SAR) arcs.</p>` },
    { h: 'Blue, violet, pink and purple: nitrogen', html: `<p>Nitrogen molecules, ionized by fast electrons, emit blue and violet light (391.4 and 427.8 nm), mostly at the lower, denser edge of bright curtains, often below 100 km. Neutral nitrogen adds deep red-pink at the bottom edge. When a curtain is very active, its bottom fringe turns pink or magenta, a mix of these with green. Purple usually comes from blue nitrogen blending with red oxygen, or with green in a photo. These colours are the hallmark of fast-moving, bright displays.</p>` },
    { h: 'Why the camera sees more than your eyes', html: `<p>In dim light the eye switches to its rod cells, which do not see colour. A faint aurora therefore often looks like a grey-white cloud or a pale arch, and only bright displays look clearly green or pink. A camera or phone on night mode collects light for seconds and records the true colours, so photos usually look stronger than the scene. A practical trick: if you are not sure whether a pale band is aurora or cloud, take a three-second photo. If it shows green, it is aurora. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure for your phone or camera.</p>` },
    { h: 'Which colours will you see where you are?', html: `<p>Under the auroral oval, in Tromsø, Fairbanks or Yellowknife, expect green overhead, with pink edges on active nights. At the edge of the oval, from Scotland, Minnesota or Tasmania, the aurora is usually a low glow on the horizon in which the camera picks up green below and red above. Only big storms put red and pink high in the sky at mid-latitudes. The <a href="/guides/aurora-map/">live aurora map</a> shows where the oval is now, and <a href="/guides/what-causes-the-northern-lights/">what causes the northern lights</a> explains where the particles come from.</p>` },
  ],
  faq: [
    ['What is the rarest color of the northern lights?', 'Pure blue and violet are the hardest to see: they come from nitrogen low in the atmosphere during very active displays, and the eye is not sensitive to them at night. Bright, all-sky red is also rare outside big storms.'],
    ['Why are the northern lights green?', 'Green comes from oxygen atoms 100 to 250 km up, which emit light at 557.7 nanometres when struck by electrons from space. It is also the colour our eyes pick up best at night.'],
    ['What does a red aurora mean?', 'Red comes from oxygen above about 250 km. Seeing lots of red usually means a strong geomagnetic storm, or that you are far from the aurora and only its high top shows above your horizon.'],
    ['Why do the northern lights look grey to my eyes?', 'At night the eye relies on rod cells, which do not detect colour. Faint aurora looks grey-white; only brighter displays look clearly coloured. Cameras collect more light and show the colours.'],
    ['Are pink northern lights real?', 'Yes. Pink and magenta fringes appear at the bottom edge of bright, active curtains, where nitrogen adds red and blue to the green oxygen glow.'],
  ],
  sources: [
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['Royal Museums Greenwich: what causes the northern lights', 'https://www.rmg.co.uk/stories/topics/what-causes-northern-lights-aurora-borealis-explained'],
    ['UAF Geophysical Institute: aurora forecast and FAQ', 'https://www.gi.alaska.edu/monitors/aurora-forecast'],
    ['British Geological Survey: viewing the aurora', 'https://geomag.bgs.ac.uk/education/viewing_aurora.html'],
  ],
  related: ['what-causes-the-northern-lights', 'aurora-map', 'best-time-to-see-the-northern-lights', 'aurora-on-other-planets'],
};
