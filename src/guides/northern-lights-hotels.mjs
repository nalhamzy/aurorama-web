// Target: "northern lights hotel" (Keyword Planner worldwide 1K–10K, low competition; KP pull 2026-12-10).
// SERP 2026-12-10: OTA landing pages (Hotels.com, Expedia), travel-magazine listicles, hotel blogs. Few say what an
// aurora wake-up call actually is or how far under the aurora each hotel sits. Ours: only hotels whose aurora feature
// is stated on their own or an official page (fetched 2026-12-10), each hotel's computed Kp, tonight's verdict for
// their towns. No prices and no booking links here: the trip pages carry stays.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor, kpOdds } from '../geo.mjs';

const BOARD = ['ivalo-finland', 'rovaniemi-finland', 'reykjavik-iceland', 'fairbanks-alaska', 'yellowknife-canada', 'banff-canada'];
const SET = new Set(BOARD);
// [name, place, lat, lon, what the hotel itself says, trip page or null]
const HOTELS = [
  ['Blachford Lake Lodge', 'Northwest Territories, Canada (fly-in)', 62.17, -112.67, 'Staff watch the sky overnight and wake you when the aurora appears.', 'yellowknife'],
  ['Kakslauttanen Arctic Resort', 'Saariselkä, Finland', 68.34, 27.31, 'Glass igloos with a glass roof over the bed; Urho Kekkonen National Park behind the chalets.', 'finnish-lapland'],
  ['Chena Hot Springs Resort', 'Near Fairbanks, Alaska', 65.05, -146.06, 'Aurora viewing on the resort grounds, far from light pollution; optional tour to a hilltop with heated yurts.', 'fairbanks'],
  ['Arctic SnowHotel & Glass Igloos', 'Sinettä, near Rovaniemi, Finland', 66.65, 25.36, 'Aurora alarm built into the glass igloos, included for overnight guests.', 'finnish-lapland'],
  ['Arctic TreeHouse Hotel', 'Rovaniemi, Finland', 66.54, 25.85, 'Glass-walled rooms; an Aurora Alert service tells you when the lights are visible from the hotel.', 'finnish-lapland'],
  ['Hotel Rangá', 'South Iceland', 63.79, -20.4, 'Wake-up call from a button on the room phone; outdoor lights switched off; hot tubs and an observatory.', 'iceland'],
  ['Rimrock Resort Hotel', 'Banff, Alberta, Canada', 51.16, -115.56, 'Aurora Wake-Up Call: sign up at check-in and staff wake you if the lights are visible from the hotel.', null],
].map(([name, place, lat, lon, feature, trip]) => ({ name, place, feature, trip, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));
const kpOf = (name) => HOTELS.find((h) => h.name === name).kp;

export default {
  slug: 'northern-lights-hotels',
  kind: 'where',
  published: '2026-12-10',
  nav: 'Northern lights hotels',
  dek: 'Hotels with aurora wake-up calls, glass roofs and dark grounds, how far under the aurora each sits, and tonight’s verdict.',
  title: 'Northern Lights Hotels: Wake-Up Calls & Glass Roofs',
  description: 'Northern lights hotels with aurora wake-up calls, glass roofs and dark grounds, checked on their own pages, with the Kp each needs and tonight’s verdict.',
  h1: 'Northern lights hotels: wake-up calls, glass roofs and what really matters',
  lede: 'A northern lights hotel is one that helps you see the aurora without standing outside all night: staff or an alarm wake you when it appears, the outdoor lights go off, and sometimes the roof is glass. But the feature only works if the hotel sits where the aurora is. Below are hotels whose aurora services are stated on their own pages, how much geomagnetic activity each location needs, and tonight’s verdict for their towns, updated every hour.',
  cities: (c) => SET.has(c.slug),
  live: (k) => {
    const list = BOARD.map((s) => k.cities.find((c) => c.slug === s)).filter(Boolean);
    const on = list.filter((c) => (k.results.get(c.slug)?.tonight.verdict ?? 'no') !== 'no');
    const summary = on.length
      ? `Tonight ${on.map((c) => `<a href="${k.href(c.path)}">${k.esc(c.name)}</a>`).join(', ')} ${on.length > 1 ? 'are' : 'is'} on GO or MAYBE, so a wake-up call there has a real chance of ringing.`
      : 'None of the hotel towns below is on GO or MAYBE tonight. Under the oval that usually means cloud; in Banff it can also mean the Kp is too low.';
    const rows = HOTELS.map((h) => `<tr><td><b>${k.esc(h.name)}</b><br><span class="small muted">${k.esc(h.place)}</span></td><td class="small">${k.esc(h.feature)}</td><td class="num">${k.fmtKp(h.kp)}</td><td class="small">${k.esc(kpOdds(h.kp).short)}${h.trip ? `<br><a href="${k.href(`/trips/${h.trip}/`)}">Stays and tours</a>` : ''}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Aurora hotels and how far under the aurora they sit</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Hotel</th><th>Aurora feature (as the hotel states it)</th><th class="num">Kp needed</th><th>How often, clear dark nights</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Features are quoted from each hotel’s own website, checked on 10 December 2026; services change, so confirm when you book. Kp needed is worked out from each hotel’s geomagnetic latitude with the same model as our city pages (<a href="${k.href('/about/#kp-needed')}">how</a>); 0 means it sits under the auroral oval. This is not a ranking and we take no commission.</p>`;
  },
  sections: (k) => [
    { h: 'What the aurora features actually do', html: `<ul><li><b>Wake-up calls and alarms.</b> Night staff or an alarm system watch the sky and calls your room when the aurora appears. Hotel Rangá in south Iceland lets you press a button on the room phone to get a call; Arctic SnowHotel near Rovaniemi has an aurora alarm built into its glass igloos; Blachford Lake Lodge in the Northwest Territories says its staff monitor the sky overnight and wake guests. It saves you a night of waiting, but it is not a forecast: it only rings when the lights are already visible from the hotel.</li><li><b>Glass roofs and walls.</b> Kakslauttanen’s glass igloos give a view of the sky from the bed; the Arctic TreeHouse Hotel’s rooms have glass walls. You see what is in the direction the glass faces, and frost or inside lights can spoil it; our <a href="/guides/glass-igloos-northern-lights/">glass igloo guide</a> covers what to ask.</li><li><b>Dark grounds.</b> Hotel Rangá says it turns off its external lights for viewing, and Chena Hot Springs says its skies stay dark, far from light pollution. This matters more than it sounds: a lit hotel car park can hide a faint display.</li><li><b>Viewing spots and extras.</b> Hot tubs (Rangá, Chena), a lakeside sauna and tipi (Blachford), heated yurts on a hilltop (Chena’s tour), an observatory (Rangá).</li></ul>` },
    { h: 'Location decides more than the hotel does', html: `<p>A wake-up call is only useful where the aurora comes often. Blachford Lake Lodge needs Kp ${k.fmtKp(kpOf('Blachford Lake Lodge'))} by our model and Kakslauttanen ${k.fmtKp(kpOf('Kakslauttanen Arctic Resort'))}: both sit under the auroral oval, so on a clear, dark night there is usually something to wake you for. Hotel Rangá needs Kp ${k.fmtKp(kpOf('Hotel Rangá'))}, also under the oval most nights. The Rimrock in Banff needs about Kp ${k.fmtKp(kpOf('Rimrock Resort Hotel'))}: still common activity, but not every night, so its wake-up call will ring less often. See the <a href="/northern-lights/banff-canada/">Banff forecast</a>.</p><p>Then comes the weather. No hotel can do anything about cloud, which is why some guests book a hotel for comfort and a guided chase for one or two nights; our <a href="/guides/northern-lights-tours/">tours guide</a> compares the options.</p>` },
    { h: 'The hotels, region by region', html: `<p><b>Iceland.</b> <a href="https://www.hotelranga.is/northernlights/" rel="noopener">Hotel Rangá</a> calls itself a northern lights hotel in the countryside, far from most light pollution, with geothermally heated hot tubs and an observatory with two telescopes. Our <a href="/trips/iceland/">Iceland trip page</a> lists it among its stays.</p><p><b>Finnish Lapland.</b> <a href="https://www.kakslauttanen.fi/" rel="noopener">Kakslauttanen</a> in Saariselkä opens its igloos for the aurora season from around the third week of August to around the end of April. Near Rovaniemi, the <a href="https://arctictreehousehotel.com/seasons-in-lapland/magnificent-northern-lights/" rel="noopener">Arctic TreeHouse Hotel</a> has glass-walled rooms, some with windows facing the northern sky, and an Aurora Alert service; the <a href="https://arcticsnowhotel.fi/info/northern-lights-alarm/" rel="noopener">Arctic SnowHotel</a> includes its aurora alarm free for overnight guests. More stays: <a href="/trips/finnish-lapland/">Finnish Lapland trip page</a>.</p><p><b>Alaska.</b> <a href="https://chenahotsprings.com/aurora-borealis/" rel="noopener">Chena Hot Springs Resort</a>, outside Fairbanks, gives its aurora season as September through March and runs a tour by tracked vehicle to Charlie Dome, with heated yurts and 360° views. See the <a href="/trips/fairbanks/">Fairbanks trip page</a>.</p><p><b>Canada.</b> <a href="https://arctickingdom.com/blachford-lodge/aurora-viewing" rel="noopener">Blachford Lake Lodge</a> is reached only by bush plane from Yellowknife and runs aurora seasons from mid-August to mid-October and from December to mid-April. In Yellowknife itself, <a href="https://auroravillage.com/" rel="noopener">Aurora Village</a> is a viewing site on the Ingraham Trail rather than a hotel; its packages pair a downtown hotel with nights at the site (see the <a href="/trips/yellowknife/">Yellowknife trip page</a>). In Banff, the <a href="https://www.rimrockresort.com/blog/auroras-above-banff-nights/" rel="noopener">Rimrock Resort Hotel</a> introduced an Aurora Wake-Up Call in 2025.</p>` },
    { h: 'Questions to ask before you book', html: `<ul><li>Is the wake-up call automatic, or do I sign up each night? Is it free?</li><li>Who decides when to call: night staff, a camera, or a forecast? Will they call for a faint display, or only a bright one?</li><li>Can the outdoor lights near my room be switched off, and which way does my window face?</li><li>For glass roofs: is the glass heated against frost, and is snow cleared?</li><li>How far is the nearest dark spot with an open view north if the hotel grounds are lit?</li></ul><p>Then book two or three nights rather than one, in a month with long dark nights; our <a href="/guides/best-time-to-see-the-northern-lights/">best time guide</a> has dark hours by month. Whatever the hotel offers, an alert for your own location from the <a href="/app/">Aurorama app</a> works as a backup.</p>` },
  ],
  faq: (k) => [
    ['Which hotels have a northern lights wake-up call?', 'Among hotels whose own pages we checked in December 2026: Hotel Rangá in Iceland (a button on the room phone), Arctic SnowHotel near Rovaniemi (an aurora alarm in the glass igloos), the Arctic TreeHouse Hotel in Rovaniemi (an Aurora Alert service), Blachford Lake Lodge in the Northwest Territories (staff wake guests) and the Rimrock Resort Hotel in Banff (sign up at check-in).'],
    ['How does an aurora wake-up call work?', 'You sign up, go to sleep, and staff or an alarm system call your room if the aurora becomes visible from the hotel. It is not a guarantee: if the sky is cloudy or the aurora stays quiet, nobody calls.'],
    ['What is the best hotel to see the northern lights?', `The best one is the one under the auroral oval with dark grounds and clear weather. Hotels in Lapland, Iceland, interior Alaska and the Northwest Territories need Kp 0 by our model; Banff needs about Kp ${k.fmtKp(kpOf('Rimrock Resort Hotel'))}. We do not rank hotels.`],
    ['Can you see the northern lights from a hotel room?', 'From a glass igloo or a room with a big north-facing window, yes, on a clear night with the inside lights off. From an ordinary room in town, rarely: step outside, away from the lights.'],
    ['Are northern lights hotels worth the price?', 'They buy comfort and convenience, not better odds. The aurora depends on the sun and the sky; a cheaper stay in the same area plus an alert and a guided chase on a cloudy night gives the same chance of aurora.'],
  ],
  sources: [
    ['Hotel Rangá: northern lights', 'https://www.hotelranga.is/northernlights/'],
    ['Arctic SnowHotel & Glass Igloos: northern lights alarm', 'https://arcticsnowhotel.fi/info/northern-lights-alarm/'],
    ['Arctic TreeHouse Hotel: northern lights', 'https://arctictreehousehotel.com/seasons-in-lapland/magnificent-northern-lights/'],
    ['Blachford Lake Lodge (Arctic Kingdom): aurora viewing', 'https://arctickingdom.com/blachford-lodge/aurora-viewing'],
    ['Chena Hot Springs Resort: the aurora at Chena', 'https://chenahotsprings.com/aurora-borealis/'],
  ],
  related: ['northern-lights-tours', 'glass-igloos-northern-lights', 'best-time-to-see-the-northern-lights'],
};
