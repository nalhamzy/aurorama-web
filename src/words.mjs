// Plain-language reasons for a night, from computeTonight()'s numbers.
import { clock } from './geo.mjs';
import { months } from './html.mjs';

export function skyWord(c) {
  if (c == null) return 'unknown';
  if (c <= 20) return 'clear';
  if (c <= 45) return 'mostly clear';
  if (c <= 70) return 'partly cloudy';
  if (c <= 90) return 'mostly cloudy';
  return 'overcast';
}
export function auroraWord(a) {
  if (a >= 0.6) return 'strong';
  if (a >= 0.3) return 'good';
  if (a >= 0.1) return 'weak';
  if (a > 0.02) return 'very faint';
  return 'out of reach';
}
const moonPhase = (lit) => (lit < 0.08 ? 'new' : lit < 0.4 ? 'crescent' : lit < 0.65 ? 'half' : lit < 0.92 ? 'gibbous' : 'full');

/** The single factor holding the best hour back. */
export function limiter(h) {
  if (!h) return 'dark';
  const f = [['aurora', h.aurora / 0.6], ['cloud', h.cloud == null ? 1 : 1 - h.cloud / 100], ['dark', h.dark], ['moon', h.moon]];
  f.sort((a, b) => a[1] - b[1]);
  return f[0][0];
}

export function headline(t, c) {
  const dir = c.north ? 'north' : 'south';
  const b = t.best;
  if (t.verdict === 'go') {
    return `Worth going out tonight. The best hour starts around ${clock(b.start, c.tz)}. Get away from street lights and look ${dir}.`;
  }
  if (t.verdict === 'maybe') {
    const lim = limiter(b);
    const why = lim === 'cloud' ? 'if the clouds break' : lim === 'aurora' ? 'if the aurora brightens' : lim === 'moon' ? 'though the moon will wash out faint glow' : 'low in the sky';
    return `Worth a look ${why}. The best chance is around ${clock(b.start, c.tz)}, looking ${dir}. A phone camera in night mode sees more than your eyes.`;
  }
  if (!b) return `No real darkness tonight, so no aurora to see${c.lat > 60 || c.lat < -60 ? ': the season here runs from late August to mid April' : ''}.`;
  const lim = limiter(b);
  if (lim === 'cloud') return `The aurora may be there, but cloud (${Math.round(b.cloud)}% at the best hour) will hide it tonight.`;
  if (lim === 'aurora') return `The aurora isn't forecast to reach far enough ${c.north ? 'south' : 'north'} to be seen here tonight.`;
  if (lim === 'moon') return 'A bright moon and weak aurora: not worth the cold tonight.';
  return 'Too light for aurora tonight.';
}

export function reasons(t, c) {
  const b = t.best;
  if (!b) return [];
  const darkHours = t.hours.filter((h) => h.dark >= 1).length;
  const moonUp = b.moonAlt > 0;
  return [
    { k: 'Aurora', v: auroraWord(b.aurora), n: `${Math.round(b.aurora * 100)}%`, s: b.aurora >= 0.1 ? `Chance the aurora is within sight of ${c.name} at ${clock(b.start, c.tz)}, from NOAA's OVATION model and the Kp forecast.` : `The auroral oval stays too far ${c.north ? 'north' : 'south'} of ${c.name} tonight.` },
    { k: 'Cloud', v: skyWord(b.cloud), n: b.cloud == null ? '–' : `${Math.round(b.cloud)}%`, s: b.cloud == null ? 'No cloud forecast for this hour yet.' : `Cloud cover at ${clock(b.start, c.tz)}, from MET Norway's forecast.` },
    { k: 'Darkness', v: darkHours ? `${darkHours} dark hour${darkHours === 1 ? '' : 's'}` : 'twilight only', n: `${Math.round(-b.sunAlt)}°`, s: `The sun is ${Math.round(-b.sunAlt)}° below the horizon at the best hour. Aurora needs it at least 12° down to show well.` },
    { k: 'Moon', v: moonUp ? `${moonPhase(b.moonLit)}, up` : 'below horizon', n: `${Math.round(b.moonLit * 100)}%`, s: moonUp ? `A ${moonPhase(b.moonLit)} moon (${Math.round(b.moonLit * 100)}% lit) is up at the best hour${b.moonLit > 0.6 ? ' and will hide faint aurora' : ''}.` : 'The moon is down at the best hour, so faint aurora stays visible.' },
  ];
}

export function seasonText(c) {
  const d = c.darkByMonth;
  const none = d.map((h, i) => (h < 1 ? i : -1)).filter((i) => i >= 0);
  if (none.length) {
    const from = months[none[0]], to = months[none[none.length - 1]];
    const firstDark = d.findIndex((h, i) => i > none[none.length - 1] && h >= 4);
    return `${c.name} gets no real darkness from ${from} to ${to}, so the aurora season runs from about ${months[firstDark >= 0 ? firstDark : 8]} to ${months[(none[0] + 11) % 12]}. Mid-winter brings up to ${Math.max(...d)} dark hours a day.`;
  }
  const best = Math.max(...d), worst = Math.min(...d);
  return `${c.name} is dark enough for aurora in every month: from ${worst} dark hours a day in ${months[d.indexOf(worst)]} to ${best} in ${months[d.indexOf(best)]}. Storms are a little more common around the equinoxes (March and September–October).`;
}
