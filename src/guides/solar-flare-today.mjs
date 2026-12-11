// Target: "solar flare today" (Keyword Planner worldwide 10K–100K, pulled 2026-12-11). Live page: GOES X-ray level
// now, every flare of the last 7 days from NOAA's GOES flare list, the R-scale, and what a flare does (and does not)
// mean for the aurora. Data: space.sun from data.mjs loadSun(); every part may be null if NOAA is down.

const R = [
  ['R1', 'Minor', 'M1', 1e-5, '2000 per cycle (950 days per cycle)'],
  ['R2', 'Moderate', 'M5', 5e-5, '350 per cycle (300 days per cycle)'],
  ['R3', 'Strong', 'X1', 1e-4, '175 per cycle (140 days per cycle)'],
  ['R4', 'Severe', 'X10', 1e-3, '8 per cycle (8 days per cycle)'],
  ['R5', 'Extreme', 'X20', 2e-3, 'Fewer than 1 per cycle'],
];
const rOf = (flux) => [...R].reverse().find((r) => flux >= r[3])?.[0] ?? null;
const utc = (t) => new Date(t).toUTCString().slice(5, 22).replace(/ (\d\d:\d\d)$/, ', $1');

function spark(k, pts) {
  if (!pts?.length) return '';
  const W = 640, H = 140, lo = -8, hi = -3; // log10 W/m², A1 to X10
  const t0 = pts[0][0], t1 = pts.at(-1)[0];
  const x = (t) => ((t - t0) / Math.max(1, t1 - t0)) * W;
  const y = (f) => H - ((Math.log10(Math.max(f, 1e-8)) - lo) / (hi - lo)) * H;
  const step = Math.max(1, Math.floor(pts.length / 320));
  const d = pts.filter((_, i) => i % step === 0 || i === pts.length - 1).map(([t, f], i) => `${i ? 'L' : 'M'}${x(t).toFixed(1)},${y(f).toFixed(1)}`).join('');
  const bands = [['A', -8], ['B', -7], ['C', -6], ['M', -5], ['X', -4]].map(([l, e]) => {
    const yy = y(10 ** e).toFixed(1);
    return `<line x1="0" x2="${W}" y1="${yy}" y2="${yy}" stroke="currentColor" stroke-opacity=".15"/><text x="4" y="${(y(10 ** e) - 3).toFixed(1)}" font-size="11" fill="currentColor" fill-opacity=".6">${l}</text>`;
  }).join('');
  return `<figure><svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="GOES X-ray flux, last 24 hours, log scale">${bands}<path d="${d}" fill="none" stroke="#ff8a3d" stroke-width="1.6"/></svg>
<figcaption class="small muted">GOES X-ray flux (0.1–0.8 nm), ${k.esc(utc(t0))} to ${k.esc(utc(t1))} UTC, log scale. Each step up the letters (A, B, C, M, X) is ten times brighter.</figcaption></figure>`;
}

