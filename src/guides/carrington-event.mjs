// Target: "carrington event" (Keyword Planner worldwide 10K–100K, low competition), pulled 2026-12-10.
// SERP 2026-12-10: Wikipedia, NOAA NESDIS/Research, Space.com, Britannica, History.com, Discover. They tell the 1859
// story; none puts it next to later storms with measured Kp (GFZ) and Dst (Kyoto WDC), or next to today's live numbers.
// Storm numbers: Kp from GFZ Potsdam (kp.gfz.de JSON, fetched 2026-12-10), Dst from Kyoto WDC (final for 1989/2003,
// provisional for 2024), 1859 and 2012 Dst estimates from USGS/NASA as quoted.
import { gScale, STORM_SPEED, STORM_BZ, STORM_BZ_MINUTES } from '../model.mjs';
import { STORM_DAYS } from '../geo.mjs';

const HOUR = 3600e3;
const NAMES = ['no storm', 'G1 (minor)', 'G2 (moderate)', 'G3 (strong)', 'G4 (severe)', 'G5 (extreme)'];
const AU_KM = 149.6e6;
// NOAA NESDIS: the aurora lit up the sky "about 17 hours" after Carrington saw the flare.
const CARRINGTON_KMS = Math.round(AU_KM / (17 * 3600) / 10) * 10;
const G4 = STORM_DAYS.find((s) => s.g === 'G4');
const G5 = STORM_DAYS.find((s) => s.g === 'G5');

// [storm, date, peak Kp, lowest Dst, where aurora was reported]
const STORMS = [
  ['Carrington Event', '1–2 Sep 1859', '– (Kp starts in 1932)', 'about −900 nT (USGS); estimates −800 to −1,750', 'Across North America and as far south as Panama (NOAA)'],
  ['Quebec blackout storm', '13–14 Mar 1989', '9', '−589 nT', 'As far south as Florida and Cuba (NOAA)'],
  ['Halloween storms', '29–31 Oct 2003', '9', '−383 nT', 'California, Texas and Florida; also Australia, central Europe and the Mediterranean (NOAA NCEI)'],
  ['July 2012 near miss', '23 Jul 2012', 'missed Earth', 'about −1,200 nT if it had hit (NASA estimate)', 'None: the CME crossed Earth’s orbit about a week ahead of Earth and hit the STEREO-A spacecraft'],
  ['Gannon storm', '10–11 May 2024', '9', '−406 nT (provisional)', 'More than 6,000 reports from over 55 countries on all seven continents, including Japan (NASA)'],
  ['October 2024 storm', '10–11 Oct 2024', '9− (G4)', '−333 nT (provisional)', 'Photographed as far south as Texas, Arizona, Nevada and North Carolina (NASA)'],
];

