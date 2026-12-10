// Target: "northern lights faroe islands" (Keyword Planner worldwide 100–1K), pulled 2026-12-10.
// SERP 2026-12-10: Visit Faroe Islands guide, rove.me, guidetofaroeislands.fo, Lonely Planet best-time pages, blogs.
// They list villages and months but none says how little activity the Faroes need, nor how cloudy Tórshavn is
// by the numbers. Ours: live verdict for Tórshavn, computed Kp per spot, DMI's cloud normals, dark hours by month.
// The Denmark guide also matches Tórshavn; both link from the city page, which is fine.
import { geomagneticLatitude } from '../model.mjs';
import { kpNeededFor, kpOdds } from '../geo.mjs';

const HOUR = 3600e3;
const FO = (c) => c.country === 'Faroe Islands';
const kpAt = (lat, lon) => kpNeededFor(Math.abs(geomagneticLatitude(lat, lon)));
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// Viewing spots named by Visit Faroe Islands, north to south. [key, name, lat, lon, note]
const SPOTS = [
  ['vidareidi', 'Viðareiði, Viðoy', 62.36, -6.53, 'Village on Viðoy, one of the northernmost islands.'],
  ['gjogv', 'Gjógv, Eysturoy', 62.33, -6.94, 'Village on the north coast of Eysturoy.'],
  ['tjornuvik', 'Tjørnuvík, Streymoy', 62.29, -7.14, 'Village at the northern end of Streymoy.'],
  ['gasadalur', 'Gásadalur and Bøur, Vágar', 62.11, -7.43, 'West coast near the Múlafossur waterfall.'],
  ['sornfelli', 'Sornfelli, on the Oyggjarvegur road', 62.07, -6.96, 'Mountain road above Tórshavn; can rise above low cloud.'],
  ['velbastadur', 'Velbastaður, Streymoy', 61.98, -6.84, 'Cliffside village a short drive from Tórshavn.'],
  ['sandoy', 'Sandoy', 61.84, -6.8, 'Flat island with wide open skies.'],
  ['sudoroy', 'Suðuroy', 61.56, -6.81, 'Southernmost island, little light pollution.'],
].map(([key, name, lat, lon, note]) => ({ key, name, note, kp: kpAt(lat, lon) }));
const kpOf = (key) => SPOTS.find((s) => s.key === key).kp;
const tor = (k) => k.by((c) => c.slug === 'torshavn-faroe-islands')[0];
const torKp = (k) => tor(k)?.kpNeeded ?? kpOf('velbastadur');
// Months when Tórshavn never gets darker than nautical twilight (sun under 12 degrees), from the city data.
const lightMonths = (k) => {
  const d = tor(k)?.darkByMonth;
  if (!d) return 'May to July';
  const m = d.map((h, i) => (h < 0.5 ? MONTHS[i] : null)).filter(Boolean);
  return m.length > 1 ? `${m[0]} to ${m.at(-1)}` : m[0] ?? 'midsummer';
};
const darkDec = (k) => tor(k)?.darkByMonth?.[11];

