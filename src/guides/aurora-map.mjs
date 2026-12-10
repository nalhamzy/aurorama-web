// Target: "aurora map" and "northern lights map" (Keyword Planner worldwide 10K–100K each, low competition).
// SERP 2026-12-10 (gl=us): NOAA aurora dashboard + viewline, UAF forecast, and app pages (AuroraMap, AuroraMe,
// Aurora Live Tracker). No AI Overview. The maps show the oval but none says whether YOUR sky is clear;
// ours puts tonight's cloud-checked verdicts for 164 places on the live oval, both hemispheres, plus how to read it.
import { ovalBoundary } from '../model.mjs';

const HOUR = 3600e3;

export default {
  slug: 'aurora-map',
  kind: 'live',
  published: '2026-12-10',
  nav: 'Live aurora map',
  dek: 'The northern and southern auroral ovals from NOAA’s latest model, with tonight’s verdicts for 164 places.',
  title: 'Aurora Map: Live Northern & Southern Lights Oval Now',
  description: 'Live aurora map: the northern and southern lights ovals from NOAA’s latest OVATION model, tonight’s verdict for 164 places, and how to read the map.',
  h1: 'Live aurora map: where the northern and southern lights are now',
  lede: 'This aurora map shows where the northern and southern lights are right now: the glowing rings around each magnetic pole from NOAA’s OVATION aurora model, with tonight’s GO, MAYBE or NO verdict for 164 places on top. The page rebuilds every hour. Below the maps: how to read them, and why a map alone cannot tell you whether you will see it.',
  live: (k) => {
    const kp = k.space.live.kpEstimate(k.now);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const dots = (north) => k.cities.filter((c) => c.north === north).map((c) => ({ ...c, cls: k.results.get(c.slug)?.tonight.verdict ?? 'no', label: c.place, href: k.href(c.path) }));
    const on = k.cities.filter((c) => k.results.get(c.slug)?.tonight.verdict === 'go');
    const maybe = k.cities.filter((c) => k.results.get(c.slug)?.tonight.verdict === 'maybe');
    const edge = ovalBoundary(Math.max(kp, peak));
    const line = `Kp is ${kp.toFixed(1)} now and NOAA’s highest forecast for the next 24 hours is ${peak.toFixed(1)}. At that level the oval’s outer edge reaches about ${edge.toFixed(0)}° geomagnetic latitude, and people up to a few hundred kilometres beyond it can see the top of the aurora low on the horizon. Tonight ${on.length} places are on GO and ${maybe.length} on MAYBE${on.length ? `, including ${on.slice(0, 4).map((c) => k.esc(c.name)).join(', ')}` : ''}.`;
    const fig = (north) => `<figure class="mapfig">${k.polarMap({ rays: north ? k.rays : k.raysSouth, north, rot: north ? -45 : 160, dots: dots(north), title: north ? 'Northern lights now' : 'Southern lights now' })}<figcaption class="small muted">${north ? 'The northern oval, seen from above the North Pole' : 'The southern oval, seen from above the South Pole'}. Green rays: NOAA OVATION aurora probability. Dots: tonight’s verdict per place (green GO, amber MAYBE, grey NO); tap one for its hourly chart.</figcaption></figure>`;
    return `<p class="lead">${line}</p>${fig(true)}${fig(false)}<p class="small muted">Updated ${k.esc(new Date(k.now).toUTCString().slice(17, 22))} UTC from NOAA SWPC OVATION, Kp and solar-wind data and MET Norway cloud forecasts.</p>`;
  },
  sections: [
    { h: 'How to read an aurora map', html: `<p>The green ring is the <b>auroral oval</b>: the band where charged particles from the solar wind are hitting the upper atmosphere at this moment. NOAA’s OVATION model draws it from live solar-wind measurements taken about 1.5 million km upstream, so the map is really a short forecast for the next 30 to 90 minutes. Brighter, wider green means a higher chance that the aurora is overhead there.</p><ul><li><b>Under the ring:</b> the aurora can be overhead.</li><li><b>Just outside it, toward the equator:</b> you may see its top low on the horizon, since the aurora sits 100 to 300 km up and can be seen from several hundred kilometres away.</li><li><b>Far outside it:</b> nothing to see tonight.</li></ul><p>The oval always sits around the magnetic pole, not the geographic one. That is why Alaska and Canada see it at lower latitudes than Norway or Russia at the same distance from the North Pole.</p>` },
    { h: 'Why the map is not the whole answer', html: `<p>An aurora map shows the aurora, not your sky. Three more things decide whether you see it: <b>cloud</b> (the most common spoiler), <b>darkness</b> (in summer near the Arctic Circle the sun never sets far enough), and <b>moonlight and city light</b>, which wash out faint displays. The dots on the maps above combine all of these: a place is GO only when the oval reaches it, the sky is dark, and the cloud forecast is clear. For any single place, its page has the hour-by-hour chart, and <a href="/check/">the check-your-spot tool</a> works the same way for wherever you are.</p>` },
    { h: 'How the oval moves with the Kp index', html: `<p>The Kp index (0 to 9) is a three-hourly measure of how disturbed Earth’s magnetic field is. As it rises, the oval widens and slides toward the equator, roughly 2 degrees of latitude per Kp step. At Kp 1 to 3 it covers northern Scandinavia, Iceland, Alaska and northern Canada. At Kp 4 to 5 it reaches Stockholm, Scotland and the northern US (Minneapolis, Seattle); at Kp 6 to 7 Chicago, northern England and Dublin; at Kp 8 London, Berlin and Denver. Every city’s number is on the <a href="/kp-index/">Kp index page</a>, and the live storm level is on <a href="/guides/geomagnetic-storm-today/">geomagnetic storm today</a>.</p>` },
    { h: 'Other aurora maps worth knowing', html: `<p><b>NOAA SWPC aurora dashboard:</b> the source model for both hemispheres, with a 30-minute forecast and a "view line" map for tonight and tomorrow night across North America. <b>University of Alaska Fairbanks Geophysical Institute:</b> a daily forecast map built for Alaska. Both are excellent for the oval itself; neither checks clouds for a given town, which is what the verdicts here add. The <a href="/app/">Aurorama app</a> watches your exact spot and sends one alert when it turns GO.</p>` },
  ],
  faq: [
    ['Where are the northern lights right now?', 'The northern map at the top of this page shows it: the green ring around the North Pole is where the aurora is now, from NOAA’s OVATION model, refreshed every hour on this page. The dots show which of 164 places are on GO, MAYBE or NO tonight.'],
    ['How accurate is an aurora map?', 'The OVATION oval is a good guide to where the aurora is for the next 30 to 90 minutes, because it is driven by solar-wind data measured upstream of Earth. It cannot see further ahead than that, and it says nothing about clouds, so pair it with a cloud forecast or with the verdicts on this page.'],
    ['What does the green on the aurora map mean?', 'The colour shows the chance that the aurora is overhead at that spot, from low (faint green) to high (bright). You can often see it from a few hundred kilometres outside the green area, low on the horizon.'],
    ['Is there a map for the southern lights?', 'Yes, the second map on this page shows the southern auroral oval around the South Pole, with verdicts for Tasmania, New Zealand and southern Australia and South America. More in our southern lights guide.'],
    ['Why does the map show aurora but I can’t see any?', 'Usually cloud, twilight, moonlight or city light. The aurora may also be too faint for the eye; try a phone photo on night mode toward the pole.'],
  ],
  sources: [
    ['NOAA SWPC: aurora 30-minute forecast (OVATION)', 'https://www.swpc.noaa.gov/products/aurora-30-minute-forecast'],
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['NOAA SWPC: planetary K-index', 'https://www.swpc.noaa.gov/products/planetary-k-index'],
    ['UAF Geophysical Institute: aurora forecast', 'https://www.gi.alaska.edu/monitors/aurora-forecast'],
  ],
  related: ['geomagnetic-storm-today', 'southern-lights-aurora-australis', 'what-causes-the-northern-lights'],
};
