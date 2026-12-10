// Target: "northern lights estonia" (Keyword Planner worldwide 100–1K), pulled 2026-12-10, with "virmalised".
// SERP 2026-12-10: ERR News storm-night items, aurora-app country pages, tour-operator listicles. They name Lahemaa
// and the islands but give one Kp for the whole country, if any. Ours: live verdict for Tallinn, a computed Kp per
// spot from Hiiumaa to Võru, the Estonian Weather Service's sunshine normals and the dark-sky national parks.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const EE = (c) => c.country === 'Estonia';
const kpAt = (lat, lon) => kpNeededFor(Math.abs(geomagneticLatitude(lat, lon)));
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// Viewing spots, roughly north to south. [key, name, lat, lon, note]
const SPOTS = [
  ['kasmu', 'Käsmu peninsula, Lahemaa National Park', 59.6, 25.92, 'Captains’ village on the north coast, open sea to the north.'],
  ['virubog', 'Viru bog, Lahemaa National Park', 59.46, 25.65, 'Boardwalk and an 11 m tower over open bog.'],
  ['narva', 'Narva-Jõesuu', 59.46, 28.04, 'Long beach at the mouth of the Narva, far north-east.'],
  ['tahkuna', 'Tahkuna, Hiiumaa', 59.09, 22.59, 'Northern tip of Hiiumaa, open sea to the north.'],
  ['harilaid', 'Harilaid, Vilsandi National Park (Saaremaa)', 58.48, 21.83, 'Car-free peninsula on Saaremaa’s north-west coast.'],
  ['soomaa', 'Soomaa National Park', 58.43, 25.03, 'Bogs and floodplain, kilometres from any town.'],
  ['toravere', 'Tõravere (Tartu Observatory)', 58.26, 26.47, 'Estonia’s main observatory, south-west of Tartu.'],
  ['voru', 'Võru', 57.83, 27.02, 'Hilly south-east, the far end of the country.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpAt(lat, lon) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const tln = (k) => k.by((c) => c.slug === 'tallinn-estonia')[0];
const tlnKp = (k) => tln(k)?.kpNeeded ?? kpOf('kasmu');
const RIGA = kpAt(56.95, 24.11);
const VILNIUS = kpAt(54.69, 25.28);
const rigaKp = (k) => k.by((c) => c.slug === 'riga-latvia')[0]?.kpNeeded ?? RIGA;
const lightMonths = (k) => {
  const d = tln(k)?.darkByMonth;
  if (!d) return 'May to July';
  const m = d.map((h, i) => (h < 0.5 ? MONTHS[i] : null)).filter(Boolean);
  return m.length > 1 ? `${m[0]} to ${m.at(-1)}` : m[0] ?? 'midsummer';
};

export default {
  slug: 'northern-lights-estonia',
  published: '2026-12-10',
  nav: 'Northern lights in Estonia',
  dek: 'Tonight’s verdict for Tallinn, the Kp each Estonian viewing spot needs, and the dark national parks to head for.',
  title: 'Northern Lights Estonia: Tonight’s Forecast & Best Spots',
  description: 'Can you see the northern lights in Estonia tonight? Live verdict for Tallinn and the Kp each spot needs, from Lahemaa and Hiiumaa to Soomaa and Võru.',
  h1: 'Northern lights in Estonia: tonight and where to look',
  lede: 'Can you see the northern lights in Estonia? Yes, quite often for a country this far south: the north coast needs only an active night, not a big storm. Estonians call them virmalised, and they usually show as a glow or pale rays low over the Gulf of Finland. Below is tonight’s answer for Tallinn, updated every hour from NOAA data and the cloud forecast, and the Kp each Estonian viewing spot needs.',
  cities: EE,
  live: (k) => {
    const list = k.by(EE).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const easiest = SPOTS.reduce((a, b) => (b.kp < a.kp ? b : a));
    const summary = reach.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Estonian spots below, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. Even ${k.esc(easiest.name)}, among the easiest spots in Estonia, needs about Kp ${k.fmtKp(easiest.kp)}, so tonight is not an Estonian aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Estonia’s best viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How often can you see it from Estonia?', html: `<p>More often than most people expect. By our model the Kp index (0 to 9) must reach about <b>${k.fmtKp(tlnKp(k))} in <a href="/northern-lights/tallinn-estonia/">Tallinn</a> and on the Lahemaa coast</b>, <b>${k.fmtKp(kpOf('tahkuna'))} at Tahkuna on Hiiumaa</b>, <b>${k.fmtKp(kpOf('harilaid'))} on Saaremaa and in Soomaa</b>, <b>${k.fmtKp(kpOf('toravere'))} around Tartu</b> and <b>${k.fmtKp(kpOf('voru'))} in Võru</b>. Kp ${k.fmtKp(tlnKp(k))} is an active night, not a storm, so the north coast gets chances many times a season. The south needs an active night close to storm level, and a minor storm (Kp 5, G1), which NOAA counts on about 900 days in an 11-year solar cycle, covers the whole country.</p><p>Big storms put it over the whole country. On 18 September 2023, ERR News reported aurora seen from Tallinn’s Kalamaja, from Viimsi, and from villages around Tartu and Elva. The G5 storm of 10–11 May 2024, the strongest in two decades, did the same across northern Europe. Watch the <a href="/kp-index/">live Kp index</a> for the next one.</p>` },
    { h: 'Where to watch: the north coast, the islands and the bogs', html: `<ul><li><b>Lahemaa National Park:</b> founded in 1971, about 50 km east of Tallinn. The peninsulas of Käsmu, Vergi and Juminda face north over the Gulf of Finland, and the Viru bog boardwalk has an 11.4 m observation tower over open bog.</li><li><b>Hiiumaa:</b> the Tahkuna peninsula at the island’s northern tip has open sea to the north and no town nearby.</li><li><b>Saaremaa and Vilsandi National Park:</b> Harilaid, a car-free peninsula on the north-west coast, protected since 1924, and the islands of Vilsandi to the west. Note that the Kiipsaare lighthouse is private and not safe to climb.</li><li><b>Soomaa National Park:</b> bogs and floodplain in Pärnu and Viljandi counties, with observation towers and kilometres of empty land around them. The aurora will be lower here than on the coast.</li><li><b>Narva-Jõesuu:</b> the long beach in the north-east, facing the gulf.</li></ul><p>Face north with nothing tall in the way: a beach, a bog tower or a lake shore. Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'Weather: the islands are sunnier', html: `<p>Cloud is the main obstacle in an Estonian winter. The Estonian Weather Service’s 1991–2020 normals give the whole country only about 21 hours of sunshine in December, with Kuusiku in central Estonia at 15 and Vilsandi, Tartu-Tõravere and Pärnu at 24. Over a whole year Vilsandi, off Saaremaa, is the sunniest station in the country (2,066 hours) and Kuusiku the least sunny (1,659). Sunshine is not the same as clear nights, but it points the same way: on a storm night, compare the islands, the north coast and inland before you drive. Each verdict above checks the local cloud forecast.</p>` },
    { h: 'Season, time of night and photos', html: `<p>Look from late August to April. By our sky calculation for Tallinn the sun never gets 12° below the horizon in ${lightMonths(k)}, so the white nights hide the aurora then. The best hours are usually 10 pm to 2 am, and active nights are more common around the spring and autumn equinoxes. Most Estonian displays are faint to the eye: point a phone north on night mode and check the photo, which often shows green or red that the eye sees as grey. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure, and the <a href="/app/">Aurorama app</a> sends one alert when your spot turns GO. Helsinki is just across the gulf: see our <a href="/guides/northern-lights-finland/">Finland guide</a>.</p>` },
    { h: 'Latvia and Lithuania', html: `<p>Further south, the odds drop: by our model <a href="/northern-lights/riga-latvia/">Riga</a> needs about Kp ${k.fmtKp(rigaKp(k))} and Vilnius about Kp ${k.fmtKp(VILNIUS)}, so both need a real geomagnetic storm.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Estonia?', `Yes. By our model Tallinn and the north coast need about Kp ${k.fmtKp(tlnKp(k))}, an active night rather than a storm, Saaremaa and Soomaa about Kp ${k.fmtKp(kpOf('harilaid'))}, and Võru in the south-east about Kp ${k.fmtKp(kpOf('voru'))}.`],
    ['Will the northern lights be visible in Estonia tonight?', 'The tables at the top of this page answer that, updated every hour: the live verdict for Tallinn checks NOAA’s aurora model and the cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['Where is the best place in Estonia to see the northern lights?', 'The north coast and the islands, away from towns: the peninsulas of Lahemaa National Park, Tahkuna on Hiiumaa, and Harilaid in Vilsandi National Park on Saaremaa. Soomaa is very dark but further south, so it needs a little more activity.'],
    ['What is the Estonian word for northern lights?', 'Virmalised. You will see it in Estonian news and aurora-alert groups.'],
    ['Which direction should I look?', 'North. From Estonia the aurora usually sits low over the northern horizon, so a north-facing beach or an observation tower with an open view is best.'],
  ],
  sources: [
    ['Estonian Weather Service: sunshine duration normals 1991–2020', 'https://www.ilmateenistus.ee/kliima/kliimanormid/paikesepaiste/?lang=en'],
    ['RMK: Lahemaa National Park', 'https://rmk.ee/en/category/exploring-nature/where-to-go/national-parks/lahemaa-national-park/'],
    ['RMK: Vilsandi National Park', 'https://rmk.ee/en/category/exploring-nature/where-to-go/national-parks/vilsandi-national-park/'],
    ['ERR News: northern lights seen over Estonia, 18 September 2023', 'https://news.err.ee/1609104776/northern-lights-seen-over-estonia-monday-night'],
    ['NOAA SWPC: space weather scales (storm frequency)', 'https://www.spaceweather.gov/noaa-scales-explanation'],
  ],
  related: ['northern-lights-finland', 'northern-lights-sweden', 'geomagnetic-storm-today'],
};
