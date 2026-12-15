import { layout, esc, href, VERDICT, appCard, adSlot, breadcrumbs, storeButtons } from './html.mjs';
import { STORM_DAYS, kpOdds } from './geo.mjs';
import { kpChart } from './page-home.mjs';

const fmtKp = (k) => (k <= 0 ? '0' : String(Math.ceil(k * 2) / 2).replace(/^0.5$/, '½').replace('.5', '½'));

export function kpPage({ cities, results, space, now }) {
  const rows = [...cities].sort((a, b) => a.kpNeeded - b.kpNeeded).map((c) => {
    const o = kpOdds(c.kpNeeded); const v = VERDICT[results.get(c.slug)?.tonight.verdict ?? 'no'];
    return `<tr data-n="${c.north ? 'n' : 's'}"><td><a href="${href(c.path)}">${esc(c.place)}</a></td><td class="num">${Math.abs(c.magLat).toFixed(1)}°</td><td class="num"><b>${fmtKp(c.kpNeeded)}</b></td><td class="num">${fmtKp(c.kpNeeded + 4 / 1.8)}</td><td class="small">${esc(o.short)}</td><td><span class="pill ${v.cls} pill-s">${v.word}</span></td></tr>`;
  }).join('');
  const scale = STORM_DAYS.map((s) => `<tr><td><b>${s.g}</b> ${s.name}</td><td class="num">Kp ${s.kp}${s.kp === 8 ? ', 9-' : ''}</td><td class="num">${s.daysPerCycle}</td><td class="num">${s.daysPerCycle / 11 >= 1 ? `~${Math.round(s.daysPerCycle / 11)}` : '<1'}</td></tr>`).join('');
  const body = `
<section class="wrap section page-head">
  <nav class="crumbs small" aria-label="Breadcrumb"><a href="${href('/')}">Home</a> › Kp needed</nav>
  <h1>Kp index: what Kp do I need to see the northern lights?</h1>
  <p class="lead">The Kp index runs from 0 (quiet) to 9 (extreme storm). The higher it goes, the further the aurora reaches from the poles. Here is the number each of ${cities.length} cities needs, worked out the same way for every one of them. For the days ahead, see the <a href="${href('/guides/kp-index-forecast/')}">Kp index forecast</a>.</p>
</section>
<section class="wrap section">
  ${kpChart(space, now)}
</section>
<section class="wrap section prose">
  <h2>What is the Kp index?</h2>
  <p>The Kp index is a single number for how disturbed Earth’s magnetic field is, worldwide, in each 3-hour slot of the day (00–03 UTC, 03–06 UTC and so on). Julius Bartels introduced it in 1949. Each of 13 magnetic observatories between 44° and 60° geomagnetic latitude scores the swing in its readings from 0 to 9 against a quiet day; Kp is the average of those scores. The official values come from GFZ Potsdam in Germany. NOAA computes a near-real-time estimate from eight of the observatories, which is the number most aurora apps, including ours, show live.</p>
  <p>Kp is written in thirds: 4−, 4o, 4+ and so on, 28 steps from 0o to 9o. NOAA writes them as decimals, so a forecast of 3.67 means 4− and 4.33 means 4+. <b>Kp 5 or more is a geomagnetic storm</b> on NOAA’s G scale: G1 at Kp 5, G2 at 6, G3 at 7, G4 at 8 and 9−, G5 at 9o. The scale is quasi-logarithmic, so each step up is a bigger disturbance than the last, and the aurora reaches further from the pole: the <a href="${href('/guides/auroral-oval/')}">auroral oval guide</a> shows how far at each Kp.</p>
  <p class="small muted">Sources: <a href="https://kp.gfz.de/en/about-kp" rel="noopener">GFZ Potsdam: about the Kp index</a> · <a href="https://www.spaceweather.gov/products/planetary-k-index" rel="noopener">NOAA SWPC: planetary K-index</a> · <a href="https://www.ngdc.noaa.gov/stp/GEOMAG/kp_ap.html" rel="noopener">NOAA NCEI: K, Kp and ap indices</a></p>
  <h2>How to read the numbers</h2>
  <p><b>Horizon Kp</b> is where the edge of the auroral oval comes close enough that a dark site sees a glow low toward the pole. Cameras pick it up before eyes do. <b>Overhead Kp</b> is when the oval itself reaches the city and the aurora can climb high in the sky.</p>
  <p>What matters is <b>geomagnetic latitude</b>, distance from the magnetic pole, which sits over northern Canada. That is why Minneapolis (45° N) needs a smaller storm than Paris (49° N). The numbers come from the International Geomagnetic Reference Field (IGRF-14), traced along real field lines up to aurora height, the same model the Aurorama app uses. Real storms are lumpier, so treat them as a guide, not a line on a map.</p>
  <p>Kp alone never decides a night. Cloud, darkness and the moon count just as much, which is why every city page gives a verdict, not just a number.</p>
</section>
<section class="wrap section">
  <div class="tablewrap"><table class="kptable">
    <thead><tr><th>City</th><th class="num">Geomag. lat</th><th class="num">Horizon Kp</th><th class="num">Overhead Kp</th><th>How often</th><th>Tonight</th></tr></thead>
    <tbody>${rows}</tbody>
  </table></div>
</section>
${adSlot('kp-mid')}
<section class="wrap section">
  <h2>How often do storms happen?</h2>
  <div class="tablewrap"><table class="kptable"><thead><tr><th>NOAA storm level</th><th class="num">Kp</th><th class="num">Days per 11-year cycle</th><th class="num">Days per year, average</th></tr></thead><tbody>${scale}</tbody></table></div>
  <p class="small muted">Source: <a href="https://www.swpc.noaa.gov/noaa-scales-explanation" rel="noopener">NOAA Space Weather Scales</a>. Storms bunch up near solar maximum. The current cycle peaked in October 2024 and is now declining toward a minimum around 2029, but strong storms still come in the declining years.</p>
</section>
<div class="wrap">${appCard('kp-index')}</div>`;
  return layout({
    title: 'Kp Index: What Kp You Need for the Northern Lights, by City',
    description: `The Kp index needed to see the northern lights in ${cities.length} cities, for a glow on the horizon and for aurora overhead, with how often each storm level happens.`,
    path: '/kp-index/', built: now, body, jsonld: [breadcrumbs([['Home', '/'], ['Kp needed', '/kp-index/']])],
  });
}

