// Target: "can you see northern lights with naked eye" (Keyword Planner worldwide 1K–10K, rising; KP pull 2026-12-10).
// Ranking pages are news explainers ("phones see more"). Ours adds a Kp-by-city table of what the eye is likely to see,
// computed from each city's distance to the forecast oval edge, and tonight's GO/MAYBE places sorted by brightness.
// Colour physics lives in northern-lights-colors.mjs; this page is about brightness and visibility.

const HOUR = 3600e3;
const TABLE = ['tromso-norway', 'rovaniemi-finland', 'reykjavik-iceland', 'fairbanks-alaska', 'inverness-scotland', 'edinburgh-scotland', 'minneapolis-minnesota', 'seattle-washington', 'chicago-illinois', 'berlin-germany', 'london-uk'];
const KPS = [3, 5, 7, 9];

// Rule of thumb from the site model: at Kp = kpNeeded the visible edge of the aurora sits near the spot;
// every 1 Kp above that moves the oval about 1.8° of geomagnetic latitude closer.
function eye(kp, kpNeeded) {
  const m = kp - kpNeeded;
  if (m < 0) return { cls: 'muted', word: 'Not expected' };
  if (m < 1.5) return { cls: '', word: 'Camera glow' };
  if (m < 3) return { cls: '', word: 'Pale arc' };
  if (kp >= 5 && m >= 5) return { cls: 'b', word: 'Bright, colour' };
  return { cls: 'b', word: 'Green arc' };
}

