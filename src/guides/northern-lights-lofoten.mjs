// Target: "northern lights lofoten" (Keyword Planner worldwide 1K–10K), pulled 2026-12-10.
// SERP 2026-12-10: Visit Lofoten, tour operators, photographer blogs and travel guides. They agree Lofoten is under
// the oval, but none shows tonight’s cloud-and-aurora verdict for the islands or the Kp at each beach.
// Ours: live verdicts for Svolvær and Bodø, a computed Kp per Lofoten spot, the two-coasts cloud tactic,
// winter driving on the E10 and how to get there. The Norway-wide and cruise guides are linked, not repeated.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor, kpOdds } from '../geo.mjs';

const HOUR = 3600e3;
const LOF = (c) => c.slug === 'svolvaer-norway' || c.slug === 'bodo-norway';

// Viewing spots, east to west along the islands. [name, lat, lon, side, note]
const SPOTS = [
  ['Svolvær', 68.234, 14.568, 'south', 'Main town; walk out of the centre lights to a dark shore.'],
  ['Henningsvær', 68.153, 14.205, 'south', 'Fishing village on skerries; open sea to the south and west.'],
  ['Gimsøysand (Gimsøy)', 68.33, 14.1, 'north', 'Long beach on the north coast, flat ground with wide views.'],
  ['Eggum (Vestvågøy)', 68.31, 13.7, 'north', 'North-facing shore on a side road off the E10.'],
  ['Uttakleiv beach', 68.215, 13.52, 'north', 'Clear north horizon for quiet nights; mountains close in east and west.'],
  ['Haukland and Vik beaches', 68.2, 13.53, 'north', 'Views west and south-west, the better pick when the aurora climbs overhead.'],
  ['Ramberg beach (Flakstadøy)', 68.088, 13.23, 'north', 'White-sand beach facing north, right by the E10.'],
  ['Hamnøy and Reine', 67.94, 13.11, 'south', 'Red fishermen’s cabins under steep peaks; best when the aurora is high.'],
].map(([name, lat, lon, side, note]) => ({ name, side, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));
const maxKp = Math.max(...SPOTS.map((s) => s.kp));

export default {
  slug: 'northern-lights-lofoten',
  published: '2026-12-10',
  nav: 'Northern lights in Lofoten',
  dek: 'Tonight’s verdict for Svolvær and Bodø, the Kp each Lofoten beach needs, the two-coasts cloud trick and how to get there.',
  title: 'Northern Lights Lofoten: Tonight’s Forecast & Best Spots',
  description: 'Northern lights in Lofoten tonight: live verdicts for Svolvær and Bodø, the Kp each beach from Gimsøy to Reine needs, the cloud trick and winter driving.',
  h1: 'Northern lights in Lofoten: tonight, where to stand and how to get there',
  lede: 'The northern lights in Lofoten are there on most clear, dark nights from late August to mid-April, because the islands lie under the auroral oval. What decides your night is not the Kp index but the cloud, and on these mountain islands the cloud is often different on each coast. Below is tonight’s answer for Svolvær and Bodø, updated every hour from NOAA data and the cloud forecast, and the Kp each Lofoten spot needs.',
  cities: LOF,
  live: (k) => {
    const list = k.by(LOF).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const on = list.filter((c) => k.results.get(c.slug)?.tonight.verdict !== 'no');
    const summary = on.length
      ? `${on.map((c) => k.esc(c.name)).join(' and ')} ${on.length > 1 ? 'are' : 'is'} on GO or MAYBE tonight. The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}; every spot in Lofoten needs about Kp 0, so a higher Kp means a brighter, more active display, not a better chance.`
      : `Neither Svolvær nor Bodø is on GO or MAYBE tonight. Under the oval that almost always means cloud or daylight, not a quiet sun: the highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}, and Lofoten needs about Kp 0. Check the cloud on the other coast before giving up.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td>${s.side === 'north' ? 'North coast' : 'South coast'}</td><td class="num">${k.fmtKp(s.kp)}</td><td>${k.esc(kpOdds(s.kp).short)}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Lofoten’s viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th>Coast</th><th class="num">Kp needed</th><th>How often, on clear dark nights</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed comes from each spot’s geomagnetic latitude, with the same model as our city pages (<a href="${k.href('/about/#kp-needed')}">how it works</a>). 0 means the spot sits under the auroral oval, so aurora is possible on any dark night with a clear sky. Cloud, moonlight and the mountains around you still decide what you see.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'Why the Kp index hardly matters in Lofoten', html: `<p>Lofoten lies at 67 to 68 degrees north, and by our model every spot in the table above sits under the auroral oval: the Kp needed is ${k.fmtKp(maxKp)}, which means any dark night. Visit Lofoten says the same in plainer words: even around Kp 1 the lights can be visible, and at Kp 2 to 3 they can be overhead. So a low Kp on an app is not a reason to stay in. A clear sky is.</p><p>What Kp does change is <b>where in the sky</b> the aurora sits, and that matters on islands walled in by mountains. On quiet nights it is an arc low in the north, so you want a beach with an open northern horizon, such as Uttakleiv, Gimsøysand or Eggum. When activity rises the arc climbs overhead and can turn into a corona; then, as Visit Lofoten puts it, look west or east rather than north, and move to a place like Haukland or Vik with views to the west, or to the peaks above Reine and Hamnøy.</p>` },
    { h: 'The cloud trick: check both coasts', html: `<p>The Gulf Stream keeps the Lofoten coast mild for its latitude (Visit Lofoten notes that September is as warm on average as June) but also brings a lot of cloud. The islands are a chain of steep mountains, so cloud often piles up against one side while the other is open. Before you give up on a grey night:</p><ul><li>Compare the low-cloud forecast for the <b>north coast</b> (Gimsøy, Eggum, Uttakleiv, Haukland, Ramberg) with the <b>south coast</b> (Henningsvær, Svolvær, Reine and Hamnøy). The verdicts above cover Svolvær on the south side and Bodø across the Vestfjord; our <a href="${k.href('/check/')}">check your spot</a> tool runs the same forecast for any beach you pick.</li><li>Gaps matter more than averages. Watch the sky for breaks moving in and be ready to drive along the E10 to meet them.</li><li>Most of the beaches are only minutes apart, so set yourself up near the E10 rather than at the end of a long side road.</li></ul><p>For the wider picture of coast against inland (Finnmark and the Swedish side are drier), see <a href="${k.href('/guides/northern-lights-norway/')}">northern lights in Norway</a>.</p>` },
    { h: 'When to go and what time to look', html: `<p>Visit Lofoten gives the season as late August to mid-April; from late April to mid-August the night sky is too bright. It finds no single best month: September brings hiking weather and dark evenings, January to March the snow and the winter landscape. The long nights of November and December do not mean more aurora hours if the weather is poor. On a typical night the lights first appear around 20:00–21:00 and fade a little after midnight, though during a storm they can show as soon as it is dark. Pick nights around new moon if you want the faint structure; a full moon lights the mountains well for photos but washes out weak displays. Our <a href="${k.href('/guides/best-time-to-see-the-northern-lights/')}">best time guide</a> has dark hours by month.</p>` },
    { h: 'Winter driving on the E10', html: `<p>The E10 is Lofoten’s spine, linking the islands by bridges and tunnels from the mainland to Å, and most beaches are reached straight from it. In winter it is narrow in places, often icy, and dark for most of the day. Storms can close it: on 9 February 2024 snowdrift and avalanches shut the E10 between Smorten and the Henningsvær junction and between Djupvika and Kåkern, and the road authority asked drivers to stay put until the weather eased. Practical rules:</p><ul><li>Check road status at <b>vegvesen.no/trafikk</b> before an aurora drive and before any flight or ferry.</li><li>Never stop on the carriageway to watch the sky. Use proper parking areas, and wear a reflective vest when you walk on or beside the road: other drivers are looking up too.</li><li>Leave the car with fuel and warm clothes in it; a clear aurora night is usually a cold one.</li></ul>` },
    { h: 'Getting to Lofoten', html: `<ul><li><b>By air:</b> Widerøe operates the two small Lofoten airports, <b>Svolvær (Helle)</b>, about 6 km from the town, and <b>Leknes</b>, about 2 km from its centre; both have flights from Bodø. The larger <b>Harstad/Narvik airport at Evenes</b>, served by SAS, Norwegian and Widerøe, is 169 km by road from Svolvær.</li><li><b>By car ferry from Bodø:</b> Torghatten Nord runs Bodø–Moskenes, landing near Reine at the western end; some sailings go direct and others call at Værøy and Røst. The route is busy and reservable, and Torghatten advises using the direct sailings to avoid being left behind. Check the current timetable before you plan the drive.</li><li><b>By road:</b> the E10 links Lofoten to the mainland and to Evenes without a ferry.</li><li><b>By coastal ship:</b> the coastal route calls at Svolvær; see <a href="${k.href('/guides/northern-lights-cruise-norway/')}">northern lights cruise in Norway</a> for what the ships offer.</li></ul><p>Bodø, the gateway city, also sits under the oval, so a night there waiting for a ferry or flight is an aurora night too: watch its verdict in the table above, or on the <a href="${k.href('/northern-lights/bodo-norway/')}">Bodø hourly forecast</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Lofoten?', `Yes, on most clear, dark nights from late August to mid-April. Lofoten sits under the auroral oval: by our model every spot from Svolvær to Reine needs a Kp of ${k.fmtKp(maxKp)}, so clouds and daylight, not the Kp, decide most nights.`],
    ['Will the northern lights be visible in Lofoten tonight?', 'The table at the top of this page answers that for Svolvær and Bodø, updated every hour from NOAA’s aurora model and the cloud forecast. If Svolvær is cloudy, check the north coast of the islands too: the weather often differs from one side to the other.'],
    ['Where is the best place in Lofoten to see the northern lights?', 'A beach with an open view north for quiet nights, such as Uttakleiv, Gimsøysand or Eggum. When the aurora climbs overhead, move to spots with views west and south, like Haukland, Vik, Reine or Hamnøy.'],
    ['What is the best month to see the northern lights in Lofoten?', 'There is no single best month. September and October bring milder weather and dark evenings; January to March bring snow and long nights. Avoid late April to mid-August, when the sky is too bright.'],
    ['How do you get to Lofoten in winter?', 'Fly with Widerøe to Svolvær or Leknes from Bodø, fly to Evenes and drive the E10, or take the car ferry from Bodø to Moskenes. Check road and ferry status before you travel, as winter storms can close roads and cancel sailings.'],
  ],
  sources: [
    ['Visit Lofoten: when, where and how to see the northern lights', 'https://visitlofoten.com/en/how-to-see-the-northern-lights/'],
    ['Lofoten.com: airports in Lofoten', 'https://www.lofoten.com/en/reise/airports-in-lofoten/'],
    ['Torghatten: Bodø–Værøy–Røst–Moskenes ferry', 'https://www.torghatten.no/en/our-routes/18-782'],
    ['Statens vegvesen: difficult weather and driving conditions in Lofoten (Feb 2024)', 'https://www.vegvesen.no/om-oss/presse/aktuelt/2024/02/krevende-var--og-foreforhold-i-lofoten/'],
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
  ],
  related: ['northern-lights-norway', 'northern-lights-cruise-norway', 'best-time-to-see-the-northern-lights'],
};