// Defaults rendered into the HTML (for readers without JS and for search engines); site.js recomputes.
export function cameraPage({ now }) {
  const presets = [
    ['Faint glow on the horizon', 'ISO 3200', '15–20 s', 'f/2.8 or wider'],
    ['Steady arc, some colour', 'ISO 1600–3200', '8–12 s', 'f/2.8'],
    ['Bright, moving bands', 'ISO 1600', '3–6 s', 'f/2.8'],
    ['Fast dancing curtains', 'ISO 3200–6400', '0.5–2 s', 'widest you have'],
  ];
  const body = `
<section class="wrap section page-head">
  <nav class="crumbs small" aria-label="Breadcrumb"><a href="${href('/')}">Home</a> › Camera settings</nav>
  <h1>Northern lights camera settings</h1>
  <p class="lead">Pick your camera and how bright the aurora is. You get ISO, shutter speed, aperture, white balance and focus, plus the longest shutter before stars start to trail.</p>
</section>
<section class="wrap section cam">
  <form class="cam-form" id="cam" onsubmit="return false">
    <fieldset><legend>Your camera</legend>
      <label><input type="radio" name="kit" value="iphone" checked> iPhone</label>
      <label><input type="radio" name="kit" value="android"> Android phone</label>
      <label><input type="radio" name="kit" value="ff"> Full-frame camera</label>
      <label><input type="radio" name="kit" value="apsc"> APS-C camera</label>
      <label><input type="radio" name="kit" value="m43"> Micro Four Thirds</label>
    </fieldset>
    <fieldset class="lens"><legend>Lens</legend>
      <label>Focal length <input type="number" name="focal" value="14" min="8" max="100" inputmode="numeric"> mm</label>
      <label>Widest aperture f/<input type="number" name="ap" value="2.8" min="1" max="8" step="0.1" inputmode="decimal"></label>
    </fieldset>
    <fieldset><legend>The aurora right now</legend>
      <label><input type="radio" name="b" value="0"> Faint glow</label>
      <label><input type="radio" name="b" value="1" checked> Steady arc</label>
      <label><input type="radio" name="b" value="2"> Bright bands</label>
      <label><input type="radio" name="b" value="3"> Dancing fast</label>
    </fieldset>
  </form>
  <div class="cam-out" id="camout" aria-live="polite">
    <div class="cam-big"><div><span>ISO</span><b data-o="iso">1600–3200</b></div><div><span>Shutter</span><b data-o="sh">8–12 s</b></div><div><span>Aperture</span><b data-o="ap">f/2.8</b></div></div>
    <ul class="cam-list">
      <li><b>Focus</b> <span data-o="focus">Manual focus on a bright star or distant light, zoomed in on the screen, then leave it.</span></li>
      <li><b>White balance</b> <span>3500–4000 K. Auto turns the greens yellow.</span></li>
      <li><b>Stars stay sharp up to</b> <span data-o="npf">about 15 s at 14 mm (500 rule)</span></li>
      <li><b>Also</b> <span data-o="also">Tripod, 2-second timer, RAW, stabilisation off, lens heater or hand warmer in deep cold.</span></li>
    </ul>
  </div>
</section>
<section class="wrap section prose">
  <h2>Quick table</h2>
  <div class="tablewrap"><table class="kptable"><thead><tr><th>What you see</th><th>ISO</th><th>Shutter</th><th>Aperture</th></tr></thead><tbody>${presets.map((p) => `<tr>${p.map((x) => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <p class="small muted">For a full-frame camera at f/2.8. Each full stop slower (f/4) needs double the ISO or double the time.</p>
  <h2>Photographing the northern lights on an iPhone or Android phone</h2>
  <p>Aurora borealis photography no longer needs a big camera: a recent phone on something steady catches more colour than your eyes see. What the phone makers themselves say about their night modes:</p>
  <h3>iPhone: Night mode and ProRAW</h3>
  <ul>
    <li><b>Night mode</b> works on iPhone 11 and later and turns on by itself in the dark; the icon at the top turns yellow. The number beside it is how long the shot will take.</li>
    <li><b>Make it longer:</b> tap the arrow above the viewfinder, tap the Night mode button and drag the slider to <b>Max</b>. Apple recommends a tripod for stability; the darker the scene, the longer the capture.</li>
    <li><b>Flash and Live Photos off.</b> Turning either on switches Night mode off.</li>
    <li><b>ProRAW</b> (iPhone 12 Pro and later Pro models): Settings › Camera › Formats › Apple ProRAW &amp; Resolution Control, then tap RAW in the Camera app. It works with Night mode (saved at 12 MP) and gives more room to fix exposure and white balance later. Files are large: about 25 MB at 12 MP.</li>
  </ul>
  <h3>Google Pixel: Night Sight and Astrophotography</h3>
  <ul>
    <li><b>Night Sight</b> is in the Camera mode carousel and also turns on automatically in low light (not with the flash on).</li>
    <li><b>Astrophotography:</b> choose Night Sight, point at the sky and set the phone on a tripod or something steady, hands off. When the shutter switches to Astrophotography, tap it and keep still until the countdown ends. Without a stand you can force it: controls icon (bottom right), slide Night Sight to <b>Astro</b>.</li>
    <li>On Pixel 4a (5G) and later it works only at 1x zoom or more, so use the main lens, not ultra-wide. Google suggests going 45 to 90 minutes after sunset and away from city lights.</li>
  </ul>
  <h3>Samsung Galaxy and other Androids: Pro mode</h3>
  <ul>
    <li>Camera › Mode › <b>Pro</b> gives manual ISO, shutter speed, white balance and focus (Pro mode is not on every model).</li>
    <li>Samsung’s own advice for the dark: a slower shutter and higher ISO brighten the picture, with more noise as ISO rises, and its low-light guide says to keep the camera still for several seconds. A tripod or a rock and the self-timer do that.</li>
    <li><b>Starting point to try</b> (ours, not Samsung’s): ISO 800–1600, shutter 4–10 s, focus dragged to infinity, white balance around 4000 K. Look at the shot, then lengthen the shutter if it is dark or shorten it if the aurora is moving fast and smearing.</li>
  </ul>
  <p>Phone sensors pick up colour your eyes can’t see in faint aurora, so if the sky looks grey-white to you, take a photo anyway. Before you go, <a href="${href('/check/')}">check your spot</a> for clear sky and the <a href="${href('/kp-index/')}">Kp your city needs</a>.</p>
  <p class="small muted">Phone sources: <a href="https://support.apple.com/en-us/102519" rel="noopener">Apple: Use Night mode on your iPhone</a> · <a href="https://support.apple.com/en-us/119916" rel="noopener">Apple: About Apple ProRAW</a> · <a href="https://support.google.com/pixelcamera/answer/9708795" rel="noopener">Pixel Camera Help: Night Sight and Astrophotography</a> · <a href="https://www.samsung.com/ae/support/mobile-devices/how-to-use-the-cameras-pro-mode-on-samsung-galaxy-phones/" rel="noopener">Samsung: Pro mode on Galaxy phones</a> · <a href="https://www.samsung.com/us/explore/photography/master-low-light-photography-with-galaxy/" rel="noopener">Samsung: low-light photography</a></p>
</section>
${adSlot('camera-mid')}
<div class="wrap">${appCard('camera')}</div>`;
  return layout({
    title: 'Northern Lights Camera Settings Calculator (Phone & DSLR)',
    description: 'Northern lights camera settings for iPhone, Android and DSLR: ISO, shutter, aperture, white balance and focus by aurora brightness, plus phone night modes.',
    path: '/camera-settings/', built: now, body, jsonld: [breadcrumbs([['Home', '/'], ['Camera settings', '/camera-settings/']])],
  });
}

export function checkPage({ now }) {
  const body = `
<section class="hero hero-check">
  <div class="sky" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="wrap hero-in">
    <nav class="crumbs small" aria-label="Breadcrumb"><a href="${href('/')}">Home</a> › Check my spot</nav>
    <h1>Check your exact spot</h1>
    <p class="lead">Your cabin, your campsite, the dark field outside town: the same GO / MAYBE / NO, worked out in your browser for wherever you are.</p>
    <div class="check-actions">
      <button class="btn" id="locate" type="button">Use my location</button>
      <form id="coords" class="coords" onsubmit="return false"><label>Lat <input name="lat" inputmode="decimal" placeholder="64.84"></label><label>Lon <input name="lon" inputmode="decimal" placeholder="-147.72"></label><button class="btn btn-ghost" type="submit">Check</button></form>
    </div>
    <p class="small muted">Your position is rounded to about 11 km and used only to fetch the cloud forecast for that square. Nothing is stored.</p>
    <div id="spot" class="spot" aria-live="polite" hidden></div>
  </div>
</section>
<div class="wrap">${appCard('check')}</div>`;
  return layout({
    title: 'Northern Lights at My Location Tonight: Check Your Spot',
    description: 'Will I see the northern lights from where I am tonight? Use your location for a GO, MAYBE or NO with the best hour, from NOAA aurora data and your local cloud forecast.',
    path: '/check/', built: now, body, bodyClass: 'page-check', jsonld: [breadcrumbs([['Home', '/'], ['Check my spot', '/check/']])],
  });
}

export function appPage({ now }) {
  const body = `
<section class="hero hero-app">
  <div class="sky" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="eyebrow">The Aurorama app</p>
      <h1>One honest answer for your exact spot, and a push when it turns GO.</h1>
      <p class="lead">This website gives a verdict for cities. The app does it for wherever you are standing, every few minutes, and tells you when to go outside.</p>
      ${storeButtons('app-page')}
      <ul class="ticks">
        <li>GO / MAYBE / NO for your spot, with the best hour and the reasons</li>
        <li>Live Kp, solar wind and Bz, and a storm mode that trusts live readings</li>
        <li>Aurora map: where the oval is right now</li>
        <li>Aurorama Plus: push alerts from our server, quiet hours, 5 saved spots, 3-day outlook</li>
        <li>No ads, no account. Your position is rounded to about 11 km.</li>
      </ul>
    </div>
    <div class="shots">
      <img src="${href('/assets/shot-tonight.jpg')}" alt="Aurorama showing a verdict with the best hour and reasons" width="600" height="1300" loading="lazy">
    </div>
  </div>
</section>
<section class="wrap section prose">
  <h2>What is an aurora alert?</h2>
  <p>An aurora alert is a notice that the northern (or southern) lights may be visible soon. Most free alert services measure one thing: how disturbed the Earth’s magnetic field is. NOAA’s Space Weather Prediction Center emails geomagnetic storm watches up to three days ahead, warnings minutes to a couple of hours ahead from solar wind measured upstream of Earth, and alerts when the K-index actually reaches a threshold (K4 and up). Magnetometer services such as AuroraWatch UK do the same job for one country.</p>
  <p>That is useful, but it answers “is there a storm?”, not “can I see it from here tonight?”. A storm alert can arrive in daylight, under solid cloud, or for a Kp too low to reach your latitude. That gap is what our alert is built for. (All the alert types, and the Kp alert to set for each city: <a href="${href('/guides/northern-lights-alerts/')}">aurora alerts explained</a>.)</p>
  <h2>How the Aurorama alert works</h2>
  <ul>
    <li><b>It is about your spot.</b> Our server checks NOAA space weather and the cloud forecast for your spot every 5 minutes and works out the same GO / MAYBE / NO you see in the app: aurora strength toward the pole, cloud, darkness, the moon and your light pollution.</li>
    <li><b>It only fires when it is worth going out.</b> You choose GO only, or MAYBE and GO. Never for a NO, never in daylight.</li>
    <li><b>It does not nag.</b> One alert per spot per night, plus one more if a MAYBE becomes a GO. Optional quiet hours.</li>
    <li><b>You can check it.</b> Alert history in the app, and a test-alert button in Settings.</li>
  </ul>
  <p>Push alerts are part of Aurorama Plus, an optional subscription (monthly or yearly) or a one-time lifetime purchase; the store shows the price in your currency before you pay. The tonight verdict for your spot and the live Kp are free. Aurorama is on iPhone and Android.</p>
  <h2>Aurora alert sources compared</h2>
  <div class="tablewrap"><table class="kptable"><thead><tr><th>Source</th><th>Where</th><th>What triggers it</th><th>How you get it</th><th>Knows your sky?</th></tr></thead><tbody>
    <tr><td>NOAA SWPC alerts</td><td>Worldwide</td><td>Geomagnetic storm watches, warnings and K-index alerts</td><td>Email subscription</td><td>No</td></tr>
    <tr><td>AuroraWatch UK (Lancaster University)</td><td>UK</td><td>UK magnetometers: green, yellow, amber, red</td><td>X, Facebook, Telegram, free API</td><td>No; alerts can come in daytime</td></tr>
    <tr><td>Finnish Meteorological Institute</td><td>Finland</td><td>Magnetometer stations crossing an aurora threshold</td><td>Web page of the latest observations</td><td>No</td></tr>
    <tr><td>Bureau of Meteorology Space Weather</td><td>Australia</td><td>Aurora Outlook (3–7 days), Watch (up to 48 h), Alert (under way)</td><td>Email mailing list</td><td>No</td></tr>
    <tr><td>Aurorama app (Plus)</td><td>Anywhere</td><td>A GO (or MAYBE, if you choose) at your own spot</td><td>Push notification on iPhone or Android</td><td>Yes: cloud, darkness, moon</td></tr>
  </tbody></table></div>
  <p class="small muted">The official services come straight from the people who measure the field: they are the primary data, and worth following. Aurorama builds on NOAA data and adds your sky, which makes it the more direct answer to “should I go outside?”. It is still a forecast, not a promise.</p>
  <h2>What makes a good northern lights app</h2>
  <p>Whichever northern lights app you try, check four things. Does it talk about <em>your</em> location, or only show a global Kp? Does it account for cloud and daylight? Can you control how often it notifies you? Does it say where its data comes from? Aurorama does all four and names its sources: NOAA SWPC (OVATION aurora nowcast, Kp, solar wind) and MET Norway for cloud cover. No ads, no account.</p>
  <p>On the web you get the same kind of verdict for free: <a href="${href('/check/')}">check your exact spot</a>, see <a href="${href('/kp-index/')}">which Kp each city needs</a>, or read <a href="${href('/about/')}">how the verdict is worked out</a>. Once you are out there, the <a href="${href('/camera-settings/')}">camera settings calculator</a> helps you photograph it.</p>
  <h2>Sources</h2>
  <ul class="small">
    <li><a href="https://www.spaceweather.gov/content/subscription-services" rel="noopener">NOAA SWPC: subscription services</a></li>
    <li><a href="https://aurorawatch.lancs.ac.uk/alerts/" rel="noopener">AuroraWatch UK: alerts</a></li>
    <li><a href="https://en.ilmatieteenlaitos.fi/auroras-and-space-weather" rel="noopener">Finnish Meteorological Institute: auroras and space weather</a></li>
    <li><a href="https://www.sws.bom.gov.au/Aurora" rel="noopener">Bureau of Meteorology Space Weather: aurora</a></li>
  </ul>
</section>`;
  return layout({
    title: 'Aurora Alert App for iPhone & Android: Aurorama',
    description: 'Aurora alert for your exact spot: Aurorama pushes a notice only when tonight is a GO, checking NOAA data and your clouds every 5 minutes. No ads.',
    path: '/app/', built: now, body, jsonld: [{ '@context': 'https://schema.org', '@type': 'MobileApplication', name: 'Aurorama: Northern Lights', operatingSystem: 'iOS, Android', applicationCategory: 'WeatherApplication', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }],
  });
}

export function aboutPage({ now }) {
  const body = `
<section class="wrap section page-head prose">
  <nav class="crumbs small" aria-label="Breadcrumb"><a href="${href('/')}">Home</a> › How it works</nav>
  <h1>How the verdicts are made</h1>
  <p class="lead">Every hour this site fetches fresh space weather and cloud forecasts and works out, for each city, the chance of seeing aurora in each hour of the coming night.</p>
  <h2>The data</h2>
  <ul>
    <li><b>Aurora:</b> NOAA Space Weather Prediction Center's OVATION aurora nowcast (30–90 minutes ahead) and the 3-day planetary Kp forecast. For hours beyond the nowcast the Kp forecast takes over.</li>
    <li><b>Storm mode:</b> NOAA's real-time Kp estimate and the solar wind (speed and Bz from the DSCOVR/ACE monitors). When they say a storm is under way, live readings count for more than the 3-hour forecast for the next few hours.</li>
    <li><b>Cloud:</b> hour-by-hour cloud cover from MET Norway's Locationforecast, licensed CC BY 4.0.</li>
    <li><b>Sun and moon:</b> computed for each city and hour.</li>
  </ul>
  <h2>The sum</h2>
  <p>For each hour: aurora chance × clear sky × darkness × moonlight × light pollution (we assume a suburb; city pages also say what a truly dark site would get). The best hour of the night decides the verdict: 45% or more is <b class="go-ink">GO</b>, 15% or more is <b class="maybe-ink">MAYBE</b>, anything less is <b class="no-ink">NO</b>. Without a cloud forecast we never say GO.</p>
  <p>This is the same model the Aurorama app runs, so the app and the site agree.</p>
  <h2 id="kp-needed">How "Kp needed" is worked out</h2>
  <p>The aurora forms a ring around each magnetic pole, and the ring grows toward the equator as the Kp index rises. For every city, and for every viewing spot in our guides, we compute the magnetic latitude (modified-apex latitude at 110 km from the IGRF-14 field model, the frame auroral ovals are drawn in), then the Kp at which the edge of the ring comes close enough for a glow low on the horizon: Kp needed = (62.5 − |magnetic latitude|) ÷ 1.8, shown rounded up to the next half. A value of 0 means the place sits under the ring, so even a quiet night can bring aurora. It is a rule of thumb for a dark site with a clear view toward the pole; city lights, cloud and the moon make it harder.</p>
  <h2>How the guides are written</h2>
  <p>Each <a href="${href('/guides/')}">guide</a> answers one question and carries live data from the same hourly build. Facts come from the sources listed at the bottom of each guide, mostly NOAA, NASA, national weather services, park services and university observatories, and source links are checked when a guide is published. Kp numbers for places come from the model above, not from rounded rules of thumb. Each guide shows when it was published and last updated.</p>
  <h2>Be realistic</h2>
  <p>Aurora forecasting is hard. A 3-hour Kp forecast can miss a sudden storm, and a cloud forecast can be wrong by an hour. Treat a verdict as good odds, not a promise.</p>
  <h2>Who makes this</h2>
  <p>Aurorama is made by Ideal Intelligence, a small app studio. Some tour and hotel links are affiliate links; they pay us a commission and never change a verdict. Contact: through the app's support page.</p>
</section>`;
  return layout({ title: 'How the aurora verdicts work · Aurorama', description: 'How Aurorama turns NOAA space weather, MET Norway cloud forecasts, darkness and the moon into a GO, MAYBE or NO for each city.', path: '/about/', built: now, body });
}

export function privacyPage({ now }) {
  const body = `
<section class="wrap section page-head prose">
  <h1>Privacy</h1>
  <p>We use Google Analytics to count visits: which pages are viewed, the rough country and the type of device. We don't run ads or sell data. In the EU, UK and Switzerland it runs without analytics cookies. Elsewhere Google Analytics may set its own cookies. This website sets no other cookies and runs no advertising trackers.</p>
  <p>On <a href="${href('/check/')}">Check my spot</a>, if you choose to share your location, your browser rounds it to 0.1° (about 11 km) and sends only that to our cloud-forecast relay to fetch the forecast. It is not stored or logged.</p>
  <p>Links to tour and hotel sites may carry an affiliate code. Those sites have their own privacy policies.</p>
  <p>The Aurorama app has its own privacy policy, linked from its store listing.</p>
  <p class="small muted">Last updated ${new Date(now).toISOString().slice(0, 10)}.</p>
</section>`;
  return layout({ title: 'Privacy · Aurorama', description: 'Aurorama website privacy: Google Analytics counts visits; no ads, no data sold.', path: '/privacy/', built: now, body });
}

export function notFoundPage({ now }) {
  const body = `<section class="wrap section page-head"><h1>No aurora here</h1><p class="lead">That page doesn't exist. <a href="${href('/')}">Tonight's forecast</a> or <a href="${href('/northern-lights/')}">all cities</a>.</p></section>`;
  return layout({ title: 'Page not found · Aurorama', description: 'Page not found.', path: '/404.html', built: now, body, noindex: true });
}