export default {
  slug: 'northern-lights-naked-eye-vs-camera',
  kind: 'learn',
  published: '2026-12-10',
  nav: 'Naked eye vs camera',
  dek: 'What the aurora really looks like to the eye at each Kp, why phones show more, and how to tell it from cloud or airglow.',
  title: 'Can You See the Northern Lights With the Naked Eye?',
  description: 'Yes, but brightness decides what you see. What faint and strong aurora look like to the eye, why phones show more, and a Kp table for 11 cities.',
  h1: 'Can you see the northern lights with the naked eye?',
  lede: 'Yes, you can see the northern lights with the naked eye, but how they look depends on how bright the display is. A faint aurora looks like a grey-white arc or a pale cloud that a phone photo turns green; a strong one is plainly green, moves, and can fill the sky with curtains and pink edges. Below: what each level of activity looks like to the eye, what to expect at a given Kp in eleven cities, and how to give your eyes the best chance.',
  live: (k) => {
    const kpNow = k.space.live.kpFresh(k.now) ? k.space.live.kpNow : null;
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const on = k.cities.filter((c) => (k.results.get(c.slug)?.tonight.verdict ?? 'no') !== 'no').sort((a, b) => a.kpNeeded - b.kpNeeded);
    const link = (c) => `<a href="${k.href(c.path)}">${k.esc(c.name)}</a>`;
    const groups = [
      ['Likely bright enough for green to the eye (well inside the oval)', on.filter((c) => peak - c.kpNeeded >= 3)],
      ['Probably a pale grey or faintly green arc to the eye', on.filter((c) => peak - c.kpNeeded >= 1.5 && peak - c.kpNeeded < 3)],
      ['Near the edge: expect a low glow the camera sees better than you do', on.filter((c) => peak - c.kpNeeded < 1.5)],
    ].filter(([, l]) => l.length);
    const list = groups.length ? `<ul>${groups.map(([h, l]) => `<li><b>${h}:</b> ${l.slice(0, 8).map(link).join(', ')}${l.length > 8 ? ` and ${l.length - 8} more` : ''}.</li>`).join('')}</ul>` : '';
    const intro = `Kp now: ${kpNow == null ? 'not available this hour' : kpNow.toFixed(1)}. NOAA’s highest Kp for the next 24 hours: ${peak.toFixed(1)}. ${on.length ? `${on.length} of our ${k.cities.length} places are on GO or MAYBE tonight.` : `None of our ${k.cities.length} places is on GO or MAYBE tonight (cloud, daylight or a quiet sun).`}`;
    const cities = TABLE.map((s) => k.cities.find((c) => c.slug === s)).filter(Boolean);
    const head = KPS.map((x) => `<th>Kp ${x}</th>`).join('');
    const rows = cities.map((c) => `<tr><td><a href="${k.href(c.path)}">${k.esc(c.name)}</a></td>${KPS.map((kp) => { const e = eye(kp, c.kpNeeded); return `<td${e.cls === 'muted' ? ' class="muted"' : ''}>${e.cls === 'b' ? `<b>${e.word}</b>` : e.word}</td>`; }).join('')}</tr>`).join('');
    return `<h2 class="h3">How bright is it likely to look tonight?</h2><p class="lead">${k.esc(intro)}</p>${list}
<h2 class="h3">What the eye is likely to see at each Kp</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Place</th>${head}</tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">A rule of thumb from each place’s distance to the edge of the auroral oval in our model (the same one behind the city verdicts), on a clear, moonless night away from lights. <b>Camera glow</b>: low in the north, often only obvious on a phone. <b>Pale arc</b>: visible to the eye, mostly grey-white. <b>Green arc</b>: clearly green when it brightens. <b>Bright, colour</b>: green overhead or high in the sky, with movement and pink edges in surges. Substorms can briefly lift any of these a step.</p>`;
  },
  sections: [
    { h: 'Why the eye sees grey and the phone sees green', html: `<p>Your retina has two kinds of light sensor. <b>Cones</b> give colour but need fairly bright light; <b>rods</b> work in dim light but see only black and white. The US National Park Service sums it up as cones for colour vision and rods for black and white at low light levels. A faint aurora is too dim to wake the cones, so the rods report it as a grey-white glow, even though its light is mostly green.</p><p>As a display brightens, the cones start to register it and the green appears, first in the brightest parts, then everywhere. That is why the same night can go from “is that a cloud?” to unmistakable green in a few minutes. The British Geological Survey notes that faint aurora may look white or grey to the eye and that a camera, being more sensitive, picks up the colour. For which colour comes from which gas and height, see <a href="/guides/northern-lights-colors/">northern lights colors</a>.</p>` },
    { h: 'Faint, moderate, strong: what each looks like', html: `<ul><li><b>Faint (camera-first).</b> A smooth, pale band or patch low over the northern horizon, easy to mistake for thin cloud or the glow of a distant town. Stars shine through it. A three-second phone photo shows it green. This is the usual view near the edge of the oval.</li><li><b>Moderate.</b> A distinct arc across the north, grey-white to pale green, sometimes with faint vertical rays. It may hold still for long stretches, then slowly brighten or drift.</li><li><b>Strong.</b> Clearly green curtains with folds and rays, moving across the sky in seconds to minutes, often with a pink or purple lower edge. NOAA describes arcs that twist and sway near midnight and can expand to fill the whole sky, moving rapidly and becoming very bright.</li><li><b>After the peak.</b> Diffuse, cloud-like patches that pulse on and off, often for hours before dawn. These can be faint to the eye even under the oval.</li></ul><p>Under the auroral oval, in places like Tromsø or Fairbanks, the moderate and strong kinds are common on clear nights. Far from it, even a big storm is often a camera-first glow, unless the storm is big enough to put the oval close to you, as on 10 May 2024.</p>` },
    { h: 'Why phones and cameras show more', html: `<p>Your eye cannot add up light over seconds. A camera can: a phone’s night mode takes several exposures over one to a few seconds and stacks them, and a camera on a tripod can leave its shutter open for 5 to 15 seconds. That piles up enough light to show colour and detail the eye never saw. NASA notes that digital camera sensors are sensitive enough to record auroras you cannot see with the naked eye.</p><p>So a vivid photo does not mean the sky looked like that, and a photo that matches what you saw would be a very bright night. If the photos online made you expect neon green, compare like with like: look for videos shot in real time, not long exposures. For a proper exposure on your phone or camera, use our <a href="/camera-settings/">camera settings calculator</a>.</p>` },
    { h: 'Is it aurora, cloud or airglow?', html: `<ul><li><b>Stars.</b> Thin aurora does not hide stars. Cloud does: if a band blots out the stars behind it, it is cloud.</li><li><b>Direction and shape.</b> In the northern hemisphere away from the Arctic, aurora sits over the northern horizon, often as an arc parallel to it, with rays pointing up. A glow over a town in any direction is light pollution.</li><li><b>Change.</b> Aurora brightens, fades, drifts or grows rays within minutes. Cloud drifts with the wind.</li><li><b>Airglow.</b> The upper atmosphere glows faintly every night, also in oxygen green. The National Park Service describes airglow as a vague, smooth light brighter toward the horizon, sometimes banded, and often colourless to the eye. Lancaster University’s <a href="https://wp.lancs.ac.uk/aurorawatchuk/2016/11/04/what-is-airglow/" rel="noopener">AuroraWatch UK</a> notes that aurora is very structured while airglow is generally quite uniform and covers the whole sky. Because both photograph green, a phone picture alone does not prove aurora at mid-latitudes; a glow that sits only in the north, has an edge or rays, and changes with the Kp index is aurora.</li></ul><p>If you are unsure, check the <a href="/kp-index/">Kp index now</a>: a pale band in the north on a Kp 6 night is very probably aurora; the same band on a Kp 1 night in southern England is probably not.</p>` },
    { h: 'Give your eyes the best chance', html: `<ol><li><b>Dark-adapt.</b> The chemical that gives rods their night sensitivity, rhodopsin, takes 20 to 40 minutes to build up, according to an NPS article on dark adaptation, and a few seconds of bright light undoes it. Arrive early and stay out of headlights.</li><li><b>Use red light.</b> Dim red light barely affects rhodopsin. Turn your phone to minimum brightness or a red filter, and look at the screen as little as possible.</li><li><b>Look slightly to the side.</b> Rods sit around the edge of the retina, so a faint glow is easier to see out of the corner of your eye: astronomers call this averted vision.</li><li><b>Get away from lights and the moon.</b> Streetlights and a bright moon wash out faint aurora. A strong display shows through both; a faint one does not.</li><li><b>Face the right way and wait.</b> Look north (south in the southern hemisphere) with a clear horizon. Activity comes in surges, so give it an hour or two. The <a href="/check/">check-your-spot tool</a> gives the best hour tonight for where you are.</li></ol>` },
  ],
  faq: [
    ['Can you see the northern lights without a camera?', 'Yes. Bright displays are plainly visible and green to the eye, especially under the auroral oval in places like Tromsø, Lapland, Iceland or Fairbanks. Faint displays, common at mid-latitudes, can look like a pale grey cloud that only a camera shows as green.'],
    ['Why do the northern lights look better on my phone?', 'A phone on night mode gathers light for one to several seconds and stacks the frames, while your eye cannot add up light over time. In dim light the eye also relies on rod cells, which do not see colour.'],
    ['What Kp do I need to see the aurora with my own eyes?', 'It depends on where you are. Under the oval, aurora is visible to the eye at almost any Kp on a clear dark night. Further south you need a Kp a few points above what your location needs just to see it on camera; the table on this page shows the steps for eleven cities.'],
    ['How long does it take for your eyes to adjust to the dark?', 'About 20 to 40 minutes for full night sensitivity. A few seconds of bright light, such as a phone screen at full brightness or car headlights, resets much of it.'],
    ['How can I tell the aurora from clouds?', 'Stars shine through the aurora but not through cloud. Aurora sits over the poleward horizon, often as an arc with rays, and changes within minutes; a quick phone photo that shows green in the north on an active night is a good sign it is aurora.'],
  ],
  sources: [
    ['NOAA SWPC: aurora', 'https://www.spaceweather.gov/phenomena/aurora'],
    ['NASA: guide to finding and photographing auroras', 'https://science.nasa.gov/feature/nasas-guide-to-finding-and-photographing-auroras/'],
    ['National Park Service: dark adaptation of the human eye and the value of red flashlights', 'https://www.nps.gov/articles/dark-adaptation-of-the-human-eye-and-the-value-of-red-flashlights.htm'],
    ['National Park Service: natural light in the night sky (airglow)', 'https://www.nps.gov/subjects/nightskies/natural-light-in-night-sky.htm'],
    ['British Geological Survey: viewing the aurora', 'https://geomag.bgs.ac.uk/education/viewing_aurora.html'],
  ],
  related: ['northern-lights-colors', 'how-to-see-the-northern-lights', 'best-time-to-see-the-northern-lights'],
};
