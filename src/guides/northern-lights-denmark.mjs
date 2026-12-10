// Target: "northern lights denmark" (Keyword Planner worldwide 1K–10K), pulled 2026-12-10.
// SERP 2026-12-10: Outlook Traveller listicle, rove.me, Thrillophilia, The Copenhagen Post storm-night items, the
// Tycho Brahe Planetarium article. They list Skagen and Thy but give no Kp per place, miss most of the certified
// Dark Sky Parks, and lump the Faroe Islands in without saying how different they are. Ours: live verdicts for
// Copenhagen and Tórshavn and a computed Kp from Skagen to Møn.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const DK = (c) => c.country === 'Denmark' || c.country === 'Faroe Islands';
const kpAt = (lat, lon) => kpNeededFor(Math.abs(geomagneticLatitude(lat, lon)));

// Viewing spots in Denmark proper, north to south. [key, name, lat, lon, note]
const SPOTS = [
  ['grenen', 'Grenen, Skagen', 57.74, 10.65, 'Denmark’s northernmost point, with sea on three sides.'],
  ['bulbjerg', 'Bulbjerg, Thy coast', 57.15, 9.03, 'Certified Dark Sky Park on a North Sea cliff.'],
  ['thy', 'Thy National Park', 56.95, 8.4, 'Dunes and heath along the North Sea, far from any city.'],
  ['anholt', 'Anholt, Kattegat', 56.71, 11.55, 'Island Dark Sky Park in the middle of the Kattegat.'],
  ['mando', 'Mandø, Wadden Sea', 55.28, 8.56, 'Tidal island and certified Dark Sky Park.'],
  ['hammeren', 'Hammeren, Bornholm', 55.29, 14.77, 'Rocky northern tip of Bornholm, open sea to the north.'],
  ['mon', 'Møn and Nyord', 54.97, 12.55, 'The first Dark Sky Park in the Nordic region.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpAt(lat, lon) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const AALBORG = kpAt(57.05, 9.92);
const AARHUS = kpAt(56.16, 10.2);
const ODENSE = kpAt(55.4, 10.39);
const cityKp = (k, slug, fallback) => k.by((c) => c.slug === slug)[0]?.kpNeeded ?? fallback;
const cph = (k) => cityKp(k, 'copenhagen-denmark', kpOf('hammeren'));
const tor = (k) => cityKp(k, 'torshavn-faroe-islands', 0);

export default {
  slug: 'northern-lights-denmark',
  published: '2026-12-10',
  nav: 'Northern lights in Denmark',
  dek: 'Tonight’s verdict for Copenhagen and Tórshavn, the Kp each Danish viewing spot needs, and the Dark Sky Parks.',
  title: 'Northern Lights Denmark: Tonight’s Forecast & Best Spots',
  description: 'Can you see the northern lights in Denmark tonight? Live verdicts for Copenhagen and Tórshavn and the Kp each spot needs, from Skagen to Møn.',
  h1: 'Northern lights in Denmark: tonight and where to look',
  lede: 'Can you see the northern lights in Denmark? Yes, a few times a year, during geomagnetic storms, and most easily from the north of Jutland. The Danes call it nordlys, and from Denmark it usually shows as a faint glow low in the north. Below is tonight’s answer for Copenhagen and for Tórshavn in the Faroe Islands, updated every hour from NOAA data and the cloud forecast, and the Kp each Danish viewing spot needs.',
  cities: DK,
  live: (k) => {
    const list = k.by(DK).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Danish spots below, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even Skagen, the easiest place in Denmark proper, needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so tonight is not a Danish aurora night (the Faroe Islands are another matter: see Tórshavn above).`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Denmark’s best viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How often can you see it from Denmark?', html: `<p>Denmark lies just south of the usual aurora zone, so it needs a storm, but not a huge one. By our model the Kp index (0 to 9) must reach about <b>${k.fmtKp(kpOf('grenen'))} at Skagen</b>, <b>${k.fmtKp(AALBORG)} in Aalborg and Thy</b>, <b>${k.fmtKp(AARHUS)} in Aarhus</b>, <b>${k.fmtKp(ODENSE)} in Odense and on Mandø</b>, <b>${k.fmtKp(cph(k))} in <a href="/northern-lights/copenhagen-denmark/">Copenhagen</a></b> and <b>${k.fmtKp(kpOf('mon'))} on Møn</b>. Kp 5 is a minor storm (G1), which NOAA counts about 1,700 times per 11-year solar cycle, on about 900 days; Kp 6 (G2) about 600 times. So north Jutland gets chances most months near solar maximum, and Copenhagen several times a year.</p><p>The Danish encyclopedia Lex, written with meteorologist Jesper Theilgaard, says aurora can regularly be seen in Denmark, usually as a very faint, diffuse glowing cloud, and that aurora peaks one to three years after sunspot maximum. With the solar maximum reached in 2024, that makes the next few years a good time to look. A strong storm on 19 January 2026 lit the sky over Holte, north of Copenhagen. Watch the <a href="/kp-index/">live Kp index</a> for the next one.</p>` },
    { h: 'Where to watch: north Jutland and the Dark Sky Parks', html: `<p>The Tycho Brahe Planetarium advises the north of the country with a good view of the northern horizon, and north-facing coasts away from towns. Denmark also has four certified Dark Sky Parks, listed by Aarhus University:</p><ul><li><b>Skagen and Grenen:</b> the northernmost tip of Denmark, a sand spit with sea on three sides and the lowest Kp in the country.</li><li><b>Bulbjerg and Thy:</b> Bulbjerg, a cliff on the North Sea coast, is a certified Dark Sky Park; Thy National Park to the west has dunes and heath with almost no light.</li><li><b>Anholt:</b> a small island in the Kattegat, certified as a Dark Sky Park.</li><li><b>Mandø:</b> a tidal island in the Wadden Sea, also a Dark Sky Park.</li><li><b>Møn and Nyord:</b> the first Dark Sky Park in the Nordic region and both a park and a community. VisitDenmark lists viewing places including Møns Klint, Liselund and the Nyord bird tower.</li><li><b>Bornholm:</b> Hammeren, the island’s northern tip, faces open Baltic to the north; a local group works on dark skies there.</li></ul><p>Face north with nothing tall in the way. Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'The Faroe Islands and Greenland', html: `<p>Both belong to the Kingdom of Denmark, and both are a different world for the aurora. <a href="/northern-lights/torshavn-faroe-islands/">Tórshavn</a> needs only about Kp ${k.fmtKp(tor(k))} by our model, so on a clear dark night the aurora is often there even without a storm; the problem in the Faroes is cloud, not activity. Greenland sits right under the oval; see our <a href="/guides/northern-lights-greenland/">Greenland guide</a> for each town.</p>` },
    { h: 'From Copenhagen', html: `<p>Copenhagen needs about Kp ${k.fmtKp(cph(k))}, a moderate storm, but city light hides the faint glow that most Danish displays are. Get out to a dark north-facing coast: the north coast of Zealand around Gilleleje and Hornbæk looks straight out over the Kattegat. Point a phone north on night mode and check the photo, which often shows green or red that the eye sees as grey. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure.</p>` },
    { h: 'Best time and season', html: `<p>Look from late August to April, between about 10 pm and 2 am, though in a storm it can appear any time it is dark. Danish summer nights never get fully dark, so even a storm is hard to see in June and July. The nights around new moon are best, and cloud is the main obstacle: each verdict above checks the local cloud forecast. The <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO. For nights under the oval itself, see our <a href="/trips/tromso/">Tromsø trip guide</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Denmark?', `Yes, during geomagnetic storms. By our model Skagen needs about Kp ${k.fmtKp(kpOf('grenen'))}, Aarhus about Kp ${k.fmtKp(AARHUS)} and Copenhagen about Kp ${k.fmtKp(cph(k))}. In the Faroe Islands, Tórshavn needs only about Kp ${k.fmtKp(tor(k))}.`],
    ['Will the northern lights be visible in Denmark tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdicts for Copenhagen and Tórshavn check NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in Denmark to see the northern lights?', 'The north of Jutland: Skagen and Grenen, then Bulbjerg and Thy National Park on the North Sea coast. Bulbjerg, Anholt, Mandø and Møn with Nyord are certified Dark Sky Parks.'],
    ['Can you see the northern lights in Copenhagen?', `Sometimes. Copenhagen needs about Kp ${k.fmtKp(cph(k))}, and city light hides faint displays, so head to a dark north-facing coast such as north Zealand and use a phone camera to confirm.`],
    ['Which direction should I look?', 'North. From Denmark the aurora usually sits low on the northern horizon, so a beach or cliff facing north over open sea is best.'],
  ],
  sources: [
    ['Tycho Brahe Planetarium: Northern Lights', 'https://www.planetarium.dk/en/articles/polarlys'],
    ['Lex: nordlys og sydlys', 'https://lex.dk/nordlys_og_sydlys'],
    ['Aarhus University: Darker Sky (Danish Dark Sky places)', 'https://space.au.dk/projects/darker-sky'],
    ['VisitDenmark: Dark Sky Møn and Nyord', 'https://www.visitdenmark.com/denmark/plan-your-trip/dark-sky-mon-and-nyord-gdk1102186'],
    ['NOAA SWPC: space weather scales (storm frequency)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
  ],
  related: ['northern-lights-greenland', 'northern-lights-norway', 'northern-lights-sweden'],
};
