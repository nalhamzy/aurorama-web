// Target: "northern lights christmas" (Keyword Planner worldwide 1K–10K; KP pull 2026-12-10).
// SERP 2026-12-10: news pieces on last year's Christmas Eve storm forecast, holiday listicles, tour-operator pages.
// None gives the hours of darkness on 25 December or the moon phase for this Christmas. Ours computes both for nine
// destinations from the same sun and moon model as the forecasts, plus tonight's verdicts and the Kp forecast.
// 2026-12-20: the holiday week itself. A night-by-night table (largest Kp NOAA expects, moon, where the sky looks
// clearest) and the cloud forecast for 24 to 26 December at each place, from MET Norway's 9-day forecast; and which
// cities at home the strongest night would reach.
import { sunAltitude, moonAltitude, moonIllumination } from '../model.mjs';
import { tzOffsetMin } from '../geo.mjs';

const HOUR = 3600e3;
const PLACES = ['tromso-norway', 'alta-norway', 'abisko-sweden', 'ivalo-finland', 'levi-finland', 'rovaniemi-finland', 'reykjavik-iceland', 'fairbanks-alaska', 'yellowknife-canada'];

// The Christmas and New Year's Eve this page is about: this year's, to the last day of December.
const xmasYear = (now) => new Date(now).getUTCFullYear();

// Hours of sky darker than 12° (nautical darkness, the same test as the city pages) and hours of sun above the
// horizon on one local day, sampled every 15 minutes.
function dayLight(c, y, m, d) {
  const start = Date.UTC(y, m, d) - Math.round(c.lon / 15) * HOUR;
  let dark = 0, sun = 0;
  for (let q = 0; q < 96; q++) {
    const a = sunAltitude(start + q * 15 * 60e3, c.lat, c.lon);
    if (a < -12) dark += 0.25;
    if (a > -0.833) sun += 0.25;
  }
  return { dark, sun };
}
const fmtH = (h) => {
  const r = Math.round(h * 2) / 2;
  return r === 0 ? '0 h' : `${r % 1 ? `${Math.floor(r) || ''}½` : r} h`;
};
// NOAA's 27-day outlook (issued Mondays) for the holiday nights, while it covers them.
function outlookLine(k, y) {
  const o = k.space.outlook;
  const want = [[11, 24, 'Christmas Eve'], [11, 25, 'Christmas Day'], [11, 26, 'Boxing Day'], [11, 31, 'New Year’s Eve']];
  const hits = o ? want.map(([m, d, n]) => ({ n, x: o.days.find((r) => r.date === Date.UTC(y, m, d)) })).filter((h) => h.x) : [];
  if (!hits.length) return `<p class="small muted">Further out, NOAA’s 27-day outlook (issued every Monday) gives the largest Kp it expects each day. It does not reach the holidays yet; check back on the <a href="${k.href('/guides/kp-index-forecast/')}">Kp forecast page</a>.</p>`;
  const top = hits.reduce((a, b) => (b.x.kp > a.x.kp ? b : a));
  // Cities away from the oval that the strongest of these nights would reach, neediest first.
  const reach = top.x.kp >= 5 ? k.cities.filter((c) => c.north && c.kpNeeded > 3 && c.kpNeeded <= top.x.kp).sort((a, b) => b.kpNeeded - a.kpNeeded).slice(0, 10) : [];
  const home = reach.length ? reach.map((c) => `<a href="${k.href(c.path)}">${k.esc(c.name)}</a>`).join(', ') : '';
  const issued = o.issued ? new Date(o.issued).toUTCString().slice(5, 11) : 'this week';
  return `<h2 class="h3">NOAA’s 27-day outlook for the holidays</h2><p>NOAA’s outlook issued ${k.esc(issued)} expects a largest Kp of ${hits.map((h) => `<b>${h.x.kp}</b> on ${h.n}`).join(', ')}${home ? `. Kp ${top.x.kp} is a ${top.x.kp >= 6 ? 'storm' : 'minor (G1) storm'}. If it comes, and lands in the dark hours under a clear sky, it is enough for the aurora to show low in the north from ${home}` : ''}. The outlook comes mainly from what the Sun did one 27-day rotation earlier, so treat it as a hint, not a forecast; the 3-day forecast above takes over from about 21 December. All the days: <a href="${k.href('/guides/kp-index-forecast/')}">Kp index forecast</a>.</p>`;
}

