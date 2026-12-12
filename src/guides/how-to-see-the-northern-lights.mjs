// Target: "how to see northern lights" (Keyword Planner worldwide 10K–100K, low competition), with
// "how to see the aurora" and "best time to see northern lights". Keyword Planner, 2026-12-09.
// Ranking pages are static checklists. Ours adds tonight's best places right now from the hourly build
// (NOAA aurora model + cloud forecast) and the live Kp, so the checklist answers "where tonight" too.
const HOUR = 3600e3;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// The dark season at one place from its mid-month dark hours (sun more than 12° down): the run of months with
// any darkness, starting after the light summer months.
function season(c) {
  const d = c.darkByMonth;
  let first = -1;
  for (let i = 0; i < 12; i++) if (d[i] > 0 && d[(i + 11) % 12] === 0) { first = i; break; }
  if (first < 0) return null;
  let n = 0;
  while (n < 12 && d[(first + n) % 12] > 0) n++;
  return { from: MONTHS[first], to: MONTHS[(first + n - 1) % 12], n };
}

export default {
  slug: 'how-to-see-the-northern-lights',
  published: '2026-12-10',
  nav: 'How to see the northern lights',
  dek: 'The four things you need, when and where to look, how to read a forecast, and tonight’s best places.',
  title: 'How to See the Northern Lights: A Practical Checklist',
  description: 'How to see the northern lights: the four conditions you need, the best months and hours, reading Kp and Bz, phone camera tips, and tonight’s best places.',
  h1: 'How to see the northern lights: the practical checklist',
  lede: 'To see the northern lights you need four things at once: enough auroral activity for your latitude, a dark night, a clear sky, and a dark spot with an open view toward the pole. Miss any one and you see nothing, however strong the storm. Here is how to line them up, how to read a forecast, and where the odds are best right now.',
  live: (k) => {
    const kp = k.space.live.kpFresh(k.now) ? k.space.live.kpNow : null;
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const chance = (c) => k.results.get(c.slug)?.tonight?.best?.chance ?? 0;
    const verdict = (c) => k.results.get(c.slug)?.tonight?.verdict ?? 'no';
    const on = k.cities.filter((c) => verdict(c) !== 'no').sort((a, b) => chance(b) - chance(a));
    const go = on.filter((c) => verdict(c) === 'go').length;
    const list = on.length ? on.slice(0, 10) : [...k.cities].sort((a, b) => a.kpNeeded - b.kpNeeded).slice(0, 6);
    const kpLine = `Kp is ${kp == null ? 'not available this hour' : kp.toFixed(1)}${kp == null ? '' : ' now'}, and NOAA’s highest forecast for the next 24 hours is ${peak.toFixed(1)}.`;
    const lead = on.length
      ? `Tonight ${go} of ${k.cities.length} places are on GO and ${on.length - go} on MAYBE. ${kpLine} These are the best odds right now:`
      : `No place we track is on GO or MAYBE tonight. ${kpLine} These are the places closest to the auroral oval, which need the least activity:`;
    return `<h2 class="h3">Where the odds are best tonight</h2><p class="lead">${k.esc(lead)}</p>${k.cityBoard(list)}
<p class="small muted">Not on the list? <a href="${k.href('/check/')}">Check any location</a> for its own verdict, or see <a href="${k.href('/kp-index/')}">the Kp every city needs</a>.</p>`;
  },
  sections: (k) => {
    const sea = ['tromso-norway', 'fairbanks-alaska', 'reykjavik-iceland', 'yellowknife-canada']
      .map((slug) => k.cities.find((c) => c.slug === slug)).filter(Boolean)
      .map((c) => ({ c, s: season(c) })).filter((x) => x.s);
    const seaText = sea.map(({ c, s }) => `<a href="${k.href(c.path)}">${k.esc(c.name)}</a> ${s.from} to ${s.to} (${s.n} months)`).join(', ');
    return [
    { h: 'The four conditions', html: `<ol><li><b>Enough activity for your latitude.</b> The aurora sits in a ring around each magnetic pole, the auroral oval. Under it, in northern Norway, Iceland, Alaska or northern Canada, even a quiet Kp of 1 to 3 is usually enough. Further south you need a geomagnetic storm: NOAA puts the oval’s edge near 66° geomagnetic latitude at Kp 0, moving about 2° toward the equator for each step of Kp. Every city page on this site shows the Kp that place needs; the <a href="/kp-index/">Kp index page</a> lists them all.</li><li><b>Darkness.</b> The sun has to be well below the horizon, roughly 12° or more. That rules out the Arctic summer: from about May to early August, places under the oval have little or no real night.</li><li><b>A clear sky.</b> The aurora is 100 km or more up, far above the clouds, so any cloud cover hides it. This is the condition most trips fail on, which is why every Aurorama verdict combines NOAA’s aurora model with the local cloud forecast.</li><li><b>A dark spot with a view to the pole.</b> Street lights and a bright moon wash out faint aurora. Get a few kilometres from town and find a low, open horizon to the north (to the south in the southern hemisphere): a lake, a beach, a field, a hilltop.</li></ol>` },
    { h: 'When to look: season, hours and the moon', html: `<p><b>Season.</b> Anywhere with dark nights from late August to mid-April. NOAA notes that the weeks around the spring and autumn equinoxes tend to bring more geomagnetic activity, so late September to October and late February to March are strong months, with long enough nights.</p><p><b>Hours.</b> NOAA’s rule of thumb is within an hour or two of local midnight, roughly 10 pm to 2 am. During a strong storm it can appear as soon as it is dark and last until dawn.</p><p><b>The moon.</b> A full moon does not weaken the aurora, but it brightens the sky so faint displays are harder to see. The week either side of new moon is best for weak activity; a strong display is easily visible under a full moon.</p><p><b>The solar cycle.</b> The Sun reached the maximum of its 11-year cycle around October 2024, according to NASA and NOAA. Strong storms stay fairly common for a few years after the peak.</p>` },
    { h: 'How to read an aurora forecast', html: `<ul><li><b>Kp (0 to 9)</b> measures how disturbed Earth’s magnetic field is, in three-hour blocks. NOAA forecasts it three days ahead. It is the best single number for planning a night, but it is a global average and lags behind what is happening now.</li><li><b>Solar wind speed and Bz</b> are measured by spacecraft about 1.5 million km upstream of Earth, roughly 30 to 60 minutes before that wind reaches Earth, less when it is very fast. A fast wind (above about 500 km/s) with Bz pointing south (negative, ideally below −5 nT) for half an hour or more is what turns a quiet night into a display. A northward Bz keeps most of the energy out, even in a fast wind.</li><li><b>NOAA’s OVATION model</b> turns the live solar wind into a map of where the aurora should be over the next 30 to 90 minutes. Ours is on the <a href="/guides/aurora-map/">live aurora map</a>.</li></ul><p>None of these numbers knows whether your sky is clear. For a yes or no for your exact spot, use <a href="/check/">check a location</a>. To be told when it happens, see <a href="/guides/northern-lights-alerts/">which aurora alert to set</a>.</p>` },
    { h: 'What you will actually see', html: `<p>In dim light the eye’s colour vision is weak, so a modest aurora often looks like a pale grey or faintly green arc, or a glow low on the horizon that you might take for cloud. A camera collects light for seconds at a time and shows the green and pink plainly. That is the first trick: if you are unsure, take a photo toward the pole. When a display brightens, it turns clearly green to the naked eye, forms curtains and rays, and can move fast.</p><p>Give your eyes at least 20 minutes away from screens and lights to adapt to the dark, and dim your phone. Displays come and go in bursts called substorms, with quiet spells in between that can last an hour or more, so plan to stay out a while rather than glancing up once.</p>` },
    { h: 'How long the northern lights last', html: `<p><b>A display: minutes to a few hours.</b> The aurora comes in bursts called substorms. The University of Alaska Fairbanks Geophysical Institute says a substorm typically lasts about an hour: the aurora brightens, and in a few minutes it can go from barely noticeable to a brilliant display across the sky, then after several tens of minutes it fades again. A full cycle from quiet arc to breakup can take one to three hours.</p><p><b>A night: one burst or several.</b> Some nights bring one substorm, others several; the Institute’s Syun-Ichi Akasofu observed as many as four in a single night. Some hours can pass between them, but in a large storm they can follow one after another. NOAA adds that after the midnight peak, diffuse patches often blink on and off for hours until dawn. So a quiet sky at 10 pm does not mean a quiet night: stay out, or come back an hour or two later.</p><p><b>A storm: hours to days.</b> NOAA explains that geomagnetic storms come from solar wind conditions sustained for several to many hours, and that storms from high-speed solar wind streams are usually weaker than those from coronal mass ejections but often last longer. The Geophysical Institute describes magnetic storms as intervals lasting a few days. On the <a href="/kp-index/">Kp index</a>, which comes in three-hour blocks, you see this as a run of high blocks rather than one spike.</p><p><b>A season: as long as the nights are dark.</b> The aurora happens all year, but you can see it only in darkness. Counting months with real darkness (the sun more than 12° below the horizon) at mid-month, by our sun model the season runs ${seaText}. Further south the nights are dark all year, but you need a storm.</p>` },
    { h: 'Phone and camera basics', html: `<ul><li>Use night mode, or a manual mode with an exposure of about 3 to 10 seconds.</li><li>Keep the phone still: a tripod, or brace it against a wall, fence or car roof.</li><li>Turn the flash off, tap to focus on a bright star or a distant light, or set focus to infinity.</li><li>Shorten the exposure when the aurora moves fast, or the curtains blur.</li></ul><p>The <a href="/camera-settings/">camera settings calculator</a> gives exposure, ISO and aperture for your phone or camera, and the <a href="/app/">Aurorama app</a> sends one alert when your spot turns GO, so you know when to go outside.</p>` },
    ];
  },
  faq: [
    ['What is the best time of year to see the northern lights?', 'From late August to mid-April, when nights are dark. The weeks around the equinoxes, late September to October and late February to March, tend to bring more geomagnetic activity.'],
    ['What time of night are the northern lights most visible?', 'Usually within an hour or two of local midnight, between about 10 pm and 2 am. During a strong geomagnetic storm they can appear as soon as it gets dark.'],
    ['What Kp do I need to see the northern lights?', 'It depends on where you are. Under the auroral oval, in places like Tromsø, Fairbanks or Reykjavik, a quiet Kp of 1 to 3 is usually enough. Mid-latitude places need a storm of Kp 5 to 7 or more. Each city page on this site shows the Kp that place needs.'],
    ['Can you see the northern lights with the naked eye?', 'Yes, but faint displays look grey or pale green to the eye, while a camera shows strong colours. Bright displays are clearly green, and sometimes pink or red, to the naked eye.'],
    ['How long do the northern lights last?', 'A single burst, called a substorm, typically lasts about an hour, and the aurora can go from faint to brilliant in a few minutes before fading after several tens of minutes. A night can bring one burst or several, hours apart. A geomagnetic storm can keep the aurora active for many hours, sometimes over several nights.'],
    ['Can you see the northern lights when it is cloudy?', 'No. The aurora is far above the clouds, so you need a clear patch of sky toward the pole. A gap in the clouds can be enough.'],
  ],
  sources: [
    ['NOAA SWPC: tips on viewing the aurora', 'https://www.spaceweather.gov/content/tips-viewing-aurora'],
    ['NOAA SWPC: aurora', 'https://www.spaceweather.gov/phenomena/aurora'],
    ['NOAA SWPC: geomagnetic storms', 'https://www.spaceweather.gov/phenomena/geomagnetic-storms'],
    ['UAF Geophysical Institute: magnetic substorms', 'https://www.gi.alaska.edu/alaska-science-forum/magnetic-substorms'],
    ['UAF Geophysical Institute: auroral substorm', 'https://www.gi.alaska.edu/alaska-science-forum/auroral-substorm'],
    ['NASA: Sun reaches maximum phase in 11-year solar cycle (Oct 2024)', 'https://science.nasa.gov/science-research/heliophysics/nasa-noaa-sun-reaches-maximum-phase-in-11-year-solar-cycle/'],
  ],
  related: ['northern-lights-alerts', 'aurora-map', 'geomagnetic-storm-today', 'what-causes-the-northern-lights'],
};