export default {
  slug: 'carrington-event',
  kind: 'learn',
  published: '2026-12-10',
  nav: 'The Carrington Event of 1859',
  dek: 'The biggest solar storm on record: what happened, how it compares with 1989, 2003 and 2024, and what one would do today.',
  title: 'Carrington Event: The 1859 Solar Storm vs Today’s Storms',
  description: 'The Carrington Event of 1859: the flare, the auroras and the telegraph chaos, measured against the 1989, 2003 and 2024 storms, and what one would do today.',
  h1: 'The Carrington Event: the 1859 solar superstorm',
  lede: 'The Carrington Event was the strongest geomagnetic storm on record: on 1–2 September 1859 a solar eruption seen by the astronomer Richard Carrington set off auroras as far south as Panama and threw telegraph systems into chaos. Below: what happened, how it measures up against the big storms since, what NOAA and NASA say a repeat would do now, and how today’s space weather compares.',
  live: (k) => {
    const kpNow = k.space.live.kpFresh(k.now) ? k.space.live.kpNow : null;
    const gNow = kpNow == null ? null : gScale(kpNow);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 72 * HOUR);
    const peak = slots.reduce((m, s) => (s.kp > m.kp ? s : m), { kp: 0, time: k.now });
    const gPeak = gScale(peak.kp);
    const bz = [...(k.space.live.bz ?? [])].sort((a, b) => a[0] - b[0]).at(-1)?.[1];
    const speed = k.space.live.speed;
    const head = kpNow == null
      ? 'The live Kp reading is not available this hour.'
      : gNow >= 4 ? `A ${NAMES[gNow]} storm is under way right now (Kp ${kpNow.toFixed(1)}): the class of storm that 1989, 2003 and 2024 belong to.`
        : gNow > 0 ? `A ${NAMES[gNow]} storm is under way (Kp ${kpNow.toFixed(1)}), well below the severe and extreme storms in the table below.`
          : `Space weather is calm by comparison: Kp ${kpNow.toFixed(1)}, ${kpNow >= 4 ? 'active but below storm level' : 'quiet'}. A severe (G4) storm needs Kp 8 and an extreme (G5) one Kp 9.`;
    const ahead = gPeak > 0
      ? `NOAA’s forecast peaks at Kp ${peak.kp.toFixed(1)}, a ${NAMES[gPeak]} storm, around ${new Date(peak.time).toUTCString().slice(0, 22)} UTC.`
      : `No storm is forecast for the next three days: the highest Kp ahead is ${peak.kp.toFixed(1)}.`;
    const lv = gNow >= 3 ? 'go' : gNow > 0 || (kpNow ?? 0) >= 4 ? 'maybe' : 'no';
    return `<div class="verdict-row"><div class="verdict ${lv}"><span class="vword">${gNow ? `G${gNow}` : 'CALM'}</span></div><div class="verdict-text"><p class="lead">${k.esc(head)}</p><p>${k.esc(ahead)}</p></div></div>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Measure</th><th class="num">Now</th><th class="num">Severe storm</th><th class="num">Carrington, 1859</th></tr></thead><tbody>
<tr><td>Kp index (0–9)</td><td class="num">${kpNow == null ? '–' : kpNow.toFixed(1)}</td><td class="num">8 (G4) to 9 (G5)</td><td class="num">off the scale</td></tr>
<tr><td>Peak Kp, next 3 days</td><td class="num">${peak.kp.toFixed(1)}${gPeak ? ` (G${gPeak})` : ''}</td><td class="num">–</td><td class="num">–</td></tr>
<tr><td>Solar wind speed</td><td class="num">${speed ? `${Math.round(speed)} km/s` : '–'}</td><td class="num">${STORM_SPEED}+ km/s</td><td class="num">about ${CARRINGTON_KMS.toLocaleString('en-GB')} km/s average Sun to Earth</td></tr>
<tr><td>Bz (north–south field)</td><td class="num">${bz == null ? '–' : `${bz > 0 ? '+' : ''}${bz.toFixed(1)} nT`}</td><td class="num">${STORM_BZ} nT or lower for ${STORM_BZ_MINUTES}+ min</td><td class="num">not measured</td></tr>
</tbody></table></div>
<p class="small muted">Now: NOAA SWPC real-time data, updated ${k.esc(new Date(k.now).toUTCString().slice(17, 22))} UTC. The severe-storm column is the storm-strength threshold our forecasts use. The 1859 speed is simple arithmetic: the Sun–Earth distance divided by the roughly 17 hours NOAA says passed between the flare and the aurora. NOAA counts about ${G4.daysPerCycle} G4 days and ${G5.daysPerCycle} G5 days in an 11-year solar cycle.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: [
    { h: 'What happened on 1–2 September 1859', html: `<p>On the morning of 1 September 1859, shortly after 11 a.m., the English astronomer Richard Carrington was sketching a large group of sunspots when two patches of intense white light flared up within it. Richard Hodgson saw the same flash independently, and both reported it to the Royal Astronomical Society. It was a white-light flare: a flare so energetic it outshone the Sun’s visible surface.</p><p>About 17 hours later, according to NOAA, the cloud of solar material launched with it struck Earth. Magnetometers were driven off-scale. Auroras lit the sky across North America and as far south as Panama; people could read newspapers by their light, and gold miners in the Rocky Mountains, thinking it was dawn, got up around 1 a.m. and started making breakfast. A storm in late August had already brought aurora to Florida.</p><p>Telegraphs, the only electrical network of the day, were hit hard. NOAA records operators getting electric shocks and sparks arcing from wires; some telegraphs reportedly worked while unplugged, carried by the current induced in the lines, and paper caught fire at some stations. That induced current, driven by the rapidly changing magnetic field, is the same thing that worries power-grid engineers today.</p>` },
    { h: 'How it compares with later storms', html: `<p>There was no Kp index in 1859 (it starts in 1932), so the storm is compared through Dst: the drop in the magnetic field along the equator, in nanoteslas (nT). An ordinary storm reaches about −50 nT. The table puts the Carrington Event next to the big storms since, using the Kp and Dst indices that are now the standard records.</p>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Storm</th><th>Date</th><th class="num">Peak Kp</th><th class="num">Lowest Dst</th><th>Aurora reported</th></tr></thead><tbody>
${STORMS.map(([n, d, kp, dst, where]) => `<tr><td><b>${n}</b></td><td>${d}</td><td class="num">${kp}</td><td class="num">${dst}</td><td class="small">${where}</td></tr>`).join('')}
</tbody></table></div>
<p class="small muted">Kp: GFZ Potsdam, the official Kp source (9− is 8.67). Dst: World Data Center for Geomagnetism, Kyoto (final values for 1989 and 2003, provisional for 2024; USGS quotes −422 nT for May 2024 from its own index). Another storm on 20 November 2003 reached −422 nT. Aurora: NOAA, NOAA NCEI and NASA reports.</p><p>By Dst, the Carrington Event was roughly one and a half to three times stronger than the 1989 storm and two to four times stronger than the May 2024 storm, the strongest of the current solar cycle. The July 2012 eruption is the reminder that this is not history: NASA’s Daniel Baker judged it at least as strong as Carrington’s, and it missed only because Earth was elsewhere in its orbit. If it had erupted about a week earlier, Earth would have been in the line of fire.</p>` },
    { h: 'What a Carrington-class storm would do today', html: `<p>NOAA’s own scale describes what its top level, G5, can do: widespread voltage-control problems, grid collapse or blackout in some systems and possible transformer damage; satellites with surface charging and tracking problems; high-frequency radio out for one to two days in many areas and satellite navigation degraded for days. A Carrington-class storm would sit at or beyond the top of that scale. NOAA warns it could damage satellites, disrupt communications, and black out power across whole continents, with repairs taking weeks or longer.</p><p>Big storms of the past few decades show the weak points:</p><ul><li><b>Power grids.</b> On 13 March 1989 currents induced in the ground tripped Hydro-Québec’s grid within moments and left the province without power for many hours (about nine by Hydro-Québec’s account, twelve in NOAA’s); NOAA counts more than 200 grid problems across the United States within minutes of the storm’s start. Large transformers damaged by such currents can take a long time to replace.</li><li><b>Satellites and spaceflight.</b> The Halloween 2003 storms affected more than half of Earth-orbiting spacecraft, damaged a Japanese science satellite beyond repair and sent the International Space Station crew to shelter (NOAA NCEI). In May 2024 the heated upper atmosphere raised drag on thousands of satellites and put NASA’s ICESat-2 into safe mode (NASA).</li><li><b>GPS.</b> In May 2024 some GPS-guided tractors veered off course or stopped working during planting season, and trans-Atlantic flights moved to more southerly routes (NASA).</li></ul><p>On the cost, NASA cites a National Academy of Sciences study estimating that a similar storm today could have a total economic impact of more than $2 trillion. On the odds, NOAA puts storms as strong as 1859 at about once every 500 years and storms half as strong at about once every 50 years; a separate estimate quoted by NASA, by physicist Pete Riley, gave a 12% chance of a Carrington-class storm hitting Earth within ten years. The numbers differ because a record of about 170 years is short for judging such rare events.</p>` },
    { h: 'Would we get a warning?', html: `<p>Yes, more than in 1859, though not much. Coronagraphs on spacecraft show a coronal mass ejection leaving the Sun, and NOAA models its path to give one to several days’ notice, with an arrival time that can be off by many hours. The fastest eruptions cover the distance in under a day: the 1859 one took about 17 hours. The decisive measurement, the direction of the cloud’s magnetic field (Bz), only comes when it passes the monitoring spacecraft at the L1 point, 1.5 million km upstream, a few tens of minutes before it hits. Grid operators and satellite controllers use that time to prepare. For how CMEs are tracked, see <a href="/guides/what-is-a-cme/">what is a CME</a>.</p>` },
    { h: 'What it means for the aurora', html: `<p>Every extreme storm on the list brought aurora to places that almost never see it, and May 2024 showed that phones now record it far more widely than in 1859. A repeat of 1859 would put the aurora over most of the populated world. You do not need a superstorm to see one, though: the <a href="/kp-index/">Kp index page</a> shows which cities the current storm level reaches, and the <a href="/guides/geomagnetic-storm-today/">geomagnetic storm today</a> guide tracks the live G-level. The <a href="/app/">Aurorama app</a> sends one alert when your sky turns GO.</p>` },
  ],
  faq: [
    ['What was the Carrington Event?', 'The strongest geomagnetic storm on record, on 1–2 September 1859. It followed a solar flare seen by Richard Carrington and Richard Hodgson, brought auroras as far south as Panama and disrupted telegraph systems.'],
    ['How strong was the Carrington Event?', 'USGS puts its Dst at about −900 nT, and NASA quotes modern estimates of −800 to −1,750 nT. The 1989 Quebec blackout storm reached −589 nT and the May 2024 storm about −406 nT in the Kyoto index.'],
    ['Could a Carrington Event happen again?', 'Yes. NOAA estimates storms that strong come about once every 500 years, and NASA notes that a comparable eruption in July 2012 missed Earth only because Earth was elsewhere in its orbit.'],
    ['What would a Carrington Event do today?', 'NOAA says it could damage satellites, disrupt communications and cause blackouts across whole continents, with repairs taking weeks or longer. NASA cites a National Academy of Sciences estimate of more than $2 trillion in economic impact.'],
    ['Was the May 2024 storm a Carrington Event?', 'No. It was a G5 storm, the strongest in over two decades, but its Dst of about −406 to −422 nT was well under half the estimated strength of the 1859 storm.'],
  ],
  sources: [
    ['NOAA NESDIS: what was the Carrington Event?', 'https://www.nesdis.noaa.gov/about/k-12-education/space-weather/what-was-the-carrington-event'],
    ['NOAA NESDIS: top 5 times solar activity affected Earth', 'https://www.nesdis.noaa.gov/news/top-5-times-solar-activity-affected-earth'],
    ['NASA: near miss, the solar superstorm of July 2012', 'https://science.nasa.gov/science-research/planetary-science/23jul_superstorm/'],
    ['NOAA SWPC: space weather scales', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['World Data Center for Geomagnetism, Kyoto: Dst index', 'https://wdc.kugi.kyoto-u.ac.jp/dstdir/'],
  ],
  related: ['geomagnetic-storm-today', 'what-is-a-cme', 'solar-maximum-solar-cycle-25'],
};
