// Target: "svalbard northern lights" (Keyword Planner all locations 1K–10K, low; KP pull 2026-12-12).
// SERP 2026-12-12 (gl=us): AI Overview; norway-lights.com, Reddit, Quark, Hurtigruten Svalbard, Visit Norway, Visit
// Svalbard tours, aurora-alerts.com. PAA: can I see them, 24-hour darkness, is 2026 a good year. They mention the
// daytime aurora, but none says what the Kp index means this far north or gives the polar night from a sun model.
// Ours: Longyearbyen's geomagnetic latitude from the site's model, why a high Kp moves the night-side oval AWAY,
// the polar night and dark season computed from the same sun model as the city pages, and the live darkness and Kp.
// No city in the data is on Svalbard, so `cities` matches nothing; the live block is computed for Longyearbyen.
import { geomagneticLatitude, sunAltitude, ovalBoundary } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const LYB = { lat: 78.22, lon: 15.65 };

// [name, lat, lon]
const PLACES = [
  ['Longyearbyen', 78.22, 15.65],
  ['Barentsburg', 78.06, 14.21],
  ['Ny-Ålesund', 78.92, 11.93],
  ['Tromsø (mainland Norway, for comparison)', 69.65, 18.96],
].map(([name, lat, lon]) => {
  const mag = Math.abs(geomagneticLatitude(lat, lon));
  return { name, mag, kp: kpNeededFor(mag) };
});
const MAG = PLACES[0].mag;

// Highest sun altitude (refraction ignored, so the -0.833° rule below handles it) over one local day.
function dayMax(dayUtc, lat, lon) {
  const start = dayUtc - Math.round(lon / 15) * HOUR;
  let max = -90, min = 90;
  for (let q = 0; q < 144; q++) {
    const a = sunAltitude(start + q * 10 * 60e3, lat, lon);
    max = Math.max(max, a); min = Math.min(min, a);
  }
  return { max, min };
}
const fmt = (t) => { const d = new Date(t); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]}`; };

// Seasons for 2026–27 at Longyearbyen, from the same sun model as the city pages.
function seasons() {
  const run = (from, n, test) => {
    const hits = [];
    for (let d = 0; d < n; d++) {
      const t = from + d * 24 * HOUR;
      if (test(dayMax(t, LYB.lat, LYB.lon))) hits.push(t);
    }
    return hits.length ? { from: fmt(hits[0]), to: fmt(hits.at(-1)), n: hits.length } : null;
  };
  return {
    polar: run(Date.UTC(2026, 9, 1), 150, (s) => s.max < -0.833), // sun never rises
    deep: run(Date.UTC(2026, 9, 1), 150, (s) => s.max < -6), // never brighter than civil twilight
    midnightSun: run(Date.UTC(2027, 2, 1), 200, (s) => s.min > -0.833), // sun never sets
    dark: run(Date.UTC(2026, 6, 1), 300, (s) => s.min < -12), // at least some properly dark time
  };
}
const S = seasons();

export default {
  slug: 'northern-lights-svalbard',
  published: '2026-12-12',
  kind: 'where',
  nav: 'Northern lights in Svalbard',
  dek: 'Daytime aurora in the polar night, why Kp works backwards in Longyearbyen, the dark season, and polar bear rules.',
  title: 'Northern Lights Svalbard: Daytime Aurora & Polar Night',
  description: 'Northern lights in Svalbard: why Longyearbyen sees daytime aurora in the polar night, what Kp means this far north, the dark season, and polar bear rules.',
  h1: 'Northern lights in Svalbard: aurora at noon, and why Kp works backwards',
  lede: `The northern lights in Svalbard are unlike anywhere else you can fly to: from about ${S.polar.from} to ${S.polar.to} the sun never rises over Longyearbyen, and in the darkest weeks, ${S.deep.from} to ${S.deep.to}, the aurora can be seen at any hour, including around midday. But Svalbard sits north of the main night-time auroral oval, so its displays are often fainter than in Tromsø, and a big geomagnetic storm can push the brightest aurora south, away from it. Below is the live picture for Longyearbyen and what the numbers mean this far north.`,
  cities: () => false,
  live: (k) => {
    const sun = sunAltitude(k.now, LYB.lat, LYB.lon);
    const sky = sun < -12 ? 'dark' : sun < -6 ? 'in deep (nautical) twilight' : sun < -0.833 ? 'in civil twilight, the blue polar-night glow' : 'in daylight';
    const today = Date.UTC(new Date(k.now).getUTCFullYear(), new Date(k.now).getUTCMonth(), new Date(k.now).getUTCDate());
    let darkHours = 0;
    const start = today - Math.round(LYB.lon / 15) * HOUR;
    for (let q = 0; q < 96; q++) if (sunAltitude(start + q * 15 * 60e3, LYB.lat, LYB.lon) < -6) darkHours += 0.25;
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const kpNow = k.space.live?.kpFresh(k.now) ? k.space.live.kpNow : null;
    const edge = ovalBoundary(peak);
    const kpLine = peak >= 5
      ? `That is storm level: the night-side oval swells south, with its southern edge near ${edge.toFixed(0)}° geomagnetic, over mainland Norway, so from Longyearbyen (${MAG.toFixed(0)}°) the strongest aurora may sit low in the southern sky or out of sight, while Tromsø gets the show.`
      : peak >= 3
        ? 'That is an active but not stormy level: the night-side oval is mostly south of Svalbard, so look low to the south in the evening, and check the dayside aurora around late morning in the polar night.'
        : 'That is a quiet level, when the oval is at its smallest and closest to Svalbard, so a clear, dark sky is what decides it.';
    const summary = `Longyearbyen is ${sky} right now; ${darkHours >= 23.9 ? 'today the sun stays more than 6° below the horizon all day, dark enough for aurora at any hour' : darkHours > 0 ? `today the sun is more than 6° below the horizon for about ${darkHours.toFixed(0)} hours` : 'today the sky never gets darker than civil twilight, too bright for most aurora'}. ${kpNow != null ? `Kp is ${kpNow.toFixed(1)} now, and the` : 'The'} highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. ${kpLine}`;
    const rows = PLACES.map((p) => `<tr><td>${k.esc(p.name)}</td><td class="num">${p.mag.toFixed(1)}°</td><td>${p.mag >= 74 ? 'North of the night-side oval: look south at night; dayside aurora around late morning' : 'Under the night-side oval: aurora on most clear, dark nights in season'}</td></tr>`).join('');
    return `<p class="lead">${k.esc(summary)}</p>
