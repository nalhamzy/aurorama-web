// Target: "cme" (Keyword Planner worldwide 100K–1M, low competition), with "coronal mass ejection"
// and "cme solar". Keyword Planner, 2026-12-09.
// Ranking pages (NOAA, NASA, Wikipedia, news) explain CMEs in general. Ours adds a live read of the
// solar wind at L1 (speed, Bz) and the 3-day Kp peak, with a plain sentence on whether a CME looks to be arriving.
import { STORM_SPEED } from '../model.mjs';

const HOUR = 3600e3;

export default {
  slug: 'what-is-a-cme',
  kind: 'live',
  published: '2026-12-10',
  nav: 'What is a CME?',
  dek: 'Coronal mass ejections explained: how fast they travel, how forecasters track them, and whether one is hitting Earth now.',
  title: 'What Is a CME? Coronal Mass Ejections Explained, Live',
  description: 'What is a CME? How coronal mass ejections form, how fast they reach Earth, how NOAA forecasts them, and live solar wind showing whether one is arriving.',
  h1: 'What is a CME (coronal mass ejection)?',
  lede: 'A CME, or coronal mass ejection, is a huge cloud of magnetised gas blasted off the Sun, often billions of tons of it. If one is aimed at Earth it usually arrives one to four days later and can set off a geomagnetic storm, the kind that brings the northern and southern lights far from the poles. Here is how they work, how they are forecast, and what the solar wind is doing right now.',
  live: (k) => {
    const speed = k.space.live.speed;
    const bz = [...(k.space.live.bz ?? [])].sort((a, b) => a[0] - b[0]).at(-1)?.[1];
    const kp = k.space.live.kpFresh(k.now) ? k.space.live.kpNow : null;
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 72 * HOUR);
    const peak = slots.reduce((m, s) => (s.kp > m.kp ? s : m), { kp: 0, time: k.now });
    const fast = speed != null && speed >= STORM_SPEED;
    const verdict = speed == null || bz == null
      ? 'The live solar-wind data are not available this hour, so we cannot say whether a CME is arriving.'
      : k.space.live.windStorm(k.now)
        ? `Something storm-strength is passing Earth now: the solar wind is fast (${Math.round(speed)} km/s) and its magnetic field has pointed strongly south for at least 15 minutes. That is what a CME arrival looks like, though a fast coronal-hole stream can do the same.`
        : fast && bz <= -5
          ? `The solar wind is fast (${Math.round(speed)} km/s) and its field points south (Bz ${bz > 0 ? '+' : ''}${bz.toFixed(1)} nT). That fits a CME or a fast coronal-hole stream; if Bz stays south, a storm can build within the hour.`
          : fast
            ? `The solar wind is fast (${Math.round(speed)} km/s), but its field is not pointing south (Bz ${bz > 0 ? '+' : ''}${bz.toFixed(1)} nT), so little energy is getting in. This could be a coronal-hole stream or a CME with a northward field.`
            : `No sign of a CME arrival right now: the solar wind is ${Math.round(speed)} km/s, within its usual range, with Bz ${bz > 0 ? '+' : ''}${bz.toFixed(1)} nT.`;
    const ahead = peak.kp >= 5
      ? ` NOAA forecasts Kp up to ${peak.kp.toFixed(1)}, storm level, around ${new Date(peak.time).toUTCString().slice(0, 22)} UTC. Forecast storms usually mean a CME or a fast stream is expected; NOAA’s 3-day forecast discussion says which.`
      : ` NOAA’s highest Kp for the next three days is ${peak.kp.toFixed(1)}, below storm level (Kp 5), so no strong CME impact is expected in that window.`;
    return `<h2 class="h3">Is a CME hitting Earth now?</h2><p class="lead">${k.esc(verdict + ahead)}</p>
<dl class="glance">
  <div><dt>Solar wind speed</dt><dd>${speed == null ? '–' : `${Math.round(speed)} km/s`}</dd></div>
  <div><dt>Bz (north–south field)</dt><dd>${bz == null ? '–' : `${bz > 0 ? '+' : ''}${bz.toFixed(1)} nT${bz <= -5 ? ', south' : ''}`}</dd></div>
  <div><dt>Kp now</dt><dd>${kp == null ? '–' : kp.toFixed(1)}</dd></div>
  <div><dt>Peak Kp, next 3 days</dt><dd>${peak.kp.toFixed(1)}</dd></div>
</dl>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}
<p class="small muted">Updated ${k.esc(new Date(k.now).toUTCString().slice(17, 22))} UTC from NOAA SWPC real-time solar wind (measured at L1, about 1.5 million km sunward) and the Kp forecast.</p>`;
  },
  sections: [
    { h: 'What a CME is', html: `<p>The Sun’s outer atmosphere, the corona, is threaded with magnetic fields. When a large structure of twisted field becomes unstable, it can snap and throw off a cloud of plasma, charged gas carrying its own magnetic field, into space. That cloud is a coronal mass ejection. NOAA describes CMEs as ejecting billions of tons of coronal material.</p><p>CMEs often launch together with a <b>solar flare</b>, but they are different things. A flare is a flash of light and radiation that reaches Earth in about eight minutes. A CME is matter, and takes hours to days. Flares do not cause the aurora; CMEs and fast solar-wind streams do. NASA counts about one CME a week near solar minimum and two to three a day near solar maximum. Most are not aimed at Earth.</p>` },
    { h: 'How fast does a CME reach Earth?', html: `<p>NOAA gives CME speeds from under 250 km/s to nearly 3,000 km/s. The fastest Earth-directed CMEs can arrive in 15 to 18 hours; slow ones take several days. Most that matter for the aurora arrive one to four days after they leave the Sun.</p><p><b>Earth-directed or not.</b> Coronagraphs, cameras that block the Sun’s bright disc, show CMEs as clouds billowing out from the edge. A CME heading straight at us or straight away from us looks like a ring expanding all round the Sun: a <b>halo CME</b>. Forecasters then check images of the Sun’s face for the eruption’s source. A source near the centre of the side facing Earth, with a full or partial halo, points to an Earth-directed CME. One launched toward the edge of the disc may give only a glancing blow.</p>` },
    { h: 'How forecasters model a CME', html: `<p>NOAA’s Space Weather Prediction Center uses coronagraph images, mainly from the LASCO instrument on the SOHO spacecraft, with STEREO-A as a second view, to estimate a CME’s speed, width and direction. Those numbers go into <b>WSA-Enlil</b>, a physics model of the solar wind between the Sun and Earth. The CME is fed in as a cone of fast plasma, and the model shows when and how hard it should hit. NOAA uses it to give 1 to 4 days’ warning of Earth-directed CMEs.</p><p>The arrival time is uncertain, often by many hours either way, and nothing seen at the Sun gives the one number that matters most: the direction of the CME’s magnetic field when it gets here. That is only measured when the cloud passes spacecraft at the L1 point, 1.5 million km upstream, roughly 30 to 60 minutes before it hits Earth.</p>` },
    { h: 'What happens when a CME hits', html: `<ol><li><b>Shock arrival.</b> A fast CME pushes a shock wave ahead of it. At L1 the solar-wind speed, density and field strength jump within minutes; about half an hour later magnetometers on the ground register a sudden jolt.</li><li><b>The sheath and the cloud.</b> Behind the shock comes compressed, turbulent solar wind, then the CME’s own magnetic cloud, where the field turns smoothly over many hours.</li><li><b>The Bz test.</b> If the field points south (negative Bz), it links with Earth’s magnetic field and pours energy in: a geomagnetic storm, sometimes reaching G4 or G5. If it points north, even a fast CME may bring only a minor storm.</li><li><b>The aurora.</b> As the storm builds, the auroral ovals expand toward the equator. The G5 storm of 10–11 May 2024, driven by several CMEs in a row, put the aurora over much of Europe, the United States, Australia and New Zealand.</li></ol><p>To see what a storm means where you are, find your city on the <a href="/kp-index/">Kp index page</a> or <a href="/check/">check a location</a>.</p>` },
    { h: 'CMEs and the northern lights', html: `<p>Almost every aurora seen far from the poles follows a CME. Coronal-hole streams bring regular minor storms, about every 27 days as the Sun turns, but the displays seen from southern England, the central United States or northern New Zealand need a strong CME with a southward field. For the full chain from Sun to sky, see <a href="/guides/what-causes-the-northern-lights/">what causes the northern lights</a>; for the live storm level, <a href="/guides/geomagnetic-storm-today/">geomagnetic storm today</a>. The <a href="/app/">Aurorama app</a> watches the solar wind for the arrival and sends one alert when your sky turns GO.</p>` },
  ],
  faq: [
    ['What does CME stand for?', 'Coronal mass ejection: a large cloud of plasma and magnetic field thrown off the Sun’s corona into space.'],
    ['How long does a CME take to reach Earth?', 'Usually one to four days. NOAA notes the fastest Earth-directed CMEs can arrive in as little as 15 to 18 hours, while slow ones take several days.'],
    ['Is a CME dangerous?', 'Not to people on the ground: the atmosphere and magnetic field protect us. A strong CME can disturb power grids, satellites, GPS and radio, which is why NOAA issues watches and warnings.'],
    ['What is a halo CME?', 'A CME that appears as a ring all round the Sun in coronagraph images, because it is heading toward or away from Earth. If its source is on the side of the Sun facing us, it is likely Earth-directed.'],
    ['Does a CME always cause the northern lights?', 'No. It must hit Earth, and its magnetic field must point south (negative Bz) for long enough. A CME with a northward field can pass with only a minor storm.'],
  ],
  sources: [
    ['NOAA SWPC: coronal mass ejections', 'https://www.spaceweather.gov/phenomena/coronal-mass-ejections'],
    ['NOAA SWPC: WSA-Enlil solar wind prediction', 'https://www.spaceweather.gov/products/wsa-enlil-solar-wind-prediction'],
    ['NOAA SWPC: real-time solar wind', 'https://www.spaceweather.gov/products/real-time-solar-wind'],
    ['NASA: what is a coronal mass ejection?', 'https://www.nasa.gov/content/goddard/what-is-a-coronal-mass-ejection'],
    ['NASA Marshall: coronal mass ejections', 'https://solarscience.msfc.nasa.gov/CMEs.shtml'],
  ],
  related: ['geomagnetic-storm-today', 'what-causes-the-northern-lights', 'aurora-map'],
};
