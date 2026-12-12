// Target: "northern lights new mexico" (Keyword Planner, United States, 100–1K; measured 2026-12-12 by the main
// session). Live-data page (verdicts + Kp per dark-sky place), so allowed below 1K. Chosen 2026-12-12 (10x batch,
// round 2) because the state has its own facts: eight DarkSky-certified places (New Mexico Tourism) and sourced
// sightings in May 2024, October 2024 and November 2025.
// SERP: storm-night news galleries (KOB, Albuquerque Journal, KRQE). None gives a Kp per place or says that the
// north-east corner (Clayton, Capulin) needs a smaller storm than Albuquerque or the Gila.
import { makeSpots, stateLive, kpTxt } from '../state-guide.mjs';

const NM = (c) => c.region === 'New Mexico' && c.country === 'United States';
const SPOTS = makeSpots([
  ['clayton', 'Clayton Lake State Park', 36.58, -103.30, 'New Mexico’s first International Dark Sky Park (2010), far north-east.'],
  ['capulin', 'Capulin Volcano National Monument', 36.78, -103.97, 'Dark Sky Park in the north-east; check night access with the NPS.'],
  ['taos', 'Taos area', 36.41, -105.57, 'Photos came from here on 11 November 2025 (KOB).'],
  ['fortunion', 'Fort Union National Monument', 35.91, -105.01, 'Dark Sky Park (2019) near Las Vegas, NM.'],
  ['valles', 'Valles Caldera National Preserve', 35.90, -106.53, 'Dark Sky Park (2021) in the Jemez Mountains; aurora photographed here in November 2025.'],
  ['chaco', 'Chaco Culture National Historical Park', 36.06, -107.96, 'Dark Sky Park (2013) in the north-west.'],
  ['laluz', 'Sandia foothills, Albuquerque (La Luz Trail)', 35.20, -106.48, 'The October 2024 red glow was photographed from here.'],
  ['elmorro', 'El Morro National Monument', 35.04, -108.35, 'Dark Sky Park (2019) in the west.'],
  ['cosmic', 'Cosmic Campground, Gila National Forest', 33.48, -108.92, 'The first International Dark Sky Sanctuary in the Northern Hemisphere.'],
]);
const kp = (key) => SPOTS.find((s) => s.key === key).kp;
const abq = (k) => k.by((c) => c.slug === 'albuquerque-new-mexico')[0]?.kpNeeded ?? kp('laluz');

