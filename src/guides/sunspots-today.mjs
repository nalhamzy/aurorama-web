// Target: "sunspots" (Keyword Planner worldwide 10K–100K, pulled 2026-12-11). Live page: NOAA's latest Solar Region
// Summary (numbered sunspot groups with size, class and flares), the monthly sunspot number for the last 3 years
// (SILSO via NOAA), and what sunspots mean for flares and aurora. Data: space.sun from data.mjs loadSun().

const MAG = { A: 'alpha (single polarity)', B: 'beta (simple bipolar)', BG: 'beta-gamma (mixed)', G: 'gamma (complex)', BGD: 'beta-gamma-delta (most flare-prone)', BD: 'beta-delta (flare-prone)', GD: 'gamma-delta (flare-prone)' };

function bars(k, cycle) {
  const pts = (cycle ?? []).filter((c) => typeof c.ssn === 'number' && c.ssn >= 0);
  if (pts.length < 2) return '';
  const W = 640, H = 150, max = Math.max(...pts.map((p) => p.ssn), 50);
  const bw = W / pts.length;
  const rects = pts.map((p, i) => {
    const h = (p.ssn / max) * (H - 18);
    return `<rect x="${(i * bw + 1).toFixed(1)}" y="${(H - h).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${h.toFixed(1)}" fill="#ffb347"><title>${k.esc(p.month)}: ${p.ssn}</title></rect>`;
  }).join('');
  return `<figure><svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Monthly sunspot number, last ${pts.length} months">${rects}<text x="4" y="12" font-size="11" fill="currentColor" fill-opacity=".6">max ${Math.round(max)}</text></svg>
<figcaption class="small muted">Monthly mean sunspot number (SILSO, Royal Observatory of Belgium, via NOAA), ${k.esc(pts[0].month)} to ${k.esc(pts.at(-1).month)}. The latest month is provisional.</figcaption></figure>`;
}

