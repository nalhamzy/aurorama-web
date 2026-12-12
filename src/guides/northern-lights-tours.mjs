// Target: "northern lights tour" (Keyword Planner worldwide 100K–1M, KP pull 2026-12-10). The comparison hub across
// our six trip guides: tonight's verdict per base, tour types and the price range we found (dated, from the trip
// pages' own listings), and how to choose. Tour links (some affiliate) stay on the trip pages; this page links there.
import { TRIP_CONTENT } from '../content-trips.mjs';
import { TRIPS } from '../trips.mjs';

const HOUR = 3600e3;
const usd = (p) => (/^\$\d/.test(p) ? Number(p.replace(/[$,]/g, '')) : null);

export default {
  slug: 'northern-lights-tours',
  kind: 'where',
  cities: (c) => Object.values(TRIP_CONTENT).some((t) => t.mainCity === c.slug),
  published: '2026-12-10',
  nav: 'Northern lights tours compared',
  dek: 'Tour types and prices in Tromsø, Abisko, Lapland, Iceland, Fairbanks and Yellowknife, with tonight’s verdict for each.',
  title: 'Northern Lights Tours: Types, Prices & Where to Go',
  description: 'Northern lights tours compared: chase, minibus, boat, husky and lodge tours in six top destinations, what they cost, and tonight’s aurora verdict for each.',
  h1: 'Northern lights tours: which kind, where, and what they cost',
  lede: 'A northern lights tour takes you away from town lights to wherever the sky is clearest, with a guide who reads the forecast and often takes photos for you. Below we compare six of the best bases, Tromsø, Abisko and Kiruna, Finnish Lapland, Iceland, Fairbanks and Yellowknife, with tonight’s aurora verdict for each, the tour types on offer and the price range we found.',
  live: (k) => {
    const rows = TRIPS.filter((g) => TRIP_CONTENT[g.slug]).map((g) => {
      const tc = TRIP_CONTENT[g.slug];
      const c = k.cities.find((x) => x.slug === tc.mainCity);
      const t = k.results.get(c.slug)?.tonight; const v = k.VERDICT[t?.verdict ?? 'no'];
      const prices = tc.tours.map((x) => usd(x.price)).filter((x) => x != null);
      const types = [...new Set(tc.tours.map((x) => x.type.replace(/ \(.*\)$/, '')))].slice(0, 4).join(', ');
      const range = prices.length ? `$${Math.min(...prices)}–$${Math.max(...prices)}` : '–';
      return `<tr><td><a href="${k.href(`/trips/${g.slug}/`)}"><b>${k.esc(g.short)}</b></a></td><td><span class="pill ${v.cls} pill-s">${v.shape} ${v.word}</span></td><td class="num">${range}</td><td class="small">${k.esc(types)}</td></tr>`;
    }).join('');
    const checked = TRIP_CONTENT.tromso.toursChecked;
    return `<div class="tablewrap"><table class="kptable"><thead><tr><th>Base</th><th>Tonight</th><th class="num">Tours from (USD)</th><th>Tour types</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Tonight: our verdict for the main town, updated ${k.esc(new Date(k.now).toUTCString().slice(17, 22))} UTC from NOAA data and the cloud forecast. Prices: the lowest and highest per-adult "from" prices in USD among the tours we list on each trip page, as listed on ${k.esc(checked)}; they change with the season and the exchange rate, and some tours are priced in local currency only. Tap a base for the tour list.</p>`;
  },
  sections: [
    { h: 'The main kinds of northern lights tour', html: `<ul><li><b>Bus or coach tours:</b> the cheapest. A big group drives to a fixed dark site or a few options nearby. Good value where the weather is reliable, as in Yellowknife or Fairbanks.</li><li><b>Small-group chase (minibus or van):</b> the classic in Tromsø, Iceland and Lapland. Guides read the cloud forecast and will drive a long way, sometimes across a border, to find clear sky. Usually includes photos, warm clothing and a campfire.</li><li><b>Photography tours:</b> smaller groups with a photographer who sets up your camera or takes portraits under the aurora.</li><li><b>Boat cruises:</b> no light pollution at sea, but a boat cannot chase clear sky, so they are a gamble on cloudy nights. For multi-night ship cruises, see <a href="/guides/northern-lights-cruise/">northern lights cruises compared</a>.</li><li><b>Husky, reindeer or snowmobile nights:</b> an Arctic activity with a chance of aurora on top. Great experiences, but the camp stays in one place.</li><li><b>Lodges, cabins and glass igloos:</b> you stay put and wait in comfort, often with wake-up calls. See our <a href="/guides/glass-igloos-northern-lights/">glass igloo guide</a>.</li></ul>` },
    { h: 'How to choose a tour', html: `<ul><li><b>Weather decides most nights.</b> On the cloudy Norwegian coast a chase that can drive inland is worth paying for; in dry Yellowknife or Fairbanks a fixed lodge works well.</li><li><b>Group size:</b> small groups move faster and give you more help with photos.</li><li><b>Distance policy:</b> ask how far they will drive. "We drive until we find them" tours can mean six to eight hours out.</li><li><b>Guarantees and free retries:</b> many operators offer a free second tour, or a partial refund, if you see no aurora. Read the exact terms: some count any faint glow on a camera as a sighting.</li><li><b>Photos and clothing:</b> most chases include photos, thermal suits and boots; check before you pack.</li><li><b>Book with free cancellation</b> and check our verdict for that night in the afternoon, then move the tour to a better night if you can.</li></ul>` },
    { h: 'Tour or do it yourself?', html: `<p>Under the auroral oval you do not need a tour to see the aurora: on a clear night in Fairbanks, Yellowknife, Abisko or the Lapland villages, a short walk away from lights is enough. Tours earn their price when the weather is the problem (a guide with a car finds the gap in the clouds), when you have no car or winter driving experience, and for photos. If you drive yourself, use the hour-by-hour chart on each city page, the <a href="/guides/aurora-map/">live aurora map</a> and the <a href="/check/">check-your-spot tool</a>, and stay off the road in a snowstorm.</p>` },
    { h: 'Which destination for which traveller', html: `<ul><li><b><a href="/trips/tromso/">Tromsø</a>:</b> the most tours and the liveliest town, mild for the Arctic, but cloudy: pick a chase that can drive inland.</li><li><b><a href="/trips/abisko/">Abisko and Kiruna</a>:</b> known for clear skies in the mountains’ rain shadow, plus the Aurora Sky Station.</li><li><b><a href="/trips/finnish-lapland/">Finnish Lapland</a>:</b> glass igloos, reindeer and husky safaris, many tours with sighting guarantees.</li><li><b><a href="/trips/iceland/">Iceland</a>:</b> aurora over landscapes, easy to combine with sightseeing, but changeable weather.</li><li><b><a href="/trips/fairbanks/">Fairbanks</a>:</b> under the oval with dry, cold, often clear skies; no passport needed for US travellers.</li><li><b><a href="/trips/yellowknife/">Yellowknife</a>:</b> flat taiga, clear continental winters and aurora lodges just outside town.</li></ul><p>For dark hours by month in each, see <a href="/guides/best-time-to-see-the-northern-lights/">the best time to see the northern lights</a>.</p>` },
  ],
  faq: [
    ['How much does a northern lights tour cost?', 'Among the tours we list, bus tours start around $50 to $80 a person, small-group chases and photo tours usually $100 to $200, and full nights with huskies, reindeer or hot springs about $200 to $560. Prices change with the season and the exchange rate.'],
    ['Where is the best place to take a northern lights tour?', 'Places under the auroral oval with good weather odds: Abisko, Fairbanks and Yellowknife for clear skies, Tromsø and Iceland for the widest choice of tours, and Finnish Lapland for igloos and guaranteed-sighting tours.'],
    ['Do northern lights tours guarantee a sighting?', 'No one can guarantee the aurora, but many operators offer a free second tour or a refund if you see nothing. Read the terms carefully, especially what counts as a sighting.'],
    ['How long is a northern lights tour?', 'Usually four to eight hours, leaving in the evening and returning after midnight. Chase tours can run longer if the guide has to drive far for clear sky.'],
    ['Is a northern lights tour worth it?', 'Often, yes, when the weather is unsettled or you cannot drive yourself: the guide’s job is finding clear sky. Under the oval on a clear night, walking away from town lights can be enough.'],
  ],
  sources: [
    ['Visit Tromsø: when and where to see the northern lights', 'https://www.visittromso.no/northern-lights/when-and-where-to-see-the-Northern-Lights'],
    ['Visit Iceland: northern lights in Iceland', 'https://www.visiticeland.com/article/northern-lights-in-iceland/'],
    ['Explore Fairbanks: aurora season', 'https://www.explorefairbanks.com/explore-the-area/aurora-season/'],
    ['Spectacular NWT: aurora in Yellowknife', 'https://spectacularnwt.com/what-to-do/aurora'],
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
  ],
  related: ['glass-igloos-northern-lights', 'best-time-to-see-the-northern-lights', 'how-to-see-the-northern-lights'],
};
