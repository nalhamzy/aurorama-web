// Target: "aurora australis" (KP worldwide 10K–100K, rising), "southern lights" (10K–100K),
// "aurora australis new zealand" (10K–100K), "aurora australis tasmania" (1K–10K), "aurora australis tonight" (1K–10K).
// Keyword Planner, 2026-12-09.
// Refresh 2026-12-13: hub links to the Tasmania, New Zealand and Australia guides (written after this page; they now
// own "aurora australis tasmania" / "new zealand"); a table of how often each city's storm level comes round (NOAA
// G-scale days per cycle, via kpOdds) and its dark hours in June vs December; the Bureau of Meteorology's three aurora
// notices (outlook 3–7 days, watch up to 48 h, alert in progress) as worded on sws.bom.gov.au/Aurora, read 2026-12-13.
import { kpOdds } from '../geo.mjs';

const SOUTH = (c) => !c.north;
const MAIN = (c) => ['Australia', 'New Zealand'].includes(c.country);

export default {
  slug: 'southern-lights-aurora-australis',
  published: '2026-12-09',
  updated: '2026-12-13',
  south: true,
  nav: 'Southern lights (aurora australis)',
  dek: 'Where and when to see the aurora australis in Tasmania, New Zealand and mainland Australia, with tonight\'s verdicts.',
  title: 'Southern Lights Tonight: Aurora Australis Forecast',
  description: 'Where to see the southern lights tonight: live aurora australis verdicts for Tasmania, New Zealand and Australia, the best dark spots and the Kp needed.',
  h1: 'Southern lights: where to see the aurora australis',
  lede: 'The southern lights, or aurora australis, are the southern twin of the northern lights, the same glow around the southern magnetic pole. Almost all of it falls over Antarctica and the Southern Ocean, so the places people actually see it from are Tasmania and the south of New Zealand, plus mainland Australia during big storms. Here is tonight\'s answer for each, updated every hour.',
  cities: SOUTH,
  live: (k) => {
    const list = k.by(SOUTH).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const on = list.filter((c) => k.results.get(c.slug)?.tonight.verdict !== 'no');
    const summary = on.length
      ? `${on.length} of ${list.length} southern cities are on GO or MAYBE tonight: ${on.slice(0, 5).map((c) => k.esc(c.name)).join(', ')}.`
      : `No southern city is on GO or MAYBE tonight. The easiest, ${k.esc(list[0].name)}, needs about Kp ${k.fmtKp(list[0].kpNeeded)} and a clear, dark sky.`;
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<figure class="mapfig">${k.polarMap({ rays: k.raysSouth, north: false, rot: 160, dots: list.map((c) => ({ ...c, cls: k.results.get(c.slug)?.tonight.verdict ?? 'no', label: c.place, href: k.href(c.path) })), title: 'The southern aurora oval now' })}<figcaption class="small muted">The southern auroral oval from NOAA's latest OVATION nowcast, seen from above the South Pole, with tonight's verdicts.</figcaption></figure>
<h2 class="h3">How often each city’s storm comes round, and how dark it gets</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Place</th><th class="num">Kp needed</th><th>How often</th><th class="num">Dark hours, Jun / Dec</th></tr></thead><tbody>${list.filter(MAIN).map((c) => `<tr><td><a href="${k.href(c.path)}">${k.esc(c.name)}</a></td><td class="num">${k.fmtKp(c.kpNeeded)}</td><td class="small">${k.esc(kpOdds(c.kpNeeded).short)}</td><td class="num">${c.darkByMonth[5]} / ${c.darkByMonth[11]}</td></tr>`).join('')}</tbody></table></div>
<p class="small muted">Australian and New Zealand cities, easiest first. How often: NOAA’s count of storm days at that level in an 11-year solar cycle, spread over the years; they bunch up around solar maximum. Dark hours: hours with the sun more than 12° below the horizon on the 15th of the month, computed for each city. South American and South African cities are on the live table above; from them the southern oval is further away than their latitude suggests.</p>`;
  },
  sections: [
    { h: 'Guides for Tasmania, New Zealand and Australia', html: '<p>This page covers the whole southern sky. Each place where people actually see the aurora australis has its own guide with tonight’s verdicts, the Kp each dark-sky spot needs and where to go:</p><ul><li><a href="/guides/aurora-australis-tasmania/">Aurora australis in Tasmania</a>: Hobart and Launceston, the Tasmanian spots and how to beat the cloud.</li><li><a href="/guides/aurora-australis-new-zealand/">Aurora australis in New Zealand</a>: six cities and the dark-sky spots from Stewart Island to Tekapo.</li><li><a href="/guides/northern-lights-australia/">Southern lights in mainland Australia</a>: what Melbourne, Adelaide and the rest need, and where to go.</li></ul>' },
    { h: 'Where to see the southern lights', html: '<p>What matters is distance from the southern <i>magnetic</i> pole, which sits off the coast of Antarctica south of Australia. That puts Tasmania and New Zealand\'s South Island closer to the aurora than their map latitude suggests, and South America further away: Ushuaia is further south than Hobart but sees the aurora less often.</p><ul><li><b>Tasmania.</b> The best bet in Australia. Around Hobart, try kunanyi / Mount Wellington, the South Arm Peninsula, Bruny Island and Cockle Creek, the southernmost point you can drive to. Cradle Mountain and the Central Highlands are dark and high.</li><li><b>New Zealand\'s South Island.</b> Invercargill and Bluff, Stewart Island / Rakiura, the Catlins and the Otago Peninsula near Dunedin. Inland, the Aoraki Mackenzie International Dark Sky Reserve around Lake Tekapo and Mount Cook has some of the darkest skies anywhere.</li><li><b>Mainland Australia.</b> The south coast of Victoria (Wilsons Promontory, the Great Ocean Road), South Australia\'s Fleurieu Peninsula and the far south-west of Western Australia catch it during strong storms. Sydney and Brisbane need extreme ones.</li><li><b>Antarctica and sub-Antarctic islands.</b> Under the oval itself, which is where the research stations see it on most dark nights.</li></ul>' },
    { h: 'When to look', html: '<p>The season is the southern winter, roughly <b>March to September</b>, when the nights are long. In December and January the sky in southern New Zealand barely gets dark before 11 pm. The weeks around the equinoxes, March and September, tend to bring more storms. On the night, the best hours are usually 10 pm to 2 am, but during a storm the aurora can appear as soon as it is dark.</p><p>Look <b>south</b>, from somewhere with a clear, low view across the sea or a lake. From Tasmania and New Zealand the aurora usually starts as a glow low on the southern horizon.</p>' },
    { h: 'What it looks like', html: '<p>From the mid-latitudes the southern lights often look like a pale grey or faintly green glow, sometimes with pillars or "beams" rising from it. A phone camera on night mode picks up far more colour than the eye: green from oxygen low down, and pinks and reds higher up. During the big storm of 10–11 May 2024 the aurora australis was photographed across southern Australia and all of New Zealand, in vivid pink and red.</p>' },
    { h: 'What Kp do you need?', html: '<p>Hobart and Invercargill need roughly a minor to moderate storm, Kp 5 or so, for a glow on the horizon. Queenstown, Dunedin and Launceston need a little more, Kp 5½ to 6, and Christchurch about Kp 7. Melbourne and Wellington need a severe storm, around Kp 8. Adelaide, Canberra, Sydney, Perth and Brisbane need an extreme, once-in-decades storm like the one in May 2024. The exact numbers for every city are in the table above and on the <a href="/kp-index/">Kp page</a>. Kp alone never decides it: the cloud forecast, darkness and the moon count just as much, which is why each city gets a verdict, not just a number.</p>' },
    { h: 'Getting an alert', html: '<p>Strong storms come with little warning and often last only a few hours, so most people miss them by not looking at the right time. In Australia the <b>Bureau of Meteorology’s Space Weather Services</b> issues three kinds of aurora notice: an <b>Outlook</b> 3 to 7 days ahead, when a large active region on the Sun, or a significant coronal hole, is turning into a position to send activity our way; a <b>Watch</b> up to 48 hours ahead, only after a significant coronal mass ejection or coronal hole likely to reach Earth; and an <b>Alert</b> when activity good for seeing the aurora is happening, with the latitudes it may reach. You can subscribe on the BoM site. None of them knows whether your sky is clear. The <a href="/app/">Aurorama app</a> checks NOAA data and the cloud forecast for your exact spot every few minutes and sends one push when it turns GO, so you can look south instead of refreshing a page.</p>' },
  ],
  faq: [
    ['Can I see the aurora australis tonight?', 'The table at the top of this page gives tonight\'s verdict for southern Australian and New Zealand cities, updated every hour from NOAA\'s aurora model and the local cloud forecast.'],
    ['Where is the best place to see the southern lights?', 'Tasmania in Australia, and the south of New Zealand\'s South Island: Invercargill, Stewart Island, the Catlins, Dunedin and the dark-sky reserve around Lake Tekapo. Antarctica sees it most of all.'],
    ['What is the best month to see the aurora australis?', 'March to September, the southern winter, when nights are long. March and September, around the equinoxes, tend to bring more geomagnetic storms.'],
    ['Which way do I look for the southern lights?', 'South, toward the South Pole. From Tasmania and New Zealand it usually appears low on the southern horizon first.'],
    ['Is the aurora australis the same as the northern lights?', 'Yes. Both come from the same solar wind hitting Earth\'s magnetic field and happen at the same time, in rings around the two magnetic poles. The southern one is simply seen by fewer people, because there is little land under it.'],
  ],
  sources: [
    ['Australia.com: where to see the southern lights', 'https://www.australia.com/en/things-to-do/nature-and-national-parks/where-to-see-the-southern-lights.html'],
    ['New Zealand: Aurora Australis', 'https://www.newzealand.com/int/feature/aurora-australis/'],
    ['Australian Antarctic Division: aurora', 'https://www.antarctica.gov.au/about-antarctica/ice-and-atmosphere/atmosphere/from-the-ground-to-space/aurora/'],
    ['Bureau of Meteorology: Space Weather Services, aurora', 'https://www.sws.bom.gov.au/Aurora'],
    ['NOAA SWPC: space weather scales (storm days per cycle)', 'https://www.swpc.noaa.gov/noaa-scales-explanation'],
  ],
  related: ['aurora-australis-tasmania', 'aurora-australis-new-zealand', 'northern-lights-australia'],
};
