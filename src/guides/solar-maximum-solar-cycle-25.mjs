// Target: "solar maximum" and "solar cycle 25" (Keyword Planner worldwide 1K–10K each; KP pull 2026-12-10).
// Ranking pages (NASA, NOAA, Wikipedia, news) explain the cycle. Ours adds what the declining phase means for the
// aurora, with live Kp, the 3-day peak and, for each NOAA storm level, how many days a cycle and which of our
// cities it reaches. k.space carries no sunspot or F10.7 data, so the live block is Kp only.
import { STORM_DAYS } from '../geo.mjs';

const HOUR = 3600e3;

export default {
  slug: 'solar-maximum-solar-cycle-25',
  kind: 'live',
  published: '2026-12-10',
  nav: 'Solar maximum and solar cycle 25',
  dek: 'Solar cycle 25 peaked in October 2024. What the declining phase means for the aurora in 2026 and 2027, with live Kp.',
  title: 'Solar Maximum: Solar Cycle 25 and the Aurora Now',
  description: 'Solar cycle 25 peaked in October 2024. What solar maximum means, the big storms since, why the declining phase still brings aurora, and live Kp.',
  h1: 'Solar maximum and solar cycle 25: where the Sun is now',
  lede: 'Solar maximum is the peak of the Sun’s roughly 11-year activity cycle, when sunspots, flares and coronal mass ejections are most frequent. NASA and NOAA announced on 15 October 2024 that the Sun had reached its maximum period, and the Royal Observatory of Belgium’s sunspot centre later put the peak of solar cycle 25 in October 2024. The Sun is now in the declining phase, which still brings strong geomagnetic storms and far-reaching northern lights. Here is what that means, with the live storm level.',
  live: (k) => {
    const kpNow = k.space.live.kpFresh(k.now) ? k.space.live.kpNow : null;
    const all = k.space.kp?.slots ?? [];
    const past = all.filter((s) => !s.predicted && s.time >= k.now - 24 * HOUR && s.time <= k.now);
    const pastMax = past.reduce((m, s) => Math.max(m, s.kp), 0);
    const ahead = all.filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 72 * HOUR);
    const peak = ahead.reduce((m, s) => (s.kp > m.kp ? s : m), { kp: 0, time: k.now });
    const g = (kp) => STORM_DAYS.filter((s) => kp >= s.kp).at(-1);
    const gPeak = g(peak.kp);
    const msg = gPeak
      ? `NOAA forecasts Kp up to ${peak.kp.toFixed(1)} around ${new Date(peak.time).toUTCString().slice(0, 22)} UTC: a ${gPeak.name} (${gPeak.g}) geomagnetic storm.`
      : `NOAA’s highest Kp for the next three days is ${peak.kp.toFixed(1)}, below storm level (Kp 5).`;
    const north = k.cities.filter((c) => c.north);
    const rows = STORM_DAYS.map((s) => {
      const reach = north.filter((c) => c.kpNeeded <= s.kp).sort((a, b) => b.kpNeeded - a.kpNeeded);
      const ex = reach.slice(0, 3).map((c) => `<a href="${k.href(c.path)}">${k.esc(c.name)}</a>`).join(', ');
      return `<tr><td>${s.g} ${s.name}</td><td class="num">${s.kp}</td><td class="num">${s.daysPerCycle}</td><td class="num">${reach.length} of ${north.length}</td><td>${ex}</td></tr>`;
    }).join('');
    return `<h2 class="h3">The Sun right now</h2><p class="lead">${k.esc(msg)}</p>
<dl class="glance">
  <div><dt>Kp now</dt><dd>${kpNow == null ? '–' : kpNow.toFixed(1)}</dd></div>
  <div><dt>Highest Kp, last 24 h</dt><dd>${past.length ? pastMax.toFixed(1) : '–'}</dd></div>
  <div><dt>Peak Kp, next 3 days</dt><dd>${peak.kp.toFixed(1)}</dd></div>
  <div><dt>Cycle phase</dt><dd>Declining, after an October 2024 peak</dd></div>
</dl>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}
<h2 class="h3">How often each storm level comes, and how far it reaches</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Storm</th><th class="num">Kp</th><th class="num">Days per cycle</th><th class="num">Our northern places it reaches</th><th>Furthest from the pole</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Days per 11-year cycle from NOAA’s space weather scales; they bunch up in the years around solar maximum. “Reaches” means the Kp is at or above what each of our northern-hemisphere places needs, from the same model as our city pages; cloud, darkness and local lights still decide each night.</p>`;
  },
  sections: [
    { h: 'What solar maximum is', html: `<p>The Sun’s activity rises and falls over about 11 years. At <b>solar minimum</b> there can be weeks without a sunspot; at <b>solar maximum</b> sunspots, solar flares and coronal mass ejections (CMEs) are at their most frequent. Scientists track the cycle with the <b>sunspot number</b>, and also with the F10.7 radio flux, the Sun’s brightness at a 10.7 cm radio wavelength, which follows the same rhythm. NOAA’s Space Weather Prediction Center plots both on its solar cycle progression page.</p><p>The official peak is set using a 13-month smoothed sunspot number, so it can only be confirmed many months afterwards, once the decline is clear. NASA made that point in its October 2024 announcement: the maximum <i>period</i> had arrived, but the exact peak month would not be known for months or years.</p>` },
    { h: 'Solar cycle 25 so far', html: `<ul><li><b>Start:</b> the NASA- and NOAA-sponsored Solar Cycle 25 Prediction Panel placed solar minimum, and so the start of cycle 25, in December 2019.</li><li><b>The forecast:</b> in December 2019 the panel predicted a peak smoothed sunspot number of 115 in July 2025 (give or take eight months), a cycle about as weak as cycle 24.</li><li><b>What happened:</b> the cycle came in stronger and earlier. On 15 October 2024 NASA and NOAA announced that the Sun had reached its maximum period. The Royal Observatory of Belgium’s SILSO centre, which keeps the official sunspot record, later confirmed the smoothed peak: <b>161 in October 2024</b>.</li><li><b>The biggest flare:</b> an X9.0 on 3 October 2024, the strongest of the cycle up to the NASA announcement.</li></ul>` },
    { h: 'The big storms of cycle 25', html: `<p>For the aurora, the storms matter more than sunspot counts. USGS geomagnetism reports list these as the strongest so far:</p><ul><li><b>10–11 May 2024, G5 (extreme):</b> the strongest geomagnetic storm at Earth in two decades, according to NASA, with aurora seen across Europe, North America and the southern hemisphere at unusually low latitudes.</li><li><b>1 January 2025, G4 (severe).</b></li><li><b>1 June 2025, G4 (severe):</b> set off by a CME that reached Earth early that day.</li><li><b>11–12 November 2025, G4 (severe):</b> a CME arrived on the evening of 11 November (US Eastern time).</li></ul><p>Three of those four came after the October 2024 peak. For how a CME turns into a storm, see <a href="/guides/what-is-a-cme/">what is a CME</a>.</p>` },
    { h: 'The declining phase still brings big storms', html: `<p>NASA expected the maximum period to last about another year after October 2024 before the Sun moved into the declining phase, and noted that fairly significant storms are still often seen during that phase, if less often. In its report on the November 2025 storm, the US Geological Survey described the Sun as in the early declining phase and said there was a high chance of several more G4 storms, or even a G5, within the next year or two.</p><p>History agrees: the Halloween storms of 25 October to 7 November 2003 came in the declining years of cycle 23. Sunspots thin out in this phase, but the few large, complex groups that still form can launch strong CMEs, and fast solar-wind streams from coronal holes keep bringing minor storms. For aurora watchers that means <b>2026 and 2027 are still good years</b>: storms come less often than at the peak, but when they come they can be big.</p>` },
    { h: 'When is the next solar minimum?', html: `<p>NOAA’s solar cycle progression page says solar cycle 26 is expected to begin some time between January 2029 and December 2032, which is when the next solar minimum would fall. No official forecast for cycle 26’s strength exists yet. At minimum, storms reaching mid-latitudes become rare, but under the auroral oval, in northern Norway, Lapland, Iceland, Alaska and northern Canada, the aurora shows on most clear dark nights in any year; see the <a href="/trips/tromso/">Tromsø trip guide</a> or the <a href="/guides/best-time-to-see-the-northern-lights/">best time to see the northern lights</a>.</p><p>To see what tonight’s Kp means where you live, use the <a href="/kp-index/">Kp index page</a> or <a href="/check/">check your spot</a>. The <a href="/app/">Aurorama app</a> sends one alert when your sky turns GO.</p>` },
  ],
  faq: [
    ['Are we past solar maximum?', 'Yes. The smoothed sunspot number of solar cycle 25 peaked at 161 in October 2024, confirmed by the Royal Observatory of Belgium’s SILSO centre in 2025. The Sun is now in the declining phase.'],
    ['When did solar cycle 25 start?', 'In December 2019, when the smoothed sunspot number reached its minimum, according to the Solar Cycle 25 Prediction Panel sponsored by NASA and NOAA.'],
    ['Will there still be northern lights after solar maximum?', 'Yes. The declining phase still brings strong storms: three G4 storms struck in 2025, after the peak. Under the auroral oval the aurora is visible on most clear dark nights whatever the cycle is doing.'],
    ['When is the next solar minimum?', 'NOAA expects solar cycle 26 to begin between January 2029 and December 2032, which marks the next minimum.'],
    ['Was solar cycle 25 stronger than predicted?', 'Yes. The 2019 panel forecast a smoothed peak of 115 in July 2025; the actual peak was 161 in October 2024.'],
  ],
  sources: [
    ['NASA: NASA, NOAA say Sun reaches maximum phase in 11-year solar cycle (2024)', 'https://science.nasa.gov/science-research/heliophysics/nasa-noaa-sun-reaches-maximum-phase-in-11-year-solar-cycle/'],
    ['NOAA SWPC: solar cycle progression', 'https://www.spaceweather.gov/products/solar-cycle-progression'],
    ['SIDC, Royal Observatory of Belgium: solar cycle 25 reached its maximum in October 2024', 'https://sidc.be/article/solar-cycle-25-reached-its-maximum-october-2024'],
    ['USGS: severe magnetic storm, 11 November 2025', 'https://www.usgs.gov/programs/geomagnetism/science/severe-magnetic-storm-november-11-2025'],
    ['NOAA SWPC: space weather scales', 'https://www.spaceweather.gov/noaa-scales-explanation'],
  ],
  related: ['what-is-a-cme', 'geomagnetic-storm-today', 'best-time-to-see-the-northern-lights'],
};
