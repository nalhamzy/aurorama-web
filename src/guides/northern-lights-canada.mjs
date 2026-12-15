// Target: "northern lights canada" (Keyword Planner worldwide 10K–100K, low competition), with
// "northern lights forecast canada". Keyword Planner, 2026-12-09.
// Most ranking pages are travel listicles with no live data, or Space Weather Canada's zonal forecast, which
// gives one quiet/unsettled/stormy word per zone. Ours gives every Canadian city a verdict and each dark-sky spot a Kp.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor } from '../geo.mjs';

const HOUR = 3600e3;
const CAN = (c) => c.country === 'Canada';

// Viewing spots that are not city pages, north to south. Kp needed comes from the same model as the city pages.
const SPOTS = [
  ['Dawson City (Yukon)', 64.06, -139.43, 'Klondike town under the auroral oval; dark skies from late August.'],
  ['Kluane National Park, Haines Junction (Yukon)', 60.75, -137.51, 'Mountain lakes and almost no artificial light.'],
  ['Wood Buffalo National Park, Fort Smith (NWT/Alberta)', 60.0, -111.89, 'The world’s largest Dark-Sky Preserve.'],
  ['Elk Island National Park (Alberta)', 53.6, -112.87, 'Beaver Hills Dark Sky Preserve, under an hour from Edmonton.'],
  ['Jasper National Park (Alberta)', 52.87, -118.08, 'Dark-Sky Preserve of over 11,000 km², with a town inside it.'],
  ['Grasslands National Park (Saskatchewan)', 49.15, -107.4, 'Dark-Sky Preserve on the open prairie; a flat northern horizon.'],
  ['Gros Morne National Park (Newfoundland)', 49.6, -57.78, 'Remote west coast of Newfoundland, little light pollution.'],
  ['Torrance Barrens (Ontario)', 44.94, -79.51, 'Dark-sky preserve in Muskoka, about two hours north of Toronto.'],
  ['Mont-Mégantic (Quebec)', 45.46, -71.15, 'The world’s first International Dark Sky Reserve.'],
  ['Point Pelee National Park (Ontario)', 41.96, -82.52, 'Dark-Sky Preserve at the southern tip of mainland Canada.'],
  ['Kejimkujik National Park (Nova Scotia)', 44.4, -65.2, 'Dark-Sky Preserve in the heart of Nova Scotia.'],
].map(([name, lat, lon, note]) => ({ name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));

export default {
  slug: 'northern-lights-canada',
  published: '2026-12-10',
  updated: '2026-12-15',
  nav: 'Northern lights in Canada',
  dek: 'Tonight’s verdict for 17 Canadian cities, the Kp each dark-sky park needs, and where to go.',
  title: 'Northern Lights Canada: Tonight’s Forecast & Best Places',
  description: 'Northern lights forecast for Canada: live verdicts for 17 cities from Yellowknife to Halifax, the Kp each dark-sky park needs, and when to go.',
  h1: 'Northern lights in Canada: tonight’s forecast and where to go',
  lede: 'The northern lights in Canada are an everyday event in the North and an occasional treat in the south. Yellowknife, Whitehorse and Churchill sit under the auroral oval and see it on most clear, dark nights; Calgary, Winnipeg and Edmonton need a modest boost; Toronto, Montreal and Halifax need a real geomagnetic storm. Below is tonight’s verdict for every Canadian city we cover, updated every hour from NOAA data and the cloud forecast, and the Kp each dark-sky park needs.',
  cities: CAN,
  live: (k) => {
    const list = k.by(CAN).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const south = SPOTS.filter((s) => s.kp > 0);
    const southReach = south.filter((s) => s.kp <= peak);
    const summary = `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. In the Yukon and the Northwest Territories that does not matter much: the aurora is there on any clear, dark night. ${southReach.length
      ? `Further south it is enough for ${southReach.length} of the ${south.length} parks below, as far as ${k.esc(southReach.at(-1).name)}, if the sky is clear.`
      : `Further south it is not enough: even Elk Island, the easiest park below the territories, needs about Kp ${k.fmtKp(south[0].kp)}.`}`;
    const kpCell = (kp) => (kp <= 0 ? '0 <span class="small muted">(any dark night)</span>' : k.fmtKp(kp));
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${kpCell(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Canada’s dark-sky parks</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages; it is the Kp at which the aurora should show low on the northern horizon. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: [
    { h: 'Why Canada is one of the best countries for the aurora', html: `<p>The aurora follows the magnetic pole, not the geographic one, and the geomagnetic pole, the axis the aurora rings around, sits over the Canadian Arctic. That puts the auroral oval, the ring where the lights live on a normal night, straight across the Yukon, the Northwest Territories, northern Saskatchewan and Manitoba, and Hudson Bay. It is why Canada sees the aurora further south than Europe does at the same map latitude: Edmonton, at 53.5° N, needs about Kp 1½, while Dublin, at the same latitude, needs about Kp 7.</p><p>In practice Canada falls into three bands. <b>Under the oval</b> (Yellowknife, Whitehorse, Churchill, Dawson City): the aurora is overhead on ordinary nights and the forecast that matters is the cloud. <b>The prairies and the Rockies</b> (Edmonton, Saskatoon, Winnipeg, Calgary, Banff): Kp 1½ to 3, so a few nights a month in a dark place. <b>The south-east</b> (Ottawa, Montreal, Toronto, Halifax): Kp 5 to 7, which means a geomagnetic storm. See every city’s number on the <a href="/kp-index/">Kp index page</a>.</p>` },
    { h: 'Where to see the northern lights in Canada', html: `<ul><li><b><a href="/northern-lights/yellowknife-canada/">Yellowknife</a>, Northwest Territories:</b> the best-known aurora town in the country, flat, with lots of clear winter nights. The Canadian Space Agency’s AuroraMAX camera streamed the sky from here. Our <a href="/trips/yellowknife/">Yellowknife trip guide</a> covers when to go and what to book.</li><li><b>Whitehorse and the Yukon:</b> mountains and lakes under the oval; Kluane National Park and the Klondike around Dawson City are almost free of artificial light.</li><li><b>Wood Buffalo National Park:</b> the world’s largest Dark-Sky Preserve, on the Alberta and NWT border, reached from Fort Smith.</li><li><b>Churchill, Manitoba:</b> on Hudson Bay, best known for polar bears in autumn and for the aurora from January to March.</li><li><b>Jasper and Banff, Alberta:</b> Jasper National Park is a Dark-Sky Preserve of over 11,000 km² and holds a Dark Sky Festival every October. <a href="/northern-lights/banff-canada/">Banff</a> needs about Kp 3.</li><li><b>Closer to the big cities:</b> Elk Island near Edmonton, Torrance Barrens north of Toronto and Mont-Mégantic east of Montreal give the darkness the south needs during a storm.</li></ul>` },
    { h: 'Guides for each province', html: `<p>This page is the national view. Each of these has its own live table, with the Kp every viewing place needs:</p><ul><li><a href="/guides/northern-lights-bc/">Northern lights in BC</a>: Vancouver and the Alaska Highway, where the north-east needs no storm at all.</li><li><a href="/guides/northern-lights-alberta/">Northern lights in Alberta</a>: Edmonton, Calgary and the dark sky preserves from Wood Buffalo to Waterton; the mountain lakes are in the <a href="/guides/northern-lights-banff/">Banff and Jasper guide</a>.</li><li><a href="/guides/northern-lights-ontario/">Northern lights in Ontario</a>: Toronto, Ottawa and Thunder Bay, and how much a drive north changes the odds.</li><li><a href="/guides/northern-lights-quebec/">Northern lights in Quebec</a>: Montreal and the regions from Nunavik to Mont-Mégantic.</li><li>The North: <a href="/guides/northern-lights-whitehorse/">Whitehorse and the Yukon</a>, <a href="/trips/yellowknife/">Yellowknife</a> and <a href="/guides/northern-lights-churchill/">Churchill</a>.</li></ul>` },
    { h: 'Best time of year and night', html: `<p>The aurora is there all year, but you need a dark sky to see it. In the North that rules out early May to early August, when the nights are too bright or never get dark at all. The Yellowknife and Whitehorse season runs from late August to mid-April: autumn brings milder nights and reflections on unfrozen lakes, while December to March brings the longest nights, the coldest air and the most clear skies. In southern Canada you can look all year, but the long nights of autumn and winter give more chances.</p><p>Look between about 10 pm and 2 am, local time. A bright moon washes out faint displays; the nights around new moon are best. Use the <a href="/camera-settings/">camera settings calculator</a> for the exposure: in the south a phone photo often shows colour the eye cannot.</p>` },
    { h: 'What a storm does in southern Canada', html: `<p>When the Kp index reaches 5 or more, a geomagnetic storm, the oval spreads south and the lights can reach the populated south. The 10–11 May 2024 storm, the strongest in about two decades, put the aurora over Toronto, Montreal, Vancouver and Halifax, and it was seen well into the United States. Storms like that are rare; Kp 5 to 6 storms come several times a year around solar maximum, which peaked in late 2024, and less often as the cycle winds down. Read <a href="/guides/geomagnetic-storm-today/">geomagnetic storm today</a> for what the levels mean.</p>` },
    { h: 'Canadian forecasts and alerts', html: `<p><b>Space Weather Canada</b>, run by Natural Resources Canada, publishes a zonal forecast that rates the polar, auroral and sub-auroral zones as quiet, unsettled or stormy for the next 6 and 24 hours. <b>NOAA’s Space Weather Prediction Center</b> publishes the Kp forecast and the OVATION aurora model that our verdicts use. Neither checks the clouds over your spot; the verdicts above do, and the <a href="/app/">Aurorama app</a> sends one alert when your exact location turns GO.</p>` },
  ],
  faq: [
    ['Where is the best place to see the northern lights in Canada?', 'Yellowknife in the Northwest Territories, followed by Whitehorse and the Yukon, Churchill in Manitoba and Wood Buffalo National Park. All sit under the auroral oval, where the aurora shows on most clear, dark nights.'],
    ['When is the best time to see the northern lights in Canada?', 'From late August to mid-April in the North, between about 10 pm and 2 am. December to March gives the longest nights; late August and September give milder weather. In summer the northern sky stays too bright.'],
    ['Can you see the northern lights in Toronto, Montreal or Vancouver?', 'Only during geomagnetic storms. Vancouver and Ottawa need about Kp 5, Montreal about Kp 5½ and Toronto about Kp 6, and you need to get away from the city lights. The live table at the top shows tonight’s verdict for each.'],
    ['Can you see the northern lights in Banff or Jasper?', 'Yes, a few nights a month. Banff needs about Kp 3 and Jasper about Kp 2½ to see it low in the north. Jasper National Park is a Dark-Sky Preserve, which helps a lot.'],
    ['Is there a northern lights forecast for Canada?', 'Yes. This page gives an hourly verdict for 17 Canadian cities that combines NOAA’s aurora model with the local cloud forecast. Space Weather Canada also publishes a zonal magnetic activity forecast for the polar, auroral and sub-auroral zones.'],
  ],
  sources: [
    ['Space Weather Canada (Natural Resources Canada): zonal review and forecast', 'https://spaceweather.gc.ca/forecast-prevision/short-court/zone-en.php'],
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['NOAA SWPC: 3-day Kp forecast', 'https://www.swpc.noaa.gov/products/3-day-forecast'],
    ['Parks Canada: Jasper National Park Dark-Sky Preserve', 'https://parks.canada.ca/pn-np/ab/jasper/gestion-management/designation/cieletoile-darksky'],
    ['Parks Canada: Wood Buffalo National Park dark sky', 'https://parks.canada.ca/pn-np/nt/woodbuffalo/activ/ciel-sky'],
  ],
  related: ['northern-lights-ontario', 'northern-lights-alberta', 'northern-lights-bc', 'aurora-map'],
};
