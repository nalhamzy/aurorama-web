// Target: "geomagnetic storm today" (KP worldwide 10K–100K, low competition), with "geomagnetic storm" (100K–1M),
// "cme" (100K–1M) and "solar wind" (10K–100K) as supporting terms. Keyword Planner, 2026-12-09.
import { gScale } from '../model.mjs';
import { STORM_DAYS } from '../geo.mjs';

const HOUR = 3600e3;
const NAMES = ['no storm', 'G1 (minor)', 'G2 (moderate)', 'G3 (strong)', 'G4 (severe)', 'G5 (extreme)'];

export default {
  slug: 'geomagnetic-storm-today',
  kind: 'live',
  published: '2026-12-09',
  nav: 'Geomagnetic storm today',
  dek: 'Is there a solar storm right now? The live G-level, Kp, solar wind and what each storm level does.',
  title: 'Geomagnetic Storm Today: Live G-Scale, Kp & Solar Wind',
  description: 'Is there a geomagnetic storm today? The live G1–G5 level from NOAA\'s Kp index, the 3-day storm forecast, solar wind and Bz, and what each level means.',
  h1: 'Geomagnetic storm today: is there one right now?',
  lede: 'Is there a geomagnetic storm today? A geomagnetic storm is a strong disturbance of Earth\'s magnetic field, set off by a burst of solar wind. It is what pushes the northern and southern lights toward the mid-latitudes. Here is the live status from NOAA data, refreshed every hour, and what the numbers mean.',
  live: (k) => {
    const kpNow = k.space.live.kpFresh(k.now) ? k.space.live.kpNow : null;
    const gNow = kpNow == null ? null : gScale(kpNow);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 72 * HOUR);
    const peak = slots.reduce((m, s) => (s.kp > m.kp ? s : m), { kp: 0, time: k.now });
    const gPeak = gScale(peak.kp);
    const bz = [...(k.space.live.bz ?? [])].sort((a, b) => a[0] - b[0]).at(-1);
    const speed = k.space.live.speed;
    const storm = k.space.live.storm(k.now);
    const head = gNow == null
      ? 'The live Kp reading is not available this hour.'
      : gNow > 0 ? `Yes: a ${NAMES[gNow]} geomagnetic storm is under way (Kp ${kpNow.toFixed(1)}).`
        : storm ? `Not yet by the Kp index (Kp ${kpNow.toFixed(1)}), but the solar wind is storm-strength right now: fast, with the magnetic field turned south.`
          : `No. Earth's magnetic field is ${kpNow >= 4 ? 'active but below storm level' : 'quiet'} (Kp ${kpNow.toFixed(1)}).`;
    const ahead = gPeak > 0
      ? `NOAA's forecast reaches Kp ${peak.kp.toFixed(1)}, a ${NAMES[gPeak]} storm, around ${new Date(peak.time).toUTCString().slice(0, 22)} UTC.`
      : `No storm is forecast in the next three days: the highest Kp ahead is ${peak.kp.toFixed(1)}.`;
    const lv = gNow ? 'go' : storm || (kpNow ?? 0) >= 4 ? 'maybe' : 'no';
    return `<div class="verdict-row"><div class="verdict ${lv}"><span class="vword">${gNow ? `G${gNow}` : storm ? 'WATCH' : 'NO'}</span></div><div class="verdict-text"><p class="lead">${k.esc(head)}</p><p>${k.esc(ahead)}</p></div></div>
<dl class="glance">
  <div><dt>Kp now</dt><dd>${kpNow == null ? '–' : kpNow.toFixed(1)}</dd></div>
  <div><dt>Storm level now</dt><dd>${gNow == null ? '–' : k.esc(NAMES[gNow])}</dd></div>
  <div><dt>Peak Kp, next 3 days</dt><dd>${peak.kp.toFixed(1)}${gPeak ? ` (G${gPeak})` : ''}</dd></div>
  <div><dt>Solar wind speed</dt><dd>${speed ? `${Math.round(speed)} km/s` : '–'}</dd></div>
  <div><dt>Bz (north–south field)</dt><dd>${bz ? `${bz[1].toFixed(1)} nT${bz[1] <= -5 ? ', south' : ''}` : '–'}</dd></div>
</dl>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}
<p class="small muted">Want to know whether a storm means aurora where you are? <a href="${k.href('/northern-lights/')}">Find your city</a> for a verdict that adds cloud and darkness.</p>`;
  },
  sections: (k) => [
    { h: 'The storm levels, G1 to G5', html: `<p>NOAA grades geomagnetic storms from G1 to G5 by the Kp index. Kp is measured every three hours from magnetometers around the world, on a scale from 0 to 9.</p>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Level</th><th class="num">Kp</th><th>What it does</th><th class="num">Days per 11-year cycle</th></tr></thead><tbody>
${STORM_DAYS.map((s) => `<tr><td><b>${s.g}</b> ${s.name}</td><td class="num">${s.kp}${s.kp === 8 ? ', 9-' : ''}</td><td class="small">${{
      G1: 'Weak power-grid fluctuations. Aurora reaches high latitudes, such as northern Michigan and Maine.',
      G2: 'Voltage alarms on high-latitude grids. Aurora as far south as New York and Idaho.',
      G3: 'Grids may need voltage corrections; GPS and low-frequency radio can drop out for a while. Aurora as far south as Illinois and Oregon.',
      G4: 'Widespread voltage control problems; satellite tracking and navigation errors. Aurora as far south as Alabama and northern California.',
      G5: 'Some grids can fail; HF radio can be out for days. Aurora as far south as Florida and southern Texas.',
    }[s.g]}</td><td class="num">${s.daysPerCycle}</td></tr>`).join('')}
</tbody></table></div>
<p class="small muted">Impacts and day counts from the NOAA Space Weather Scales. The aurora latitudes are NOAA's typical examples for North America.</p>` },
    { h: 'What causes a geomagnetic storm', html: '<p>Two things on the Sun cause almost all storms:</p><ul><li><b>Coronal mass ejections (CMEs).</b> A cloud of magnetised gas blasted off the Sun, often with a solar flare. If it is aimed at Earth it arrives one to four days later. CMEs cause the strongest storms, including the G5 storm of 10–11 May 2024.</li><li><b>Coronal holes.</b> Open patches in the Sun\'s atmosphere that pour out fast solar wind. They usually bring G1–G2 storms and come back about every 27 days, as the Sun turns.</li></ul><p>What decides how strong a storm gets is the direction of the magnetic field the solar wind carries, called <b>Bz</b>. When it points south (negative Bz), it links up with Earth\'s field and energy pours in. A fast wind with a strongly negative Bz, held for an hour or more, is what drives the aurora south.</p>' },
    { h: 'How much warning do we get?', html: '<p>A <b>watch</b> comes when a CME leaves the Sun: forecasters model its path and give an arrival window, usually one to three days ahead, often off by many hours either way. The reliable warning comes when the cloud passes the spacecraft parked 1.5 million km upstream of Earth, at the L1 point. That gives about 15 to 60 minutes before the storm starts.</p><p>That is why the live solar wind speed and Bz above matter. The Aurorama verdicts switch to storm mode when the wind turns storm-strength, before the 3-hour Kp catches up. For the next three days slot by slot, and NOAA’s 27-day outlook of likely active days, see the <a href="/guides/kp-index-forecast/">Kp index forecast</a>.</p>' },
    { h: 'Does a geomagnetic storm affect people?', html: '<p>On the ground, no direct harm has been shown. The atmosphere and magnetic field shield us, and the effects are on technology: power grids, satellites, GPS accuracy and high-frequency radio. Airline crews on polar routes can get a little more radiation during the strongest solar events, which is why some flights are rerouted. Claims that storms cause headaches or sleeplessness are common online, but there is no established evidence for them.</p>' },
    { h: 'Where are we in the solar cycle?', html: '<p>The Sun runs through an activity cycle of about 11 years. NASA and NOAA announced in October 2024 that Solar Cycle 25 had reached its maximum period. Activity is now slowly declining toward a minimum expected near the end of the decade. The declining years still bring strong storms, often from large coronal holes, so the aurora season is far from over.</p>' },
  ],
  faq: [
    ['Is there a geomagnetic storm right now?', 'The status box at the top of this page answers it from NOAA\'s live Kp index, refreshed every hour. A storm means Kp 5 or more (G1); Kp 4 is active but not a storm.'],
    ['What is a G1, G2 or G3 storm?', 'NOAA\'s storm scale: G1 (minor) is Kp 5, G2 (moderate) Kp 6, G3 (strong) Kp 7, G4 (severe) Kp 8 to 9-, and G5 (extreme) Kp 9. Each step brings the aurora further from the poles and adds more risk to grids and satellites.'],
    ['Can a geomagnetic storm hurt you?', 'There is no established evidence that geomagnetic storms harm people on the ground. Their effects are on power grids, satellites, GPS and radio.'],
    ['How long does a geomagnetic storm last?', 'Usually from a few hours to about two days. CME storms often start suddenly and peak within the first day; coronal-hole storms build more slowly and can linger for several days at a lower level.'],
    ['Does a geomagnetic storm mean I will see the aurora?', 'Only if it is strong enough for your latitude and your sky is dark and clear. Find your city on this site for a verdict that adds the cloud forecast, darkness and the moon.'],
  ],
  sources: [
    ['NOAA Space Weather Scales', 'https://www.swpc.noaa.gov/noaa-scales-explanation'],
    ['NOAA SWPC: geomagnetic storms', 'https://www.swpc.noaa.gov/phenomena/geomagnetic-storms'],
    ['NOAA SWPC: coronal mass ejections', 'https://www.swpc.noaa.gov/phenomena/coronal-mass-ejections'],
    ['NASA: Sun reaches maximum phase in 11-year solar cycle (Oct 2024)', 'https://science.nasa.gov/science-research/heliophysics/nasa-noaa-sun-reaches-maximum-phase-in-11-year-solar-cycle/'],
    ['NOAA SWPC: real-time solar wind', 'https://www.swpc.noaa.gov/products/real-time-solar-wind'],
  ],
  related: ['northern-lights-tonight-uk', 'southern-lights-aurora-australis'],
};
