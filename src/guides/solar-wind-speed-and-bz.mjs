// Target: "solar wind" (Keyword Planner worldwide 10K–100K, low competition; KP pull 2026-12-10), with
// "solar wind speed" and "bz". SERP 2026-12-10: NOAA, NASA, Wikipedia, SpaceWeatherLive, aurora blogs.
// The physics pages have no plain reading of the numbers; the dashboards have numbers and no reading.
// Ours shows the live speed and Bz with a sentence on what they mean for the aurora, using the exact
// thresholds the site's model uses. CMEs themselves are covered on /guides/what-is-a-cme/; this page is
// about reading the solar-wind numbers. Live data carries speed, Bz (about the last 40 minutes) and Kp; no density.
import { STORM_SPEED, STORM_BZ, STORM_BZ_MINUTES, STORM_WIND_KP } from '../model.mjs';

const HOUR = 3600e3, MIN = 60e3;
const sign = (v) => `${v > 0 ? '+' : ''}${v.toFixed(1)}`;

/** Small inline SVG of the Bz samples we hold, with the zero line and the model's storm line. */
function bzSpark(samples) {
  const W = 600, H = 140, P = 6;
  const t0 = samples[0][0], t1 = samples.at(-1)[0];
  const span = Math.max(t1 - t0, MIN);
  const lim = Math.max(12, ...samples.map((s) => Math.abs(s[1]))) * 1.1;
  const x = (t) => P + ((t - t0) / span) * (W - 2 * P);
  const y = (v) => H / 2 - (v / lim) * (H / 2 - P);
  const pts = samples.map((s) => `${x(s[0]).toFixed(1)},${y(s[1]).toFixed(1)}`).join(' ');
  const mins = Math.round(span / MIN);
  return `<figure class="bzspark"><svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Bz over the last ${mins} minutes" style="display:block;max-width:${W}px;background:#10182f;border:1px solid #222d52;border-radius:14px">
  <line x1="0" x2="${W}" y1="${y(0).toFixed(1)}" y2="${y(0).toFixed(1)}" stroke="#2c3a68" stroke-width="1"/>
  <line x1="0" x2="${W}" y1="${y(STORM_BZ).toFixed(1)}" y2="${y(STORM_BZ).toFixed(1)}" stroke="#ff8fc7" stroke-width="1" stroke-dasharray="5 5"/>
  <text x="${W - P}" y="${(y(STORM_BZ) - 5).toFixed(1)}" text-anchor="end" fill="#ff8fc7" font-size="12">${STORM_BZ} nT</text>
  <text x="${W - P}" y="${(y(0) - 5).toFixed(1)}" text-anchor="end" fill="#8a94bc" font-size="12">0</text>
  <polyline points="${pts}" fill="none" stroke="#53f2b4" stroke-width="2" stroke-linejoin="round"/>
</svg><figcaption class="small muted">Bz, one-minute values over the last ${mins} minutes (newest on the right). Above the grey line the field points north; below it, south. The dashed line is ${STORM_BZ} nT, the level our model watches for.</figcaption></figure>`;
}

