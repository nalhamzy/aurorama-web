// Target: "northern lights tennessee" (Keyword Planner, United States, 100–1K; measured 2026-12-12 by the main
// session). Live-data page, so allowed below 1K. Chosen 2026-12-12 (10x batch, round 2): Tennessee has its own facts
// (Pickett-Pogue Dark Sky Park, Obed Wild & Scenic River, Vanderbilt's Dyer Observatory all-sky camera, sourced
// sightings in May 2024, October 2024 and November 2025).
// SERP: storm-night galleries and explainers (WSMV, Tennessean, WATE). None gives a Kp per place or names the state's
// two certified dark sky places as the places to go.
import { makeSpots, stateLive, kpTxt } from '../state-guide.mjs';

const TN = (c) => c.region === 'Tennessee' && c.country === 'United States';
const SPOTS = makeSpots([
  ['clarksville', 'Clarksville area', 36.53, -87.36, 'Reader photos came from here in May 2024 (WSMV).'],
  ['pickett', 'Pickett CCC Memorial State Park and Pogue Creek Canyon', 36.55, -84.80, 'The Pickett-Pogue International Dark Sky Park (Silver tier, 2015), on the Kentucky line.'],
  ['cookeville', 'Cookeville area', 36.16, -85.50, 'Reader photos came from here in May 2024 (WSMV).'],
  ['dyer', 'Dyer Observatory, Nashville', 36.05, -86.80, 'Vanderbilt’s all-sky camera caught the aurora here on 10 October 2024.'],
  ['obed', 'Obed Wild and Scenic River', 36.10, -84.68, 'International Dark Sky Park (2017), National Park Service.'],
]);
const kp = (key) => SPOTS.find((s) => s.key === key).kp;
const city = (k, slug, fb) => k.by((c) => c.slug === slug)[0]?.kpNeeded ?? fb;

