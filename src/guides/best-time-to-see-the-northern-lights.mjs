// Target: "best time to see northern lights" (Keyword Planner worldwide 10K–100K, low competition, +900% 3-month),
// with "best month to see northern lights" (100–1K) and "northern lights in <month>" (100–1K each). KP pull 2026-12-10.
// Ours: dark hours per month computed for 10 real destinations (sun 12°+ below the horizon), not a generic "Sept–March".

const PLACES = ['tromso-norway', 'abisko-sweden', 'rovaniemi-finland', 'reykjavik-iceland', 'fairbanks-alaska', 'yellowknife-canada', 'edinburgh-scotland', 'minneapolis-minnesota', 'hobart-australia', 'queenstown-new-zealand'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default {
  slug: 'best-time-to-see-the-northern-lights',
  kind: 'learn',
  published: '2026-12-10',
  nav: 'Best time to see the northern lights',
  dek: 'The best months, hours and moon phase, with real dark hours per month for ten top destinations.',
  title: 'Best Time to See the Northern Lights: Month, Hour, Moon',
  description: 'The best time to see the northern lights: which months, what time of night and which moon phase, with dark hours per month for ten top aurora destinations.',
  h1: 'The best time to see the northern lights',
  lede: 'The best time to see the northern lights is a dark, clear night between late August and mid-April, around 10 pm to 2 am, near new moon. The aurora itself happens all year; what changes is whether your sky is dark enough to see it. Below: how many hours of real darkness ten top destinations get each month, and how to pick the month, the hour and the night.',
  live: (k) => {
    const m = new Date(k.now).getUTCMonth();
    const list = PLACES.map((s) => k.cities.find((c) => c.slug === s)).filter(Boolean);
    const head = MONTHS.map((x, i) => `<th class="num"${i === m ? ' style="color:var(--ink)"' : ''}>${x}</th>`).join('');
    const rows = list.map((c) => `<tr><td><a href="${k.href(c.path)}">${k.esc(c.name)}</a></td>${c.darkByMonth.map((h, i) => `<td class="num"${i === m ? ' style="font-weight:700"' : ''}>${h === 0 ? '<span class="muted">0</span>' : h}</td>`).join('')}</tr>`).join('');
    const now = list.map((c) => ({ c, v: k.results.get(c.slug)?.tonight.verdict ?? 'no' }));
    const on = now.filter((x) => x.v !== 'no');
    const tonight = on.length
      ? `Tonight ${on.length} of these ${list.length} are on GO or MAYBE: ${on.map((x) => `<a href="${k.href(x.c.path)}">${k.esc(x.c.name)}</a>`).join(', ')}.`
      : `Tonight none of these ten is on GO or MAYBE.`;
    return `<p class="lead">${tonight} This month (${MONTHS[m]}, in bold) the dark hours a night are shown below for each place.</p>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Place</th>${head}</tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Hours a night with the sun more than 12° below the horizon (nautical darkness, when faint aurora becomes visible), mid-month, computed for each place. 0 means the sky never gets dark enough.</p>`;
  },
  sections: [
    { h: 'Best months: when it gets dark', html: `<p>The aurora is driven by the solar wind, which does not care about seasons, so the northern lights happen in summer too. You just cannot see them when the sky stays light. In the main aurora zone (northern Norway, Swedish and Finnish Lapland, Iceland, Alaska and northern Canada) the table above shows the pattern: from about <b>mid-April to mid-August there is little or no real darkness</b>, and from <b>September to March there are about 6 to 16 dark hours a night</b>.</p><ul><li><b>September and October:</b> dark nights return, lakes are not frozen yet so reflections are possible, and the weather is often milder.</li><li><b>November to January:</b> the longest nights, but also the most cloud on the Norwegian coast and the deepest cold inland. Near the polar night, Tromsø and Abisko get 14 to 16 dark hours.</li><li><b>February and March:</b> often the best mix: long nights, more settled, clearer weather inland, snow on the ground and daylight for other things.</li></ul><p>Further south (Scotland, the northern US, Tasmania and New Zealand) the season is longer but the aurora comes only with storms, so the month matters less than watching the forecast.</p>` },
    { h: 'The equinox bonus: March and September', html: `<p>Geomagnetic storms are more common in the weeks around the March and September equinoxes. The reason is geometry: near the equinoxes, Earth’s magnetic field is tilted in a way that lets a south-pointing solar-wind field (negative Bz) connect with it more easily, an effect described by Russell and McPherron in 1973. It is a tilt in the odds, not a guarantee, but it is one reason late September and March are favourites with aurora guides.</p>` },
    { h: 'Best time of night', html: `<p>Activity tends to peak in the hour or two around <b>magnetic midnight</b>, which in most aurora destinations falls between about 10 pm and 1 am local time (Alaska and western Canada run later). That is when substorms most often make a quiet arc brighten and dance. But displays can start as soon as it is dark and return before dawn, so on a good night stay out for several hours. During a big storm, the aurora can show any time it is dark. Each city page has an hour-by-hour chart of the chance tonight; the <a href="/check/">check-your-spot tool</a> does the same for wherever you are.</p>` },
    { h: 'Moon and weather', html: `<p>A full moon brightens the sky and hides faint aurora, though a strong display still shows through and moonlight lights up the landscape for photos. The week either side of new moon is best for faint displays. Clouds matter even more: a clear inland valley beats a cloudy coast every time, which is why guides in Tromsø drive toward Finland on cloudy nights. Our verdicts check the cloud forecast for every place; the <a href="/trips/">trip guides</a> cover each destination’s weather patterns.</p>` },
    { h: 'Best years: the solar cycle', html: `<p>The Sun’s activity rises and falls over about 11 years. Solar cycle 25 reached its maximum around October 2024, according to NASA and NOAA. The years just after a maximum still bring many large storms: some of the biggest on record, such as the Halloween storms of October 2003, came in the declining phase of a cycle. So 2026 and 2027 remain good years, especially for seeing the aurora further south than usual. In the Arctic, under the auroral oval, some aurora shows on most clear dark nights in any year. See <a href="/guides/geomagnetic-storm-today/">geomagnetic storm today</a> for the live level.</p>` },
  ],
  faq: [
    ['What is the best month to see the northern lights?', 'In the main aurora zone, September to March, when there is enough darkness. February and March often combine long nights with clearer weather; September and March also get a small boost in storm activity around the equinoxes.'],
    ['What time of night are the northern lights most active?', 'Usually around 10 pm to 1 am local time, near magnetic midnight, though displays can appear any time it is fully dark. Plan to stay out for a few hours.'],
    ['Can you see the northern lights in summer?', 'Not in the Arctic: from about mid-April to mid-August the sky never gets fully dark there. Further south, in places like Scotland or the northern US, summer nights are dark for a few hours, and a strong storm can be seen.'],
    ['Is a full moon bad for the northern lights?', 'It hides faint displays, but bright aurora still shows. For the best odds with faint activity, go in the week either side of new moon.'],
    ['Is 2027 a good year to see the northern lights?', 'Yes. The solar maximum was around October 2024, and the following years usually still bring many strong storms, so the aurora reaches lower latitudes more often than at solar minimum.'],
  ],
  sources: [
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['NASA: the Sun has reached solar maximum (2024)', 'https://science.nasa.gov/science-research/heliophysics/nasa-noaa-sun-reaches-maximum-phase-in-11-year-solar-cycle/'],
    ['Russell & McPherron (1973): semiannual variation of geomagnetic activity', 'https://doi.org/10.1029/JA078i001p00092'],
    ['UAF Geophysical Institute: aurora forecast', 'https://www.gi.alaska.edu/monitors/aurora-forecast'],
  ],
  related: ['what-causes-the-northern-lights', 'aurora-map', 'geomagnetic-storm-today'],
};
