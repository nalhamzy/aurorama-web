// Target: "aurora webcam" and "northern lights live camera" (Keyword Planner worldwide 1K–10K each; KP pull 2026-12-10).
// SERP 2026-12-10: SpaceWeatherLive's webcam list, Space.com and travel listicles, single-cam pages (explore.org).
// None says which cameras are in the dark right now or whether the sky there is worth watching tonight.
// Ours: official research and park cameras only, each checked on 2026-12-10 (page 200 and a fresh image or a live
// stream that day), with the sun's height at each camera computed every build, its dark season computed from the
// sun, and tonight's verdict for the nearest city in our data.
import { sunAltitude } from '../model.mjs';
import { km } from '../geo.mjs';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const NEAR_KM = 130; // only borrow a city's verdict when the camera is this close to it

// [name, operator, place, lat, lon, url, update, kind]
const CAMS = [
  ['Poker Flat, Toolik Lake and Gakona all-sky cameras', 'Geophysical Institute, University of Alaska Fairbanks', 'Poker Flat Research Range, north of Fairbanks, Alaska', 65.12, -147.43, 'https://allsky.gi.alaska.edu/', 'Near-real-time stills; three Alaska sites', 'all-sky'],
  ['AuroraMAX', 'University of Calgary with the Canadian Space Agency, Astronomy North and the City of Yellowknife', 'Yellowknife, Northwest Territories, Canada', 62.45, -114.37, 'https://auroramax.com/', 'Turns on at sunset, August to May', 'all-sky'],
  ['Northern Lights Cam', 'explore.org with the Churchill Northern Studies Centre', 'Churchill, Manitoba, Canada', 58.73, -93.82, 'https://explore.org/livecams/aurora-borealis-northern-lights/northern-lights-cam', 'Live video, year-round', 'video'],
  ['Kiruna all-sky camera', 'Swedish Institute of Space Physics (IRF)', 'Kiruna, Sweden', 67.84, 20.41, 'https://www.irf.se/en/forskning/kago/firmamentkamera/', 'One image a minute', 'all-sky'],
  ['Abisko aurora webcams', 'Lights Over Lapland (also shown by STF Abisko Turiststation)', 'Abisko National Park, Sweden', 68.35, 18.82, 'https://lightsoverlapland.com/aurora-webcam', 'Live video streams', 'video'],
  ['Skibotn all-sky camera (ASC01)', 'Tromsø Geophysical Observatory, UiT The Arctic University of Norway', 'Skibotn Observatory, southeast of Tromsø, Norway', 69.35, 20.36, 'https://fox.phys.uit.no/ASC/ASC01.html', 'Every minute when the sun is 2° below the horizon', 'all-sky'],
  ['Kjell Henriksen Observatory all-sky camera', 'University Centre in Svalbard (UNIS)', 'Adventdalen, near Longyearbyen, Svalbard', 78.15, 16.04, 'http://kho.unis.no/data/SonyA7s.html', 'Every minute in the dark; keogram every 15 min', 'all-sky'],
  ['Sodankylä all-sky camera (SKY-i)', 'Sodankylä Geophysical Observatory, University of Oulu', 'Sodankylä, Finnish Lapland', 67.37, 26.63, 'https://www.sgo.fi/Data/RealTime/allsky.php', 'Once a minute', 'all-sky'],
  ['Kilpisjärvi and Kevo all-sky cameras', 'Finnish Meteorological Institute (FMI)', 'Kilpisjärvi and Kevo, Finnish Lapland', 69.05, 20.79, 'https://space.fmi.fi/image/realtime/SSA/RAF_SSA/raf_allskyimages.php', 'Night-time, in the dark season', 'all-sky'],
].map(([name, op, place, lat, lon, url, update, kind]) => ({ name, op, place, lat, lon, url, update, kind, season: darkSeason(lat, lon) }));

// Hours with the sun more than 12° down on the 15th of each month (same method as the city pages), turned into a
// month range such as "Aug–Apr". A camera at these latitudes sees nothing outside it.
function darkSeason(lat, lon) {
  const dark = [];
  for (let m = 0; m < 12; m++) {
    const day = Date.UTC(2027, m, 15) - Math.round(lon / 15) * 3600e3;
    let h = 0;
    for (let q = 0; q < 96; q++) if (sunAltitude(day + q * 15 * 60e3, lat, lon) < -12) h += 0.25;
    dark.push(h > 0);
  }
  if (dark.every(Boolean)) return 'All year';
  const first = dark.findIndex((d, i) => d && !dark[(i + 11) % 12]);
  let last = first;
  while (dark[(last + 1) % 12]) last = (last + 1) % 12;
  return `${MONTHS[first]}–${MONTHS[last]}`;
}

function skyNow(alt) {
  if (alt < -12) return ['Dark now', 'go'];
  if (alt < -0.833) return ['Twilight', 'maybe'];
  return ['Daylight', 'no'];
}

