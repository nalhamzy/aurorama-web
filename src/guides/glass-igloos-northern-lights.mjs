// Target: "aurora igloo" and "northern lights finland igloo" (Keyword Planner worldwide 1K–10K each, medium; KP pull
// 2026-12-10). Ranking pages are operator sites and listicles. Ours: an honest buyer's guide (prices only from
// operator or tourism-board pages, no affiliate links, no endorsements), each igloo area's geomagnetic latitude and
// FMI odds, and the live verdict for the three Lapland bases. /trips/finnish-lapland/ is the tours page.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const LAPLAND = new Set(['rovaniemi-finland', 'levi-finland', 'ivalo-finland']);
const BOARD = ['ivalo-finland', 'levi-finland', 'rovaniemi-finland', 'tromso-norway', 'alta-norway', 'akureyri-iceland', 'reykjavik-iceland'];
const SPOTS = [
  ['Kilpisjärvi, Finland', 69.05, 20.79, 'About 75% (FMI)', 'Far northwest, by the Norwegian border; a small village.'],
  ['Inari, Finland', 68.91, 27.03, '–', 'Lakeside; Ivalo airport.'],
  ['Saariselkä, Finland', 68.42, 27.41, 'About 50% (FMI)', 'Fell resort; Ivalo airport.'],
  ['Levi, Finland', 67.8, 24.81, 'About 50% (FMI)', 'Ski resort; Kittilä airport. Slope lights in season.'],
  ['Luosto, Finland', 67.15, 26.9, '–', 'Small fell resort by Pyhä-Luosto National Park.'],
  ['Rovaniemi, Finland', 66.5, 25.73, '–', 'City on the Arctic Circle; most igloo choice, most light.'],
  ['Storfjord (Hatteng), Norway', 69.27, 19.97, '–', 'About 75 to 90 minutes’ drive from Tromsø.'],
  ['Selfoss area, South Iceland', 63.93, -21.0, '–', 'About an hour from Reykjavík.'],
].map(([name, lat, lon, fmi, note]) => {
  const mag = Math.abs(geomagneticLatitude(lat, lon));
  return { name, fmi, note, mag, kp: kpNeededFor(mag) };
});