export default {
  slug: 'northern-lights-faroe-islands',
  published: '2026-12-10',
  nav: 'Northern lights in the Faroe Islands',
  dek: 'Tonight’s verdict for Tórshavn, the Kp each Faroese viewing spot needs, and how to beat the Atlantic cloud.',
  title: 'Northern Lights Faroe Islands: Tonight & Where to Look',
  description: 'Can you see the northern lights in the Faroe Islands tonight? Live verdict for Tórshavn, the Kp each spot needs, and how to beat the cloud.',
  h1: 'Northern lights in the Faroe Islands: tonight and where to look',
  lede: 'Can you see the northern lights in the Faroe Islands? Yes, and you need far less solar activity than in Denmark or the British Isles: the islands sit close to the auroral oval, so a quiet-to-moderate night can be enough. The hard part is the sky, not the sun. Below is tonight’s answer for Tórshavn, updated every hour from NOAA data and the cloud forecast, and the Kp each Faroese viewing spot needs.',
  cities: FO,
  live: (k) => {
    const list = k.by(FO).sort((a, b) => a.kpNeeded - b.kpNeeded);
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const reach = SPOTS.filter((s) => s.kp <= peak);
    const summary = reach.length === SPOTS.length
      ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}, enough for every spot in the islands. In the Faroes the question tonight is cloud and darkness: check Tórshavn’s verdict below, which includes the cloud forecast.`
      : reach.length
        ? `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}. That is enough for ${reach.length} of the ${SPOTS.length} spots below, if the sky is clear and dark.`
        : `The highest Kp forecast for the next 24 hours is ${peak.toFixed(1)}, a very quiet sun. Even ${k.esc(SPOTS[0].name)} needs about Kp ${k.fmtKp(SPOTS[0].kp)}, so only a faint glow low in the north is likely tonight.`;
    const rows = SPOTS.map((s) => `<tr><td>${k.esc(s.name)}<br><span class="small muted">${k.esc(s.note)}</span></td><td class="num">${k.fmtKp(s.kp)}</td><td>${k.esc(kpOdds(s.kp).short)}</td><td class="num">${s.kp <= peak ? '<b>in reach</b>' : '<span class="muted">not tonight</span>'}</td></tr>`).join('');
    return `<p class="lead">${summary}</p>${k.cityBoard(list)}