export default {
  slug: 'aurora-webcams',
  kind: 'live',
  published: '2026-12-10',
  nav: 'Aurora webcams',
  dek: 'Official all-sky and live aurora cameras from Alaska to Svalbard, which ones are dark right now, and tonight’s verdict near each.',
  title: 'Aurora Webcams: Live Northern Lights Cameras',
  description: 'Official aurora webcams and all-sky cameras in Alaska, Canada, Norway, Sweden and Finland: which are in the dark now and tonight’s verdict near each one.',
  h1: 'Aurora webcams: live northern lights cameras',
  lede: 'An aurora webcam lets you watch the northern lights live from Alaska, Canada or Lapland without going outside. The best ones are run by universities and research institutes, which point all-sky cameras straight up to record the whole sky every minute. Below are the official cameras that were working when we checked them, which of them are in the dark right now, and how good tonight looks near each one, updated every hour.',
  live: (k) => {
    const rows = CAMS.map((cam) => {
      const near = k.cities.map((c) => ({ c, d: km(cam, c) })).sort((a, b) => a.d - b.d)[0];
      const city = near && near.d <= NEAR_KM ? near.c : null;
      const v = city ? (k.results.get(city.slug)?.tonight.verdict ?? 'no') : null;
      const [sky, cls] = skyNow(sunAltitude(k.now, cam.lat, cam.lon));
      return { cam, city, v, sky, cls, dist: near?.d ?? 0 };
    });
    const watch = rows.filter((r) => r.sky === 'Dark now' && r.v && r.v !== 'no');
    const dark = rows.filter((r) => r.sky === 'Dark now');
    const summary = watch.length
      ? `Watch now: ${watch.map((r) => `<a href="${k.esc(r.cam.url)}" rel="noopener">${k.esc(r.cam.name)}</a>`).join(', ')}. ${watch.length > 1 ? 'These cameras are' : 'This camera is'} in the dark and the nearest forecast is on GO or MAYBE tonight.`
      : dark.length
        ? `${dark.length} of these ${rows.length} cameras are in the dark right now, but none of the places near them is on GO or MAYBE tonight, so expect cloud or a quiet sky. Check back after the next hourly update.`
        : `None of these cameras is in the dark right now. Each one starts showing the sky again after sunset at its own site.`;
    const body = rows.map((r) => {
      const verdict = r.city
        ? `<a href="${k.href(r.city.path)}"><span class="pill ${k.VERDICT[r.v].cls} pill-s">${k.VERDICT[r.v].shape} ${k.VERDICT[r.v].word}</span></a><br><span class="small muted">${k.esc(r.city.name)}${r.dist > 15 ? `, ${Math.round(r.dist)} km` : ''}</span>`
        : '<span class="muted small">no city nearby</span>';
      return `<tr><td><a href="${k.esc(r.cam.url)}" rel="noopener"><b>${k.esc(r.cam.name)}</b></a><br><span class="small muted">${k.esc(r.cam.place)}. ${k.esc(r.cam.op)}. ${k.esc(r.cam.update)}.</span></td><td><span class="pill ${r.cls} pill-s">${k.esc(r.sky)}</span></td><td class="num">${k.esc(r.cam.season)}</td><td>${verdict}</td></tr>`;
    }).join('');
    const cities = [...new Map(rows.filter((r) => r.city).map((r) => [r.city.slug, r.city])).values()];
    return `<p class="lead">${summary}</p>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Camera</th><th>Sky there now</th><th class="num">Dark season</th><th>Tonight nearby</th></tr></thead><tbody>${body}</tbody></table></div>
<p class="small muted">“Sky there now” is the sun’s height at each camera, computed at ${k.esc(new Date(k.now).toUTCString().slice(17, 22))} UTC: dark means more than 12° below the horizon. “Dark season” is the months with at least some of that darkness. “Tonight nearby” is our verdict for the nearest city in our data within ${NEAR_KM} km. Each camera was checked on 10 December 2026; links go to the operators’ own pages.</p>
<h2 class="h3">Tonight at the camera towns, hour by hour</h2>${k.cityBoard(cities)}
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: [
    { h: 'How to read an all-sky camera', html: `<p>Most research cameras use a fisheye lens pointed straight up, so the round image is the whole sky from horizon to horizon, with the zenith in the middle. The Swedish Institute of Space Physics, which has run this kind of measurement in Kiruna since 1956, describes its picture exactly that way. Aurora shows as green arcs and bands, sometimes with red or purple edges; the Moon is a bright blob with a glare; streetlights and towns show as a glow at the rim. Science cameras are often oriented to geomagnetic north, and some flip east and west because they look up at the sky rather than down on a map: the UNIS camera on Svalbard, for example, is labelled “North up, West right”. Check the compass on each page before you decide which way an arc lies.</p><p>Many pages also show a <b>keogram</b>: a strip built from one north–south line of every image through the night, so you can see at a glance when the aurora came and went. If the keogram shows green bands in the last hour, the sky is active.</p>` },
    { h: 'Why a camera can show nothing', html: `<ul><li><b>Daylight.</b> No camera can see aurora in a bright sky. In summer, places above about 60° north never get properly dark, and the far north has the midnight sun, so most of these cameras go blank or switch off from roughly late April to August (see the “Dark season” column). The Kp index can still be high on those nights; nobody on the ground sees it.</li><li><b>Clouds.</b> A grey, featureless image usually means overcast. Aurora is around 100 km up or higher, far above any cloud.</li><li><b>Snow, frost and moonlight.</b> Domes can ice over, and a bright Moon washes out faint aurora.</li><li><b>Off for the season or the night.</b> AuroraMAX runs from August to May and switches on at sunset in Yellowknife; FMI runs its cameras only at night in the dark season; Tromsø’s camera updates only once the sun is 2° below the horizon.</li></ul>` },
    { h: 'Which camera to watch, and when', html: `<p>Follow the dark around the globe. In the European evening, Lapland and Svalbard are dark first; a few hours later Yellowknife and Churchill; and the Alaska cameras are dark into the European morning. The table above does this for you: it marks which cameras are in the dark now and whether the nearest forecast is GO or MAYBE.</p><p>For pictures you can share, the live video streams (Churchill and Abisko) are the most watchable; for knowing whether the aurora is really overhead, the research all-sky cameras are the most reliable, because they image the whole sky at a steady exposure. The University of Calgary’s <a href="https://aurorax.space/realtimeViewer" rel="noopener">AuroraX real-time viewer</a> shows several Canadian science camera networks, AuroraMAX among them, in one viewer next to live NOAA space-weather data. To see where the oval is right now, use our <a href="/guides/aurora-map/">live aurora map</a> and the <a href="/kp-index/">Kp index</a>.</p>` },
    { h: 'From webcam to the real thing', html: `<p>A webcam is a good way to learn what the aurora does, and a useful check before you go out: if a camera 100 km from you shows a bright arc under a clear sky, it is worth stepping outside. But a camera at 65° north tells you little about the sky at 50° north. For your own spot, use <a href="/check/">check your spot</a>, or the <a href="/app/">Aurorama app</a>, which sends one alert when your location turns GO. If the webcams have convinced you to go, the trip guides for <a href="/trips/fairbanks/">Fairbanks</a>, <a href="/trips/yellowknife/">Yellowknife</a>, <a href="/trips/abisko/">Abisko</a> and <a href="/trips/tromso/">Tromsø</a> cover where to stay and when.</p>` },
  ],
  faq: [
    ['Is there a live webcam of the northern lights?', 'Yes. Churchill in Canada (explore.org) and Abisko in Sweden (Lights Over Lapland) stream live video, and research institutes in Alaska, Canada, Norway, Sweden, Finland and Svalbard publish all-sky images every minute or so. They only show aurora when it is dark and clear at the camera.'],
    ['Why is the aurora webcam black or grey?', 'A black image usually means night with no aurora or a camera that is off; grey or white usually means cloud, fog, snow on the dome or daylight. Cameras at these latitudes also see nothing in the summer months, when the sky never gets dark.'],
    ['What is an all-sky camera?', 'A camera with a fisheye lens pointed straight up, recording the whole sky from horizon to horizon in one round image, usually once a minute. Research institutes use them to track the aurora; they also make good live checks for aurora watchers.'],
    ['When should I watch an aurora webcam?', 'When it is dark at the camera, not where you are. Lapland and Svalbard are dark first in European evenings, then Canada, then Alaska. The table at the top of this page shows which cameras are in the dark right now.'],
    ['Can I see the aurora on a webcam when it is daytime there?', 'No. Aurora is far fainter than the daytime sky. Even during a strong storm, a camera in daylight or bright twilight shows nothing.'],
  ],
  sources: [
    ['Geophysical Institute, University of Alaska Fairbanks: all-sky cameras', 'https://allsky.gi.alaska.edu/info'],
    ['University of Calgary: AuroraMAX', 'https://ucalgary.ca/aurora/projects/auroramax'],
    ['Swedish Institute of Space Physics: Kiruna all-sky camera', 'https://www.irf.se/en/forskning/kago/firmamentkamera/'],
    ['Polar Bears International: Northern Lights Cam, Churchill', 'https://polarbearsinternational.org/northern-lights-live-cam'],
    ['University of Calgary: AuroraX real-time viewer', 'https://data.phys.ucalgary.ca/news/posts/2026-04-08-aurorax-realtime-viewer.html'],
  ],
  related: ['aurora-map', 'geomagnetic-storm-today', 'northern-lights-naked-eye-vs-camera'],
};
