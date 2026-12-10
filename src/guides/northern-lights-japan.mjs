// Target: "northern lights japan" (Keyword Planner worldwide 100–1K), pulled 2026-12-10, with "aurora hokkaido".
// SERP 2026-12-10: Japan Times and travel-blog news items on the December 2023 Hokkaido sighting, aurora-app
// pages with made-up "nights per month" odds for Shiretoko, tour sellers. None says why Japan sees red, not green,
// or how far beyond the Kp scale Hokkaido sits. Ours: computed Kp per place (all beyond 9, shown honestly), the
// NIPR / Nagoya University ISEE research on the 2023 and 2024 sightings, and where the Hokkaido observatories are.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const kpAt = (lat, lon) => kpNeededFor(Math.abs(geomagneticLatitude(lat, lon)));

// Places, north to south. [key, name, lat, lon, note]
const SPOTS = [
  ['soya', 'Cape Soya, Wakkanai', 45.52, 141.94, 'Japan’s northernmost point, open sea to the north.'],
  ['nayoro', 'Nayoro City Observatory, Nayoro', 44.35, 142.5, 'City observatory that photographed the 2015 aurora.'],
  ['shiretoko', 'Shiretoko Peninsula (Utoro)', 44.07, 144.99, 'National park on the Sea of Okhotsk, very little light.'],
  ['rikubetsu', 'Ginga no Mori Observatory, Rikubetsu', 43.47, 143.74, 'Town observatory; Nagoya University also runs an aurora station here.'],
  ['sapporo', 'Sapporo', 43.06, 141.35, 'Hokkaido’s capital; head north out of the city glow.'],
  ['aomori', 'Aomori', 40.82, 140.74, 'Northern Honshu; photographed in May 2024.'],
  ['hyogo', 'Hyogo Prefecture (Kobe area)', 34.69, 135.2, 'Western Japan; even here a camera caught it in May 2024.'],
  ['tokyo', 'Tokyo', 35.68, 139.69, 'For comparison.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpAt(lat, lon) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const kpTxt = (k, kp) => (kp > 9 ? 'beyond 9' : k.fmtKp(kp));
// How far past the top of the scale, in Kp units, so the text never types a round guess.
const over = (kp) => Math.round(kp - 9);

export default {
  slug: 'northern-lights-japan',
  published: '2026-12-10',
  nav: 'Northern lights in Japan',
  dek: 'Can Hokkaido see the aurora? The red glow of 2023 and 2024, the Kp each place needs, and the observatories that watch for it.',
  title: 'Northern Lights in Japan: Can You See Them in Hokkaido?',
  description: 'Can you see the northern lights in Japan? Only in extreme storms, as a low red glow over Hokkaido. The Kp each place needs and the 2023 and 2024 sightings.',
  h1: 'Northern lights in Japan: when Hokkaido sees the aurora',
  lede: 'Can you see the northern lights in Japan? Rarely, and only from the north. Japan lies far south of the auroral zone, so the aurora (オーロラ) reaches it only in the biggest geomagnetic storms, as a red glow low over the northern horizon of Hokkaido. It happened in December 2023 and again in May 2024. Below is the live space-weather picture, the Kp each place in Japan needs by our model, and what Japanese researchers found about those nights.',
  cities: (c) => c.country === 'Japan',
  live: (k) => {
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const kpNow = k.space.live?.kpFresh?.(k.now) ? k.space.live.kpNow : null;
    const storm = k.space.live?.storm?.(k.now) ?? false;
    const summary = peak >= 8 || storm
      ? `A strong storm is ${storm ? 'under way' : 'forecast'}: NOAA’s highest Kp for the next 24 hours is ${peak.toFixed(1)}${kpNow != null ? ` and the latest reading is ${kpNow.toFixed(1)}` : ''}. This is the kind of night when Hokkaido has seen the aurora. From a dark place with a clear northern view, point a camera low to the north after dark and check the photos for red.`
      : `NOAA’s highest Kp for the next 24 hours is ${peak.toFixed(1)}${kpNow != null ? ` and the latest reading is ${kpNow.toFixed(1)}` : ''}. Japan needs a severe-to-extreme storm (Kp 8 to 9) at the very least, so tonight is not a Japanese aurora night.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${kpTxt(k, s.kp)}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>
<h2 class="h3">Kp needed across Japan</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Place</th><th class="num">Kp needed</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each place’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>). Every place in Japan comes out beyond the top of the Kp scale (9): the edge of the normal auroral oval never reaches Japan. What Japan sees in extreme storms is the top of a very tall red aurora standing far to the north, which the next section explains.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'Why Japan sees red, not green', html: `<p>Hokkaido sits at a lower geomagnetic latitude than its geographic latitude suggests, because the magnetic pole is tilted toward Canada. By our model the Kp index would have to go about ${over(kpOf('soya'))} points past its maximum of 9 for our usual visibility line (aurora low in the northern sky) to reach Cape Soya, and about ${over(kpOf('rikubetsu'))} points past it for Rikubetsu. So Japan never sees the green curtains of Norway or Alaska overhead.</p><p>What it can see is the top of the aurora far to the north. The red light comes from oxygen high up, and in strong storms it can glow hundreds of kilometres above the ground. Researchers at the National Institute of Polar Research (NIPR), Nagoya University and the University of Tokyo used photos from the public to measure the aurora of 1 December 2023: it glowed at 400 to 600 km, well above the usual 200 km for red aurora, which is why it showed over much of northern and eastern Hokkaido. For the extreme storm of 11 May 2024, NIPR’s analysis of 179 photos put the top of the aurora at 1,000 km or more, high enough to be caught from Hyogo Prefecture in western Japan. That night it looked magenta rather than red, because sunlight still reaching that height lit blue nitrogen ions as well.</p>` },
    { h: 'Sightings in Japan', html: `<ul><li><b>1957–1958:</b> during the most active solar cycle of the last four centuries, aurora was sketched in Niigata on 11 February 1958, and a photo from Shizunai in Hokkaido is believed to be the oldest aurora photo taken in Japan (Kyoto University and Nagoya University research).</li><li><b>18 March 2015:</b> Nagoya University’s Rikubetsu station recorded a red aurora low in the north from 1 to 4 am, and Nayoro’s observatory photographed it. The instruments measured it at about 0.5 kilorayleigh, too faint for the naked eye: cameras saw it, people mostly did not.</li><li><b>21 December 2015:</b> another faint red aurora, recorded by the Rikubetsu station and photographed from the roof of the Ginga no Mori Observatory.</li><li><b>1 December 2023:</b> a bright red aurora, visible to the naked eye, seen across northern and eastern Hokkaido, although the storm was not a particularly large one. NIPR traced it to very dense solar wind that squeezed Earth’s magnetosphere.</li><li><b>11 May 2024:</b> the G5 storm, the strongest in two decades. Photos came in from all over Japan, from Hokkaido and Aomori to Hyogo.</li></ul><p>Old Japanese records call the aurora <i>sekki</i> (赤気), “red vapour”: red is what Japan has always seen.</p>` },
    { h: 'Where to look in Hokkaido', html: `<p>Go as far north and as dark as you can, with a clear, flat view to the north, and expect the aurora to sit low on the horizon.</p><ul><li><b>Wakkanai and Cape Soya:</b> the northernmost land in Japan and the lowest Kp, about ${kpTxt(k, kpOf('soya'))} by our model, which still means only extreme storms.</li><li><b>Nayoro:</b> the Nayoro City Observatory photographed the March 2015 aurora.</li><li><b>Rikubetsu:</b> home of the Ginga no Mori Observatory and of Nagoya University’s Rikubetsu station, whose all-sky cameras and photometers watch for low-latitude aurora.</li><li><b>Shiretoko and the Okhotsk coast:</b> very dark national-park country facing north over the Sea of Okhotsk.</li></ul><p>Test any spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'Weather and season in Hokkaido', html: `<p>Japan’s weather service says that in winter the Sea of Japan side of Hokkaido has many cloudy and snowy days, while the Pacific side has many clear ones, with the Okhotsk side in between. So on a storm night in winter, Wakkanai and Nayoro can be under snow cloud while the Tokachi plain around Rikubetsu is clear. Any dark month can work, because storms do not follow the seasons; the long nights from October to March give more hours of darkness to catch one. Avoid the nights around full moon, which hide a faint glow.</p>` },
    { h: 'How to catch it with a camera', html: `<p>Most Japanese aurora is easier to photograph than to see. Use a tripod, face north, and take 10 to 30 second exposures at high ISO, or a phone’s night mode on a steady surface; red or magenta near the horizon in the photo means the aurora is there. Our <a href="/camera-settings/">camera settings calculator</a> gives the exposure. Watch the <a href="/kp-index/">live Kp index</a>: storms big enough for Japan usually follow a large coronal mass ejection, which takes one to four days to reach Earth, so there is warning. To see green aurora overhead on an ordinary night, go under the oval instead: our <a href="/trips/finnish-lapland/">Finnish Lapland</a> and <a href="/trips/fairbanks/">Fairbanks</a> trip guides cover the easiest places.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Japan?', `Only during extreme geomagnetic storms, and mainly from Hokkaido. By our model every place in Japan needs more than the top of the Kp scale (Kp 9), so the aurora never appears overhead; what Japan sees is a red glow low in the north from very tall aurora far away, as on 1 December 2023 and 11 May 2024.`],
    ['Where is the best place in Japan to see the aurora?', 'Northern and eastern Hokkaido, away from towns, with a clear view north: Wakkanai and Cape Soya, Nayoro, Rikubetsu and the Shiretoko and Okhotsk coast. Rikubetsu and Nayoro have observatories that have recorded it.'],
    ['When were the northern lights last seen in Japan?', 'The best-documented recent nights are 1 December 2023, when a red aurora visible to the naked eye was seen across northern and eastern Hokkaido, and 11 May 2024, when photos came in from all over Japan, as far south-west as Hyogo.'],
    ['Why is the aurora in Japan red?', 'Japan sees only the top of the aurora, far to the north. That top is red light from oxygen hundreds of kilometres up. In May 2024 it looked magenta because sunlight at that height also lit blue nitrogen ions.'],
    ['Will the northern lights be visible in Japan tonight?', 'The live block at the top of this page shows NOAA’s Kp forecast for the next 24 hours. Unless it says a severe or extreme storm is on, the answer for Japan is no.'],
  ],
  sources: [
    ['NIPR / ISM / University of Tokyo: the colour of the May 2024 aurora over Japan (press release, Japanese)', 'https://www.ism.ac.jp/ura/press/ISM2024-02/pr20241031.pdf'],
    ['NIPR / Nagoya University / University of Tokyo: the bright aurora seen from Hokkaido, 1 Dec 2023 (Japanese)', 'https://www.nagoya-u.ac.jp/researchinfo/result/upload_images/20240624_isee.pdf'],
    ['Nagoya University: low-latitude aurora at Rikubetsu, 18 March 2015 (Japanese)', 'https://www.nagoya-u.ac.jp/about-nu/public-relations/researchinfo/upload_images/20150319_stelab.pdf'],
    ['Kyoto University: aurora over Japan in 1957–1958 (Japanese)', 'https://www.kyoto-u.ac.jp/ja/research-news/2022-03-28-2'],
    ['Japan Meteorological Agency: the climate of Hokkaido (Japanese)', 'https://www.data.jma.go.jp/cpd/j_climate/hokkaido/main.html'],
  ],
  related: ['northern-lights-russia', 'northern-lights-colors', 'geomagnetic-storm-today'],
};