<h2 class="h3">Kp needed at Faroese viewing spots</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>Spot</th><th class="num">Kp needed</th><th>How often, on clear dark nights</th><th class="num">Next 24 h</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">Kp needed is worked out from each spot’s geomagnetic latitude with the same model as our city pages (<a href="/about/#kp-needed">how it works</a>); it is the Kp at which the aurora should show on the northern horizon. "In reach" compares it with NOAA’s highest Kp forecast for the next 24 hours; clouds can still spoil it.</p>
<h2 class="h3">Kp index: the last day and the next three</h2>${k.kpChart(k.space, k.now)}`;
  },
  sections: (k) => [
    { h: 'How often can you see it in the Faroes?', html: `<p>Often, as far as the sun is concerned. By our model the Kp index (0 to 9) needs to reach only about <b>${k.fmtKp(Math.max(torKp(k), ...SPOTS.map((s) => s.kp)))} anywhere in the islands</b>, from Viðareiði in the north to Suðuroy in the south, <a href="/northern-lights/torshavn-faroe-islands/">Tórshavn</a> included. That is ordinary activity, not a storm, so on many clear, dark nights from autumn to spring there is some aurora in the northern sky, and in a storm (Kp 5 and up) it can climb overhead and spread south. Compare Copenhagen, which needs a storm: see the <a href="/guides/northern-lights-denmark/">Denmark guide</a>.</p><p>So unlike Denmark proper or Scotland, the Faroes do not have to wait for a storm. What you do wait for is a gap in the cloud.</p>` },
    { h: 'The real problem: Atlantic cloud', html: `<p>The Danish Meteorological Institute’s climate normals for Tórshavn are blunt. Over 2008–2020 the average cloud cover was 76%, and only about 4 days a year counted as clear (under 20% cloud), against about 179 overcast days. December, January and February average 74% cloud. December has about 23 hours of bright sunshine in the whole month.</p><p>Averages hide the gaps, though. The weather comes off the Atlantic in quick succession, so a cloudy evening can open up for an hour, and one side of an island can be clear while the other is not. How to use that:</p><ul><li>Check the hourly cloud forecast, not just the day’s: the verdict for Tórshavn above does this for you.</li><li>Stay flexible and be ready to drive: most of the islands are linked by tunnels, bridges or ferries, so a clear patch is often within reach.</li><li>Visit Faroe Islands notes that Sornfelli, on the mountain road above Tórshavn, can sit above the clouds.</li><li>Give it several nights. A single-night trip is a gamble here.</li></ul>` },
    { h: 'Where to watch', html: `<p>Visit Faroe Islands recommends getting away from town lights to the darker, more remote parts of the islands. Its picks, which make up the table above:</p><ul><li><b>Viðareiði</b> on Viðoy, one of the northernmost islands, where Visit Faroe Islands says the only lights are the stars.</li><li><b>Gjógv, Funningur and Tjørnuvík</b>, the northern villages of Eysturoy and Streymoy, ringed by mountains.</li><li><b>Gásadalur and Bøur</b> on Vágar, near the Múlafossur waterfall.</li><li><b>The Oyggjarvegur road</b> out of Tórshavn, with Norðadalur and Sornfelli.</li><li><b>Velbastaður</b>, a short drive from Tórshavn, looking out to Hestur and Koltur.</li><li><b>Sandoy and Suðuroy</b>, the flat and the far-south options, with little light.</li></ul><p>Because the islands are steep, a mountain to the north can hide a low display. When the aurora is quiet, pick a spot with an open northern view; when it is strong, it may be overhead and anywhere works. Test a spot with our <a href="/check/">check your spot</a> tool.</p>` },
    { h: 'Season and darkness', html: `<p>The Faroes are at 62°N, so summer nights stay light. By our sky calculation for Tórshavn the sun never gets 12° below the horizon in ${lightMonths(k)}, so there is no proper darkness for the aurora then. In December there are about ${darkDec(k) ?? 14} hours of darkness a night. Visit Faroe Islands suggests November to February, and the dark season runs from about September to March; equinox months tend to bring more geomagnetic activity. A bright moon washes out faint displays, so new-moon weeks are best.</p>` },
    { h: 'Photographing it', html: `<p>Wind is the Faroese photographer’s enemy: use a sturdy tripod, weigh it down, and shelter behind the car or a wall. Exposures of 2 to 10 seconds at ISO 1600 to 3200 suit an active display; a phone’s night mode works if you brace it. Waterfalls and sea stacks make the classic foregrounds, but stay well back from cliff edges in the dark and wind. Our <a href="/camera-settings/">camera settings calculator</a> gives exact settings, and the <a href="/app/">Aurorama app</a> sends one alert when Tórshavn turns GO. For a place with far more clear nights, see our <a href="/trips/iceland/">Iceland trip guide</a>.</p>` },
  ],
  faq: (k) => [
    ['Can you see the northern lights in the Faroe Islands?', `Yes. By our model Tórshavn needs only about Kp ${k.fmtKp(torKp(k))}, ordinary activity, so on many clear, dark nights from September to March there is some aurora to the north. Clear nights are the hard part: Tórshavn averages 76% cloud cover.`],
    ['Will the northern lights be visible in the Faroe Islands tonight?', 'The verdict for Tórshavn at the top of this page answers that, updated every hour from NOAA’s aurora model and the local cloud forecast, and the spot table compares each place’s Kp with the highest Kp forecast for the next 24 hours.'],
    ['What is the best month to see the northern lights in the Faroe Islands?', `Any month from September to March, with November to February giving the longest nights. In ${lightMonths(k)} it never gets properly dark, so the aurora cannot be seen.`],
    ['Where is the best place in the Faroe Islands to see the northern lights?', 'A dark spot away from town lights with an open view north: Viðareiði in the Northern Isles, the villages of Gjógv and Tjørnuvík, Gásadalur on Vágar, or the Oyggjarvegur road above Tórshavn. On a cloudy night the best place is wherever the clouds break.'],
    ['Which direction should I look?', 'North first. On quiet nights the aurora sits in the northern sky; in a storm it can climb overhead and even show to the south, so look up as well.'],
  ],
  sources: [
    ['Visit Faroe Islands: northern lights guide', 'https://visitfaroeislands.com/en/see-do/guides/northern-lights-guide'],
    ['DMI: Tórshavn climate normals 1991–2020 (report 21-13)', 'https://www.dmi.dk/fileadmin/Rapporter/2021/DMI_report_21_13_Faroe.pdf'],
    ['NOAA SWPC: aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'],
    ['NOAA SWPC: 3-day Kp forecast', 'https://www.swpc.noaa.gov/products/3-day-forecast'],
  ],
  related: ['northern-lights-denmark', 'northern-lights-iceland', 'northern-lights-scotland'],
};