export default {
  slug: 'northern-lights-tennessee',
  published: '2026-12-12',
  nav: 'Northern lights in Tennessee',
  dek: 'Tonight’s verdict for Nashville, Knoxville and Memphis, the Kp each Tennessee dark-sky park needs, and what the 2024 and 2025 storms showed.',
  title: 'Northern Lights Tennessee: Tonight & Where to Look',
  description: 'Can you see the northern lights in Tennessee? Live verdict for Nashville, Knoxville and Memphis, the Kp Pickett-Pogue and Obed need, and past sightings.',
  h1: 'Northern lights in Tennessee: tonight and where to look',
  lede: 'You can see the northern lights in Tennessee only in extreme geomagnetic storms, a handful of nights per solar cycle, and then mostly as a red or pink glow low in the north that a phone camera shows better than the eye. It happened in May 2024, October 2024 and November 2025. The northern edge of the state needs the smallest storm. Below is tonight’s answer for Tennessee cities, updated every hour, and the Kp each Tennessee viewing spot needs.',
  cities: TN,
  live: (k) => stateLive(k, { state: 'Tennessee', inState: TN, spots: SPOTS }),
  sections: (k) => [
    { h: 'How strong a storm does Tennessee need?', html: `<p>By our model all of Tennessee sits at or past the top of the Kp scale: about ${kp('clarksville').toFixed(1)} around Clarksville, <b>${kp('pickett').toFixed(1)} at Pickett-Pogue</b> on the Kentucky line, ${city(k, 'nashville-tennessee', 9.4).toFixed(1)} in <a href="${k.href('/northern-lights/nashville-tennessee/')}">Nashville</a>, ${city(k, 'knoxville-tennessee', 9.6).toFixed(1)} in <a href="${k.href('/northern-lights/knoxville-tennessee/')}">Knoxville</a> and ${city(k, 'memphis-tennessee', 9.9).toFixed(1)} in <a href="${k.href('/northern-lights/memphis-tennessee/')}">Memphis</a>. Read these as a ranking on a scale that stops at 9: the whole state needs a G4 (severe) storm at the very least and usually a G5 (extreme) one. NOAA’s scale says G4 storms have brought aurora "as low as Alabama and northern California", and counts about 60 G4 days and 4 G5 days in an 11-year cycle.</p>` },
    { h: 'What Tennessee has actually seen', html: `<p><b>10 May 2024 (G5):</b> WSMV in Nashville explained why Tennessee saw the lights and showed viewer photos from Cookeville, McMinnville, Clarksville, Spring Hill, Lebanon, Lawrenceburg and other towns. <b>10 October 2024 (G4):</b> Vanderbilt University’s Dyer Observatory recorded the aurora on its all-sky camera, peaking around 9 pm. <b>11 November 2025 (G4):</b> WSMV reported the lights seen across Middle Tennessee and southern Kentucky that Tuesday night. These came at solar maximum, when big storms bunch up; most years have none.</p>` },
    { h: 'Where to watch: Pickett-Pogue and the Obed', html: `<p>Tennessee has two certified dark sky places on the Cumberland Plateau. <b>Pickett CCC Memorial State Park and Pogue Creek Canyon State Natural Area</b> were certified together in 2015 as the Pickett-Pogue International Dark Sky Park, Silver tier; they sit on the Kentucky line, which also makes them one of the easiest places in the state for the aurora by our model. The <b>Obed Wild and Scenic River</b>, run by the National Park Service, was certified in 2017. Anywhere else, get away from city light and find an open northern horizon: a field or a ridge facing north beats a valley.</p>` },
    { h: 'What it looks like, and how to catch it', html: `<p>From Tennessee you see the top of an aurora centred far to the north: red or pink, low on the northern horizon. A phone on night mode often shows what the eye barely sees (<a href="${k.href('/guides/northern-lights-naked-eye-vs-camera/')}">why</a>). Watch the <a href="${k.href('/guides/kp-index-forecast/')}">Kp forecast</a> when NOAA warns of a CME, then the verdicts above, which add cloud and darkness. The <a href="${k.href('/app/')}">Aurorama app</a> sends one alert when your spot turns GO. More states: <a href="${k.href('/guides/northern-lights-usa/')}">northern lights in the USA</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Tennessee?', 'Yes, but only in extreme geomagnetic storms. It happened on 10 May 2024, 10 October 2024 and 11 November 2025. By our model the whole state needs about Kp 9, the top of the scale, with the northern border needing the least.'],
    ['Where is the best place in Tennessee to see the northern lights?', 'The north of the state, away from city lights: Pickett-Pogue International Dark Sky Park on the Kentucky line, or the Obed Wild and Scenic River, both certified dark sky places on the Cumberland Plateau.'],
    ['Can you see the northern lights in Nashville?', `Only in the strongest storms, and better outside the city. Vanderbilt’s Dyer Observatory in south Nashville recorded the aurora on 10 October 2024. By our model Nashville needs about ${kpTxt(k, city(k, 'nashville-tennessee', 9.4))}.`],
    ['Will the northern lights be visible in Tennessee tonight?', 'The tables at the top of this page answer that, updated every hour from NOAA’s aurora model, the Kp forecast and the cloud forecast.'],
  ],
  sources: [
    ['Chattanoogan: Tennessee state park designated International Dark Sky Park (2015)', 'https://www.chattanoogan.com/2015/5/13/300306/Tennessee-State-Park-Designated.aspx'],
    ['NPS: Obed WSR recognized as International Dark Sky Place', 'https://home.nps.gov/obed/learn/news/obed-wsr-recognized-as-international-dark-sky-place.htm'],
    ['NOAA SWPC: space weather scales', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['WSMV: why did Tennessee see the northern lights? (May 2024)', 'https://www.wsmv.com/2024/05/11/explainer-why-did-tennessee-see-northern-lights/'],
    ['Vanderbilt Dyer Observatory: October 10 aurora over Dyer', 'https://dyer.vanderbilt.edu/2024/10/15/october-10-aurora-over-dyer/'],
    ['WSMV: northern lights across Tennessee and Kentucky, November 2025', 'https://www.wsmv.com/2025/11/12/northern-lights-visible-again-wednesday-night-across-tennessee-kentucky-tuesday-night/'],
  ],
  related: ['northern-lights-usa', 'northern-lights-kentucky', 'northern-lights-north-carolina'],
};
