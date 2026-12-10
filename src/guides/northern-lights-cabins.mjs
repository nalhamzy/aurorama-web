// Target: "northern lights cabin" (Keyword Planner worldwide 1K–10K, low competition; KP pull 2026-12-10).
// SERP 2026-12-10: Airbnb/Vrbo/Expedia listings, single-cabin pages, tour-operator packages. None says what makes a
// cabin good for the aurora or compares regions. Ours: an honest checklist, the cabin types by region (no prices,
// no affiliate links), tonight's verdict for each cabin region and the dark hours per month there.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const BOARD = ['ivalo-finland', 'levi-finland', 'rovaniemi-finland', 'abisko-sweden', 'svolvaer-norway', 'tromso-norway', 'akureyri-iceland', 'reykjavik-iceland', 'fairbanks-alaska', 'whitehorse-canada', 'yellowknife-canada'];
const SET = new Set(BOARD);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const SPOT = (lat, lon) => kpNeededFor(Math.abs(geomagneticLatitude(lat, lon)));
const KP = { reine: SPOT(67.93, 13.09), kilpis: SPOT(69.05, 20.79), myvatn: SPOT(65.6, -17.0) };
const city = (k, slug) => k.cities.find((c) => c.slug === slug);

export default {
  slug: 'northern-lights-cabins',
  kind: 'where',
  published: '2026-12-10',
  nav: 'Northern lights cabins',
  dek: 'What makes a cabin good for the aurora, the main types from Lapland to Yellowknife, and tonight’s verdict for each region.',
  title: 'Northern Lights Cabins: How to Pick One That Works',
  description: 'How to choose a northern lights cabin: north view, no lights, winter roads, wake-up calls. Cabin types by region, with tonight’s verdict and dark hours.',
  h1: 'Northern lights cabins: how to pick one that actually shows you the aurora',
  lede: 'A northern lights cabin is only as good as the sky in front of it. The best ones sit under the auroral oval, away from town lights, with an open view to the north and a road you can actually drive in January. Below: tonight’s verdict for the main cabin regions, how many dark hours each gets per month, a checklist to use before you book, and the cabin types from Lapland lake cabins to Lofoten’s fishermen’s huts.',
  cities: (c) => SET.has(c.slug),
  live: (k) => {
    const list = BOARD.map((s) => city(k, s)).filter(Boolean);
    const on = list.filter((c) => (k.results.get(c.slug)?.tonight.verdict ?? 'no') !== 'no');
    const summary = on.length
      ? `Tonight ${on.length} of these ${list.length} cabin regions ${on.length > 1 ? 'are' : 'is'} on GO or MAYBE: ${on.map((c) => `<a href="${k.href(c.path)}">${k.esc(c.name)}</a>`).join(', ')}.`
      : `Tonight none of these ${list.length} cabin regions is on GO or MAYBE. Under the oval that almost always means cloud or too little darkness, not a quiet sun.`;
    const m = new Date(k.now).getUTCMonth();
    const head = MONTHS.map((x, i) => `<th class="num"${i === m ? ' style="color:var(--ink)"' : ''}>${x}</th>`).join('');
    const rows = list.map((c) => `<tr><td><a href="${k.href(c.path)}">${k.esc(c.name)}</a></td>${c.darkByMonth.map((h, i) => `<td class="num"${i === m ? ' style="font-weight:700"' : ''}>${h === 0 ? '<span class="muted">0</span>' : h}</td>`).join('')}</tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Dark hours a night, by month</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Region</th>${head}</tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Hours a night with the sun more than 12° below the horizon, mid-month, computed for each place; this month is in bold. 0 means the sky never gets dark enough to see the aurora, so a cabin booked then is a summer cabin, not an aurora cabin.</p>`;
  },
  sections: (k) => [
    { h: 'What makes a cabin good for the aurora', html: `<p>Most listings with “northern lights” in the name are simply cabins somewhere north. Five things decide whether you will see anything from yours:</p><ol><li><b>Where it sits.</b> Under the auroral oval (Lapland, northern Norway, Iceland, interior Alaska, Yukon and the Northwest Territories) some aurora shows on many clear, dark nights. Further south it takes a storm. The table above gives the Kp each region needs; anything at 0 or ½ is under the oval.</li><li><b>A view to the north.</b> On quiet nights the aurora usually sits in the northern part of the sky; the Finnish Meteorological Institute says to look for a wide view, especially north. Ask which way the windows and deck face and whether forest or a hill blocks the north.</li><li><b>No lights.</b> The Finnish Meteorological Institute advises a dark, open place far from town lights. The light that hurts most is often the cabin’s own: porch lamps, a lit car park, a neighbour’s floodlight. Ask whether all outdoor lights can be switched off.</li><li><b>Winter access.</b> A cabin up a forest track can be unreachable after snow. Ask who ploughs the road, whether you need a four-wheel drive or winter tyres, and how far it is to fuel and food.</li><li><b>Someone watching the sky.</b> Lodges with staff can wake you when the aurora appears; a self-catering cabin cannot. Set an alert instead: the <a href="/app/">Aurorama app</a> sends one when your exact spot turns GO.</li></ol>` },
    { h: 'Lapland: lake and fell cabins in Finland and Sweden', html: `<p>Finnish and Swedish Lapland have the widest choice of log cabins, many on lake shores, which give a flat, open horizon. The Finnish Meteorological Institute puts the chance of seeing aurora on a dark, cloudless night at roughly 50% around ski resorts such as Levi and Saariselkä, and says March and early April are the best time in northern Finland. Further north the odds rise: Kilpisjärvi, at the Norwegian border, needs Kp ${k.fmtKp(KP.kilpis)} by our model, so it is under the oval on most nights. Ski-resort cabins are convenient but often sit next to floodlit slopes; a lake cabin a few kilometres out is usually darker. For a glass roof over the bed, see our <a href="/guides/glass-igloos-northern-lights/">glass igloo guide</a>; for tours and other stays, the <a href="/trips/finnish-lapland/">Finnish Lapland</a> and <a href="/trips/abisko/">Abisko</a> trip pages.</p>` },
    { h: 'Lofoten rorbuer and Iceland countryside cottages', html: `<p>In Lofoten the classic stay is a rorbu, a fisherman’s cabin. Visit Lofoten describes them as small houses, often on wooden poles above the water, where fishermen rested during the fishing season; many are now rented to visitors, from basic to modern. Their sea-facing position helps when the water is to the north. Lofoten is under the oval (Reine needs Kp ${k.fmtKp(KP.reine)} by our model, <a href="/northern-lights/svolvaer-norway/">Svolvær</a> ${k.fmtKp(city(k, 'svolvaer-norway')?.kpNeeded ?? KP.reine)}), so on the coast the weather decides: choose a cabin away from a lit harbour, and be ready to drive to wherever the cloud breaks.</p><p>Iceland’s countryside cottages and farm stays work the same way. The whole country is under the oval on most nights (Mývatn in the north needs Kp ${k.fmtKp(KP.myvatn)}), so the question is cloud and light. The Icelandic Met Office publishes an aurora forecast with a cloud-cover map, where white means clear sky. A cottage an hour from Reykjavík gives a far darker sky than the city; see the <a href="/trips/iceland/">Iceland trip page</a> for tours.</p>` },
    { h: 'Alaska, Yukon and Yellowknife: lodges and cabins', html: `<p>In North America the aurora zone runs across interior Alaska, the Yukon and the Northwest Territories, where Fairbanks, Whitehorse and Yellowknife all sit under the oval. Spectacular NWT, the territory’s tourism board, says the aurora shows up to 240 nights a year in the Northwest Territories, with a late-summer season from mid-August to the end of September and a winter season from mid-November into early April. Options run from rugged aurora-hunting trips to stays at luxury lodges, and some lodges are remote: <a href="https://arctickingdom.com/blachford-lodge/aurora-viewing" rel="noopener">Blachford Lake Lodge</a>, for example, is reached only by bush plane from Yellowknife.</p><p>Around Fairbanks, a cabin in the hills outside town gets away from the city glow. Interior winters are severe, so check how the cabin is heated, whether the water pipes are winterised, and what happens if the power goes out. The <a href="/trips/fairbanks/">Fairbanks</a> and <a href="/trips/yellowknife/">Yellowknife</a> trip pages cover lodges and tours.</p>` },
    { h: 'Before you book', html: `<ul><li><b>Pick the month from the table above.</b> From May to July most of these regions get no real darkness.</li><li><b>Book two or three nights.</b> One night is a bet on one sky; several give you several chances of a clear one.</li><li><b>Check the moon.</b> The week around new moon is best for faint aurora.</li><li><b>Ask before paying:</b> which way the windows face, which lights can be turned off, who clears the road, and whether anyone will wake you.</li><li><b>Prefer flexible cancellation</b> if the listing allows it, and compare a cabin with a guided chase: on a cloudy night a guide with a minibus can drive to clear sky, a cabin cannot move. Our <a href="/guides/northern-lights-tours/">northern lights tours guide</a> compares them.</li></ul>` },
  ],
  faq: (k) => [
    ['What is the best place for a northern lights cabin?', 'Anywhere under the auroral oval with dark, clear skies: Finnish and Swedish Lapland, northern Norway including Lofoten, Iceland’s countryside, interior Alaska around Fairbanks, the Yukon and the Northwest Territories around Yellowknife. Then pick a cabin away from town lights with an open view north.'],
    ['When should I book an aurora cabin?', 'From September to March, when these regions get long dark nights (see the dark-hours table). The Finnish Meteorological Institute names March and early April as the best time in northern Finland.'],
    ['Can you see the northern lights from inside a cabin?', 'Only if a window faces the right part of the sky and the inside lights are off. A glass roof helps; otherwise expect to step outside, which is better for photos anyway.'],
    ['Do aurora cabins guarantee the northern lights?', 'No. A cabin cannot change the weather or the sun. Even under the oval, the Finnish Meteorological Institute puts the odds near Levi and Saariselkä at about half of dark, cloudless nights.'],
    ['Is a cabin better than a hotel for the northern lights?', `A remote cabin is usually darker than a town hotel, but a hotel or lodge may have staff who wake you when the aurora appears. If you stay in a cabin, set an alert. Under the oval (Kilpisjärvi needs about Kp ${k.fmtKp(KP.kilpis)} by our model) the weather, not the Kp, usually decides.`],
  ],
  sources: [
    ['Finnish Meteorological Institute: auroras in Finland', 'https://en.ilmatieteenlaitos.fi/auroras-in-finland'],
    ['Visit Lofoten: fishermen’s cabins and sea houses', 'https://visitlofoten.com/en/topic/accommodation-in-lofoten/fishermens-cabins-and-sea-houses/'],
    ['Spectacular NWT: aurora viewing in the Northwest Territories', 'https://spectacularnwt.com/what-to-do/aurora'],
    ['Icelandic Met Office: aurora forecast and cloud cover', 'https://en.vedur.is/weather/forecasts/aurora/'],
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
  ],
  related: ['glass-igloos-northern-lights', 'northern-lights-tours', 'best-time-to-see-the-northern-lights'],
};
