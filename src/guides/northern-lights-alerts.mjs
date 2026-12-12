// Target: "aurora alerts" (1K–10K), "northern lights alert" (1K–10K), "aurora borealis alerts" (1K–10K), "northern lights
// notification" / "aurora borealis notification" (100–1K each). Keyword Planner, United States, "discover new keywords"
// pull by the main session, 2026-12-12. Until now these were secondaries of /app/; /app/ keeps "aurora app" and
// "aurora alert app" (the app's own page) and links here for the explainer.
// SERP check 2026-12-12 (web search): NOAA SWPC subscription page, AuroraWatch UK, app-store pages and app makers'
// blogs. None explains which alert to set for a given place, or shows why one Kp alert means three different things in
// Fairbanks, Minneapolis and London. Ours: NOAA's watch / warning / alert definitions as SWPC words them, the four kinds of
// alert compared, a live table of what each NOAA threshold means for 12 cities, and every city we cover grouped by
// the Kp alert worth setting there (from the site's Kp-needed model).
const HOUR = 3600e3;
const EXAMPLES = ['tromso-norway', 'fairbanks-alaska', 'reykjavik-iceland', 'calgary-canada', 'minneapolis-minnesota', 'hobart-australia', 'edinburgh-scotland', 'dunedin-new-zealand', 'seattle-washington', 'chicago-illinois', 'new-york-new-york', 'london-uk'];
// NOAA thresholds a subscriber can choose: K-index alerts at 4, 5 (G1), 6 (G2), 7 (G3).
const THRESH = [[4, 'K4 alert'], [5, 'K5 / G1'], [6, 'K6 / G2'], [7, 'K7 / G3']];
const BANDS = [
  [-99, 0, 'No Kp alert needed: under the oval', 'The aurora is there on most clear, dark nights. A Kp alert adds little; what you need is a cloud and darkness check.'],
  [0, 3, 'Set a Kp 1 to 3 alert', 'A quiet-to-unsettled night reaches you; NOAA’s K4 alerts will fire for nights that are already good.'],
  [3, 5, 'Set a Kp 3½ to 5 alert', 'NOAA’s K4 and K5 (G1) alerts are about right here.'],
  [5, 7, 'Set a Kp 5½ to 7 alert', 'Only storms reach you; a K4 alert will fire on many nights you cannot see anything. Start at G2 (K6).'],
  [7, 99, 'Set a Kp 7½ or higher alert', 'Only strong storms (G3 and up) reach you, a few nights in an active year.'],
];

