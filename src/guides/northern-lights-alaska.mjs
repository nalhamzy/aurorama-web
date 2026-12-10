// Target: "northern lights alaska" (Keyword Planner worldwide 10K–100K, medium competition; KP pull 2026-12-10),
// with "northern lights forecast alaska" (1K–10K). /trips/fairbanks/ is the tours page; this guide is the
// statewide forecast and where-to-go page, so the two do not compete. Kp per spot from the site's model.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor, kpOdds } from '../geo.mjs';

const HOUR = 3600e3;
const AK = (c) => c.region === 'Alaska';
const SPOTS = [
  ['Utqiagvik (Barrow)', 71.29, -156.79, 'So far north that the aurora often shows in the southern sky.'],
  ['Coldfoot and Wiseman (Brooks Range)', 67.25, -150.18, 'Remote camps on the Dalton Highway, almost no light.'],
  ['Chena Hot Springs', 65.05, -146.06, 'Resort 60 miles east of Fairbanks with aurora viewing.'],
  ['Murphy Dome / Cleary Summit (Fairbanks)', 64.95, -148.36, 'Local hilltops above the city glow and valley fog.'],
  ['Denali National Park entrance', 63.73, -148.9, 'Mountain views; park roads are limited in winter.'],
  ['Talkeetna', 62.32, -150.11, 'Small town with Denali on the north horizon.'],
  ['Hatcher Pass (Mat-Su)', 61.78, -149.33, 'The closest dark mountain spot to Anchorage.'],
  ['Homer (Kenai Peninsula)', 59.64, -151.55, 'Southern coast; needs more activity.'],
  ['Juneau', 58.3, -134.42, 'Southeast Alaska; often cloudy.'],
].map(([name, lat, lon, note]) => ({ name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));

export default {
  slug: 'northern-lights-alaska',
  published: '2026-12-10',
  nav: 'Northern lights in Alaska',
  dek: 'Tonight’s verdict for Fairbanks and Anchorage, how often each Alaska spot sees the aurora, and when to go.',
  title: 'Northern Lights Alaska: Tonight’s Forecast & Where to Go',
  description: 'Northern lights in Alaska tonight: live verdicts for Fairbanks and Anchorage, how often each spot from Utqiagvik to Juneau sees the aurora, and when to go.',
  h1: 'Northern lights in Alaska: tonight and where to go',
  lede: 'Alaska is one of the best places on Earth for the northern lights, because much of the state sits right under the auroral oval. In Fairbanks and the interior, some aurora is overhead on most clear, dark nights from late August to April; further south, in Anchorage and Juneau, it takes more activity. Here is tonight’s answer, updated every hour from NOAA data and the cloud forecast, and how often each part of Alaska sees it.',
  cities: AK,
  live: (k) => {
    const list = k.by(AK).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const on = list.filter((c) => k.results.get(c.slug)?.tonight.verdict !== 'no');
    const summary = on.length
      ? `${on.map((c) => k.esc(c.name)).join(' and ')} ${on.length > 1 ? 'are' : 'is'} on GO or MAYBE tonight. The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}.`
      : `Neither Fairbanks nor Anchorage is on GO or MAYBE tonight, which in Alaska almost always means cloud or daylight rather than a quiet sun. The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td>${k.esc(kpOdds(s.kp).short)}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">How often each part of Alaska sees it</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th>How often, on clear dark nights</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed comes from each spot’s geomagnetic latitude, with the same model as our city pages; 0 means the spot sits under the auroral oval, so even a quiet night can bring aurora. Cloud, moonlight and town lights still decide what you see.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: [
    { h: 'Why Alaska is so good for the aurora', html: `<p>The auroral oval is centred on the magnetic pole, which sits on the Canadian side of the Arctic. That tilts the oval south over North America, so interior Alaska is under it at a lower geographic latitude than Scandinavia at the same distance from the pole. Fairbanks, at 65°N, has the aurora overhead or nearby on most clear nights in season, without needing a storm. Fairbanks also has a dry, continental winter climate with more clear nights than the coasts. The University of Alaska Fairbanks Geophysical Institute, one of the world’s leading aurora research centres, publishes a daily Alaska aurora forecast.</p>` },
    { h: 'Where to go', html: `<ul><li><b>Fairbanks and around:</b> the classic base, with hotels, tours and lodges. Drive out of town to hilltops such as Murphy Dome or Cleary Summit to get above the city glow and the ice fog that forms in the valley on very cold nights. See our <a href="/trips/fairbanks/">Fairbanks trip guide</a> for tours and lodges, and the <a href="/northern-lights/fairbanks-alaska/">Fairbanks hourly forecast</a>.</li><li><b>Chena Hot Springs:</b> an hour east of Fairbanks, dark skies and hot pools.</li><li><b>Coldfoot and Wiseman:</b> north of the Arctic Circle in the Brooks Range, reached by the Dalton Highway or small planes, with almost no light pollution.</li><li><b>Denali and Talkeetna:</b> mountain scenery for photos, though winter access is limited.</li><li><b>Anchorage:</b> sees the aurora on active nights, but city lights and coastal cloud make it harder; head to Hatcher Pass or the Glenn Highway. <a href="/northern-lights/anchorage-alaska/">Anchorage forecast</a>.</li></ul>` },
    { h: 'When to go', html: `<p>Explore Fairbanks gives the aurora season as 21 August to 21 April. In May, June and July the sky never gets dark enough. Within the season:</p><ul><li><b>September and March:</b> milder temperatures, and storms are a little more common around the equinoxes.</li><li><b>December and January:</b> the longest nights, but temperatures in the interior can drop to -30°C (-22°F) or lower.</li><li><b>February and March:</b> long nights, often clear, cold but more bearable, and daylight for dog sledding or hot springs.</li></ul><p>Activity is often best from about 10 pm to 2 am, but stay out longer if you can. Our <a href="/guides/best-time-to-see-the-northern-lights/">best time guide</a> has dark hours by month for Fairbanks and nine other destinations.</p>` },
    { h: 'Tips for an Alaska aurora night', html: `<p>Dress for deep cold: layers, insulated boots, a hat and mittens, plus hand warmers for camera batteries, which drain fast in the cold. Let your eyes adjust for 15 to 20 minutes away from lights. Point your phone north on night mode for a three-second shot; if it shows green, the aurora is there. Use our <a href="/camera-settings/">camera settings calculator</a> for a proper camera. On the road, watch for moose and check winter road conditions before driving the Dalton or Elliott highways.</p>` },
  ],
  faq: [
    ['Can you see the northern lights in Alaska tonight?', 'The table at the top answers that for Fairbanks and Anchorage, updated hourly from NOAA’s aurora model and the cloud forecast. In the interior the aurora is present on most dark nights in season, so clouds and daylight are usually what decide it.'],
    ['Where is the best place to see the northern lights in Alaska?', 'Fairbanks and the interior, and further north at Coldfoot and Wiseman in the Brooks Range. These sit under the auroral oval and have drier, clearer winters than the coast.'],
    ['What months can you see the northern lights in Alaska?', 'From late August to late April. From May to July the sky does not get dark enough, even though the aurora is still happening.'],
    ['Can you see the northern lights in Anchorage?', 'Yes, on active nights, but less often than in Fairbanks. Drive away from the city lights, for example to Hatcher Pass or along the Glenn Highway, and look north.'],
    ['What Kp do you need in Fairbanks?', 'Almost none: Fairbanks sits under the auroral oval, so aurora is possible even at Kp 1 or 2. Higher Kp brings brighter, more active displays and pushes them overhead and to the south.'],
  ],
  sources: [
    ['UAF Geophysical Institute: aurora forecast', 'https://www.gi.alaska.edu/monitors/aurora-forecast'],
    ['NOAA SWPC: aurora 30-minute forecast', 'https://www.swpc.noaa.gov/products/aurora-30-minute-forecast'],
    ['NOAA SWPC: 3-day Kp forecast', 'https://www.swpc.noaa.gov/products/3-day-forecast'],
    ['Explore Fairbanks: northern lights', 'https://www.explorefairbanks.com/explore-the-area/aurora-season/'],
  ],
  related: ['aurora-map', 'best-time-to-see-the-northern-lights', 'geomagnetic-storm-today'],
};
