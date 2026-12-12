// Target: "northern lights kentucky" (Keyword Planner, United States, 100–1K; measured 2026-12-12 by the main
// session). Live-data page, so allowed below 1K. Chosen 2026-12-12 (10x batch, round 2): Kentucky has its own facts
// (Mammoth Cave, the state's first International Dark Sky Park; sourced sightings in May 2024 and November 2025;
// northern Kentucky needs a clearly smaller storm than the south). October 2024 was not confirmed from a dated page,
// so it is not claimed.
// SERP: storm-night galleries (Spectrum News, WDRB, Herald-Leader). None gives a Kp per place.
import { makeSpots, stateLive, kpTxt } from '../state-guide.mjs';

const KY = (c) => c.region === 'Kentucky' && c.country === 'United States';
const SPOTS = makeSpots([
  ['north', 'Northern Kentucky, south of Cincinnati (Union)', 38.95, -84.68, 'The state’s northern tip; needs the smallest storm.'],
  ['louisville', 'Outside Louisville', 38.25, -85.76, 'Drive out of the city to a dark field facing north.'],
  ['cumberland', 'South-eastern Kentucky, Cumberland Plateau', 36.85, -84.35, 'The south-east, on the Tennessee line.'],
  ['mammoth', 'Mammoth Cave National Park', 37.19, -86.10, 'Kentucky’s first International Dark Sky Park (2021).'],
]);
const kp = (key) => SPOTS.find((s) => s.key === key).kp;
const lou = (k) => k.by((c) => c.slug === 'louisville-kentucky')[0]?.kpNeeded ?? kp('louisville');

export default {
  slug: 'northern-lights-kentucky',
  published: '2026-12-12',
  nav: 'Northern lights in Kentucky',
  dek: 'Tonight’s verdict for Louisville, the Kp each part of Kentucky needs, Mammoth Cave’s dark sky, and what the 2024 and 2025 storms showed.',
  title: 'Northern Lights Kentucky: Tonight & Where to Look',
  description: 'Can you see the northern lights in Kentucky? Live verdict for Louisville, the Kp each part of the state needs, Mammoth Cave’s dark sky, past sightings.',
  h1: 'Northern lights in Kentucky: tonight and where to look',
  lede: 'You can see the northern lights in Kentucky during severe and extreme geomagnetic storms, a few nights per solar cycle, usually as a red or pink glow low in the north. It happened in May 2024 and November 2025. Northern Kentucky needs a smaller storm than the rest of the state, and Mammoth Cave has the state’s certified dark sky. Below is tonight’s answer for Louisville, updated every hour, and the Kp each part of Kentucky needs.',
  cities: KY,
  live: (k) => stateLive(k, { state: 'Kentucky', inState: KY, spots: SPOTS }),
  sections: (k) => [
    { h: 'How strong a storm does Kentucky need?', html: `<p>By our model, about <b>Kp ${kpTxt(k, kp('north'))}</b> (${kp('north').toFixed(1)}) in northern Kentucky, ${lou(k).toFixed(1)} around <a href="${k.href('/northern-lights/louisville-kentucky/')}">Louisville</a>, ${kp('mammoth').toFixed(1)} at Mammoth Cave and ${kp('cumberland').toFixed(1)} in the south-east. That means G4 (severe) storms for the north and G4 to G5 for the south. NOAA’s scale says a G4 storm has brought aurora "as low as Alabama and northern California", and counts about 60 G4 days in an 11-year cycle, bunched around solar maximum.</p>` },
    { h: 'What Kentucky has actually seen', html: `<p><b>10 May 2024 (G5):</b> Spectrum News reported the northern lights dazzling viewers across the commonwealth. <b>11 November 2025 (G4):</b> WSMV reported the lights seen that Tuesday night across Middle Tennessee and southern Kentucky, so even the south of the state saw it. Both came near solar maximum; most years bring no such night.</p>` },
    { h: 'Where to watch: Mammoth Cave and the north', html: `<p><b>Mammoth Cave National Park</b> became Kentucky’s first International Dark Sky Park in 2021, the National Park Service announced. For the aurora alone, the north of the state needs the smallest storm, so on a borderline night a dark field in northern Kentucky with a clear view north can beat the park further south. On a big night, either works. Avoid valleys and town lights to the north; you want a flat or high northern horizon.</p>` },
    { h: 'What it looks like, and how to catch it', html: `<p>From Kentucky you see the top of an aurora centred far to the north: a red or pink glow low on the northern horizon, sometimes with pale pillars. A phone on night mode shows it better than the eye (<a href="${k.href('/guides/northern-lights-naked-eye-vs-camera/')}">why</a>). Watch the <a href="${k.href('/guides/kp-index-forecast/')}">Kp forecast</a> when NOAA warns of a CME; the verdicts above add cloud and darkness, and the <a href="${k.href('/app/')}">Aurorama app</a> sends one alert when your spot turns GO. Neighbours: <a href="${k.href('/guides/northern-lights-ohio/')}">Ohio</a>, <a href="${k.href('/guides/northern-lights-indiana/')}">Indiana</a> and <a href="${k.href('/guides/northern-lights-tennessee/')}">Tennessee</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Kentucky?', `Yes, in severe and extreme geomagnetic storms. By our model northern Kentucky needs about Kp ${kpTxt(k, kp('north'))} and the south about Kp 9. It happened on 10 May 2024 and 11 November 2025.`],
    ['Where is the best place in Kentucky to see the northern lights?', 'Mammoth Cave National Park, the state’s certified dark sky park, or any dark spot in northern Kentucky with a clear view north, which needs the smallest storm by our model.'],
    ['Can you see the northern lights in Louisville?', `Only in strong storms, and better from a dark spot outside the city. By our model Louisville needs about Kp ${kpTxt(k, lou(k))}.`],
    ['Will the northern lights be visible in Kentucky tonight?', 'The tables at the top of this page answer that, updated every hour from NOAA’s aurora model, the Kp forecast and the cloud forecast.'],
  ],
  sources: [
    ['NPS: Mammoth Cave receives International Dark Sky certification', 'https://www.nps.gov/maca/learn/news/mammoth-cave-international-dark-sky-certification.htm'],
    ['NOAA SWPC: space weather scales', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['Spectrum News: northern lights dazzle viewers across the commonwealth, May 2024', 'https://spectrumlocalnews.com/louisville/news/2024/05/12/northern-lights'],
    ['WSMV: northern lights across Tennessee and southern Kentucky, November 2025', 'https://www.wsmv.com/2025/11/12/northern-lights-visible-again-wednesday-night-across-tennessee-kentucky-tuesday-night/'],
  ],
  related: ['northern-lights-usa', 'northern-lights-ohio', 'northern-lights-tennessee'],
};