export default {
  slug: 'solar-flare-today',
  kind: 'live',
  published: '2026-12-11',
  nav: 'Solar flare today',
  dek: 'The Sun\u2019s X-ray level right now, every flare of the past week, and what a flare means for the northern lights.',
  title: 'Solar Flare Today: Live X-Ray Level and Flares This Week',
  description: 'Solar flare today: the Sun\u2019s live GOES X-ray level, every flare of the past 7 days by class, the radio blackout scale, and what flares mean for aurora.',
  h1: 'Solar flare today: live X-ray level and this week\u2019s flares',
  lede: 'A solar flare is a sudden burst of light from the Sun, measured by the X-ray detectors on NOAA\u2019s GOES satellites. Below is the Sun\u2019s X-ray level as of this page\u2019s last update, every flare GOES recorded in the past seven days, and an honest note on what a flare does, and does not, mean for the northern lights.',
  live: (k) => {
    const sun = k.space.sun ?? {};
    const now = sun.now;
    const head = now
      ? `<p class="lead-num">X-ray level now: <b>${k.esc(now.cls)}</b> <span class="small muted">(GOES, ${k.esc(utc(now.at))} UTC${rOf(now.flux) ? `, ${rOf(now.flux)} radio blackout level` : ''})</span></p>`
      : '<p>The GOES X-ray feed did not load for this update. NOAA\u2019s own <a href="https://www.spaceweather.gov/products/goes-x-ray-flux" rel="noopener">GOES X-ray flux page</a> has it live.</p>';
    const fl = sun.flares ?? [];
    const big = fl.filter((f) => /^[MX]/.test(f.cls));
    const top = fl.length ? fl.reduce((a, b) => (b.flux > a.flux ? b : a)) : null;
    const count = (l) => fl.filter((f) => f.cls.startsWith(l)).length;
    const summary = fl.length
      ? `<p>In the past 7 days GOES logged <b>${fl.length}</b> flares: ${count('X')} X-class, ${count('M')} M-class, ${count('C')} C-class${count('B') ? ` and ${count('B')} B-class` : ''}. The largest was <b>${k.esc(top.cls)}</b> at ${k.esc(utc(top.max))} UTC.${big.length ? '' : ' None reached M-class, so no flare this week caused even an R1 radio blackout.'}</p>`
      : '';
    const rows = fl.slice(0, 15).map((f) => `<tr><td>${k.esc(utc(f.begin))}</td><td>${k.esc(utc(f.max))}</td><td class="num"><b>${k.esc(f.cls)}</b></td><td>${rOf(f.flux) ?? '\u2013'}</td></tr>`).join('');
    const table = rows ? `<div class="tablewrap"><table class="kptable"><thead><tr><th>Began (UTC)</th><th>Peak (UTC)</th><th class="num">Class</th><th>Radio blackout</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">The ${Math.min(15, fl.length)} most recent of ${fl.length} flares in NOAA\u2019s GOES 7-day flare list. Updated hourly with this page.</p>` : '';
    return `${head}${spark(k, sun.xray)}${summary}${table}`;
  },
  sections: [
    { h: 'How flares are classed', html: `<p>NOAA classes a flare by its peak brightness in soft X-rays (0.1\u20130.8 nm) as measured by the GOES satellites. The scale starts at <b>A</b> (10\u207b\u2078 W/m\u00b2) and each letter after it, <b>B</b>, <b>C</b>, <b>M</b> and <b>X</b>, is ten times stronger than the one before. The number after the letter is a multiplier inside that band, so an M5 is five times an M1, and X10 is ten times X1. X-class has no upper letter: the strongest flares on record go well past X10.</p>` },
    { h: 'What a flare does on Earth: radio blackouts', html: `<p>A flare is light, so it reaches Earth at the speed of light: its effects begin the moment it is seen. The extra X-ray and extreme-ultraviolet light ionises the lower ionosphere on the sunlit side of Earth and can black out high-frequency radio (3\u201330 MHz). NOAA rates this on its R-scale, tied directly to the flare\u2019s peak:</p>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Scale</th><th>Level</th><th>Flare peak</th><th>How often (NOAA)</th></tr></thead><tbody>${R.map((r) => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td class="small">${r[4]}</td></tr>`).join('')}</tbody></table></div>` },
    { h: 'Does a solar flare mean northern lights?', html: `<p>Not by itself. The aurora is driven by the solar wind and its magnetic field reaching Earth, not by a flare\u2019s light. What matters is whether the eruption also launched a <a href="/guides/what-is-a-cme/">coronal mass ejection</a> toward Earth. Big flares often come with a CME, but not always, and a CME can arrive without a big flare. NOAA notes the fastest Earth-directed CMEs arrive in as little as 15\u201318 hours and slower ones take several days; when one arrives you see it in the <a href="/guides/solar-wind-speed-and-bz/">solar wind speed and Bz</a>, and then in the <a href="/kp-index/">Kp index</a>. So after a big flare, watch NOAA\u2019s forecasts for a CME and a geomagnetic storm watch over the next few days, and check our <a href="/guides/geomagnetic-storm-today/">geomagnetic storm page</a>.</p>` },
    { h: 'Where flares come from', html: `<p>Flares erupt from active regions: areas of strong, tangled magnetic field, usually over sunspot groups. When those fields become unstable they release energy as light (the flare), and sometimes as a CME or a burst of energetic particles. Large, magnetically complex sunspot groups produce most of the big flares. See today\u2019s regions on our <a href="/guides/sunspots-today/">sunspots page</a>.</p>` },
  ],
  faq: [
    ['Was there a solar flare today?', 'The table above lists every flare in NOAA\u2019s GOES list for the past seven days, newest first, with its class and time in UTC. Small C-class flares happen most days around solar maximum; M- and X-class flares are much rarer.'],
    ['What is the strongest class of solar flare?', 'X-class. Each class letter (A, B, C, M, X) is ten times the one before, and X-class flares are numbered upward from X1 with no ceiling: X10 is ten times X1.'],
    ['Can a solar flare cause the northern lights?', 'Not directly. The aurora comes from the solar wind and its magnetic field hitting Earth. A flare matters for the aurora only if it comes with an Earth-directed coronal mass ejection, which then takes from about 15 hours (the fastest) to several days to arrive.'],
    ['Are solar flares dangerous to people on the ground?', 'No. Earth\u2019s atmosphere absorbs the X-rays. The effects NOAA warns about are on technology: high-frequency radio blackouts on the sunlit side of Earth, and for the strongest events, navigation and satellite problems.'],
  ],
  sources: [
    ['NOAA SWPC: solar flares (radio blackouts)', 'https://www.spaceweather.gov/phenomena/solar-flares-radio-blackouts'],
    ['NOAA SWPC: space weather scales', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['NOAA SWPC: GOES X-ray flux', 'https://www.spaceweather.gov/products/goes-x-ray-flux'],
    ['NOAA SWPC: coronal mass ejections', 'https://www.spaceweather.gov/phenomena/coronal-mass-ejections'],
  ],
  related: ['sunspots-today', 'what-is-a-cme', 'geomagnetic-storm-today'],
};