const DAY = 24 * HOUR;
// One night at one place: the dark hours (sun below -12°) between local noon of `date` (UTC midnight stamp) and the
// next noon, how many of them have the moon down, and the mean cloud cover over them where the forecast reaches.
function night(k, c, date) {
  const noon = date + 12 * HOUR - tzOffsetMin(c.tz, date + 12 * HOUR) * 60e3;
  const series = k.clouds?.get(c.slug)?.long ?? null;
  let dark = 0, moonless = 0, sum = 0, n = 0;
  for (let q = 0; q < 48; q++) {
    const t = noon + (q + 0.5) * HOUR / 2;
    if (sunAltitude(t, c.lat, c.lon) >= -12) continue;
    dark += 0.5;
    if (moonAltitude(t, c.lat, c.lon) < 0) moonless += 0.5;
    const cloud = t >= k.now ? series?.at(t) : null;
    if (cloud != null) { sum += cloud; n++; }
  }
  // Cloud only when the forecast covers most of the night's dark hours.
  return { dark, moonless, cloud: n >= dark * 2 * 0.7 ? Math.round(sum / n) : null };
}

// Largest Kp NOAA expects for the night of `date`: the 3-day forecast while it covers the night, then the 27-day outlook.
function nightKp(k, date) {
  const slots = (k.space.kp?.slots ?? []).filter((s) => s.time >= date + 12 * HOUR && s.time < date + 36 * HOUR);
  if (slots.length >= 8) return { kp: Math.max(...slots.map((s) => s.kp)), from: '3-day' };
  const o = k.space.outlook?.days.find((d) => d.date === date);
  return o ? { kp: o.kp, from: '27-day' } : null;
}

