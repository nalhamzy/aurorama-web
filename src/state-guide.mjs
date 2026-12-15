// Shared live block for the US state guides written 2026-12-12 (same layout as the Texas guide): tonight's verdict
// for the state's cities, the Kp each named viewing spot needs from the site's model, and the Kp chart.
// Each guide supplies its own spots, facts and sources; this only renders the numbers.
import { geomagneticLatitude } from './model.mjs';
import { kpNeededFor, kpOdds, darkHoursByMonth } from './geo.mjs';

const HOUR = 3600e3;
export const kpAt = (lat, lon) => kpNeededFor(Math.abs(geomagneticLatitude(lat, lon)));

/** spots: [key, name, lat, lon, note][] -> sorted easiest first, with kp. */
export const makeSpots = (list) => list.map(([key, name, lat, lon, note]) => ({ key, name, note, lat, lon, kp: kpAt(lat, lon) })).sort((a, b) => a.kp - b.kp);

export const kpTxt = (k, kp) => (kp > 9 ? 'beyond 9' : kp > 8.5 ? '9 (max)' : k.fmtKp(kp));
// Spots under the auroral oval have a model Kp below 0: show 0 and say what it means instead of a negative number.
const kpCell = (k, kp) => (kp <= 0 ? '0 <span class="small muted">(any dark night)</span>' : `${kpTxt(k, kp)} <span class="small muted">(${kp.toFixed(1)})</span>`);

/** dark: true adds a column of dark hours on 15 December / 15 June at each spot (sun more than 12° down). */
const darkCell = (s) => { const d = darkHoursByMonth(s); return `<td class="num">${d[11]} / ${d[5] === 0 ? '<span class="muted">0</span>' : d[5]}</td>`; };

export function stateLive(k, { state, inState, spots, dark = false }) {
  const list = k.by(inState).sort((a, b) => a.kpNeeded - b.kpNeeded);
  const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
  const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
  const reach = spots.filter((s) => s.kp <= peak);
  const summary = reach.length
    ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${spots.length} ${k.esc(state)} spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
    : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even ${k.esc(spots[0].name)}, the easiest spot below, needs about Kp ${kpTxt(k, spots[0].kp)}, so tonight is not a ${k.esc(state)} aurora night.`;
  const rows = spots.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${kpCell(k, s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td><td class="small">${k.esc(kpOdds(s.kp).short)}</td>${dark ? darkCell(s) : ''}</tr>`).join('');
  return `<p class="lead">${summary}</p>${list.length ? k.cityBoard(list) : ''}
<h2 class="h3">Kp needed at ${k.esc(state)} viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th><th>How often</th>${dark ? '<th class="num">Dark hours Dec / Jun</th>' : ''}</tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed comes from each spot’s geomagnetic latitude, with the same model as our city pages (<a href="${k.href('/about/#kp-needed')}">how it works</a>): the Kp at which the aurora should show low on the northern horizon from a dark site. The bracketed figure is unrounded; "beyond 9" means past the end of the scale, so only the most extreme storms reach it, and the bracketed number ranks the spots. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; cloud can still spoil it. "How often" uses NOAA’s count of storm days per 11-year solar cycle.${dark ? ' Dark hours: hours with the sun more than 12° below the horizon on 15 December and 15 June, computed for each spot; 0 means the summer sky never gets dark enough.' : ''}</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
}
