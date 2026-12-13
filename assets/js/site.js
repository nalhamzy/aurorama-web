// Aurorama web: small progressive enhancements. Every page works without this file.
(function () {
  'use strict';
  var base = (document.querySelector('link[rel=stylesheet]').getAttribute('href') || '').split('/assets/')[0];

  // 1. A cached page should say how old its forecast is.
  var built = document.body.getAttribute('data-built');
  if (built) {
    var age = (Date.now() - Date.parse(built)) / 3600e3;
    var s = document.getElementById('stale');
    if (s && age > 2.5) {
      s.textContent = 'This forecast is ' + Math.round(age) + ' hours old. Reload for the latest.';
      s.hidden = false;
    }
  }

  // 2. City finder on the home page.
  var q = document.getElementById('q');
  var data = document.getElementById('cities');
  if (q && data) {
    var cities = JSON.parse(data.textContent);
    var res = document.getElementById('qres');
    var fold = function (x) { return x.normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/ø/g, 'o').toLowerCase(); };
    var words = { go: 'GO', maybe: 'MAYBE', no: 'NO' };
    var idx = -1;
    var render = function () {
      var v = fold(q.value.trim());
      res.innerHTML = '';
      idx = -1;
      if (!v) { res.hidden = true; return; }
      var hits = cities.filter(function (c) { return fold(c[0]).indexOf(v) >= 0; })
        .sort(function (a, b) { return fold(a[0]).indexOf(v) - fold(b[0]).indexOf(v); }).slice(0, 8);
      if (!hits.length) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = base + '/check/';
        a.textContent = 'Not listed: check your exact spot instead';
        li.appendChild(a); res.appendChild(li);
      }
      hits.forEach(function (c) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = base + c[1];
        var n = document.createElement('span'); n.textContent = c[0];
        var p = document.createElement('span'); p.className = 'pill ' + c[2] + ' pill-s'; p.textContent = words[c[2]];
        a.appendChild(n); a.appendChild(p); li.appendChild(a); res.appendChild(li);
      });
      res.hidden = false;
    };
    q.addEventListener('input', render);
    q.addEventListener('keydown', function (e) {
      var links = res.querySelectorAll('a');
      if (!links.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        idx = (idx + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
        links.forEach(function (l, i) { l.classList.toggle('on', i === idx); });
      } else if (e.key === 'Enter') {
        location.href = links[Math.max(0, idx)].href;
      } else if (e.key === 'Escape') { res.hidden = true; }
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('.finder')) res.hidden = true; });
  }

  // 3. Camera calculator.
  var cam = document.getElementById('cam');
  if (cam) {
    var crop = { ff: 1, apsc: 1.5, m43: 2 };
    var put = function (k, v) { var el = document.querySelector('[data-o=' + k + ']'); if (el) el.textContent = v; };
    var calc = function () {
      var kit = cam.kit.value, b = Number(cam.b.value);
      var phone = kit === 'iphone' || kit === 'android';
      cam.querySelector('.lens').hidden = phone;
      if (phone) {
        var ip = kit === 'iphone';
        put('iso', ip ? 'Auto' : ['1600', '1600', '800–1600', '1600–3200'][b]);
        put('sh', ip ? ['Night 30 s', 'Night 10–30 s', 'Night 3–10 s', '1–3 s'][b] : ['10 s', '6–10 s', '3–5 s', '1–2 s'][b]);
        put('ap', 'fixed');
        put('focus', ip ? 'Tap the darkest part of the sky; Night mode handles the rest. Flash off.' : 'Pro / Expert mode: manual focus at infinity (the mountain icon).');
        put('npf', ip ? 'Phone Night mode stacks frames, so stars stay sharp.' : 'Under about 10 s stays sharp on most phones.');
        put('also', 'Tripod or a steady rock. Turn screen brightness down so your eyes stay dark-adapted. Cold drains batteries fast: keep a spare in an inside pocket.');
        return;
      }
      var f = Math.max(8, Number(cam.focal.value) || 14), ap = Math.max(1, Number(cam.ap.value) || 2.8), c = crop[kit];
      var rule500 = 500 / (f * c);
      var pitch = { ff: 5.9, apsc: 3.9, m43: 3.3 }[kit]; // micrometres, typical 20-24 MP sensors
      var npf = (35 * ap + 30 * pitch) / f; // simplified NPF rule
      var limit = Math.min(rule500, npf * 1.3); // a little looser than pixel-peeping NPF
      var baseSh = [18, 10, 5, 1.5][b];
      var baseIso = [3200, 2400, 1600, 4000][b];
      var stops = 2 * Math.log2(ap / 2.8); // light lost vs f/2.8
      var iso = baseIso * Math.pow(2, stops), sh = baseSh;
      if (sh > limit) { iso *= sh / limit; sh = limit; }
      if (b < 2 && iso > 6400 && sh < limit) { var x = Math.min(limit / sh, iso / 6400); sh *= x; iso /= x; }
      iso = [400, 800, 1600, 3200, 6400, 12800].reduce(function (p, v) { return Math.abs(Math.log2(v / iso)) < Math.abs(Math.log2(p / iso)) ? v : p; });
      put('iso', String(iso) + (iso >= 6400 ? ' (noisy: fine for a record shot)' : ''));
      put('sh', (sh >= 2 ? Math.round(sh) : Math.round(sh * 10) / 10) + ' s');
      put('ap', 'f/' + ap);
      put('focus', 'Manual focus on a bright star or distant light, zoomed in on the screen, then tape the ring.');
      put('npf', 'about ' + Math.round(limit) + ' s at ' + f + ' mm before stars trail');
      put('also', 'Tripod, 2-second timer, RAW, stabilisation off. A lens heater or hand warmer stops dew and frost.');
    };
    cam.addEventListener('input', calc); cam.addEventListener('change', calc); calc();
  }

  // 4. Check my exact spot: the app's model, run in the browser.
  var go = document.getElementById('locate'), form = document.getElementById('coords');
  if (go && form) {
    var out = document.getElementById('spot');
    var say = function (html) { out.hidden = false; out.innerHTML = html; };
    var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    var run = function (lat, lon) {
      lat = Math.round(lat * 10) / 10; lon = Math.round(lon * 10) / 10;
      say('<p class="muted">Working out tonight for ' + lat + ', ' + lon + '…</p>');
      Promise.all([
        import(base + '/assets/js/model.js'),
        fetch(base + '/data/space.json').then(function (r) { return r.json(); }),
        fetch('https://aurorama-server.onrender.com/v1/cloud?lat=' + lat + '&lon=' + lon).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
      ]).then(function (a) {
        var M = a[0], sp = a[1], cl = a[2];
        var grid = null;
        if (sp.ovation) {
          var cells = new Uint8Array(M.OV_COLS * M.OV_ROWS);
          sp.ovation.cells.split(';').forEach(function (s) { var p = s.split(','); cells[Number(p[0]) * M.OV_ROWS + Number(p[1]) + 90] = Number(p[2]); });
          grid = new M.OvationGrid(cells, sp.ovation.observed, sp.ovation.forecast);
        }
        var kp = sp.kp && sp.kp.length ? new M.KpSeries(sp.kp.map(function (k) { return { time: k[0], kp: k[1], predicted: !!k[2] }; })) : null;
        var live = new M.LiveSpace(sp.live || {});
        var now = Date.now();
        var space = { ovation: grid && now - grid.observed < 3 * 3600e3 ? grid : null, kp: kp, live: live };
        // Use the device's clock only when the spot is in roughly the same time zone; otherwise solar time.
        var dev = -new Date().getTimezoneOffset(), solar = Math.round(lon / 15) * 60;
        var mine = Math.abs(dev - solar) <= 90;
        var off = mine ? dev : solar;
        var t = M.computeTonight({ lat: lat, lon: lon, now: now, space: space, cloud: cl ? M.cloudFromRelay(cl) : null, light: 'suburb', tzOffsetMin: off });
        var W = { go: ['GO', '●'], maybe: ['MAYBE', '◆'], no: ['NO', '■'] }[t.verdict];
        var tf = function (ms) {
          if (mine) return new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
          var d = new Date(ms + off * 60e3), h = d.getUTCHours(), m = d.getUTCMinutes();
          return ((h % 12) || 12) + ':' + (m < 10 ? '0' : '') + m + (h < 12 ? ' am' : ' pm');
        };
        var b = t.best;
        var lines = [];
        if (b) {
          lines.push('Best hour: <b>' + tf(b.start) + '</b>, ' + Math.round(b.chance * 100) + '% chance');
          lines.push('Aurora ' + Math.round(b.aurora * 100) + '% · cloud ' + (b.cloud == null ? 'unknown' : Math.round(b.cloud) + '%') + ' · moon ' + (b.moonAlt > 0 ? Math.round(b.moonLit * 100) + '% lit, up' : 'down'));
        } else { lines.push('No real darkness tonight at this spot.'); }
        if (t.windowStart) lines.push('Window worth going out: <b>' + tf(t.windowStart) + ' – ' + tf(t.windowEnd) + '</b>');
        var kneed = M.geomagneticLatitude(lat, lon);
        lines.push('This spot needs about Kp ' + Math.max(0, Math.ceil((62.5 - Math.abs(kneed)) / 1.8)) + ' for a glow on the horizon.');
        say('<div class="verdict-row"><div class="verdict ' + t.verdict + '"><span class="vshape">' + W[1] + '</span><span class="vword">' + W[0] + '</span></div><div class="verdict-text"><p class="lead">' + lines.join('<br>') + '</p><p class="small muted">' + (mine ? 'Times in your device\'s time zone. ' : 'Times are local solar time at that spot (UTC' + (off >= 0 ? '+' : '') + (off / 60) + '), which can differ from its clock time by an hour. ') + (cl ? '' : 'The cloud forecast could not be loaded, so this is the clear-sky chance and never better than MAYBE. ') + 'Space weather from this site\'s last hourly update.</p></div></div>');
      }).catch(function () { say('<p>Sorry, something went wrong loading the data. Try a city page instead.</p>'); });
    };
    go.addEventListener('click', function () {
      if (!navigator.geolocation) { say('<p>Your browser cannot share a location. Type a latitude and longitude instead.</p>'); return; }
      say('<p class="muted">Asking your browser for your location…</p>');
      navigator.geolocation.getCurrentPosition(function (p) { run(p.coords.latitude, p.coords.longitude); },
        function () { say('<p>No location shared. Type a latitude and longitude instead.</p>'); }, { maximumAge: 600000, timeout: 15000 });
    });
    form.addEventListener('submit', function () {
      var lat = parseFloat(form.lat.value), lon = parseFloat(form.lon.value);
      if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) { say('<p>Latitude runs from -90 to 90 and longitude from -180 to 180.</p>'); return; }
      run(lat, lon);
    });
  }

  // 5. Store taps from the top app bar go to Google Analytics.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-store]');
    if (a && typeof window.gtag === 'function') {
      window.gtag('event', 'store_click', { store: a.getAttribute('data-store'), placement: a.getAttribute('data-placement') || 'top_bar' });
    }
  });
})();
