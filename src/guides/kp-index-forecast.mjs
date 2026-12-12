// Target: "kp index forecast" (Keyword Planner all locations 1K–10K, low competition; keyword-map.md pool, pulled
// 2026-12-09/10). Live-data page. Chosen 2026-12-12 (10x batch) from the keyword map's planned "kp-index-forecast
// live page"; Search Console had no query data yet.
// SERP check 2026-12-12 (web search): NOAA SWPC 3-day forecast and Kp pages, GFZ Kp forecast, UiT Tromsø 1-hour
// forecast, Sheffield real-time Kp, BGS activity levels, astrospheric. All give the raw Kp numbers; none puts the
// 3-day table and NOAA's 27-day outlook side by side or says which places each forecast Kp actually reaches.
const HOUR = 3600e3, DAY = 24 * HOUR;
const level = (kp) => (kp >= 9 ? 'G5' : kp >= 7.5 ? 'G4' : kp >= 4.5 ? `G${Math.round(kp) - 4}` : '');
const day = (t) => new Date(t).toUTCString().slice(0, 11).replace(',', '');
const EXAMPLES = ['reykjavik-iceland', 'calgary-canada', 'minneapolis-minnesota', 'hobart-australia', 'edinburgh-scotland', 'toronto-canada', 'chicago-illinois', 'dublin-ireland', 'new-york-new-york', 'london-uk'];

