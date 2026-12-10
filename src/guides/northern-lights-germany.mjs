// Target: "northern lights germany" (Keyword Planner worldwide 1K–10K, low competition), pulled 2026-12-10.
// SERP 2026-12-10: The Local, Euronews storm-night pieces, TUI / Travelbook / Check24 travel blogs, a Rick Steves
// forum thread. They say "the north is best" but none gives a Kp per place, names the star parks, or explains why
// German sightings are so often red. Ours: live verdict for Berlin, computed Kp for coast, islands and star parks.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const DE = (c) => c.country === 'Germany';
const kpAt = (lat, lon) => kpNeededFor(Math.abs(geomagneticLatitude(lat, lon)));

// Viewing spots, north to south. [key, name, lat, lon, note]
const SPOTS = [
  ['sylt', 'Ellenbogen, List on Sylt', 55.05, 8.42, 'Germany’s northernmost land, with open sea to the north.'],
  ['pellworm', 'Pellworm, North Frisian Islands', 54.52, 8.65, 'Recognised “star island” (Dark Sky Community) since 2021.'],
  ['arkona', 'Kap Arkona, Rügen', 54.68, 13.43, 'Northern tip of Rügen; open Baltic to the north.'],
  ['spiekeroog', 'Spiekeroog, East Frisian Islands', 53.77, 7.7, 'Dark Sky Community since 2021.'],
  ['nossentin', 'Nossentiner/Schwinzer Heide, Mecklenburg', 53.62, 12.3, 'DarkSky-certified star park since 2026, with nine stargazing sites.'],
  ['havelland', 'Sternenpark Westhavelland, Brandenburg', 52.73, 12.23, 'Germany’s first star park (2014), about 70 km west of Berlin.'],
  ['eifel', 'Eifel National Park, North Rhine-Westphalia', 50.58, 6.43, 'Dark Sky Park with an observatory at Vogelsang.'],
  ['rhoen', 'Rhön Biosphere Reserve (Hesse, Bavaria, Thuringia)', 50.45, 9.95, 'Star reserve on the three-state border.'],
  ['winklmoos', 'Winklmoosalm, Chiemgau Alps, Bavaria', 47.67, 12.62, 'Alpine Dark Sky Park; far south for the aurora.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpAt(lat, lon) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
// Cities not in the data set, worked out with the same model.
const HAMBURG = kpAt(53.55, 9.99);
const MUNICH = kpAt(48.14, 11.58);
const berlin = (k) => k.by((c) => c.slug === 'berlin-germany')[0]?.kpNeeded ?? kpOf('havelland');
const kpTxt = (k, kp) => (kp > 9 ? 'beyond 9' : k.fmtKp(kp));

export default {
  slug: 'northern-lights-germany',
  published: '2026-12-10',
  nav: 'Northern lights in Germany',
  dek: 'Tonight’s verdict for Berlin, the Kp each German coast, island and star park needs, and why it is so often red.',
  title: 'Northern Lights Germany: Tonight’s Forecast & Best Spots',
  description: 'Can you see the northern lights in Germany tonight? Live verdict for Berlin and the Kp each spot needs, from Sylt and Rügen to the star parks.',
  h1: 'Northern lights in Germany: tonight and where to look',
  lede: 'Can you see the northern lights in Germany? Yes, during geomagnetic storms, and far more often on the North Sea and Baltic coasts than in Bavaria. Germans call it Polarlicht or Nordlicht, and from here it usually shows low in the north and often red rather than green. Below is tonight’s answer for Berlin, updated every hour from NOAA data and the cloud forecast, and the Kp each German viewing spot needs.',
  cities: DE,
  live: (k) => {
    const list = k.by(DE).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} German spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even Sylt, the easiest place in Germany, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not a German aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${kpTxt(k, s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Germany’s best viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon. "Beyond 9" means only an extreme storm at the very top of the scale reaches it. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How often can you see it from Germany?', html: `<p>By our model the Kp index (0 to 9) must reach about <b>${k.fmtKp(kpOf('sylt'))} on Sylt</b>, <b>${k.fmtKp(kpOf('arkona'))} on Pellworm and Rügen</b>, <b>${k.fmtKp(HAMBURG)} in Hamburg, on the East Frisian Islands and in the Mecklenburg lakes</b>, <b>${k.fmtKp(berlin(k))} in <a href="/northern-lights/berlin-germany/">Berlin</a></b>, <b>${k.fmtKp(kpOf('eifel'))} in the Eifel and the Rhön</b>, and in <b>Munich and the Alps ${kpTxt(k, MUNICH)}</b>.</p><p>NOAA’s storm scale says how often that happens. A Kp 7 storm (G3) comes about 200 times in an 11-year solar cycle, on about 130 days; Kp 8 (G4) about 100 times, on about 60 days; Kp 9 (G5) about 4 times. So the north coast gets a chance several times a year near solar maximum, Berlin a few times, and Bavaria only in the rare extreme storms. The Max Planck Society puts it simply: on the North Sea you are lucky more often than in Bavaria. Watch the <a href="/kp-index/">live Kp index</a> for the next storm.</p>` },
    { h: 'Why German aurora is so often red', html: `<p>From Germany you usually see only the top of the display, which hangs over Scandinavia and the North Sea. That top is high in the atmosphere, above about 300 km, where oxygen is thin and glows red instead of green, as the Max Planck Society explains. So a German aurora often starts as a red or pink glow low in the north, with green only appearing when the storm is strong enough to bring the oval closer.</p><p>Recent storms show the pattern. On 10–11 May 2024 a G5 storm, the top of the scale, put green and red aurora over much of Germany. On 10–11 October 2024 a G4 storm gave red and violet skies; the German Aerospace Center (DLR) photographed red and green aurora looking north from Neustrelitz in Mecklenburg. In January 2026 a strong storm brought deep red aurora again.</p>` },
    { h: 'Where to watch: coasts, islands and star parks', html: `<ul><li><b>Sylt and the North Frisian coast:</b> the Ellenbogen near List is Germany’s northernmost land, with nothing but sea to the north. <b>Pellworm</b>, a recognised Dark Sky Community since 2021, has stargazer benches at the Hörn bathing spot and the Kaydeich.</li><li><b>Rügen and the Baltic coast:</b> Kap Arkona at the northern tip of Rügen, and north-facing beaches near Kiel, Rostock and on Fischland-Darß, give an open Baltic horizon.</li><li><b>East Frisian Islands:</b> Spiekeroog has been a Dark Sky Community since 2021, and the islands’ beaches face the open North Sea.</li><li><b>Nossentiner/Schwinzer Heide, Mecklenburg:</b> a newly certified DarkSky star park (the regional tourism board dates it to February 2026), with nine stargazing sites with loungers and boards.</li><li><b>Sternenpark Westhavelland, Brandenburg:</b> recognised as Germany’s first star park on 8 February 2014, about 1,380 km² and the darkest option for Berliners. The sparsely populated northern half is darkest.</li><li><b>Eifel, Rhön and Winklmoosalm:</b> superb dark skies, but far south, so they need a severe or extreme storm.</li></ul><p>Face north with nothing tall in the way. Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'From Berlin, Hamburg and Munich', html: `<p>Inside a city only the brightest storms show, and mostly on camera. Berlin needs about Kp ${k.fmtKp(berlin(k))} and Hamburg about Kp ${k.fmtKp(HAMBURG)}; for both, a short drive to darker country with a clear northern view helps more than anything else: Westhavelland from Berlin, the Elbe marshes or the Baltic coast from Hamburg. Munich needs ${MUNICH > 9 ? 'a storm beyond the top of the Kp scale by our model, which in practice means an extreme storm such as May 2024' : `about Kp ${k.fmtKp(MUNICH)}`}. When a storm is on, point a phone north on night mode and check the photo: it often shows red that the eye reads as faint grey. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure.</p>` },
    { h: 'Best time and season', html: `<p>Look from late August to April, between about 10 pm and 2 am, though in a storm it can appear any time it is dark. In June and July the far north of Germany never gets fully dark, which hides all but the brightest displays. The nights around new moon are best, and clouds are the biggest obstacle: each verdict above checks the local cloud forecast. The <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. For a near-certain sighting, the aurora oval sits over northern Norway on most clear winter nights; see our <a href="/trips/tromso/">Tromsø trip guide</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Germany?', `Yes, during geomagnetic storms. By our model Sylt needs about Kp ${k.fmtKp(kpOf('sylt'))}, Hamburg about Kp ${k.fmtKp(HAMBURG)}, Berlin about Kp ${k.fmtKp(berlin(k))} and the Eifel about Kp ${k.fmtKp(kpOf('eifel'))}. Munich and the Alps need an extreme storm. On quiet nights it is not visible from Germany.`],
    ['Will the northern lights be visible in Germany tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdict for Berlin checks NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in Germany to see the northern lights?', 'The far north: Sylt and the North Frisian Islands, then Rügen and the Baltic coast. Pellworm and Spiekeroog are recognised dark-sky islands, and the Nossentiner/Schwinzer Heide and Westhavelland star parks are the darkest inland options in the north.'],
    ['Why are the northern lights red in Germany?', 'From Germany you usually see the top of the aurora, more than about 300 km up, where thin oxygen glows red instead of green. Green appears only when a stronger storm brings the display closer.'],
    ['Which direction should I look?', 'North. Away from the biggest storms the aurora sits low on the northern horizon, so a beach, dike or open field with nothing tall to the north is best.'],
  ],
  sources: [
    ['NOAA SWPC: space weather scales (storm frequency)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
    ['Max Planck Society: Polarlichter in Süddeutschland', 'https://www.mpg.de/21927472/polarlichter-in-sueddeutschland'],
    ['DLR: the aurora, a spectacular display in polar skies', 'https://www.dlr.de/en/research-and-transfer/featured-topics/space-weather/the-aurora-a-spectacular-display-in-polar-skies'],
    ['Sternenpark Westhavelland', 'https://www.sternenpark-westhavelland.de/'],
    ['Pellworm: Sterneninsel', 'https://www.pellworm.de/sterneninsel'],
  ],
  related: ['northern-lights-norway', 'geomagnetic-storm-today', 'aurora-map'],
};