// Night by night from today to 5 January, while the holidays are near.
function holidayNights(k, list) {
  const today = Math.floor(k.now / DAY) * DAY;
  const now = new Date(k.now);
  const y = now.getUTCFullYear() - (now.getUTCMonth() === 0 ? 1 : 0); // in January these are still last year's holidays
  const first = Math.max(today, Date.UTC(y, 11, 18)), last = Date.UTC(y + 1, 0, 5);
  if (today < Date.UTC(y, 11, 14) || first > last) return '';
  const label = (d) => new Date(d).toUTCString().slice(0, 11).replace(/ 0(\d)/, ' $1');
  const named = { [Date.UTC(y, 11, 21)]: 'winter solstice', [Date.UTC(y, 11, 24)]: 'Christmas Eve', [Date.UTC(y, 11, 25)]: 'Christmas Day', [Date.UTC(y, 11, 26)]: 'Boxing Day', [Date.UTC(y, 11, 31)]: 'New Year’s Eve' };
  const tromso = list.find((c) => c.slug === 'tromso-norway');
  const rows = [], picks = [];
  for (let d = first; d <= last; d += DAY) {
    const kp = nightKp(k, d);
    const clear = list.map((c) => ({ c, x: night(k, c, d) })).filter((r) => r.x.cloud != null).sort((a, b) => a.x.cloud - b.x.cloud).slice(0, 3);
    const t = night(k, tromso, d);
    if (d >= Math.max(today, Date.UTC(y, 11, 24))) picks.push({ d, kp, best: clear[0] });
    rows.push(`<tr><td><b>${label(d).replace(', ', '<br>').replace(/ (\w+)$/, '&nbsp;$1')}</b>${named[d] ? `<br><span class="small muted">${named[d]}</span>` : ''}</td><td class="num">${kp ? `<b>${Math.round(kp.kp)}</b>` : '–'}</td><td>${clear.length ? clear.map((r) => `${k.esc(r.c.name)} <span class="muted small">${r.x.cloud}%</span>`).join('<br>') : '<span class="muted small">too far ahead</span>'}</td><td class="num">${Math.round(moonIllumination(d + 22 * HOUR) * 100)}%<br><span class="small muted">${fmtH(t.moonless)}</span></td></tr>`);
  }
  const xmas = [24, 25, 26].map((d) => Date.UTC(y, 11, d)).filter((d) => d >= today);
  const byPlace = list.map((c) => ({ c, v: xmas.map((d) => night(k, c, d).cloud) }));
  const cloudTable = xmas.length && byPlace.some((r) => r.v.some((v) => v != null))
    ? `<h2 class="h3">Cloud forecast for Christmas, by place</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Place</th>${xmas.map((d) => `<th class="num">${label(d).slice(5)}</th>`).join('')}</tr></thead><tbody>${byPlace.map((r) => `<tr><td><a href="${k.href(r.c.path)}">${k.esc(r.c.name)}</a></td>${r.v.map((v) => `<td class="num">${v == null ? '–' : v <= 45 ? `<b>${v}%</b>` : `${v}%`}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
<p class="small muted">Average cloud cover over the dark hours of each night, from MET Norway’s forecast; bold is 45% or less. Further than three days ahead, treat it as a first hint: it can turn round completely. Each place’s page has the hour-by-hour forecast for the next three nights.</p>` : '';
  const strong = picks.filter((p) => p.kp).sort((a, b) => b.kp.kp - a.kp.kp || a.d - b.d)[0];
  const clearest = picks.filter((p) => p.best).sort((a, b) => a.best.x.cloud - b.best.x.cloud)[0];
  const say = (d) => (named[d] ? `${named[d]} (${label(d).slice(5)})` : label(d).slice(5));
  const lead = [
    strong ? `From ${today <= Date.UTC(y, 11, 24) ? 'Christmas Eve' : 'now'} to 5 January, the strongest night NOAA expects is <b>${say(strong.d)}</b>, with a largest Kp of ${Math.round(strong.kp.kp)}.` : '',
    clearest ? `The clearest forecast so far is at <a href="${k.href(clearest.best.c.path)}">${k.esc(clearest.best.c.name)}</a> on <b>${say(clearest.d)}</b>, with ${clearest.best.x.cloud}% cloud.` : '',
  ].filter(Boolean).join(' ');
  return `<h2 class="h3">Night by night, ${label(first).slice(5)} to ${label(last).slice(5)}</h2>
${lead ? `<p>${lead}</p>` : ''}
<div class="tablewrap"><table class="kptable"><thead><tr><th>Night</th><th class="num">Kp</th><th>Least cloud</th><th class="num">Moon</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>
<p class="small muted">Kp: the largest NOAA expects that night, from its 3-day forecast while it reaches, then from its 27-day outlook, which is only a hint. Least cloud: the three of our nine places with the lowest cloud cover over their dark hours in MET Norway’s forecast, which runs about nine days. Moon: how much of it is lit, and under that the dark hours in Tromsø when it is below the horizon.</p>
${cloudTable}`;
}

// Moon lit fraction at 22:00 UTC, a fair stand-in for evening in Europe and the afternoon dark in North America.
const moon = (y, m, d) => Math.round(moonIllumination(Date.UTC(y, m, d, 22)) * 100);

export default {
  slug: 'northern-lights-christmas',
  kind: 'learn',
  published: '2026-12-10',
  updated: '2026-12-20',
  nav: 'Northern lights at Christmas',
  dek: 'Where to see the aurora over Christmas and New Year: the outlook night by night, the cloud forecast for each place, the moon, and tonight’s verdicts.',
  title: 'Northern Lights at Christmas: Forecast Night by Night',
  description: 'Northern lights at Christmas and New Year: NOAA’s Kp outlook night by night, the cloud forecast for Tromsø, Lapland, Iceland and Alaska, and the moon.',
  h1: 'Northern lights at Christmas and New Year',
  lede: 'Christmas is one of the darkest weeks of the year for the northern lights: in Tromsø, Abisko and northern Lapland the sun does not rise at all, and even Reykjavík and Fairbanks get about 15 hours of real darkness. Darkness is only one part of it, though. Cloud, deep cold, holiday opening hours and the moon decide how many of those hours you can use. Below is the outlook night by night from now to 5 January, with the Kp NOAA expects, the moon and where the sky looks clearest, then the dark hours and tonight’s verdict for nine destinations. It is updated every hour.',
  live: (k) => {
    const y = xmasYear(k.now);
    const list = PLACES.map((s) => k.cities.find((c) => c.slug === s)).filter(Boolean);
    const on = list.filter((c) => (k.results.get(c.slug)?.tonight.verdict ?? 'no') !== 'no');
    const tonight = on.length
      ? `Tonight ${on.length} of these ${list.length} places ${on.length > 1 ? 'are' : 'is'} on GO or MAYBE: ${on.map((c) => `<a href="${k.href(c.path)}">${k.esc(c.name)}</a>`).join(', ')}.`
      : `Tonight none of these ${list.length} places is on GO or MAYBE, which under the oval usually means cloud rather than no aurora.`;
    const rows = list.map((c) => {
      const x = dayLight(c, y, 11, 25);
      return `<tr><td><a href="${k.href(c.path)}">${k.esc(c.name)}</a></td><td class="num">${x.sun === 0 ? '<b>none</b> (polar night)' : fmtH(x.sun)}</td><td class="num">${fmtH(x.dark)}</td><td class="num">${fmtH(c.darkByMonth[11])}</td><td class="num">${k.fmtKp(c.kpNeeded)}</td></tr>`;
    }).join('');
    return `<p class="lead">${tonight} On 25 December ${y} the moon ${k.now > Date.UTC(y, 11, 26) ? 'was' : 'will be'} ${moon(y, 11, 25)}% lit; on New Year’s Eve, ${moon(y, 11, 31)}%.</p>
${holidayNights(k, list)}
<h2 class="h3">Daylight and darkness on 25 December ${y}</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Place</th><th class="num">Sun above horizon</th><th class="num">Dark hours</th><th class="num">Dark hours, mid-Dec</th><th class="num">Kp needed</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Computed for each place with the same sun model as our forecasts. Dark hours: the sun more than 12° below the horizon (nautical darkness, when faint aurora becomes visible). The mid-December column is the figure our <a href="${k.href('/guides/best-time-to-see-the-northern-lights/')}">best time guide</a> uses; around the solstice the two barely differ. Moon: share of the disc lit at 22:00 UTC.</p>
<h2 class="h3">Tonight at each destination</h2>${k.cityBoard(list)}
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}
<p class="small muted">NOAA’s Kp forecast reaches three days ahead, so Christmas Eve appears in this chart from about 21 December.</p>
${outlookLine(k, y)}`;
  },
  sections: (k) => {
    const y = xmasYear(k.now);
    const m25 = moon(y, 11, 25), m31 = moon(y, 11, 31), m5 = moon(y + 1, 0, 5);
    const kpc = (slug) => { const c = k.cities.find((x) => x.slug === slug); return c ? k.fmtKp(c.kpNeeded) : '5 to 6'; };
    const nye = PLACES.map((sl) => k.cities.find((c) => c.slug === sl)).filter(Boolean).map((c) => {
      const x = dayLight(c, y, 11, 31);
      return `<a href="${k.href(c.path)}">${k.esc(c.name)}</a> ${fmtH(x.dark)}${x.sun === 0 ? ' (no sunrise)' : ''}`;
    }).join(', ');
    const full = [20, 21, 22, 23, 24, 25, 26, 27, 28].some((d) => moon(y, 11, d) >= 98);
    return [
      { h: 'Where it is dark enough at Christmas', html: `<p>Anywhere under the auroral oval works in late December, because the nights are at their longest. Visit Tromsø gives the polar night there as running from about 27 November to 15 January: the sun stays below the horizon, and midday brings a few hours of pink and blue twilight instead of daylight. Abisko and northern Finnish Lapland around Ivalo, Saariselkä and Inari are the same. Rovaniemi, right on the Arctic Circle, sees the sun just touch the horizon. Reykjavík, Fairbanks and Yellowknife get only a few hours of sun (the table above gives each figure) and long dark nights.</p><p>Under the oval the aurora does not need a storm: on a clear, dark night some activity is likely. So the question at Christmas is not the dark but the sky. See the <a href="/trips/">trip guides</a> for each destination, and the <a href="/guides/best-time-to-see-the-northern-lights/">best time guide</a> for how December compares with other months.</p>` },
      { h: `The moon at Christmas ${y}`, html: `<p>${full ? `This year the full moon falls in Christmas week: on 25 December ${y} the moon is ${m25}% lit. A bright moon washes out faint aurora, though a strong display still shows through, and moonlight on snow makes good photographs. By New Year’s Eve it is down to ${m31}%, and by 5 January ${m5}%, so the darkest skies of the holiday come in the days after New Year.` : `On 25 December ${y} the moon is ${m25}% lit; on New Year’s Eve, ${m31}%; on 5 January, ${m5}%. A moon above about half lit washes out faint aurora, though strong displays still show through, so pick the nights with the least moon if you can.`}</p><p>Under the oval the moon matters less than at lower latitudes, because the aurora is often bright and overhead. It matters most for faint, low displays and for watching from places with some town light.</p>` },
      { h: 'Cloud and cold', html: `<p>Darkness is guaranteed at Christmas; a clear sky is not. The Finnish Meteorological Institute names March and early April, not December, as the best time for auroras in northern Finland, partly because of the weather, and notes that the dark, cloudless nights the aurora needs are practically always cold. Expect deep frost inland in Lapland, Alaska and the Northwest Territories, and wind on the coasts. The most useful thing you can do is stay several nights and be ready to travel: tours in Tromsø, for example, drive inland toward clearer skies on cloudy nights. Every verdict on this page checks the local cloud forecast, and the <a href="/check/">check your spot</a> tool does the same for anywhere else.</p>` },
      { h: 'The holidays themselves', html: `<p>Christmas is a busy week in the Arctic. Visit Tromsø says Christmas is a popular time to visit and recommends booking winter activities in advance; it notes that many shops close on the public holidays and that opening hours for shops, restaurants and attractions vary. In Norway the main celebration is on Christmas Eve, 24 December. Tour operators set their own schedules for 24 and 25 December, so check that your aurora tour actually runs on the night you want before you build a trip around it, and have a back-up night.</p><p>If you want to watch from bed, our <a href="/guides/glass-igloos-northern-lights/">glass igloo guide</a> covers what to check before booking, including heated glass and which way the roof faces. Over the holidays, the <a href="/app/">Aurorama app</a> sends one alert when your location turns GO, so you do not have to leave dinner to look.</p>` },
      { h: `New Year’s Eve ${y}`, html: `<p>New Year’s Eve is still deep in the dark season. On 31 December ${y}, computed the same way as the Christmas table above, the hours with the sun more than 12° below the horizon are: ${nye}. A week after the solstice the days have barely started to lengthen, so you lose little darkness compared with Christmas.</p><p>The moon on New Year’s Eve is ${m31}% lit at 22:00 UTC${m31 >= 50 ? ', bright enough to wash out faint aurora, though not a strong display' : m31 <= 15 ? ', dark enough not to matter' : ''}. One practical point: if a town sets off fireworks at midnight, the flashes and the smoke that hangs in cold, still air can spoil the view for a while, so watch from outside town or go out earlier in the evening. Tour operators set their own holiday schedules, so confirm that your tour runs on 31 December, as for Christmas.</p>` },
      { h: 'Seeing it at Christmas without travelling', html: `<p>From Scotland, Ireland, Canada’s southern cities or the northern US, the aurora shows only during geomagnetic storms, but the long December nights give a storm more hours to be seen. Watch the <a href="/kp-index/">Kp index</a> in Christmas week: by our model Inverness needs about Kp ${kpc('inverness-scotland')}, Edinburgh about Kp ${kpc('edinburgh-scotland')} and Minneapolis about Kp ${kpc('minneapolis-minnesota')} for the aurora to show low in the north. You can also watch it live on <a href="/guides/aurora-webcams/">aurora webcams</a> in Lapland, Canada and Alaska, where it is dark for most of the day.</p>` },
    ];
  },
  faq: (k) => {
    const y = xmasYear(k.now);
    return [
      ['Can you see the northern lights at Christmas?', 'Yes. Late December has the longest nights of the year, and under the auroral oval, in northern Norway, Swedish and Finnish Lapland, Iceland, Alaska and northern Canada, some aurora is likely on any clear, dark night. Cloud is the main obstacle.'],
      ['Where is the best place to see the northern lights at Christmas?', 'Places under the auroral oval with good road access to clearer skies: Tromsø and Alta in Norway, Abisko in Sweden, Ivalo, Saariselkä and Levi in Finland, Fairbanks in Alaska and Yellowknife in Canada. Inland spots are often clearer than the coast.'],
      ['Is it dark all day in Lapland at Christmas?', 'In northern Lapland and Tromsø the sun does not rise around Christmas (the polar night), but midday still brings a few hours of twilight. Rovaniemi, on the Arctic Circle, sees the sun just touch the horizon.'],
      [`Will the moon be a problem at Christmas ${y}?`, `On 25 December ${y} the moon is ${moon(y, 11, 25)}% lit and on New Year’s Eve ${moon(y, 11, 31)}%. A bright moon hides faint aurora but not strong displays; the nights with the least moon are best.`],
      [`Can you see the northern lights on New Year’s Eve ${y}?`, `Yes, under the auroral oval it is as dark as at Christmas, with about the same hours of darkness. On 31 December ${y} the moon is ${moon(y, 11, 31)}% lit. Watch away from town fireworks around midnight, and check that your tour runs that night.`],
      ['Do northern lights tours run on Christmas Eve?', 'It depends on the operator: each sets its own holiday schedule. Visit Tromsø recommends booking winter activities in advance over Christmas, as it is a popular time to visit. Confirm with your operator before you book flights.'],
    ];
  },
  sources: [
    ['NOAA SWPC: 27-day outlook (issued Mondays)', 'https://www.spaceweather.gov/products/27-day-outlook-107-cm-radio-flux-and-geomagnetic-indices'],
    ['Visit Tromsø: Christmas in Tromsø', 'https://www.visittromso.no/christmas/inspiration'],
    ['Finnish Meteorological Institute: auroras in Finland', 'https://en.ilmatieteenlaitos.fi/auroras-in-finland'],
    ['NOAA SWPC: 3-day planetary K-index forecast', 'https://www.swpc.noaa.gov/products/planetary-k-index'],
    ['MET Norway: Locationforecast (cloud cover)', 'https://docs.api.met.no/doc/locationforecast/HowTO.html'],
    ['US Naval Observatory: seasons 2026 (solstice 21 December, 20:50 UTC)', 'https://aa.usno.navy.mil/data/Earth_Seasons'],
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
  ],
  related: ['best-time-to-see-the-northern-lights', 'glass-igloos-northern-lights', 'aurora-webcams'],
};
