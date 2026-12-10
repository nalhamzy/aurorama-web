// Target: "northern lights and full moon" (Keyword Planner worldwide 100–1K), pulled 2026-12-10.
// SERP 2026-12-10: EarthSky, Iceland and UK tour-operator blogs, and AI-spun copies. They agree a bright moon hides
// faint aurora but give no dates. Ours adds the moon for tonight and the next 30 days, the next new and full moon,
// what each phase means for the midnight hours when aurora is usually best, and the Kp right now.
import { moonIllumination } from '../model.mjs';

const DAY = 86400e3;
const HOUR = 3600e3;
// Mean synodic month (new moon to new moon) and a reference new moon: 6 January 2000, 18:14 UTC (USNO).
const SYN = 29.530588853;
const EPOCH = Date.UTC(2000, 0, 6, 18, 14);
const age = (t) => ((((t - EPOCH) / DAY) % SYN) + SYN) % SYN;

// The mean cycle can be up to about half a day off the true phase, so settle each new or full moon on the hour
// where our moon model has the least (new) or most (full) of the disc lit, within a day and a half of the guess.
function settle(guess, full) {
  let best = guess, val = moonIllumination(guess);
  for (let h = -36; h <= 36; h++) {
    const t = guess + h * HOUR, v = moonIllumination(t);
    if (full ? v > val : v < val) { best = t; val = v; }
  }
  return best;
}
function nextPhase(now, full) {
  const target = full ? SYN / 2 : 0;
  let t = settle(now + (((target - age(now)) % SYN + SYN) % SYN) * DAY, full);
  if (t < now) t = settle(t + SYN * DAY, full);
  return t;
}

