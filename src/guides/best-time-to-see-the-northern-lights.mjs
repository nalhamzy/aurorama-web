// Target: "best time to see northern lights" (Keyword Planner worldwide 10K–100K, low competition, +900% 3-month),
// with "best month to see northern lights" (100–1K) and "northern lights in <month>" (100–1K each). KP pull 2026-12-10.
// Ours: dark hours per month computed for 10 real destinations (sun 12°+ below the horizon), not a generic "Sept–March".
// Refreshed 2026-12-12 (10x batch, signal: keyword-map pool "northern lights in december/january/february/march"
// 100–1K each, planned as sections of this page, and calendar item 4, the winter solstice): month-by-month guide,
// solstice, this season's new and full moons (model, checked against USNO), NOAA's 27-day outlook line.
import { moonIllumination } from '../model.mjs';

const PLACES = ['tromso-norway', 'abisko-sweden', 'rovaniemi-finland', 'reykjavik-iceland', 'fairbanks-alaska', 'yellowknife-canada', 'edinburgh-scotland', 'minneapolis-minnesota', 'hobart-australia', 'queenstown-new-zealand'];
const DAYMS = 24 * 3600e3;
// New and full moons from now to the end of April, found as minima / maxima of the lit fraction, hour by hour.
function moonPhases(now) {
  const end = Date.UTC(new Date(now).getUTCMonth() > 7 ? new Date(now).getUTCFullYear() + 1 : new Date(now).getUTCFullYear(), 4, 1);
  const out = []; let a = null, b = null;
  for (let t = Math.floor(now / 3600e3) * 3600e3; t < end; t += 3600e3) {
    const c = [t, moonIllumination(t)];
    if (a && b && b[1] < a[1] && b[1] <= c[1]) out.push({ kind: 'new', t: b[0] });
    if (a && b && b[1] > a[1] && b[1] >= c[1]) out.push({ kind: 'full', t: b[0] });
    a = b; b = c;
  }
  return out;
}
const dmy = (t) => new Date(t).toUTCString().slice(5, 11);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default {
  slug: 'best-time-to-see-the-northern-lights',
  kind: 'learn',
  published: '2026-12-10',
  updated: '2026-12-12',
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
  sections: (k) => {
    const c = (s) => k.cities.find((x) => x.slug === s);
    const tro = c('tromso-norway'), fai = c('fairbanks-alaska'), yk = c('yellowknife-canada');
    const dk = (m) => [tro, fai, yk].filter(Boolean).map((x) => `${k.esc(x.name)} ${x.darkByMonth[m]} h`).join(', ');
    const ph = moonPhases(k.now);
    const news = ph.filter((p) => p.kind === 'new').map((p) => dmy(p.t)).join(', ');
    const fulls = ph.filter((p) => p.kind === 'full').map((p) => dmy(p.t)).join(', ');
    const o = k.space.outlook, today = Math.floor(k.now / DAYMS) * DAYMS;
    const storms = o ? o.days.filter((d) => d.date >= today && d.kp >= 5).map((d) => dmy(d.date)) : [];
    return [
    { h: 'Best months: when it gets dark', html: `<p>The aurora is driven by the solar wind, which does not care about seasons, so the northern lights happen in summer too. You just cannot see them when the sky stays light. In the main aurora zone (northern Norway, Swedish and Finnish Lapland, Iceland, Alaska and northern Canada) the table above shows the pattern: from about <b>mid-April to mid-August there is little or no real darkness</b>, and from <b>September to March there are about 6 to 16 dark hours a night</b>. Month by month below.</p><p>Further south (Scotland, the northern US, Tasmania and New Zealand) the season is longer but the aurora comes only with storms, so the month matters less than watching the forecast.</p>` },
    { h: 'Northern lights month by month', id: 'by-month', html: `<p>Dark hours a night, mid-month, for three classic bases (sun more than 12° below the horizon, from our sun model):</p><ul><li><b>August:</b> ${dk(7)}. Darkness returns late in the month; Explore Fairbanks opens its season on 21 August and Yellowknife’s fall season starts mid-August. Short windows around local midnight.</li><li><b>Northern lights in September:</b> ${dk(8)}. Lakes are still open, so the aurora reflects in the water (the reason Yellowknife sells a fall season), and the weeks around the equinox (22–23 September) bring a small rise in storms.</li><li><b>October:</b> ${dk(9)}. Long nights before the deep cold of midwinter.</li><li><b>November:</b> ${dk(10)}. Tromsø’s polar night begins in late November and lasts to mid-January (Visit Tromsø). Yellowknife’s winter season starts mid-November.</li><li><b>Northern lights in December:</b> ${dk(11)}. The longest nights of the year: the winter solstice falls on <b>21 December 2026 at 20:50 UTC</b> (Royal Museums Greenwich). More dark hours means more chances, but also the deepest cold inland and holiday prices. See <a href="${k.href('/guides/northern-lights-christmas/')}">northern lights at Christmas</a>.</li><li><b>Northern lights in January:</b> ${dk(0)}. Still very long nights; the polar night ends in Tromsø around mid-month. Usually the coldest stretch in Lapland, Alaska and the Northwest Territories.</li><li><b>Northern lights in February:</b> ${dk(1)}. Days lengthen fast, which makes daytime trips easier while the nights stay long.</li><li><b>Northern lights in March:</b> ${dk(2)}. The Finnish Meteorological Institute names March and early April as the best months for northern Finland, when the weather is also good. The March equinox (20 March 2027) brings the same storm boost as September.</li><li><b>April:</b> ${dk(3)}. Darkness shrinks quickly; Fairbanks’s season ends on 21 April, and by the end of the month the far north has no real night left.</li></ul>${storms.length ? `<p>Right now NOAA’s 27-day outlook expects a Kp of 5 or more on ${storms.join(', ')}. It is a rough guide built from the last solar rotation; the <a href="${k.href('/guides/kp-index-forecast/')}">Kp index forecast</a> page shows all of it.</p>` : `<p>For the next few weeks, NOAA’s 27-day outlook and 3-day forecast are on the <a href="${k.href('/guides/kp-index-forecast/')}">Kp index forecast</a> page.</p>`}` },
    { h: 'The equinox bonus: March and September', html: `<p>Geomagnetic storms are more common in the weeks around the March and September equinoxes. The reason is geometry: near the equinoxes, Earth’s magnetic field is tilted in a way that lets a south-pointing solar-wind field (negative Bz) connect with it more easily, an effect described by Russell and McPherron in 1973. It is a tilt in the odds, not a guarantee, but it is one reason late September and March are favourites with aurora guides.</p>` },
    { h: 'Best time of night', html: `<p>Activity tends to peak in the hour or two around <b>magnetic midnight</b>, which in most aurora destinations falls between about 10 pm and 1 am local time (Alaska and western Canada run later). That is when substorms most often make a quiet arc brighten and dance. But displays can start as soon as it is dark and return before dawn, so on a good night stay out for several hours. During a big storm, the aurora can show any time it is dark. Each city page has an hour-by-hour chart of the chance tonight; the <a href="/check/">check-your-spot tool</a> does the same for wherever you are.</p>` },
    { h: 'Moon and weather', html: `<p>A full moon brightens the sky and hides faint aurora, though a strong display still shows through and moonlight lights up the landscape for photos. The week either side of new moon is best for faint displays. This season’s new moons (UTC dates, our moon model, checked against the US Naval Observatory): <b>${news}</b>. Full moons: ${fulls}. Clouds matter even more: a clear inland valley beats a cloudy coast every time, which is why guides in Tromsø drive toward Finland on cloudy nights. Our verdicts check the cloud forecast for every place; the <a href="/trips/">trip guides</a> cover each destination’s weather patterns.</p>` },
    { h: 'Best years: the solar cycle', html: `<p>The Sun’s activity rises and falls over about 11 years. Solar cycle 25 reached its maximum around October 2024, according to NASA and NOAA. The years just after a maximum still bring many large storms: some of the biggest on record, such as the Halloween storms of October 2003, came in the declining phase of a cycle. So 2026 and 2027 remain good years, especially for seeing the aurora further south than usual. In the Arctic, under the auroral oval, some aurora shows on most clear dark nights in any year. See <a href="/guides/geomagnetic-storm-today/">geomagnetic storm today</a> for the live level.</p>` },
    ];
  },
  faq: [
    ['Is December a good time to see the northern lights?', 'Yes for darkness: December has the longest nights of the year, about 15 to 16 dark hours in Tromsø, Abisko and Fairbanks, and the winter solstice on 21 December. The downsides are deep cold inland, more cloud on the Norwegian coast and holiday prices. February and March often have clearer weather.'],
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
    ['Finnish Meteorological Institute: auroras in Finland (best months)', 'https://en.ilmatieteenlaitos.fi/auroras-in-finland'],
    ['Royal Museums Greenwich: when is the winter solstice', 'https://www.rmg.co.uk/stories/time/when-winter-solstice-shortest-day'],
    ['US Naval Observatory: phases of the Moon', 'https://aa.usno.navy.mil/data/MoonPhases'],
    ['Visit Tromsø: whale watching and the polar night', 'https://www.visittromso.no/whale-watching'],
    ['Explore Fairbanks: aurora season', 'https://www.explorefairbanks.com/explore-the-area/aurora-season/'],
    ['UAF Geophysical Institute: aurora forecast', 'https://www.gi.alaska.edu/monitors/aurora-forecast'],
  ],
  related: ['what-causes-the-northern-lights', 'aurora-map', 'geomagnetic-storm-today'],
};
