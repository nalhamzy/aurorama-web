// Target: "northern lights quebec" (Keyword Planner worldwide 100–1K), pulled 2026-12-10.
// SERP 2026-12-10: Bonjour Québec, Espace pour la vie, Québec maritime, Rove and tour operators. They list regions
// but none gives a Kp per place, so "Montreal sees it 1 to 3 nights a month" and "only in the far north" sit side by side.
// Ours: a live verdict for Montreal (Quebec City is not in the city data) and a computed Kp from Kuujjuaq to Mont-Mégantic.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor, kpOdds } from '../geo.mjs';

const HOUR = 3600e3;
const QC = (c) => c.slug === 'montreal-canada';

// Viewing places, north to south. [key, name, lat, lon, note]
const SPOTS = [
  ['kuujjuaq', 'Kuujjuaq (Nunavik)', 58.1, -68.4, 'Largest village in Nunavik, reached by air.'],
  ['fermont', 'Fermont (Côte-Nord)', 52.79, -67.08, 'Mining town near the Labrador border, on Route 389.'],
  ['uapishka', 'Uapishka (Groulx) Mountains, Manicouagan', 51.5, -68.2, 'Remote plateau by the Manicouagan Reservoir.'],
  ['valin', 'Monts-Valin, Saguenay', 48.6, -70.83, 'National park north of the Saguenay fjord.'],
  ['jalbert', 'Lac-Saint-Jean, Val-Jalbert', 48.44, -72.16, 'Wide lake horizon, little light pollution.'],
  ['gaspesie', 'Haute-Gaspésie, Sainte-Anne-des-Monts', 49.12, -66.49, 'North-facing St. Lawrence shore.'],
  ['bic', 'Parc national du Bic (Bas-Saint-Laurent)', 48.37, -68.77, 'Raoul-Roy lookout over the estuary.'],
  ['perce', 'Percé (Gaspésie)', 48.52, -64.21, 'Tip of the peninsula, open sea.'],
  ['quebec', 'Québec City', 46.81, -71.21, 'Provincial capital; city glow hides faint aurora.'],
  ['megantic', 'Mont-Mégantic International Dark Sky Reserve', 45.455, -71.15, 'The world’s first International Dark Sky Reserve.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpNeededFor(Math.abs(geomagneticLatitude(lat, lon))) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const mtl = (k) => k.by(QC)[0]?.kpNeeded ?? kpOf('megantic');

export default {
  slug: 'northern-lights-quebec',
  published: '2026-12-10',
  nav: 'Northern lights in Quebec',
  dek: 'Tonight’s verdict for Montreal, the Kp each Quebec region from Nunavik to Mont-Mégantic needs, and where to drive.',
  title: 'Northern Lights Quebec: Tonight’s Forecast & Best Places',
  description: 'Northern lights in Quebec: tonight’s verdict for Montreal, the Kp each place from Kuujjuaq to Mont-Mégantic needs, and the darkest skies to drive to.',
  h1: 'Northern lights in Quebec: tonight and where to look',
  lede: 'The northern lights in Quebec range from an ordinary night in Nunavik to a storm-night event in Montréal, because the province stretches from under the auroral oval to well south of it. Saguenay, the Côte-Nord and the Gaspé coast sit in between and see it far more often than the cities. Below is tonight’s answer for Montréal, updated every hour from NOAA data and the cloud forecast, and the Kp each Quebec region needs.',
  cities: QC,
  live: (k) => {
    const list = k.by(QC);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length === SPOTS.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}: enough for every place below, Mont-Mégantic included, if the sky is clear and dark.`
      : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} Quebec places below${reach.length ? `, from ${k.esc(reach[0].name)}${reach.length > 1 ? ` to ${k.esc(reach.at(-1).name)}` : ''}` : ''}, if the sky is clear and dark.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td><td class="small">${k.esc(kpOdds(s.kp).short)}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed across Quebec</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Place</th><th class="num">Kp needed</th><th class="num">Next 24 h</th><th>How often</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each place’s geomagnetic latitude with the same model as our city pages (<a href="${k.href('/about/#kp-needed')}">how it works</a>); it is the Kp at which the aurora should show low on the northern horizon from a dark spot, and 0 means the place sits under the auroral oval. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; "how often" uses NOAA’s storm counts per solar cycle. Clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'Why Quebec does better than its latitude suggests', html: `<p>The aurora is centred on the magnetic pole, which lies on the Canadian side of the Arctic, so eastern Canada sits closer to the auroral oval than Europe at the same geographic latitude. That is why the model puts <b>Kuujjuaq at Kp ${k.fmtKp(kpOf('kuujjuaq'))}</b>, under the oval, and <b>Fermont and the Uapishka Mountains at about Kp ${k.fmtKp(kpOf('fermont'))} to ${k.fmtKp(kpOf('uapishka'))}</b>, ordinary activity rather than a storm. <b>Saguenay–Lac-Saint-Jean, the Bas-Saint-Laurent and Haute-Gaspésie need about Kp ${k.fmtKp(kpOf('jalbert'))}</b>, a busy but common night, and <b>Percé about Kp ${k.fmtKp(kpOf('perce'))}</b>. Only around the cities does it take a storm: about Kp ${k.fmtKp(kpOf('quebec'))} for <b>Québec City</b>, ${k.fmtKp(mtl(k))} for <a href="${k.href('/northern-lights/montreal-canada/')}">Montréal</a> and ${k.fmtKp(kpOf('megantic'))} for <b>Mont-Mégantic</b>.</p>` },
    { h: 'Where to go, region by region', html: `<ul><li><b>Nunavik and Kuujjuaq:</b> the far north, under the oval, with aurora on most clear, dark nights in season. There are no roads from the south; you fly in, usually as part of an organised trip. Bonjour Québec names Nunavik and Eeyou Istchee Baie-James as the province’s aurora paradise.</li><li><b>Côte-Nord:</b> Québec maritime calls the Uapishka (Groulx) Mountains by the Manicouagan Reservoir the best area in eastern Quebec, a long drive up Route 389 from Baie-Comeau.</li><li><b>Saguenay–Lac-Saint-Jean:</b> open spaces and little light pollution; Bonjour Québec suggests Monts-Valin, the Saguenay fjord park and Val-Jalbert. A few hours’ drive from Québec City and at the reach of a moderate night.</li><li><b>Gaspésie and Bas-Saint-Laurent:</b> the St. Lawrence shore faces north across a wide estuary, a perfect low horizon. Parc national du Bic (the Raoul-Roy lookout) and Haute-Gaspésie are dark; Percé sees it occasionally.</li><li><b>Mont-Mégantic:</b> the darkest sky in southern Quebec and the most southerly place on this list, so it needs a storm.</li></ul>` },
    { h: 'Mont-Mégantic, Montréal and Québec City', html: `<p>Mont-Mégantic was the world’s first International Dark Sky Reserve, recognised in 2007, and covers almost 5,500 km² around the observatory and the ASTROLab in the Eastern Townships. Its dark sky is a big help, but it lies further south than Saguenay or the Gaspé, so by our model it needs about Kp ${k.fmtKp(kpOf('megantic'))}, more than Québec City. Go when a storm is forecast, not on an ordinary night.</p><p>Montréal and Québec City need a geomagnetic storm, and their sky glow hides the faint part of a display. Bonjour Québec’s advice for Montréal is to get out of the city and away from artificial light. Face north over open ground or water, for example along the St. Lawrence, and take a phone photo toward the north: it often shows colour that the eye reads as grey. Our <a href="${k.href('/camera-settings/')}">camera settings calculator</a> gives the exposure.</p>` },
    { h: 'When Quebec felt a storm: March 1989', html: `<p>On 13 March 1989 a severe geomagnetic storm collapsed the Hydro-Québec grid; in NOAA’s words, “within 90 seconds” six million people were left without power for nine hours. It remains the classic example of what space weather can do to a power grid; see <a href="${k.href('/guides/carrington-event/')}">the Carrington Event</a> for how it compares with the largest storm on record.</p>` },
    { h: 'Season, timing and forecasts', html: `<p>Bonjour Québec gives August to May as the main season in the north, with more activity around the March and September equinoxes; Québec maritime finds February–March and September–October best in the east. Look from about 10 pm to 2 am, on nights near new moon, and check the cloud: in a province this size one region is often clear while another is overcast, so compare forecasts before you choose where to drive. <b>Space Weather Canada</b> (Natural Resources Canada) publishes a geomagnetic forecast by zone, NOAA the global Kp forecast; the verdict above combines NOAA’s aurora model with the local cloud forecast. For the rest of the country, see <a href="${k.href('/guides/northern-lights-canada/')}">northern lights in Canada</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in Quebec?', `Yes. Nunavik sits under the auroral oval, and by our model the Côte-Nord needs about Kp ${k.fmtKp(kpOf('fermont'))} to ${k.fmtKp(kpOf('uapishka'))}, Saguenay–Lac-Saint-Jean and the Gaspé coast about Kp ${k.fmtKp(kpOf('jalbert'))}, and Montréal about Kp ${k.fmtKp(mtl(k))}.`],
    ['Will the northern lights be visible in Montréal tonight?', 'The table at the top of this page answers that, updated every hour from NOAA’s aurora model and the local cloud forecast. The spot table also shows whether tonight’s highest forecast Kp reaches each Quebec region.'],
    ['Where is the best place in Quebec to see the northern lights?', 'Kuujjuaq and Nunavik in the far north, under the auroral oval. Within driving distance of the cities, the Uapishka Mountains on the Côte-Nord, Saguenay–Lac-Saint-Jean and the north shore of the Gaspé are the best bets.'],
    ['Can you see the northern lights at Mont-Mégantic?', `Yes, during geomagnetic storms. The reserve has the darkest sky in southern Quebec, but its latitude means it needs about Kp ${k.fmtKp(kpOf('megantic'))}, so plan a visit around a storm forecast.`],
    ['What happened in Quebec in March 1989?', 'A severe geomagnetic storm on 13 March 1989 collapsed the Hydro-Québec grid. NOAA says six million people lost power for nine hours, the grid failing within 90 seconds.'],
  ],
  sources: [
    ['NOAA NESDIS: when solar storms attack (March 1989 Quebec blackout)', 'https://www.nesdis.noaa.gov/news/when-solar-storms-attack-space-weather-and-our-infrastructure'],
    ['Mont-Mégantic Observatory: International Dark Sky Reserve', 'https://www.omm-astro.ca/en/the-observatory/international-dark-sky-reserve/'],
    ['Bonjour Québec: northern lights from north to south', 'https://www.bonjourquebec.com/en/blog/inspirations/northern-lights-when-they-light-sky-north-south'],
    ['Québec maritime: northern lights over eastern Québec', 'https://quebecmaritime.ca/en/blog/northern-lights-when-the-sky-dances-over-eastern-quebec'],
    ['Space Weather Canada: geomagnetic forecast by zone', 'https://www.spaceweather.gc.ca/forecast-prevision/short-court/zone-en.php'],
  ],
  related: ['northern-lights-canada', 'northern-lights-ontario', 'northern-lights-new-york'],
};
