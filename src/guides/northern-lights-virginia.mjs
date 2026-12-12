// Target: "northern lights virginia" (Keyword Planner, United States, 100–1K; measured 2026-12-12 by the main
// session). Live-data page, so allowed below 1K. Chosen 2026-12-12 (10x batch, round 2): Virginia has its own facts
// (certified dark sky state parks, Shenandoah, sourced sightings in May 2024, October 2024 and November 2025).
// SERP: storm-night galleries (WSLS, WSET, WTOP). None gives a Kp per place or says that northern Virginia's
// Sky Meadows needs a smaller storm than Staunton River on the North Carolina line.
import { makeSpots, stateLive, kpTxt } from '../state-guide.mjs';

const VA = (c) => c.region === 'Virginia' && c.country === 'United States';
const SPOTS = makeSpots([
  ['sky', 'Sky Meadows State Park', 38.99, -77.96, 'Certified dark sky park (2021), about an hour west of Washington, DC.'],
  ['shen', 'Shenandoah National Park (Big Meadows)', 38.53, -78.44, 'Where WTOP’s writer watched the October 2024 aurora, from neighbouring Greene County.'],
  ['bridge', 'Natural Bridge State Park', 37.63, -79.54, 'Certified dark sky park (2021).'],
  ['apple', 'Blue Ridge Parkway near Apple Orchard Mountain', 37.52, -79.51, 'Reader photos came from here in May 2024 (WSLS).'],
  ['james', 'James River State Park', 37.63, -78.81, 'Certified dark sky park (2019).'],
  ['staunton', 'Staunton River State Park', 36.70, -78.68, 'Certified dark sky park since 2015, near the North Carolina line.'],
]);
const kp = (key) => SPOTS.find((s) => s.key === key).kp;
const city = (k, slug, fb) => k.by((c) => c.slug === slug)[0]?.kpNeeded ?? fb;