// Eight phases by age, each about 3.7 days wide, with when the moon is up (NASA's description, mid-latitudes).
const PHASES = [
  ['New moon', 'not up at night'],
  ['Waxing crescent', 'evening only, sets early'],
  ['First quarter', 'until about midnight'],
  ['Waxing gibbous', 'most of the night'],
  ['Full moon', 'all night'],
  ['Waning gibbous', 'rises after dark'],
  ['Last quarter', 'from about midnight'],
  ['Waning crescent', 'only before dawn'],
];
// Named from the lit share and the direction of change, so a 34% moon is a crescent and not a "quarter". New and
// full are single moments: the table marks the exact night of each separately.
const phaseOf = (t) => {
  const waxing = age(t) < SYN / 2, p = moonIllumination(t);
  const i = p < 0.4 ? (waxing ? 1 : 7) : p <= 0.6 ? (waxing ? 2 : 6) : (waxing ? 3 : 5);
  const up = p < 0.05 ? PHASES[0][1] : p > 0.95 ? PHASES[4][1] : PHASES[i][1];
  return [PHASES[i][0], up];
};
// Lit share of the disc at 22:00 UTC on a given UTC day: late evening in Europe, the start of the night in America.
const night = (day) => day + 22 * HOUR;
const lit = (t) => Math.round(moonIllumination(t) * 100);
const fmtDay = (t) => new Date(t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
const fmtLong = (t) => new Date(t).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
// Rule of thumb used in the table: up to a quarter lit barely matters, past about half it washes out faint aurora.
const effect = (p) => (p <= 25 ? 'dark sky' : p <= 55 ? 'some moonlight' : '<b>washes out faint aurora</b>');

export default {
  slug: 'northern-lights-full-moon',
  kind: 'learn',
  published: '2026-12-10',
  nav: 'Northern lights and the full moon',
  dek: 'Does a bright moon stop you seeing the aurora? Tonight’s moon, the next 30 nights, and the next new moon.',
  title: 'Northern Lights and the Full Moon: Tonight’s Moon & Kp',
  description: 'Does a full moon stop you seeing the northern lights? Tonight’s moon phase, a 30-night moon calendar, the next new moon and the live Kp index.',
  h1: 'Northern lights and the full moon: does moonlight hide the aurora?',
  lede: 'A full moon does not stop the northern lights, but it hides the faint ones. NOAA puts it simply: the full moon lowers the apparent brightness of the aurora, not its actual brightness. A strong display still shows through moonlight; a weak glow low on the horizon disappears into it. Below is tonight’s moon, the next 30 nights, the next new moon and the Kp index right now, so you can see whether the moon is a problem this week.',
  live: (k) => {
    const day0 = Date.UTC(new Date(k.now).getUTCFullYear(), new Date(k.now).getUTCMonth(), new Date(k.now).getUTCDate());
    const t0 = night(day0);
    const p0 = lit(t0);
    const [ph0, up0] = phaseOf(t0);
    const nNew = nextPhase(k.now, false), nFull = nextPhase(k.now, true);
    // Exact new and full moons from the start of today, by UTC day, so the table names them on the right night.
    const e0 = nextPhase(day0, false), e1 = nextPhase(day0, true);
    const events = [[e0, 'New moon'], [e1, 'Full moon'], [settle(e0 + SYN * DAY, false), 'New moon'], [settle(e1 + SYN * DAY, true), 'Full moon']];
    const eventOn = (d) => events.find(([t]) => t >= d && t < d + DAY)?.[1];
    const today = eventOn(day0);
    const phaseLine = today ? `it is <b>${today.toLowerCase()}</b>: the moon is ${p0}% lit` : `the moon is ${/quarter/.test(ph0) ? 'at' : 'a'} <b>${ph0.toLowerCase()}</b>, ${p0}% lit`;
    const kpNow = k.space.live.kpFresh(k.now) ? k.space.live.kpNow : null;
    const kpLine = kpNow == null
      ? 'The live Kp reading is not available right now; the chart below shows the forecast.'
      : `The Kp index right now is ${kpNow.toFixed(1)}${kpNow >= 5 ? ', a geomagnetic storm: bright aurora that can beat the moon is possible far from the Arctic' : kpNow >= 4 ? ', active but below storm level' : ', quiet'}.`;
    const verdict = p0 > 55
      ? `With the moon ${p0}% lit and up ${up0}, faint aurora will be hard to see while it is in the sky; bright, active displays will still show.`
      : p0 > 25
        ? `With the moon ${p0}% lit and up ${up0}, it will brighten the sky a little; faint aurora is easiest to see once it is down.`
        : `${p0 < 2 ? 'There is no moonlight to speak of' : `With the moon only ${p0}% lit, it will barely brighten the sky`}: a good night for faint aurora if the sky is clear.`;
    const rows = [];
    for (let i = 0; i < 30; i++) {
      const d = day0 + i * DAY, t = night(d), p = lit(t), [ph, up] = phaseOf(t), ev = eventOn(d);
      const name = ev ? `<b>${ev}</b>` : ph;
      rows.push(`<tr><td>${fmtDay(d)}</td><td>${name}</td><td class="num">${p}%</td><td>${up}</td><td>${effect(p)}</td></tr>`);
    }
    return `<p class="lead">Tonight (${fmtLong(day0)}) ${phaseLine}. ${verdict} ${kpLine}</p>
<p>The next new moon is on <b>${fmtLong(nNew)}</b>; the next full moon is on <b>${fmtLong(nFull)}</b> (dates in UTC).</p>
<h2 class="h3">The moon for the next 30 nights</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Night</th><th>Phase</th><th class="num">Lit</th><th>When it is up</th><th>For faint aurora, while it is up</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>
<p class="small muted">Share of the disc lit at 22:00 UTC each night, from the same moon model our forecasts use. Phase and date come from the mean lunar month (29.53 days) counted from the new moon of 6 January 2000, 18:14 UTC, as given by the US Naval Observatory, then settled on the hour our model shows the least or most of the disc lit; the dates match USNO’s phase table to the day. "When it is up" follows NASA’s description for mid-latitudes; in the Arctic in winter a full moon can stay up around the clock. The last column is a rule of thumb, not a measurement.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: [
    { h: 'What moonlight does to the aurora', html: `<p>The aurora is light against a dark sky, and the moon brightens that sky. The US National Park Service calls the moon the brightest natural light in the night sky and says a full moon can light the ground about 400 times more than a moonless night; when it is up, faint stars disappear. Faint aurora goes the same way: the diffuse grey-green glow you get on a quiet night, or low on the horizon far from the Arctic, can vanish completely in moonlight.</p><p>Bright aurora is another matter. Active curtains, fast-moving bands and the overhead bursts of a substorm are far brighter than that background glow, and they show through a full moon, often with the moonlit landscape beneath them. So the real question is not the moon alone but the moon against how strong tonight’s display is, which is why the <a href="/kp-index/">Kp index</a> sits next to the calendar above.</p>` },
    { h: 'Why the moon matters more the further south you are', html: `<p>Under the auroral oval, in northern Norway, Lapland, Iceland, Alaska or northern Canada, the aurora is often high in the sky and bright, and a full moon costs you only the weakest nights. At mid-latitudes, in the UK, Germany, Poland or the northern US, the aurora usually sits low in the north as a faint glow, and that is exactly the kind of display moonlight hides. There, a bright moon can turn a visible storm into one only a camera picks up.</p><p>Our own forecast takes this into account: the hourly chance on every city page is cut by up to half when a full moon is above the horizon, and less for a smaller or lower moon. The <a href="/check/">check your spot</a> tool does the same for any place.</p>` },
    { h: 'Use the phases: the dark hours around midnight', html: `<p>NOAA says the best aurora is usually within an hour or two of midnight, between about 10 pm and 2 am local time. NASA’s description of the moon phases tells you whether the moon will be in the sky then. A full moon rises at sunset and sets at sunrise, so it is up all night. A first quarter moon sets around the middle of the night, and a last quarter rises around then, so each leaves half of the night dark. A crescent is up only in the evening or before dawn.</p><p>So you do not need a new moon to have a dark midnight: roughly the week either side of new moon gives dark skies for the best hours, and even near first quarter the moon is setting as the aurora usually peaks. The nights around full moon are the only ones where it is up for the whole window.</p>` },
    { h: 'Moonlight is good for photos', html: `<p>Photographers often like a part-lit moon. Moonlight shows the mountains, trees, snow and water under the aurora, so the landscape comes out with detail and colour instead of a black silhouette, and you need a less extreme exposure to get it. The catch is that faint aurora that a camera could have pulled out of a dark sky is lost in a moonlit one, and a moon in the frame is easily overexposed. Keep it behind you or out of the frame and shorten the exposure. Our <a href="/camera-settings/">camera settings calculator</a> gives a starting point, and <a href="/guides/northern-lights-naked-eye-vs-camera/">naked eye vs camera</a> explains why photos show more colour than your eyes.</p>` },
    { h: 'Planning a trip around the moon', html: `<p>If you are booking several nights under the oval, aim for dates with the moon less than half lit, or at least set by midnight, but do not cancel because of a full moon: a bright display shows through it, and a clear sky matters more than a dark one. Far from the Arctic, where a sighting depends on a storm, the moon matters more, but a storm cannot be booked. Watch the Kp forecast and go when one arrives. For month-by-month darkness, see <a href="/guides/best-time-to-see-the-northern-lights/">the best time to see the northern lights</a>.</p>` },
  ],
  faq: (k) => {
    const nNew = nextPhase(k.now, false), nFull = nextPhase(k.now, true);
    return [
      ['Can you see the northern lights during a full moon?', 'Yes, if the display is bright. A full moon lowers the apparent brightness of the aurora, as NOAA puts it, so faint glows disappear but active, bright displays still show clearly.'],
      ['When is the next new moon?', `The next new moon is on ${fmtLong(nNew)} (UTC), and the next full moon on ${fmtLong(nFull)}. The table at the top of this page shows how much of the moon is lit each night for the next 30 nights.`],
      ['How bright a moon is too bright for the northern lights?', 'There is no fixed cut-off, because it depends on how bright the aurora is. As a rule of thumb, a moon up to about a quarter lit barely matters, and one more than about half lit, high in the sky, washes out faint aurora. A strong storm shows through any moon.'],
      ['Is a full moon good for photographing the northern lights?', 'It can be. Moonlight lights the landscape under the aurora, so the foreground shows detail. The cost is that faint aurora is lost in the brighter sky, so it suits nights with a bright display.'],
      ['Does the moon affect the aurora itself?', 'No. The aurora is caused by the solar wind and Earth’s magnetic field, and the moon has no effect on it. The moon only brightens the sky you are looking through, which makes faint aurora harder to see.'],
    ];
  },
  sources: [
    ['NOAA SWPC: tips on viewing the aurora', 'https://www.spaceweather.gov/content/tips-viewing-aurora'],
    ['National Park Service: natural light in the night sky', 'https://www.nps.gov/subjects/nightskies/natural-light-in-night-sky.htm'],
    ['NASA: moon phases', 'https://science.nasa.gov/moon/moon-phases/'],
    ['US Naval Observatory: phases of the moon', 'https://aa.usno.navy.mil/data/MoonPhases'],
    ['US Naval Observatory: phases of the moon and percent illuminated', 'https://aa.usno.navy.mil/faq/moon_phases'],
  ],
  related: ['best-time-to-see-the-northern-lights', 'northern-lights-naked-eye-vs-camera', 'how-to-see-the-northern-lights'],
};
