// Target: "northern lights north carolina" (Keyword Planner, United States, 100–1K; measured 2026-12-12 by the main
// session). Live-data page, so allowed below 1K. Chosen 2026-12-12 (10x batch, round 2): North Carolina has its own
// facts (three certified dark sky places named in the Governor's 2024 proclamation, sourced sightings in October 2024
// and November 2025). May 2024 sightings were not confirmed from a page we could open, so they are not claimed.
// SERP: storm-night galleries (WBTV, WRAL, WCNC). None gives a Kp per place or says that the High Country needs a
// smaller storm than the coast.
import { makeSpots, stateLive, kpTxt } from '../state-guide.mjs';

const NC = (c) => c.region === 'North Carolina' && c.country === 'United States';
const SPOTS = makeSpots([
  ['boone', 'Boone and the High Country', 36.22, -81.67, 'Reader photos came from here on 11 November 2025 (WBTV).'],
  ['mayland', 'Mayland Earth to Sky Park, Burnsville', 35.92, -82.20, 'Certified dark sky place in the Blue Ridge (Governor’s 2024 proclamation).'],
  ['pari', 'Pisgah Astronomical Research Institute, Rosman', 35.20, -82.87, 'Certified dark sky place in the southern mountains.'],
  ['lookout', 'Cape Lookout National Seashore', 34.62, -76.52, 'International Dark Sky Park since December 2021 (NPS).'],
]);
const kp = (key) => SPOTS.find((s) => s.key === key).kp;
const city = (k, slug, fb) => k.by((c) => c.slug === slug)[0]?.kpNeeded ?? fb;

export default {
  slug: 'northern-lights-north-carolina',
  published: '2026-12-12',
  nav: 'Northern lights in North Carolina',
  dek: 'Tonight’s verdict for Charlotte and Raleigh, the Kp each North Carolina dark-sky place needs, and what the 2024 and 2025 storms showed.',
  title: 'Northern Lights North Carolina: Tonight & Best Spots',
  description: 'Can you see the northern lights in North Carolina? Live verdict for Charlotte and Raleigh, the Kp the High Country and Cape Lookout need, past sightings.',
  h1: 'Northern lights in North Carolina: tonight and where to look',
  lede: 'You can see the northern lights in North Carolina only in extreme geomagnetic storms, and then as a red or pink glow low in the north that a phone camera shows better than the eye. It happened in October 2024 and November 2025. The mountains in the north-west need the smallest storm; the coast needs the biggest. Below is tonight’s answer for Charlotte and Raleigh, updated every hour, and the Kp each North Carolina dark-sky place needs.',
  cities: NC,
  live: (k) => stateLive(k, { state: 'North Carolina', inState: NC, spots: SPOTS }),
  sections: (k) => [
    { h: 'How strong a storm does North Carolina need?', html: `<p>By our model every part of North Carolina sits past the top of the Kp scale: about <b>${kp('boone').toFixed(1)} around Boone</b>, ${kp('mayland').toFixed(1)} at Mayland Earth to Sky Park, ${city(k, 'charlotte-north-carolina', 10.1).toFixed(1)} in <a href="${k.href('/northern-lights/charlotte-north-carolina/')}">Charlotte</a>, ${city(k, 'raleigh-north-carolina', 9.9).toFixed(1)} in <a href="${k.href('/northern-lights/raleigh-north-carolina/')}">Raleigh</a> and <b>${kp('lookout').toFixed(1)} at Cape Lookout</b>. Kp stops at 9, so read these as a ranking: all need an extreme storm, and the High Country needs the least. NOAA’s storm scale says a G5 storm has brought aurora "as low as Florida and southern Texas", and counts about 4 such days in an 11-year cycle; strong G4 storms (about 60 days a cycle) have also reached the state.</p>` },
    { h: 'What North Carolina has actually seen', html: `<p><b>10–11 October 2024 (G4):</b> NASA’s Earth Observatory listed North Carolina among the states where people photographed that storm’s aurora. <b>11 November 2025 (G4):</b> WBTV in Charlotte published photos from Charlotte, Boone, Morganton, Shelby and Statesville. Big storms bunch up around solar maximum, which NASA and NOAA said arrived in 2024; most years bring none this far south.</p>` },
    { h: 'Where to watch: the certified dark sky places', html: `<p>The Governor’s 2024 International Dark Sky Week proclamation names three certified places in the state: <b>Mayland Earth to Sky Park</b> in Burnsville, <b>Pisgah Astronomical Research Institute</b> near Rosman, and <b>Cape Lookout National Seashore</b>, which the National Park Service says was certified in December 2021. For the aurora, the north-west mountains win twice: the smallest storm by our model and high ground with a view over the ridges to the north. Check each site’s public access before driving out at night.</p>` },
    { h: 'What it looks like, and how to catch it', html: `<p>From North Carolina you see the top of an aurora centred far to the north: a red or pink glow low on the northern horizon. To the eye it can be faint; a phone on night mode for a few seconds shows it clearly (<a href="${k.href('/guides/northern-lights-naked-eye-vs-camera/')}">why</a>). Watch the <a href="${k.href('/guides/kp-index-forecast/')}">Kp forecast</a> when NOAA warns of a CME; the verdicts above add cloud and darkness, and the <a href="${k.href('/app/')}">Aurorama app</a> sends one alert when your spot turns GO. Neighbours: <a href="${k.href('/guides/northern-lights-virginia/')}">Virginia</a> and <a href="${k.href('/guides/northern-lights-tennessee/')}">Tennessee</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in North Carolina?', 'Yes, but only in extreme geomagnetic storms. Photos came from the state during the October 2024 and November 2025 storms. By our model the whole state is past the top of the Kp scale, with the High Country needing the least.'],
    ['Where is the best place in North Carolina to see the northern lights?', 'The north-west mountains: around Boone, or Mayland Earth to Sky Park in Burnsville, a certified dark sky place. They need the smallest storm in the state by our model.'],
    ['Can you see the northern lights in Charlotte or Raleigh?', `Only in the most extreme storms, and better outside the city. WBTV published photos from Charlotte in November 2025. By our model Charlotte needs about ${kpTxt(k, city(k, 'charlotte-north-carolina', 10.1))} and Raleigh about ${kpTxt(k, city(k, 'raleigh-north-carolina', 9.9))}.`],
    ['Will the northern lights be visible in North Carolina tonight?', 'The tables at the top of this page answer that, updated every hour from NOAA’s aurora model, the Kp forecast and the cloud forecast.'],
  ],
  sources: [
    ['NC Governor: International Dark Sky Week 2024 proclamation', 'https://governor.nc.gov/governor-proclaims-international-dark-sky-week-2024'],
    ['NPS: Cape Lookout International Dark Sky Park', 'https://www.nps.gov/calo/learn/management/international-dark-sky-park.htm'],
    ['NOAA SWPC: space weather scales', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['NASA Earth Observatory: a colorful aurora paints the night sky (October 2024)', 'https://science.nasa.gov/earth/earth-observatory/a-colorful-aurora-paints-the-night-sky-153463'],
    ['WBTV: northern lights visible across the Charlotte area, November 2025', 'https://www.wbtv.com/2025/11/12/northern-lights-visible-across-charlotte-area-carolinas-see-pictures-here/'],
  ],
  related: ['northern-lights-usa', 'northern-lights-virginia', 'northern-lights-tennessee'],
};