export default {
  slug: 'northern-lights-virginia',
  published: '2026-12-12',
  nav: 'Northern lights in Virginia',
  dek: 'Tonight’s verdict for Richmond and Norfolk, the Kp each Virginia dark-sky park needs, and what the 2024 and 2025 storms showed.',
  title: 'Northern Lights Virginia: Tonight & Dark Sky Parks',
  description: 'Can you see the northern lights in Virginia? Live verdict for Richmond and Norfolk, the Kp each dark sky park needs from Sky Meadows to Staunton River.',
  h1: 'Northern lights in Virginia: tonight and where to look',
  lede: 'You can see the northern lights in Virginia during severe and extreme geomagnetic storms, a few nights per solar cycle, usually as a red or pink glow low in the north. It happened in May 2024, October 2024 and November 2025. Northern Virginia needs the smallest storm, and the Blue Ridge gives the darkest skies. Below is tonight’s answer for Virginia cities, updated every hour, and the Kp each Virginia dark-sky park needs.',
  cities: VA,
  live: (k) => stateLive(k, { state: 'Virginia', inState: VA, spots: SPOTS }),
  sections: (k) => [
    { h: 'How strong a storm does Virginia need?', html: `<p>By our model, about <b>Kp ${kpTxt(k, kp('sky'))} at Sky Meadows</b> (${kp('sky').toFixed(1)}) in the north, ${kp('shen').toFixed(1)} in Shenandoah, ${city(k, 'richmond-virginia', 9.1).toFixed(1)} in <a href="${k.href('/northern-lights/richmond-virginia/')}">Richmond</a>, ${kp('staunton').toFixed(1)} at Staunton River and ${city(k, 'norfolk-virginia', 9.5).toFixed(1)} in <a href="${k.href('/northern-lights/norfolk-virginia/')}">Norfolk</a>. That is G4 (severe) territory in the north and G5 (extreme) in the south. NOAA’s storm scale says a G4 storm has brought aurora "as low as Alabama and northern California", and counts about 60 G4 days and 4 G5 days in an 11-year cycle, bunched around solar maximum.</p>` },
    { h: 'What Virginia has actually seen', html: `<p><b>10–11 May 2024 (G5):</b> WSLS in Roanoke published reader photos from Bedford, Rustburg, Lexington, Fincastle and the Blue Ridge Parkway near Apple Orchard Mountain. <b>10 October 2024 (G4):</b> WTOP’s space writer watched the aurora from Greene County beside Shenandoah National Park, which he calls a favourite site for aurora chasers, and chasers in Fairfax County posted images too. <b>11 November 2025 (G4):</b> WSET reported the lights visible throughout Central Virginia. Three nights in 18 months came at solar maximum; most years have none.</p>` },
    { h: 'Where to watch: dark sky parks and the Blue Ridge', html: `<p>Virginia’s state parks hold several International Dark Sky Park certifications: <b>Staunton River</b> (2015, the earliest of them), <b>James River</b> (2019), and <b>Natural Bridge</b> and <b>Sky Meadows</b> (both 2021), as WSLS reported when Natural Bridge was certified; the National Park Service also lists Sky Meadows as a dark sky park. For the aurora, the north wins: Sky Meadows and the Shenandoah ridgeline need the smallest storm by our model; pick an overlook that faces north. Further south, the Blue Ridge Parkway gives high, dark pull-offs. Check park hours and overnight rules before you go.</p>` },
    { h: 'What it looks like, and how to catch it', html: `<p>From Virginia you see the top of an aurora centred far to the north: a red or pink glow low on the northern horizon, sometimes with pale pillars. A phone on night mode shows it better than the eye (<a href="${k.href('/guides/northern-lights-naked-eye-vs-camera/')}">why</a>). Watch the <a href="${k.href('/guides/kp-index-forecast/')}">Kp forecast</a> when NOAA warns of a CME; the verdicts above add cloud and darkness, and the <a href="${k.href('/app/')}">Aurorama app</a> sends one alert when your spot turns GO. Nearby: <a href="${k.href('/guides/northern-lights-pennsylvania/')}">Pennsylvania</a> and <a href="${k.href('/guides/northern-lights-usa/')}">the USA overview</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Virginia?', `Yes, in severe and extreme geomagnetic storms. By our model the north needs about Kp ${kpTxt(k, kp('sky'))} and the south more than the top of the scale. It happened on 10–11 May 2024, 10 October 2024 and 11 November 2025.`],
    ['Where is the best place in Virginia to see the northern lights?', 'The north and the mountains: Sky Meadows State Park, a certified dark sky park, and Shenandoah National Park need the smallest storm by our model and have dark skies; pick a spot facing north.'],
    ['Can you see the northern lights in Richmond or Norfolk?', `Only in the strongest storms, and better from a dark spot outside the city. By our model Richmond needs about ${city(k, 'richmond-virginia', 9.1).toFixed(1)} and Norfolk about ${city(k, 'norfolk-virginia', 9.5).toFixed(1)} on a scale that stops at 9.`],
    ['Will the northern lights be visible in Virginia tonight?', 'The tables at the top of this page answer that, updated every hour from NOAA’s aurora model, the Kp forecast and the cloud forecast.'],
  ],
  sources: [
    ['WSLS: Natural Bridge gets International Dark Sky status (Virginia’s dark sky parks)', 'https://wsls.com/news/local/2021/04/10/see-the-stars-natural-bridge-gets-international-dark-sky-status'],
    ['NPS: Sky Meadows State Park', 'https://www.nps.gov/places/sky-meadows-state-park.htm'],
    ['NOAA SWPC: space weather scales', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['WSLS: northern lights seen across Southwest and Central Virginia, May 2024', 'https://www.wsls.com/weather/2024/05/11/your-photos-northern-lights-seen-across-southwest-central-virginia-friday-night-saturday-morning'],
    ['WTOP: DC area gets rare glimpse of northern lights, October 2024', 'https://wtop.com/the-space-place/2024/10/dc-area-gets-rare-glimpse-of-northern-lights'],
    ['WSET: northern lights visible in Central Virginia, November 2025', 'https://wset.com/news/local/gallery/look-northern-lights-visible-in-central-virginia-november-2025?photo=1'],
  ],
  related: ['northern-lights-usa', 'northern-lights-pennsylvania', 'northern-lights-north-carolina'],
};