export default {
  slug: 'northern-lights-alerts',
  kind: 'live',
  published: '2026-12-12',
  nav: 'Northern lights alerts',
  dek: 'The four kinds of aurora alert, what NOAA’s watches, warnings and alerts mean, and which Kp alert to set for where you live.',
  title: 'Aurora Alerts: Which Northern Lights Alert to Set',
  description: 'Aurora alerts explained: NOAA watches, warnings and alerts, Kp, oval and cloud-based alerts, and the Kp alert worth setting for your city. Live data.',
  h1: 'Aurora alerts: which northern lights alert to set, and why most misfire',
  lede: 'An aurora alert can mean four different things: NOAA forecasting a storm days ahead, solar wind data warning of one within the hour, a magnetometer showing that it has started, or a check that the aurora, the clouds and the dark all line up at your spot. Most alert services send the first three, and they treat everyone the same, but the same Kp means something completely different in Fairbanks, Minneapolis and London. Below: what each alert type tells you, a live table of what NOAA’s thresholds mean in 12 cities, and the Kp alert worth setting for every place we cover.',
  live: (k) => {
    const slots = (k.space.kp?.slots ?? []).filter((s) => s.time + 3 * HOUR > k.now && s.time < k.now + 24 * HOUR);
    const peak = slots.reduce((m, s) => Math.max(m, s.kp), 0);
    const now = (k.space.live?.kpFresh?.(k.now) ? k.space.live.kpNow : null);
    const list = EXAMPLES.map((s) => k.cities.find((c) => c.slug === s)).filter(Boolean);
    const cell = (c, t) => (c.kpNeeded <= 0 ? '<span class="muted">already there</span>' : c.kpNeeded <= t ? '<b>reaches you</b>' : '<span class="muted">too low</span>');
    const rows = list.map((c) => `<tr><td><a href="${k.href(c.path)}">${k.esc(c.name)}</a></td><td class="num">${k.fmtKp(c.kpNeeded)}</td>${THRESH.map(([t]) => `<td class="num">${cell(c, t)}</td>`).join('')}</tr>`).join('');
    return `<p class="lead">${Number.isFinite(now) ? `NOAA’s estimated Kp right now: <b>${now.toFixed(1)}</b>. ` : ''}Highest Kp forecast for the next 24 hours: <b>${peak.toFixed(1)}</b>.</p>
<h2 class="h3">What each NOAA threshold means in 12 cities</h2>
<div class="tablewrap"><table class="kptable"><thead><tr><th>City</th><th class="num">Kp needed</th>${THRESH.map(([, l]) => `<th class="num">${l}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">"Reaches you": at that Kp the aurora should show low on the poleward horizon from a dark spot near the city. "Too low": the alert fires but the aurora stays out of sight there. "Already there": the city sits under the auroral oval, so the aurora is up on quiet nights and the alert tells you little. Kp needed comes from each city’s geomagnetic latitude (<a href="${k.href('/about/#kp-needed')}">how it works</a>).</p>
<h2 class="h3">Tonight in the same cities</h2>${k.cityBoard(list)}`;
  },
  sections: (k) => {
    const byBand = BANDS.map(([lo, hi, h, note]) => {
      const cs = k.cities.filter((c) => c.kpNeeded > lo && c.kpNeeded <= hi).sort((a, b) => a.kpNeeded - b.kpNeeded);
      return cs.length ? `<h3>${k.esc(h)} (${cs.length} places)</h3><p>${k.esc(note)}</p><p class="small">${cs.map((c) => `<a href="${k.href(c.path)}">${k.esc(c.name)}</a> ${k.fmtKp(c.kpNeeded)}`).join(' · ')}</p>` : '';
    }).join('');
    const c = (s) => k.cities.find((x) => x.slug === s);
    const mn = c('minneapolis-minnesota'), ld = c('london-uk'), fb = c('fairbanks-alaska');
    return [
      { h: 'The four kinds of aurora alert', html: `<ol><li><b>Storm watches (days ahead).</b> NOAA’s Space Weather Prediction Center issues a Geomagnetic Storm Watch from a forecast, usually after a coronal mass ejection leaves the Sun. It can cover today through the third day ahead, up to 72 hours of lead time, and SWPC says it carries a lower degree of confidence in both intensity and timing than a warning. K-index watches are issued when the highest predicted Kp for a day is 5, 6, 7 or 8 and above (G1 to G4).</li><li><b>Warnings (minutes to hours ahead).</b> A Geomagnetic Storm Warning is driven by solar wind measured upstream of Earth, so it is more reliable on timing and strength, but SWPC says it is generally issued only minutes to a couple of hours ahead. K-index warnings go out when an estimated Kp of 4, 5, 6 or 7 and above is expected.</li><li><b>Alerts (it is happening).</b> A Geomagnetic Storm Alert comes from ground magnetometers and, in SWPC’s words, is a characterization of what is occurring now. K-index alerts go out when NOAA’s estimated Kp reaches 4, 5, 6, 7, 8 or 9. Regional services such as AuroraWatch UK (green, yellow, amber, red from UK magnetometers) work the same way for one country.</li><li><b>Sky alerts (is it worth going out here?).</b> These combine the aurora forecast with your darkness, cloud and moon. NOAA’s OVATION model gives a 30 to 90 minute forecast of where the aurora is and how strong, from solar wind measured at L1, about 1.6 million km upstream; on its own it does not know about your clouds.</li></ol><p>The first three answer “is there a storm?”. Only the fourth answers “can I see it from here, now?”.</p>` },
      { h: 'Why a Kp alert misfires for your city', html: `<p>Kp is a single planet-wide number, but the aurora is a ring around the magnetic pole, and what matters is how far you are from it. Fairbanks sits under the ring (Kp needed ${k.fmtKp(fb.kpNeeded)} by our model), so a K4 alert tells someone there almost nothing: the aurora was likely already up. Minneapolis needs about Kp ${k.fmtKp(mn.kpNeeded)}: K4 alerts fire on nights that are a near miss, K5 is the useful one. London needs about Kp ${k.fmtKp(ld.kpNeeded)}: a K4 or K5 alert there means nothing visible, and only a G3 or stronger storm is worth getting out of bed for.</p><p>Then there is everything the Kp does not know. SWPC alerts and AuroraWatch UK alerts can arrive in daylight; AuroraWatch UK notes that local conditions still need to be right. A storm under solid cloud, in summer twilight or next to a full moon is a storm you will not see. That is why the table above pairs each threshold with tonight’s cloud-checked verdict.</p>` },
      { h: 'Which Kp alert should you set? Every place we cover', id: 'by-city', html: `<p>If your alert app lets you choose a Kp threshold, set it to the Kp your spot needs, not to a number someone else uses. Here is every city we forecast, grouped by that number (rounded up to the next half). Take the number for the nearest dark spot, not the city centre, and expect to need a little more where there are lights.</p>${byBand}` },
      { h: 'How to get each alert', html: `<ul><li><b>NOAA SWPC:</b> watches, warnings and alerts by email through SWPC’s subscription service; you register an account and choose the products, for example the K-index alerts at the threshold that suits your place.</li><li><b>AuroraWatch UK:</b> alerts on X, Facebook and Telegram (at most 3 per 6 hours on X and Facebook), and a free API.</li><li><b>Your own check, no sign-up:</b> the <a href="${k.href('/guides/kp-index-forecast/')}">Kp index forecast</a> for the next 3 days, the <a href="${k.href('/guides/geomagnetic-storm-today/')}">geomagnetic storm page</a> for what is happening now, and the <a href="${k.href('/check/')}">spot check</a> for a verdict at any location.</li><li><b>The Aurorama app (iPhone):</b> the free app shows GO / MAYBE / NO for your spot and the live Kp. With Aurorama Plus, an optional subscription or one-time purchase, our server checks NOAA space weather and the cloud forecast every few minutes and sends a push notification when your spot is worth going out: never in daylight, never for a NO, one alert a night unless a MAYBE upgrades to GO, with optional quiet hours, alert history and a test-alert button. More on the <a href="${k.href('/app/')}">app page</a>.</li></ul>` },
      { h: 'When the alert comes', html: `<p>Act fast but check two things first: is it dark where you are, and is the sky clear toward the pole? If both are yes, get away from lights, look north (south in the southern hemisphere) and give your eyes 15 to 20 minutes. Faint aurora often shows on a phone camera before your eyes see colour; the <a href="${k.href('/guides/how-to-see-the-northern-lights/')}">how-to guide</a> and the <a href="${k.href('/camera-settings/')}">camera settings calculator</a> cover the rest. Storms come in bursts, so if the first look is quiet, look again in half an hour.</p>` },
    ];
  },
  faq: (k) => {
    const c = (s) => k.cities.find((x) => x.slug === s);
    return [
      ['How do I get northern lights alerts?', 'NOAA’s Space Weather Prediction Center emails geomagnetic watches, warnings and alerts after you register for its subscription service. Regional services such as AuroraWatch UK post alerts on social media and Telegram. Apps can send push notifications; the useful ones check your darkness and cloud, not just the Kp.'],
      ['What Kp should I set my aurora alert to?', `The Kp your own spot needs, which depends on your geomagnetic latitude. By our model: Fairbanks and Tromsø need none, Calgary about Kp ${k.fmtKp(c('calgary-canada').kpNeeded)}, Minneapolis about ${k.fmtKp(c('minneapolis-minnesota').kpNeeded)}, Seattle about ${k.fmtKp(c('seattle-washington').kpNeeded)}, New York about ${k.fmtKp(c('new-york-new-york').kpNeeded)} and London about ${k.fmtKp(c('london-uk').kpNeeded)}. The table on this page lists every city we cover.`],
      ['What is the difference between a geomagnetic storm watch, warning and alert?', 'A watch is a forecast up to 3 days ahead, with less certain timing and strength. A warning comes minutes to a couple of hours ahead, from solar wind measured upstream of Earth. An alert means a threshold has been reached now, measured by ground magnetometers.'],
      ['Why did I get an aurora alert but see nothing?', 'Usually one of four reasons: the Kp was too low for your latitude, it was cloudy, it was still light, or the storm faded before dark. Kp alerts are planet-wide and know nothing about your sky.'],
      ['Is there a free northern lights notification?', 'Yes. NOAA’s email alerts and AuroraWatch UK’s posts are free. The Aurorama app’s GO / MAYBE / NO verdict for your spot is free; its push notifications are part of the optional Aurorama Plus.'],
    ];
  },
  sources: [
    ['NOAA SWPC: subscription services (watches, warnings, alerts)', 'https://www.spaceweather.gov/content/subscription-services'],
    ['NOAA SWPC: planetary K-index (watch, warning and alert thresholds)', 'https://www.spaceweather.gov/products/planetary-k-index'],
    ['NOAA SWPC: aurora 30-minute forecast (OVATION)', 'https://www.spaceweather.gov/products/aurora-30-minute-forecast'],
    ['AuroraWatch UK (Lancaster University): alerts', 'https://aurorawatch.lancs.ac.uk/alerts/'],
  ],
  related: ['kp-index-forecast', 'geomagnetic-storm-today', 'how-to-see-the-northern-lights', 'auroral-oval'],
};