export default {
  slug: 'solar-wind-speed-and-bz',
  kind: 'live',
  published: '2026-12-10',
  nav: 'Solar wind speed and Bz',
  dek: 'The live solar wind speed and Bz, and what each number means for tonight’s aurora.',
  title: 'Solar Wind Speed and Bz Now: What They Mean for Aurora',
  description: 'Live solar wind speed and Bz from the L1 spacecraft, with a plain reading of what each number means for the aurora and the thresholds that matter.',
  h1: 'Solar wind speed and Bz: live, and what they mean',
  lede: 'The solar wind is the stream of charged gas that flows off the Sun all the time, and two of its numbers tell you most of what you need for the aurora: its speed and Bz, the north–south direction of its magnetic field. Fast wind with Bz pointing south pours energy into Earth’s magnetic field; slow wind or a northward Bz lets most of it slide past. Here are both numbers now, measured about 1.5 million km upstream, and how to read them.',
  live: (k) => {
    const speed = k.space.live.speed;
    const bzAll = [...(k.space.live.bz ?? [])].sort((a, b) => a[0] - b[0]).filter((s) => s[0] <= k.now && s[0] >= k.now - HOUR);
    const bz = bzAll.at(-1)?.[1];
    const kp = k.space.live.kpFresh(k.now) ? k.space.live.kpNow : null;
    const storm = k.space.live.windStorm(k.now);
    const southMin = (() => { let n = 0; for (let i = bzAll.length - 1; i >= 0 && bzAll[i][1] <= STORM_BZ; i--) n++; return n; })();
    const speedText = speed == null ? null
      : speed >= 700 ? `very fast (${Math.round(speed)} km/s), the kind of speed seen in strong CMEs and the fastest coronal-hole streams`
        : speed >= STORM_SPEED ? `fast (${Math.round(speed)} km/s), above the ${STORM_SPEED} km/s our model treats as storm-capable`
          : speed >= 400 ? `moderate (${Math.round(speed)} km/s), around the usual slow-wind speed of about 400 km/s`
            : `slow (${Math.round(speed)} km/s), below the usual 400 km/s`;
    const bzText = bz == null ? null
      : bz <= STORM_BZ ? `strongly south (Bz ${sign(bz)} nT), the setting that drives storms${southMin > 1 ? `, and it has stayed at or below ${STORM_BZ} nT for the last ${southMin} minutes` : ''}`
        : bz <= -5 ? `south (Bz ${sign(bz)} nT), which lets energy in; if it holds, activity builds`
          : bz < 0 ? `slightly south (Bz ${sign(bz)} nT), a small push`
            : `north (Bz ${sign(bz)} nT), so little energy is getting in right now`;
    const verdict = speedText == null || bzText == null
      ? 'The live solar-wind data are not available this hour, so we cannot read the numbers right now. The Kp chart below still shows the forecast.'
      : storm
        ? `Storm conditions are passing Earth: the solar wind is ${speedText}, and its field is ${bzText}. Our model treats this as at least Kp ${STORM_WIND_KP} for the next few hours, which brings the aurora far south of its usual range.`
        : `The solar wind is ${speedText}. Its magnetic field is ${bzText}. ${speed >= STORM_SPEED && bz <= -5 ? 'That combination can build a storm within the hour if Bz stays south.' : bz <= -5 ? 'A southward field helps even at normal speed: under the oval, expect the aurora to brighten.' : speed >= STORM_SPEED ? 'Speed alone does little; watch for Bz to turn south.' : 'Nothing unusual: the aurora stays near its normal range, under the auroral oval.'}`;
    return `<h2 class="h3">The solar wind right now</h2><p class="lead">${k.esc(verdict)}</p>
<dl class="glance">
  <div><dt>Speed</dt><dd>${speed == null ? '–' : `${Math.round(speed)} km/s`}</dd></div>
  <div><dt>Bz (north–south field)</dt><dd>${bz == null ? '–' : `${sign(bz)} nT, ${bz < 0 ? 'south' : 'north'}`}</dd></div>
  <div><dt>Storm test (≥ ${STORM_SPEED} km/s and Bz ≤ ${STORM_BZ} nT for ${STORM_BZ_MINUTES} min)</dt><dd>${speed == null || bz == null ? '–' : storm ? '<b>met</b>' : 'not met'}</dd></div>
  <div><dt>Kp now</dt><dd>${kp == null ? '–' : kp.toFixed(1)}</dd></div>
</dl>
${bzAll.length >= 3 ? bzSpark(bzAll) : '<p class="small muted">Not enough recent Bz readings to draw the last minutes.</p>'}
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}
<p class="small muted">Updated ${k.esc(new Date(k.now).toUTCString().slice(17, 22))} UTC from NOAA SWPC real-time solar wind (the spacecraft NOAA marks as active at L1) and the Kp forecast. We keep about the last 40 minutes of one-minute Bz values, which is what the chart shows; NOAA’s real-time solar wind page has the full plots, including density.</p>`;
  },
  sections: [
    { h: 'The numbers, one by one', html: `<ul><li><b>Speed (km/s).</b> NOAA describes the slow solar wind, the most common state, at about 400 km/s, and the fast wind from coronal holes at 500 to 800 km/s. Strong CMEs can go faster. Faster wind carries more energy and compresses Earth’s magnetic field harder.</li><li><b>Bz (nT).</b> The north–south part of the magnetic field the solar wind carries (the interplanetary magnetic field), measured in nanotesla in GSM coordinates, which line up with Earth’s magnetic axis. Negative means south. This is the switch: see the next section.</li><li><b>Bt (nT).</b> The total strength of that field. A high Bt means Bz can swing far either way; it only matters for the aurora when a good share of it points south.</li><li><b>Density (particles per cm³).</b> How much gas is in each cubic centimetre. A sudden jump in density, often with a jump in speed, is the mark of a shock or a compression region arriving. On its own, high density with a northward field does little.</li></ul><p>For the aurora, read them in this order: <b>Bz first, speed second, density third</b>.</p>` },
    { h: 'Why Bz matters most', html: `<p>Earth’s magnetic field points north at the dayside boundary where it meets the solar wind. When the solar wind’s field points the other way, south, the two fields join up (scientists call it magnetic reconnection) and solar-wind energy flows into the magnetosphere. It is stored in the magnetic tail on the night side and released into the atmosphere around the poles: that is the aurora. When Bz points north, the fields do not link well and even a fast wind mostly flows around Earth.</p><p>What counts is how far south and for how long. A few minutes of southward field does little; hours of it, well below zero and with fast wind, can build a geomagnetic storm. NOAA’s own storm alerts often name a <i>sustained southward Bz</i> as the cause.</p>` },
    { h: 'How our forecast uses these numbers', html: `<p>Every hour the site reads NOAA’s real-time solar wind. If the speed is at least <b>${STORM_SPEED} km/s</b> and every Bz reading for the last <b>${STORM_BZ_MINUTES} minutes</b> is at or below <b>${STORM_BZ} nT</b>, the model treats the moment as a storm: it uses at least Kp ${STORM_WIND_KP} for the next few hours, even before the measured Kp catches up, and widens the auroral oval toward the equator. A fresh measured Kp of 6 or more does the same. That is the "storm test" shown above.</p><p>The point of watching the wind is time. Kp is worked out from ground magnetometers after the energy has already arrived; the solar wind at L1 shows it coming. That is also how the <a href="/app/">Aurorama app</a> sends its alert when your sky turns GO.</p>` },
    { h: 'Where the numbers come from: L1, DSCOVR and ACE', html: `<p>The data come from spacecraft at the L1 Lagrange point, where the pulls of the Sun and Earth balance, about 1.5 million km (one million miles) toward the Sun. Because the solar wind passes them before it reaches us, NOAA’s DSCOVR mission page gives <b>15 to 60 minutes</b> of warning, less when the wind is fast. NOAA’s real-time solar wind feed draws on DSCOVR (since 2016) and NASA’s ACE (since 1998), and from 2026 on NOAA’s SOLAR-1 and NASA’s IMAP, which will replace the older two. Only one spacecraft at a time is marked as the active source by the SWPC forecaster, and that is the one we read.</p><p>One limit: L1 sits on the Sun–Earth line but not exactly in front of Earth, so the wind it samples can differ a little from the wind that hits us, and sometimes the timing or the size of a change does not match.</p>` },
    { h: 'Coronal-hole streams and CMEs in the data', html: `<p><b>Coronal-hole high-speed streams</b> come from open regions of the Sun’s corona. They arrive in a recognisable order: first a compression region (NOAA calls it a co-rotating interaction region), where density and field strength rise, then the speed climbs, often to 500 km/s or more. Coronal holes can last several solar rotations, so streams often come back about every 27 days. NOAA says strong compression regions and faster streams can drive minor to moderate storms (G1 to G2); stronger storms from them are rarer.</p><p><b>CMEs</b> usually announce themselves with a shock: speed, density and field strength all jump within minutes. Behind it the CME’s own magnetic cloud can hold Bz south for many hours, which is how severe storms happen. How CMEs are launched and forecast is covered in <a href="/guides/what-is-a-cme/">what is a CME</a>; the current storm level and what it means where you live is on <a href="/guides/geomagnetic-storm-today/">geomagnetic storm today</a> and the <a href="/kp-index/">Kp index page</a>.</p>` },
  ],
  faq: [
    ['What is a normal solar wind speed?', 'About 400 km/s for the slow wind, which is the most common state, according to NOAA. Fast wind from coronal holes runs at 500 to 800 km/s, and strong CMEs can be faster.'],
    ['What does Bz mean?', 'Bz is the north–south part of the magnetic field carried by the solar wind, in nanotesla. Negative (south) Bz links with Earth’s field and lets energy in, which drives the aurora; positive (north) Bz mostly does not.'],
    ['What Bz is good for the aurora?', 'Any south (negative) value helps, and the further south and longer it stays, the better. Around -5 nT brightens the aurora under the oval; -10 nT or lower held for a while with fast wind can build a geomagnetic storm.'],
    ['How much warning does the solar wind give?', 'About 15 to 60 minutes. The spacecraft sit at the L1 point, about 1.5 million km sunward, and the wind takes that long to cover the distance to Earth, less when it is fast.'],
    ['Is solar wind speed or Bz more important?', 'Bz. A fast wind with a northward field brings little aurora, while a southward Bz helps even at ordinary speeds. The strongest storms need both: fast wind and a strongly southward Bz that lasts for hours.'],
  ],
  sources: [
    ['NOAA SWPC: real-time solar wind', 'https://www.spaceweather.gov/products/real-time-solar-wind'],
    ['NOAA SWPC: solar wind', 'https://www.spaceweather.gov/phenomena/solar-wind'],
    ['NOAA SWPC: coronal holes', 'https://www.spaceweather.gov/phenomena/coronal-holes'],
    ['NOAA NESDIS: DSCOVR', 'https://www.nesdis.noaa.gov/current-satellite-missions/currently-flying/dscovr-deep-space-climate-observatory'],
    ['NOAA SWPC: space weather scales', 'https://www.spaceweather.gov/noaa-scales-explanation'],
  ],
  related: ['what-is-a-cme', 'geomagnetic-storm-today', 'aurora-map'],
};