export default {
  slug: 'glass-igloos-northern-lights',
  published: '2026-12-10',
  nav: 'Glass igloos for the northern lights',
  dek: 'Aurora igloos in Lapland, Norway and Iceland: what they cost, frost and heating, and how to choose one with a real view.',
  title: 'Aurora Igloos: Glass Igloo Northern Lights Guide',
  description: 'An honest guide to aurora igloos in Finland, Norway and Iceland: real listed prices, frosted glass and heating, light pollution, and how to pick one.',
  h1: 'Glass igloos and aurora cabins: an honest guide',
  lede: 'An aurora igloo is a heated cabin with a glass roof, so you can watch for the northern lights from bed instead of standing outside at -25 °C. Finnish Lapland has the most of them, around Saariselkä, Inari, Levi and Rovaniemi, and Norway and Iceland have a handful of glass huts and transparent domes. The glass does not make the aurora more likely: the sky, the clouds and the lights around you still decide. Here is what they cost, what to check, and tonight’s verdict for the main bases.',
  cities: (c) => LAPLAND.has(c.slug),
  live: (k) => {
    const list = BOARD.map((s) => k.cities.find((c) => c.slug === s)).filter(Boolean);
    const lap = list.filter((c) => LAPLAND.has(c.slug));
    const on = lap.filter((c) => (k.results.get(c.slug)?.tonight.verdict ?? 'no') !== 'no');
    const summary = on.length
      ? `Tonight ${on.map((c) => k.esc(c.name)).join(', ')} ${on.length > 1 ? 'are' : 'is'} on GO or MAYBE: a clear enough, dark enough sky for aurora from an igloo bed.`
      : 'None of the three Lapland bases is on GO or MAYBE tonight. Under the oval that usually means cloud, or a quiet night with only a weak, low aurora, rather than no aurora at all.';
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${s.mag.toFixed(1)}°</td><td class="num">${k.fmtKp(s.kp)}</td><td>${k.esc(s.fmi)}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">How far under the aurora each igloo area sits</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Area</th><th class="num">Geomagnetic latitude</th><th class="num">Kp needed</th><th>Aurora on a clear, dark night</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Geomagnetic latitude and Kp needed from the same model as our city pages; 0 means the area sits under the auroral oval, so aurora is possible even on quiet nights, and a higher geomagnetic latitude puts it overhead more often. Clear-night odds are from the Finnish Meteorological Institute, which gives them only for some areas.</p>`;
  },
  sections: [
    { h: 'What you actually get', html: `<p>Most aurora igloos are small cabins with a curved glass roof over the bed, a bathroom and heating, and at some resorts a private sauna. Others are “aurora cabins” or “aurora huts” with big windows and part of the roof in glass; in Iceland a few sites use transparent “bubble” domes. Many advertise a wake-up call or alert if the aurora appears. Kakslauttanen in Saariselkä, which describes its East Village restaurant as where the glass igloo story began, lists small glass igloos of 25 m² for up to three guests and large ones of 38 m² for up to five.</p><p>Because they sit under the auroral oval, the main igloo areas see aurora often. The Finnish Meteorological Institute gives the chance of seeing it on a dark, cloudless night as about <b>75% at Kilpisjärvi</b> and roughly <b>50% at ski resorts such as Levi and Saariselkä</b>. The catch is “cloudless”: the glass shows you the sky that is there, and in Lapland winter that is often cloud.</p>` },
    { h: 'What they cost', html: `<p>Prices swing with the season, the size of the igloo and what is included, and resorts change them often. Starting prices we could check on operator and tourism-board pages on 10 December 2026:</p><ul><li><b>Kakslauttanen, Saariselkä</b> (own site): winter stays with breakfast and dinner from €501 a night; a flexible autumn rate from €278 a night.</li><li><b>Santa’s Aurora Glass Igloos, Luosto</b> (Visit Finland listing): from €300.</li></ul><p>“From” prices are the cheapest night in the cheapest season, usually autumn or early December; Rates vary night by night, so price your actual dates. Compare what is included (breakfast, dinner, transfers, an aurora alarm) rather than the headline rate. Our <a href="/trips/finnish-lapland/">Finnish Lapland trip guide</a> covers tours and other places to stay.</p>` },
    { h: 'Frost, condensation and heating', html: `<p>Warm, moist air inside meets glass at -20 °C or colder outside, so unheated glass fogs and then frosts over, and snow settles on the roof. Better igloos heat the glass itself: Visit Finland’s listing for Santa’s Aurora Glass Igloos in Luosto, for example, says the glass ceiling is heated to keep the sky views clear. Before booking, ask:</p><ul><li>Is the roof glass heated, or only the room?</li><li>Is snow cleared from the roof after snowfall?</li><li>Can the interior lights be switched off completely, including standby lights? Any light inside reflects on the glass and hides faint aurora.</li></ul><p>Photos through the glass pick up reflections and the curve of the roof distorts stars at the edges. For good pictures, step outside for a few minutes with the camera; our <a href="/camera-settings/">camera settings calculator</a> gives the exposure.</p>` },
    { h: 'Lights, clouds and the view', html: `<p>The glass does not filter light pollution. An igloo village beside a ski slope, a car park or a busy tourist area has floodlights and neighbours’ lamps in view, which wash out faint aurora; the FMI advises watching from a site far away from town lights. Clouds matter even more: the aurora sits 100 km or more up, far above any cloud.</p><p><b>How to choose:</b></p><ol><li><b>North-facing view.</b> In Lapland the aurora can fill the sky on active nights, but on quieter nights it sits in the northern sky, which the FMI says is where it is most often seen. Ask which way the glass faces, and whether trees or other igloos block the north.</li><li><b>Distance from lights.</b> Igloos at the edge of a village, on a fell or by a lake usually beat those in the middle of a resort or town.</li><li><b>Further north is better.</b> Saariselkä, Inari and Kilpisjärvi sit deeper under the oval than Rovaniemi (see the table above), so on quiet nights the aurora is more often overhead.</li><li><b>Two or three nights.</b> One night is a bet on one sky. More nights in late autumn or March give more chances of a clear one.</li></ol>` },
    { h: 'Norway and Iceland', html: `<p>Northern Norway has fewer glass igloos than Finland, and most sit outside the towns. Visit Tromsø lists glass “aurora huts” in Storfjord, about 75 to 90 minutes’ drive from Tromsø, with a 180° mountain and forest view through the glass. On the coast cloud often decides the night, and a car or tour that can drive inland toward clear skies can matter more than the roof over your bed; see the <a href="/trips/tromso/">Tromsø trip guide</a>.</p><p>In Iceland the options are mostly glamping domes and glass-roofed cabins in the south, such as the transparent bubble stays Visit Iceland lists near Selfoss, about an hour from Reykjavík. South Iceland also sits under the oval on most nights (Kp needed 0 in the table), so the weather is what decides. Check opening dates and winter access before booking.</p>` },
  ],
  faq: [
    ['Can you really see the northern lights from a glass igloo?', 'Yes, on a clear night with aurora overhead or in the direction the glass faces. The glass does not improve the odds: cloud, frost on unheated glass, and lights inside or around the igloo can all hide it.'],
    ['How much does a glass igloo in Finland cost?', 'Prices vary widely with the season and what is included. Listings we checked in December 2026 started at €278 a night (Kakslauttanen, autumn, with breakfast and dinner) and €300 (Santa’s Aurora Glass Igloos, Luosto); winter half board at Kakslauttanen starts at €501 a night.'],
    ['Do glass igloos freeze over?', 'Unheated glass can fog and frost in Lapland’s cold. Many igloos heat the glass to keep the view clear; ask the resort before booking, and whether snow is cleared from the roof.'],
    ['When is the best time to stay in an aurora igloo?', 'From late August to early April, when nights are dark. The Finnish Meteorological Institute says March and early April are the best time for northern Finland, partly because of the weather.'],
    ['Is Rovaniemi or Saariselkä better for aurora igloos?', 'Rovaniemi has the most choice and the easiest access. Saariselkä and Inari are further north, deeper under the auroral oval and darker, so the aurora is overhead more often on quiet nights.'],
  ],
  sources: [
    ['Finnish Meteorological Institute: auroras in Finland', 'https://en.ilmatieteenlaitos.fi/auroras-in-finland'],
    ['Visit Finland: Santa’s Aurora Glass Igloos, Luosto', 'https://www.visitfinland.com/en/product/88987799-7514-431b-a411-06b337d832e7/santas-aurora-glass-igloos/'],
    ['Kakslauttanen Arctic Resort: glass igloos and rates', 'https://www.kakslauttanen.fi/'],
    ['Visit Tromsø: overnight experience in glass igloo', 'https://www.visittromso.no/overnight-experience-glass-igloo'],
    ['Visit Iceland: The 5 Million Star Hotel (transparent bubble stays)', 'https://www.visiticeland.com/service-provider/5ee363d57b8c9b000a558ddc'],
  ],
  related: ['northern-lights-naked-eye-vs-camera', 'best-time-to-see-the-northern-lights', 'northern-lights-norway'],
};