export default {
  slug: 'sunspots-today',
  kind: 'live',
  published: '2026-12-11',
  nav: 'Sunspots today',
  dek: 'Today’s numbered sunspot groups from NOAA, the monthly sunspot number, and what sunspots mean for flares and auroras.',
  title: 'Sunspots Today: Live Sunspot Groups and Sunspot Number',
  description: 'Sunspots today: NOAA’s numbered sunspot groups with size, magnetic class and flares, the monthly sunspot number, and what sunspots mean for the aurora.',
  h1: 'Sunspots today: live sunspot groups and the sunspot number',
  lede: 'Sunspots are dark, cooler patches on the Sun where strong magnetic fields push up from inside it. NOAA’s forecasters number every sunspot group they track and grade it each day. Below are the groups in NOAA’s latest daily report, the monthly sunspot number for the past three years, and what sunspots do, and don’t, tell you about the northern lights.',
  live: (k) => {
    const sun = k.space.sun ?? {};
    const reg = sun.regions;
    let head;
    if (!reg) head = '<p>NOAA’s sunspot-region feed did not load for this update. Its <a href="https://www.spaceweather.gov/products/solar-region-summary" rel="noopener">Solar Region Summary</a> has the latest report.</p>';
    else if (!reg.list.length) head = `<p class="lead-num">NOAA’s report for ${k.esc(reg.day)} lists <b>no numbered sunspot groups</b> on the visible Sun.</p>`;
    else {
      const flares = reg.list.reduce((s, r) => s + r.c + r.m + r.x, 0);
      const big = reg.list[0];
      head = `<p class="lead-num">NOAA’s report for <b>${k.esc(reg.day)}</b> lists <b>${reg.list.length}</b> numbered sunspot group${reg.list.length === 1 ? '' : 's'}. The largest is region <b>${big.region}</b> at ${big.area ?? '?'} millionths of the Sun’s visible hemisphere.${flares ? ` Together they produced ${flares} C-class or larger flare${flares === 1 ? '' : 's'} that day.` : ''}</p>`;
    }
    const rows = (reg?.list ?? []).map((r) => `<tr><td><b>${r.region}</b></td><td>${k.esc(r.location ?? '')}</td><td class="num">${r.area ?? '–'}</td><td class="num">${r.spots ?? '–'}</td><td>${k.esc(r.cls ?? '')}</td><td class="small">${k.esc(MAG[r.mag] ?? r.mag ?? '')}</td><td class="num">${r.c}/${r.m}/${r.x}</td></tr>`).join('');
    const table = rows ? `<div class="tablewrap"><table class="kptable"><thead><tr><th>Region</th><th>Location</th><th class="num">Area</th><th class="num">Spots</th><th>Class</th><th>Magnetic type</th><th class="num">C/M/X flares</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Area is in millionths of the visible solar hemisphere. Location: N/S latitude, E/W distance from the centre of the disk (E = just rotated into view, W = heading off the far limb). Class is the modified Zurich class (size and shape). Updated hourly with this page; NOAA issues the report once per UTC day.</p>` : '';
    const last = (sun.cycle ?? []).filter((c) => typeof c.ssn === 'number').at(-1);
    const num = last ? `<p>Monthly sunspot number for <b>${k.esc(last.month)}</b>: <b>${last.ssn}</b> (provisional).</p>` : '';
    return `${head}${table}${num}${bars(k, sun.cycle)}`;
  },
  sections: [
    { h: 'What sunspots are', html: `<p>Sunspots are areas where intense magnetic flux pushes up through the Sun’s visible surface, the photosphere. The magnetic field holds back the flow of heat, so the heart of a spot is cooler, about 7,000°F against roughly 10,000°F around it (NOAA’s figures), and looks dark by contrast. The darkest core is the umbra; the lighter, streaky ring around it is the penumbra. Single spots can grow into large, complex groups many times the size of Earth, and they last from hours to months.</p>` },
    { h: 'How NOAA numbers and grades them', html: `<p>Each sunspot group that observatories confirm gets a four-digit NOAA region number, and it keeps that number as the Sun’s rotation carries it across the disk. Every day NOAA forecasters grade each group by size and shape (the modified Zurich class, the letters in the table) and by magnetic layout (the Mount Wilson class). Groups with mixed polarities, the gamma and delta types, are the ones most likely to produce big flares. The daily results are published at the end of each UTC day as the Solar Region Summary.</p>` },
    { h: 'The sunspot number and the solar cycle', html: `<p>The official sunspot number comes from WDC-SILSO at the Royal Observatory of Belgium. Each group counts 10 and each individual spot counts 1, so a Sun with no spots scores 0, and the next possible value is 11. The number rises and falls over a cycle of roughly 11 years: the peak is solar maximum, the low is solar minimum. We are in solar cycle 25; see <a href="/guides/solar-maximum-solar-cycle-25/">solar maximum and cycle 25</a> for where the peak fell and what the declining years usually bring.</p>` },
    { h: 'Do sunspots mean northern lights?', html: `<p>Indirectly. Sunspot groups are where most <a href="/guides/solar-flare-today/">solar flares</a> and many <a href="/guides/what-is-a-cme/">coronal mass ejections</a> start, and an Earth-directed CME is what drives most big geomagnetic storms and low-latitude auroras. So a large, complex group facing Earth (near the centre of the disk) is worth watching. But spots on their own produce no aurora: what counts is what actually reaches Earth, which shows up in the <a href="/guides/solar-wind-speed-and-bz/">solar wind and Bz</a> and then the <a href="/kp-index/">Kp index</a>. Fast solar wind from coronal holes, which have no sunspots at all, can also set off auroras.</p>` },
    { h: 'Never look at the Sun to see them', html: `<p>Do not look at the Sun directly or through binoculars, a camera or a telescope without a proper certified solar filter: it can permanently damage your eyes. The safe ways are a certified solar filter over the front of the instrument, projecting the image onto card, or simply using the daily images from NASA’s Solar Dynamics Observatory.</p>` },
  ],
  faq: [
    ['How many sunspots are there today?', 'The table above shows every numbered sunspot group in NOAA’s latest daily Solar Region Summary, with how many individual spots each one holds. NOAA updates the report once per UTC day; this page rebuilds hourly.'],
    ['What is the sunspot number?', 'An index from WDC-SILSO at the Royal Observatory of Belgium: 10 for each sunspot group plus 1 for each individual spot. A spotless Sun is 0; the next possible value is 11.'],
    ['Are sunspots dangerous?', 'Not to people on the ground. Large, magnetically complex sunspot groups are where strong flares and coronal mass ejections often begin, which can affect radio, satellites and power grids, and can also bring auroras far from the poles.'],
    ['How long do sunspots last?', 'From a few hours to months. NOAA notes that sunspots may last only a few hours to days, while the more intense groups can last months.'],
  ],
  sources: [
    ['NOAA SWPC: sunspots and the solar cycle', 'https://www.spaceweather.gov/phenomena/sunspotssolar-cycle'],
    ['NOAA SWPC: Solar Region Summary', 'https://www.spaceweather.gov/products/solar-region-summary'],
    ['NOAA SWPC: solar cycle progression', 'https://www.spaceweather.gov/products/solar-cycle-progression'],
    ['WDC-SILSO, Royal Observatory of Belgium', 'https://www.sidc.be/SILSO/home'],
    ['NOAA SWPC: coronal holes', 'https://www.spaceweather.gov/phenomena/coronal-holes'],
  ],
  related: ['solar-flare-today', 'solar-maximum-solar-cycle-25', 'what-is-a-cme'],
};