<h2 class="h3">Where Svalbard sits against the oval</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Place</th><th class="num">Geomagnetic latitude</th><th>On a typical winter day</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Geomagnetic latitude comes from the same model as our city pages. Our usual "Kp needed" (see <a href="${k.href('/about/')}#kp-needed">how it works</a>) is the Kp at which the oval’s southern edge reaches a place; Svalbard is past that edge even at Kp 0, so the number does not apply here. What matters is darkness, cloud, and whether the oval has moved away south.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: [
    { h: 'Why Svalbard is different: aurora by day', html: `<p>The aurora forms a ring around the geomagnetic pole, and the ring is lopsided: on the night side of Earth it sits furthest from the pole, over northern Norway, Iceland and Alaska; on the day side it shrinks poleward. Longyearbyen, at about ${MAG.toFixed(0)}° geomagnetic latitude by our model, is under that day-side part. During the polar night, when it is dark even at noon, you can see it. The University Centre in Svalbard (UNIS) says the dayside aurora is best seen around 10 in the morning and is dominated by red light from about 250 km up, while the night-side aurora is mostly green. Visit Svalbard adds that daytime aurora is usually weaker and more diffuse than night-time aurora.</p><p>UNIS explains why: Earth’s magnetic shield has an opening over each polar region, and during the day Svalbard lies just below the northern one, where solar-wind particles reach the upper atmosphere directly (physicists call this region the polar cusp). UNIS runs the Kjell Henriksen Observatory near Longyearbyen to study it, and publishes its camera and instrument data in real time at aurora.unis.no.</p>` },
    { h: 'What Kp means this far north', html: `<p>Elsewhere on this site, a higher Kp is better. In Svalbard it is not that simple. Visit Svalbard puts the islands slightly north of the main auroral oval, and during strong activity the oval expands southward. A storm that brings the aurora overhead in <a href="/northern-lights/tromso-norway/">Tromsø</a> (about ${PLACES[3].mag.toFixed(0)}° geomagnetic) can leave Longyearbyen (about ${MAG.toFixed(0)}°) with a glow low in the south. Quiet and moderate nights, when the oval is small, often suit Svalbard better. So read the <a href="/kp-index/">Kp index</a> as a guide to where the oval is, not as a score, and if seeing the brightest possible display is your only goal, mainland northern Norway is the more reliable bet. Greenland’s far north works the same way: see <a href="/guides/northern-lights-greenland/">northern lights in Greenland</a>.</p>` },
    { h: 'When to go: the polar night and the dark season', html: `<p>From the same sun model as our city pages, for winter 2026–27 at Longyearbyen:</p><ul><li><b>Some properly dark time each day</b> (sun below -12°): ${S.dark.from} to ${S.dark.to}.</li><li><b>Polar night</b>, sun never above the horizon: ${S.polar.from} to ${S.polar.to} (${S.polar.n} days).</li><li><b>The darkest part</b>, sun never higher than 6° below the horizon, so no civil twilight even at noon: ${S.deep.from} to ${S.deep.to}. This is the window for daytime aurora.</li><li><b>Midnight sun</b>, no aurora visible at all: ${S.midnightSun.from} to ${S.midnightSun.to} in 2027.</li></ul><p>Visit Svalbard gives October to February as the northern lights season. Around the turn of the year the moon matters as much as the sun: a full moon in a 24-hour night lights the snow for days, so plan around new moon if you can. Our <a href="/guides/best-time-to-see-the-northern-lights/">best time guide</a> covers the moon and the equinoxes.</p>` },
    { h: 'Polar bears, cold and getting out of town', html: `<p>Polar bears are the rule that shapes every aurora night here. The Governor of Svalbard (Sysselmesteren) requires anyone travelling outside the settlements to carry suitable means of scaring off polar bears, and recommends carrying a firearm; loaded firearms are forbidden inside Longyearbyen. The Longyearbyen community guidelines tell visitors never to leave the settlement without a local guide who can provide polar bear protection. In practice that means seeing the aurora either from inside town, where streetlights and the polar-night glow compete, or on a guided trip by snowmobile, snowcat or dog sled into the dark valleys.</p><p>The same guidelines ask you to wear a reflector or high-visibility clothing in the polar night, because drivers cannot see pedestrians, and not to fly drones within 5 km of the airport, which covers the whole Longyearbyen area. Winter is deep Arctic cold with wind, so dress in layers, carry spare batteries in an inside pocket, and set the camera with our <a href="/camera-settings/">camera settings calculator</a>.</p>` },
  ],
  faq: [
    ['Can you see the northern lights in Svalbard?', `Yes, from October to February. In the darkest part of the polar night (about ${S.deep.from} to ${S.deep.to}) it stays dark around the clock, so the aurora can appear at any hour, including a red dayside aurora around late morning. Displays are often fainter than in mainland northern Norway because Svalbard lies north of the main night-time oval.`],
    ['Can you see the northern lights during the day in Svalbard?', `Yes, in the darkest part of the polar night, roughly ${S.deep.from} to ${S.deep.to}, when even noon stays darker than civil twilight. UNIS says the dayside aurora is best around 10 in the morning and is mostly red.`],
    ['Is there 24-hour darkness in Svalbard?', `Yes. By the same sun model as our city pages, the sun does not rise over Longyearbyen from about ${S.polar.from} to ${S.polar.to}, and from about ${S.deep.from} to ${S.deep.to} it stays more than 6° below the horizon all day, so there is not even civil twilight at noon. Visit Svalbard describes the polar night as dark even at noon.`],
    ['What Kp do you need in Svalbard?', 'None in the usual sense: Svalbard is poleward of the oval’s southern edge even at Kp 0. Quiet to moderate nights often suit it best, because a strong storm expands the oval south, toward mainland Norway, and can leave Svalbard with only a low glow in the south.'],
    ['Is Svalbard better than Tromsø for the northern lights?', 'For brightness and frequency, usually not: Tromsø sits under the night-side oval, so the aurora shows there on most clear, dark nights in season. Svalbard’s draw is the 24-hour polar night, daytime aurora and the High Arctic setting.'],
    ['Can I walk out of Longyearbyen to see the aurora?', 'Not safely on your own. The Governor of Svalbard requires a means of scaring off polar bears outside the settlements and recommends a firearm, and the community guidelines tell visitors to leave town only with a local guide who can provide polar bear protection.'],
  ],
  sources: [
    ['UNIS: Svalbard’s special northern lights', 'https://unis.no/news/svalbards-special-northern-lights'],
    ['Visit Svalbard: the northern lights in Svalbard explained', 'https://www.visitsvalbard.com/en/about-svalbard/northern-lights/the-northern-lights-in-svalbard-explained'],
    ['Governor of Svalbard: firearms and polar bear protection', 'https://sysselmesteren.no/en/weapon'],
    ['Visit Svalbard: Longyearbyen community guidelines (PDF)', 'https://www.visitsvalbard.com/files/68deae948e584e95ac6d40ca1b260b4bbe60578d.pdf/lybguidelineseng2026revidert.pdf'],
    ['UNIS: Kjell Henriksen Observatory (real-time data)', 'https://aurora.unis.no/'],
    ['NOAA SWPC: aurora', 'https://www.spaceweather.gov/phenomena/aurora'],
  ],
  related: ['northern-lights-greenland', 'northern-lights-norway', 'auroral-oval'],
};