export default {
  slug: 'kp-index-forecast',
  kind: 'live',
  published: '2026-12-12',
  nav: 'Kp index forecast',
  dek: 'NOAA’s Kp forecast for the next three days and its 27-day outlook, with the places each forecast Kp reaches.',
  title: 'Kp Index Forecast: Next 3 Days and 27-Day Outlook',
  description: 'Kp index forecast for the next 3 days in 3-hour slots, plus NOAA’s 27-day outlook, and which places each forecast Kp reaches. Updated every hour.',
  h1: 'Kp index forecast: the next 3 days and the next 27',
  lede: 'This Kp index forecast puts NOAA’s two official forecasts on one page: the 3-day forecast in 3-hour slots, issued twice a day, and the 27-day outlook, issued every Monday. Next to the numbers it says what they mean on the ground: which of our 164 places the forecast peak reaches, worked out with the same model as the city pages. The tables refresh every hour.',
  live: (k) => {
    const today = Math.floor(k.now / DAY) * DAY;
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time >= today);
    const days = [...new Set(slots.map((s) => Math.floor(s.time / DAY) * DAY))].slice(0, 4);
    const cell = (s) => {
      if (!s) return '<td class="num muted">–</td>';
      const g = level(s.kp);
      const isNow = k.now >= s.time && k.now < s.time + 3 * HOUR;
      return `<td class="num"${s.kp >= 4.5 ? ' style="font-weight:700"' : ''}>${s.predicted ? '' : '<span class="muted">'}${s.kp.toFixed(2)}${s.predicted ? '' : '</span>'}${g ? ` <span class="small">${g}</span>` : ''}${isNow ? ' ◂' : ''}</td>`;
    };
    const rows = days.map((d) => {
      const ds = Array.from({ length: 8 }, (_, i) => slots.find((s) => s.time === d + i * 3 * HOUR));
      const max = ds.reduce((m, s) => (s && s.kp > m ? s.kp : m), 0);
      return `<tr><td>${k.esc(day(d))}</td>${ds.map(cell).join('')}<td class="num"><b>${max.toFixed(2)}</b></td></tr>`;
    }).join('');
    const ahead = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 72 * HOUR);
    const peak = ahead.reduce((m, s) => (s.kp > m.kp ? s : m), { kp: 0, time: k.now });
    const reachN = k.cities.filter((c) => c.north && c.kpNeeded <= peak.kp).sort((a, b) => b.kpNeeded - a.kpNeeded);
    const reachS = k.cities.filter((c) => !c.north && c.kpNeeded <= peak.kp).sort((a, b) => b.kpNeeded - a.kpNeeded);
    const total = k.cities.length;
    const reach = ahead.length
      ? `The highest Kp forecast for the next 72 hours is <b>${peak.kp.toFixed(2)}</b>${level(peak.kp) ? ` (a ${level(peak.kp)} storm)` : ' (below storm level)'}, in the slot starting ${k.esc(day(peak.time))} ${String(new Date(peak.time).getUTCHours()).padStart(2, '0')}:00 UTC. At that level the aurora can reach the horizon of <b>${reachN.length + reachS.length} of our ${total} places</b>${reachN[0] ? `; the furthest from the pole in the north is <a href="${k.href(reachN[0].path)}">${k.esc(reachN[0].place)}</a> (needs Kp ${k.fmtKp(reachN[0].kpNeeded)})` : ''}${reachS[0] ? `, and in the south <a href="${k.href(reachS[0].path)}">${k.esc(reachS[0].place)}</a> (Kp ${k.fmtKp(reachS[0].kpNeeded)})` : ''}. Cloud and darkness still decide each night: the <a href="${k.href('/')}">live verdicts</a> check both.`
      : 'NOAA’s 3-day Kp forecast could not be read at the last build; the table shows what was available.';
    const o = k.space.outlook;
    let outlook = '<p class="small muted">NOAA’s 27-day outlook could not be read at the last build.</p>';
    if (o) {
      const left = o.days.filter((d) => d.date >= today);
      const n5 = left.filter((d) => d.kp >= 5), n4 = left.filter((d) => d.kp === 4);
      const lines = left.map((d) => `<tr${d.kp >= 5 ? ' style="font-weight:700"' : ''}><td>${k.esc(day(d.date))}</td><td class="num">${d.kp}</td><td>${d.kp >= 5 ? level(d.kp) + ' storm' : d.kp === 4 ? 'active' : 'quiet to unsettled'}</td><td class="num">${d.ap}</td><td class="num">${d.flux}</td></tr>`).join('');
      outlook = `<h2 class="h3">NOAA 27-day outlook${o.issued ? `, issued ${k.esc(day(o.issued))}` : ''}</h2>
<p>${left.length ? `For the ${left.length} days left in this outlook, NOAA expects ${n5.length ? `<b>${n5.length} day${n5.length > 1 ? 's' : ''} with a Kp of 5 or more</b> (${n5.map((d) => k.esc(day(d.date))).join(', ')})` : 'no day with a Kp of 5 or more'}${n4.length ? ` and ${n4.length} active day${n4.length > 1 ? 's' : ''} at Kp 4` : ''}. Treat these as a calendar of likely active days, not a forecast for a night: they come mainly from what happened one solar rotation ago.` : 'This outlook has run out; NOAA issues the next one on Monday.'}</p>
${left.length ? `<div class="tablewrap"><table class="kptable"><thead><tr><th>Day (UTC)</th><th class="num">Largest Kp</th><th>Level</th><th class="num">Ap index</th><th class="num">10.7 cm flux</th></tr></thead><tbody>${lines}</tbody></table></div>` : ''}`;
    }
    return `<p class="lead">${reach}</p>
<h2 class="h3">3-day Kp forecast, 3-hour slots (UTC)</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Day</th>${['00', '03', '06', '09', '12', '15', '18', '21'].map((h) => `<th class="num">${h}</th>`).join('')}<th class="num">Max</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">NOAA SWPC planetary Kp. Grey = already measured (estimated), black = forecast, ◂ = the slot we are in now. Bold = Kp 4.67 (5−) or more, a geomagnetic storm on NOAA’s G scale. Updated ${k.esc(new Date(k.now).toUTCString().slice(17, 22))} UTC.</p>
${outlook}`;
  },
  sections: (k) => {
    const ex = EXAMPLES.map((s) => k.cities.find((c) => c.slug === s)).filter(Boolean);
    return [
      { h: 'How to read a Kp forecast', html: `<p>The Kp index measures how disturbed Earth’s magnetic field is over a 3-hour slot, on a scale from 0 (quiet) to 9 (extreme storm). The official index is written in thirds: 4−, 4o, 4+ and so on, 28 steps in all. NOAA’s forecast writes the same thirds as decimals, so <b>3.67 means 4−</b>, 4.00 is 4o and 4.33 is 4+. Each slot is in UTC: 00–03, 03–06 and so on, so convert to your own time (UTC is 5 hours ahead of New York in winter, 1 hour behind Oslo).</p><p>NOAA’s storm scale starts at Kp 5: <b>G1 minor</b> at Kp 5, G2 at 6, G3 at 7, G4 at 8 and 9−, and G5 at 9o. The 3-day forecast is the product NOAA’s forecasters issue twice a day, at 00:30 and 12:30 UTC, with a short rationale (a CME on its way, a coronal-hole stream, or nothing). The numbers in the table above are the same ones.</p>` },
      { h: 'What the forecast Kp means where you are', html: `<p>A Kp number is only useful once you know the Kp your sky needs. Under the auroral oval (Tromsø, Fairbanks, Yellowknife) the answer is "any": some aurora shows on most clear, dark nights. Further from the pole the number climbs. From the same model as our city pages, for a glow low on the poleward horizon from a dark spot:</p><ul>${ex.map((c) => `<li><a href="${k.href(c.path)}">${k.esc(c.place)}</a>: ${c.kpNeeded <= 0 ? 'any Kp (under the oval)' : `Kp ${k.fmtKp(c.kpNeeded)}`}</li>`).join('')}</ul><p>So a forecast peak of Kp 5 is a good night for Minneapolis and Hobart, almost enough for Edinburgh and nothing for London, and a Kp 3 forecast is still a fine night in Iceland if the sky is clear. Every place’s number is on the <a href="${k.href('/kp-index/')}">Kp needed</a> page.</p>` },
      { h: 'How far ahead can the Kp be forecast?', html: `<p><b>Hours to days, from the Sun.</b> When a coronal mass ejection leaves the Sun toward Earth, forecasters model its path and issue a watch with an arrival window, usually one to three days ahead and often off by many hours. Fast CMEs can arrive in 15 to 18 hours (see <a href="${k.href('/guides/what-is-a-cme/')}">what is a CME</a>).</p><p><b>15 to 60 minutes, from L1.</b> The certain warning comes when the solar wind passes the spacecraft at the L1 point, 1.5 million km upstream: NOAA gives that 15 to 60 minutes. Only then is the direction of the magnetic field (Bz) known, and Bz decides how much of a CME’s energy gets in. That is why a forecast Kp 6 can fizzle and a forecast Kp 3 can surprise. The <a href="${k.href('/guides/solar-wind-speed-and-bz/')}">solar wind and Bz page</a> shows it live.</p><p><b>Weeks, from recurrence.</b> The Sun turns once every 27 days as seen from Earth. Coronal holes, which blow fast solar wind, can last for several rotations, so activity tends to repeat 27 days later. NOAA’s longer outlooks are based mainly on this persistence from one rotation to the next, and NOAA notes that recurrence forecasts work better in the declining years of the solar cycle, when stable coronal holes are most common. Solar cycle 25 peaked around October 2024, so 2026 and 2027 are exactly those years. A CME can still arrive on a "quiet" day of the 27-day outlook with no warning in it at all.</p>` },
      { h: 'Where the numbers come from', html: '<p>The official Kp is produced by GFZ Potsdam, the index endorsed by the International Association of Geomagnetism and Aeronomy. It is the average disturbance at 13 observatories between 44° and 60° geomagnetic latitude, a method Julius Bartels introduced in 1949. Because not every observatory reports in real time, NOAA computes its own estimated Kp every 3 hours from eight of them (Sitka, Meanook, Ottawa, Fredericksburg, Hartland, Wingst, Niemegk and Canberra). The grey values in our table are those estimates; GFZ’s definitive values can differ slightly.</p><p>Other Kp forecasts worth knowing: GFZ publishes its own Kp and half-hourly Hpo forecasts; the British Geological Survey gives a 3-day geomagnetic forecast; and UiT, the Arctic University of Norway in Tromsø, runs a forecast about an hour ahead from the live solar wind.</p>' },
      { h: 'Turning a forecast into a night out', html: `<p>Look at the slot that falls in your darkest hours, not the day’s maximum: a Kp 5 at 15:00 UTC is mid-afternoon in Europe and gone by nightfall. Then check cloud. Our <a href="${k.href('/')}">city verdicts</a> and the <a href="${k.href('/check/')}">spot check</a> combine the forecast Kp, NOAA’s live aurora model, cloud, darkness and the moon hour by hour. The <a href="${k.href('/app/')}">Aurorama app</a> watches all of that for you and sends one alert when your spot turns GO. If you use a plain Kp alert instead, <a href="${k.href('/guides/northern-lights-alerts/')}">set its threshold to the Kp your spot needs</a>.</p>` },
    ];
  },
  faq: [
    ['What is the Kp index forecast for tonight?', 'The table at the top of this page gives NOAA’s forecast Kp for every 3-hour slot of today and the next three days, in UTC, refreshed every hour. Find the slots that fall in your dark hours and compare them with the Kp your place needs.'],
    ['What does a Kp of 3.67 mean?', 'Kp is measured in thirds. NOAA writes them as decimals, so 3.67 is 4− (one third below 4), 4.00 is 4 and 4.33 is 4+. A forecast of 4.67 is 5−, which NOAA already counts as a G1 storm.'],
    ['How accurate is the Kp forecast?', 'The next few hours are the most reliable, because the solar wind is measured 15 to 60 minutes before it arrives. One to three days ahead, CME arrival times are often off by many hours and the strength depends on the magnetic field direction, which is only known on arrival. The 27-day outlook is a calendar of likely active days, not a nightly forecast.'],
    ['How far in advance can the northern lights be predicted?', 'Up to a few days for a storm from a CME that has already left the Sun, about a month for recurring coronal-hole activity, and with certainty only 15 to 60 minutes ahead, once the solar wind reaches the L1 spacecraft.'],
    ['What Kp do I need to see the northern lights?', 'It depends on where you are. Under the auroral oval (northern Norway, Lapland, Iceland, Alaska, northern Canada) any Kp will do on a clear, dark night. Edinburgh and Minneapolis need about Kp 5, Chicago and Dublin 6 to 7, and London or New York about 8. The Kp needed page lists 164 places.'],
  ],
  sources: [
    ['NOAA SWPC: 3-day forecast', 'https://www.spaceweather.gov/products/3-day-forecast'],
    ['NOAA SWPC: 27-day outlook of 10.7 cm flux and geomagnetic indices', 'https://www.spaceweather.gov/products/27-day-outlook-107-cm-radio-flux-and-geomagnetic-indices'],
    ['NOAA SWPC: planetary K-index (stations and G scale)', 'https://www.spaceweather.gov/products/planetary-k-index'],
    ['NOAA SWPC: 45-day Ap and F10.7 forecast (recurrence method)', 'https://www.spaceweather.gov/products/usaf-45-day-ap-and-f107cm-flux-forecast'],
    ['NOAA NCEI: K, Kp and ap indices (the scale in thirds)', 'https://www.ngdc.noaa.gov/stp/GEOMAG/kp_ap.html'],
    ['GFZ Potsdam: about the Kp index', 'https://kp.gfz.de/en/about-kp'],
    ['GFZ: forecasting global Kp and Hpo indices', 'https://spaceweather.gfz.de/products-data/observatory-based-geomagnetic-forecasts/forecasting-global-kp-and-hpo-indices'],
    ['NASA and NOAA: the Sun has reached its solar maximum period (2024)', 'https://science.nasa.gov/science-research/heliophysics/nasa-noaa-sun-reaches-maximum-phase-in-11-year-solar-cycle/'],
  ],
  related: ['northern-lights-alerts', 'geomagnetic-storm-today', 'solar-wind-speed-and-bz', 'what-is-a-cme'],
};