export default {
  slug: 'northern-lights-new-mexico',
  published: '2026-12-12',
  nav: 'Northern lights in New Mexico',
  dek: 'Tonight’s verdict for Albuquerque, the Kp each of New Mexico’s dark-sky parks needs, and what the 2024 and 2025 storms showed.',
  title: 'Northern Lights New Mexico: Tonight & Dark Sky Parks',
  description: 'Can you see the northern lights in New Mexico? Live verdict for Albuquerque, the Kp each dark sky park needs, Clayton Lake to the Gila, past sightings.',
  h1: 'Northern lights in New Mexico: tonight and where to look',
  lede: 'You can see the northern lights in New Mexico only in extreme geomagnetic storms, and then as a red glow low in the north that a phone camera shows better than the eye. It happened in May 2024, October 2024 and November 2025. The state’s great advantage is darkness: it has eight certified dark sky places. The north-east corner needs the smallest storm. Below is tonight’s answer for Albuquerque, updated every hour, and the Kp each New Mexico dark-sky place needs.',
  cities: NM,
  live: (k) => stateLive(k, { state: 'New Mexico', inState: NM, spots: SPOTS }),
  sections: (k) => [
    { h: 'How strong a storm does New Mexico need?', html: `<p>By our model every part of New Mexico sits past the top of the Kp scale: about <b>${kp('clayton').toFixed(1)} at Clayton Lake</b> and ${kp('capulin').toFixed(1)} at Capulin Volcano in the north-east, ${abq(k).toFixed(1)} in <a href="${k.href('/northern-lights/albuquerque-new-mexico/')}">Albuquerque</a> and <b>${kp('cosmic').toFixed(1)} at the Cosmic Campground</b> in the Gila. Kp stops at 9, so read these as a ranking: all need an extreme storm, and the further south-west, the more extreme. NOAA’s storm scale puts it in words: in a G5 storm, "aurora has been seen as low as Florida and southern Texas", and NOAA counts about 4 G5 days in an 11-year solar cycle. G4 storms (about 60 days a cycle) reached New Mexico too, in October 2024 and November 2025.</p>` },
    { h: 'What New Mexico has actually seen', html: `<p><b>10 May 2024 (G5):</b> the Albuquerque Journal’s photo gallery noted the lights could be seen as far south as New Mexico. <b>10 October 2024 (G4):</b> the Rio Rancho Observer reported a red glow across the state that Thursday night, photographed from the La Luz Trail in the Sandia foothills above Albuquerque. <b>11 November 2025 (G4):</b> KOB published reader photos from Santa Fe, Taos, Valles Caldera, Shiprock, Las Vegas, Alamogordo and more. Three nights in 18 months is unusual: big storms bunch up near solar maximum, which NASA and NOAA said arrived in 2024. Most years bring none.</p>` },
    { h: 'Where to watch: the dark sky places', html: `<p>New Mexico Tourism lists eight certified places: <b>Clayton Lake State Park</b> (the state’s first, 2010), <b>Capulin Volcano</b>, <b>Fort Union</b> and <b>El Morro</b> national monuments (2019), <b>Chaco Culture</b> National Historical Park (2013), <b>Valles Caldera</b> National Preserve (2021), <b>Salinas Pueblo Missions</b>, and the <b>Cosmic Campground</b> in the Gila, the first International Dark Sky Sanctuary in the Northern Hemisphere. For the aurora, pick the north and a clear view to the northern horizon: Clayton Lake and Capulin need the smallest storm by our model. Check each site’s hours and night access before you go.</p>` },
    { h: 'What it looks like, and how to catch it', html: `<p>From this far south you see only the top of an aurora centred over Canada: the red oxygen glow high in the atmosphere, low in the north, sometimes with faint pillars. To the eye it is often a grey or faintly pink haze; a phone on night mode for a few seconds shows the colour (<a href="${k.href('/guides/northern-lights-naked-eye-vs-camera/')}">why</a>). NOAA issues storm watches one to three days ahead at best; the <a href="${k.href('/guides/kp-index-forecast/')}">Kp forecast</a> shows the next three days, and the <a href="${k.href('/app/')}">Aurorama app</a> alerts you when your spot turns GO. More states: <a href="${k.href('/guides/northern-lights-usa/')}">northern lights in the USA</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in New Mexico?', `Yes, but only in extreme geomagnetic storms. By our model all of New Mexico is past the top of the Kp scale, from about ${kp('clayton').toFixed(1)} at Clayton Lake to ${kp('cosmic').toFixed(1)} in the Gila. It happened on 10 May 2024, 10 October 2024 and 11 November 2025.`],
    ['Where is the best place in New Mexico to see the northern lights?', 'The north-east: Clayton Lake State Park and Capulin Volcano are certified dark sky places that need the smallest storm in the state by our model. Valles Caldera and Taos also produced photos in November 2025.'],
    ['Can you see the northern lights in Albuquerque?', `Only in the most extreme storms, and best from a dark spot with a view north. In October 2024 a red glow was photographed from the La Luz Trail above the city. By our model Albuquerque needs about ${kpTxt(k, abq(k))} on a scale that stops at 9.`],
    ['Will the northern lights be visible in New Mexico tonight?', 'The tables at the top of this page answer that, updated every hour from NOAA’s aurora model, the Kp forecast and the cloud forecast.'],
  ],
  sources: [
    ['New Mexico Tourism: dark skies (the eight certified places)', 'https://www.newmexico.org/darkskies/'],
    ['NOAA SWPC: space weather scales (G4/G5 aurora, storm days)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['Albuquerque Journal: aurora borealis from New Mexico, May 2024', 'https://www.abqjournal.com/multimedia/aurora-borealis-from-new-mexico-and-beyond-may-2024-and-april-2024/389112'],
    ['Rio Rancho Observer: northern lights visible in New Mexico, October 2024', 'https://www.rrobserver.com/news/northern-lights-visible-in-new-mexico/266059'],
    ['KOB 4: northern lights seen across New Mexico, November 2025', 'https://www.kob.com/news/top-news/photos-northern-lights-seen-all-across-new-mexico/'],
    ['NASA: the Sun has reached its solar maximum period (2024)', 'https://science.nasa.gov/science-research/heliophysics/nasa-noaa-sun-reaches-maximum-phase-in-11-year-solar-cycle/'],
  ],
  related: ['northern-lights-usa', 'northern-lights-texas', 'northern-lights-colorado'],
};
