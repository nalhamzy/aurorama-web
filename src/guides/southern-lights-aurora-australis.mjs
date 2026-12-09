// Target: "aurora australis" (KP worldwide 10K–100K, rising), "southern lights" (10K–100K),
// "aurora australis new zealand" (10K–100K), "aurora australis tasmania" (1K–10K), "aurora australis tonight" (1K–10K).
// Keyword Planner, 2026-12-09.
const SOUTH = (c) => !c.north;

export default {
  slug: 'southern-lights-aurora-australis',
  published: '2026-12-09',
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
<figure class="mapfig">${k.polarMap({ rays: k.raysSouth, north: false, rot: 160, dots: list.map((c) => ({ ...c, cls: k.results.get(c.slug)?.tonight.verdict ?? 'no', label: c.place, href: k.href(c.path) })), title: 'The southern aurora oval now' })}<figcaption class="small muted">The southern auroral oval from NOAA's latest OVATION nowcast, seen from above the South Pole, with tonight's verdicts.</figcaption></figure>`;
  },
  sections: [
    { h: 'Where to see the southern lights', html: '<p>What matters is distance from the southern <i>magnetic</i> pole, which sits off the coast of Antarctica south of Australia. That puts Tasmania and New Zealand\'s South Island closer to the aurora than their map latitude suggests, and South America further away: Ushuaia is further south than Hobart but sees the aurora less often.</p><ul><li><b>Tasmania.</b> The best bet in Australia. Around Hobart, try kunanyi / Mount Wellington, the South Arm Peninsula, Bruny Island and Cockle Creek, the southernmost point you can drive to. Cradle Mountain and the Central Highlands are dark and high.</li><li><b>New Zealand\'s South Island.</b> Invercargill and Bluff, Stewart Island / Rakiura, the Catlins and the Otago Peninsula near Dunedin. Inland, the Aoraki Mackenzie International Dark Sky Reserve around Lake Tekapo and Mount Cook has some of the darkest skies anywhere.</li><li><b>Mainland Australia.</b> The south coast of Victoria (Wilsons Promontory, the Great Ocean Road), South Australia\'s Fleurieu Peninsula and the far south-west of Western Australia catch it during strong storms. Sydney and Brisbane need extreme ones.</li><li><b>Antarctica and sub-Antarctic islands.</b> Under the oval itself, which is where the research stations see it on most dark nights.</li></ul>' },
    { h: 'When to look', html: '<p>The season is the southern winter, roughly <b>March to September</b>, when the nights are long. In December and January the sky in southern New Zealand barely gets dark before 11 pm. The weeks around the equinoxes, March and September, tend to bring more storms. On the night, the best hours are usually 10 pm to 2 am, but during a storm the aurora can appear as soon as it is dark.</p><p>Look <b>south</b>, from somewhere with a clear, low view across the sea or a lake. From Tasmania and New Zealand the aurora usually starts as a glow low on the southern horizon.</p>' },
    { h: 'What it looks like', html: '<p>From the mid-latitudes the southern lights often look like a pale grey or faintly green glow, sometimes with pillars or "beams" rising from it. A phone camera on night mode picks up far more colour than the eye: green from oxygen low down, and pinks and reds higher up. During the big storm of 10–11 May 2024 the aurora australis was photographed across southern Australia and all of New Zealand, in vivid pink and red.</p>' },
    { h: 'What Kp do you need?', html: '<p>Hobart and Invercargill need roughly a minor to moderate storm, Kp 5 or so, for a glow on the horizon. Queenstown, Dunedin and Launceston need a little more, Kp 5½ to 6, and Christchurch about Kp 7. Melbourne and Wellington need a severe storm, around Kp 8. Adelaide, Canberra, Sydney, Perth and Brisbane need an extreme, once-in-decades storm like the one in May 2024. The exact numbers for every city are in the table above and on the <a href="/kp-index/">Kp page</a>. Kp alone never decides it: the cloud forecast, darkness and the moon count just as much, which is why each city gets a verdict, not just a number.</p>' },
    { h: 'Getting an alert', html: '<p>Strong storms come with little warning and often last only a few hours, so most people miss them by not looking at the right time. The <a href="/app/">Aurorama app</a> checks NOAA data and the cloud forecast for your exact spot every few minutes and sends one push when it turns GO, so you can look south instead of refreshing a page.</p>' },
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
    ['Discover Tasmania: how to see the Aurora Australis', 'https://www.discovertasmania.com.au/stories/southern-lights/'],
    ['New Zealand: Aurora Australis', 'https://www.newzealand.com/int/feature/aurora-australis/'],
    ['Australian Antarctic Program: auroras', 'https://www.antarctica.gov.au/about-antarctica/weather-and-climate/weather/auroras/'],
    ['Bureau of Meteorology: Space Weather Services, aurora', 'https://www.sws.bom.gov.au/Aurora'],
  ],
  related: ['geomagnetic-storm-today', 'northern-lights-tonight-uk'],
};
