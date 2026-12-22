(function () {
  'use strict';
  var E = window.EVENT, FX = window.FX, G = window.GLYPHS || {};
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = matchMedia('(hover: none)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  if (!(window.CSS && CSS.registerProperty)) document.documentElement.classList.add('no-ap');

  /* ---------- derived values ---------- */
  var d = E.date, weekday = '';
  try { weekday = new Date(Date.UTC(d.year, d.month - 1, d.day)).toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' }); } catch (e) {}
  var dateLabel = d.year ? d.display + ' ' + d.year : d.display;
  var fullDate = (weekday ? weekday + ', ' : '') + dateLabel;
  var timeText = E.time ? E.time : (E.timeText || 'To be announced');
  var vals = { groom: E.groom, title: E.title, timeText: timeText, venue: E.venue, area: E.area, fullDate: fullDate, signature: E.signature };
  $$('[data-bind]').forEach(function (el) { el.textContent = vals[el.getAttribute('data-bind')] || ''; });
  $$('[data-text]').forEach(function (el) { el.innerHTML = el.getAttribute('data-text'); });
  $('#verseAr').textContent = E.verse.ar; $('#verseEn').textContent = '“' + E.verse.en + '”'; $('#verseRef').textContent = '— ' + E.verse.ref;
  $('#mapLink').href = E.mapUrl; $('#heroMap').href = E.mapUrl;

  /* ---------- calligraphy glyphs (vector traces of the supplied artwork) ---------- */
  $('#glyphDefs').innerHTML = Object.keys(G).map(function (k) {
    return '<symbol id="g-' + k + '" viewBox="0 0 ' + G[k].w + ' ' + G[k].h + '"><path fill-rule="evenodd" d="' + G[k].d + '"/></symbol>';
  }).join('');
  $$('[data-glyph]').forEach(function (el) {
    var g = G[el.getAttribute('data-glyph')]; if (!g) return;
    el.setAttribute('viewBox', '0 0 ' + g.w + ' ' + g.h); el.innerHTML = '<use href="#g-' + el.getAttribute('data-glyph') + '"/>';
  });

  $$('.write').forEach(function (el) { var w = document.createElement('div'); w.className = 'gw'; el.parentNode.insertBefore(w, el); w.appendChild(el); });

  /* ---------- letter / word splitting ---------- */
  var manualSplit = { introGroom: 1.0, heroTitle: .55, heroGroom: 1.7 };
  function splitText(el, perWord) {
    var t = el.textContent, words = t.split(' '), n = 0;
    el.setAttribute('aria-label', t); el.textContent = '';
    words.forEach(function (w, wi) {
      var ws = document.createElement('span'); ws.className = 'w'; ws.setAttribute('aria-hidden', 'true');
      if (perWord) { ws.className = 'w wd'; ws.style.setProperty('--n', wi); ws.textContent = w; }
      else w.split('').forEach(function (c) { var s = document.createElement('span'); s.className = 'ch'; s.style.setProperty('--n', n++); s.textContent = c; ws.appendChild(s); });
      el.appendChild(ws); if (wi < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
  }
  $$('.split').forEach(function (el) { splitText(el, false); if (manualSplit[el.id] !== undefined) { el.dataset.manual = '1'; el.style.setProperty('--d', manualSplit[el.id] + 's'); } });
  $$('.wsplit').forEach(function (el) { splitText(el, true); });

  /* ---------- ambience: twinkling stars, string lights, ticker ---------- */
  $$('.twinkle').forEach(function (box) {
    if (reduce) return;
    var n = Math.round((+box.dataset.n || 30) * (innerWidth < 640 ? .55 : 1)), cols = ['#fff3d0', '#f6e4aa', '#cfe0ff', '#ffffff'];
    for (var i = 0; i < n; i++) {
      var s = document.createElement('span'), z = 1.4 + Math.random() * 2.2;
      s.style.cssText = 'left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (Math.random() * 100).toFixed(1) + '%;width:' + z.toFixed(1) + 'px;height:' + z.toFixed(1) +
        'px;background:' + cols[i % 4] + ';animation-duration:' + (2 + Math.random() * 4).toFixed(1) + 's;animation-delay:-' + (Math.random() * 6).toFixed(1) + 's';
      box.appendChild(s);
    }
  });
  $$('[data-lights]').forEach(function (el) {
    var W = 1440, swags = 7, sw = W / swags, sag = 30, cols = ['#ffe29a', '#fff3d0', '#ffd7a0', '#cfe0ff'], wire = '', bulbs = '', k = 0;
    for (var i = 0; i < swags; i++) {
      var x0 = i * sw, cx = x0 + sw / 2, cy = 4 + sag * 2;
      wire += (i ? '' : 'M0,4 ') + 'Q' + cx + ',' + cy + ' ' + (x0 + sw) + ',4 ';
      [.13, .31, .5, .69, .87].forEach(function (t) {
        var x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * (x0 + sw), y = (1 - t) * (1 - t) * 4 + 2 * (1 - t) * t * cy + t * t * 4;
        bulbs += '<line x1="' + x.toFixed(1) + '" y1="' + y.toFixed(1) + '" x2="' + x.toFixed(1) + '" y2="' + (y + 5).toFixed(1) + '" stroke="#9a7424" stroke-width="1.4"/>' +
          '<circle class="b" style="--k:' + k + '" cx="' + x.toFixed(1) + '" cy="' + (y + 9).toFixed(1) + '" r="4" fill="' + cols[k % 4] + '"/>'; k++;
      });
    }
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' 84" preserveAspectRatio="xMidYMin slice"><path d="' + wire + '" fill="none" stroke="rgba(212,175,95,.55)" stroke-width="1.6"/>' + bulbs + '</svg>';
  });
  (function () {
    var g = [E.title, fullDate, timeText, E.venue + ' · ' + E.area, E.groom].map(function (t) { return '<span>' + esc(t) + '</span><i>✦</i>'; }).join('');
    var half = new Array(3).join(g); $('#ticker').innerHTML = '<div>' + half + '</div><div>' + half + '</div>';
  })();

  /* ---------- details ---------- */
  var monthName = '';
  try { monthName = new Date(Date.UTC(d.year, d.month - 1, d.day)).toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' }); } catch (e) {}
  $('#cal').innerHTML = '<span class="cal-mo">' + esc(monthName) + '</span><span class="cal-day script">' + d.day + '</span><span class="cal-yr">' + (d.year || '') + '</span><span class="cal-wd">' + esc(weekday) + '</span>';
  var ic = function (id) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#' + id + '"/></svg>'; };
  var rows = [['i-event', 'Event', E.title], ['i-groom', 'Groom', E.groom], ['i-time', 'Time', timeText], ['i-venue', 'Venue', E.venue + ', ' + E.area], ['i-pin', 'Location', E.address, 'wide']];
  $('#cards').innerHTML = rows.map(function (r, i) {
    return '<div class="card reveal ' + (r[3] || '') + '" style="--d:' + ((i % 2) * .12) + 's">' + ic(r[0]) + '<dt>' + r[1] + '</dt><dd>' + esc(r[2]) + '</dd></div>';
  }).join('');
  var rsvp = $('#rsvpLink');
  if (E.contact.whatsapp) { rsvp.href = 'https://wa.me/' + E.contact.whatsapp.replace(/\D/g, ''); rsvp.hidden = false; }
  else if (E.contact.rsvpPhone) { rsvp.href = 'tel:' + E.contact.rsvpPhone; rsvp.hidden = false; }

  /* ---------- add to calendar (.ics download) ---------- */
  $('#addCal').addEventListener('click', function () {
    var ymd = d.year + pad(d.month) + pad(d.day), next = new Date(Date.UTC(d.year, d.month - 1, d.day + 1)), ymd2 = next.getUTCFullYear() + pad(next.getUTCMonth() + 1) + pad(next.getUTCDate());
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    var when;
    if (E.time) { var hh = +E.time.slice(0, 2), end = pad((hh + 3) % 24) + E.time.slice(3); when = 'DTSTART;TZID=' + E.timeZone + ':' + ymd + 'T' + E.time.replace(':', '') + '00\r\nDTEND;TZID=' + E.timeZone + ':' + ymd + 'T' + end.replace(':', '') + '00'; }
    else when = 'DTSTART;VALUE=DATE:' + ymd + '\r\nDTEND;VALUE=DATE:' + ymd2;
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nikah Invitation//EN', 'BEGIN:VEVENT', 'UID:nikah-' + ymd + '@invitation', 'DTSTAMP:' + stamp, when,
      'SUMMARY:' + E.title + ' of ' + E.groom, 'DESCRIPTION:' + timeText + '\\n' + E.mapUrl, 'LOCATION:' + E.address, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'Nikah-Zubair-Hussain.ics';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });

  /* ---------- scroll reveals + nav highlight ---------- */
  var sel = '.reveal,.reveal-card,.orn,.split:not([data-manual]),.wsplit,.cal';
  var io = new IntersectionObserver(function (en) {
    en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -10% 0px', threshold: .08 });
  $$(sel).forEach(function (el) { io.observe(el); });
  var links = $$('[data-nav]');
  var nio = new IntersectionObserver(function (en) {
    en.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('active', a.dataset.nav === e.target.id); }); });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['verse', 'invitation', 'details', 'countdown'].forEach(function (id) { nio.observe(document.getElementById(id)); });

  /* ---------- scroll: progress bar, parallax, hero fade ---------- */
  var par = $$('.par'), bar = $('#progress'), heroC = $('.hero-content'), heroSky = $('.hero .sky'), ticking = false;
  function paint() {
    var y = scrollY, vh = innerHeight, max = document.documentElement.scrollHeight - vh;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0).toFixed(4) + ')';
    if (!reduce) {
      if (y < vh * 1.3) {
        heroSky.style.transform = 'translate3d(0,' + (y * .25).toFixed(1) + 'px,0)';
        heroC.style.transform = 'translate3d(0,' + (y * -.12).toFixed(1) + 'px,0)'; heroC.style.opacity = Math.max(0, 1 - y / (vh * .85)).toFixed(3);
      }
      par.forEach(function (el) {
        var r = el.parentElement.getBoundingClientRect(); if (r.bottom < -300 || r.top > vh + 300) return;
        el.style.transform = 'translate3d(0,' + (-(r.top + r.height / 2 - vh / 2) * el.dataset.speed).toFixed(1) + 'px,0)';
      });
    }
    ticking = false;
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }, { passive: true });
  addEventListener('resize', paint); paint();

  /* ---------- desktop pointer effects ---------- */
  var tilt = $('#tilt'), frame = $('#invBtn');
  if (!reduce && !coarse) {
    frame.addEventListener('pointermove', function (e) {
      var r = frame.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      tilt.style.transform = 'perspective(900px) rotateY(' + (x * 9).toFixed(2) + 'deg) rotateX(' + (-y * 9).toFixed(2) + 'deg)';
    });
    frame.addEventListener('pointerleave', function () { tilt.style.transform = ''; });
    $$('.btn').forEach(function (b) {
      b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.translate = ((e.clientX - r.left - r.width / 2) * .18).toFixed(1) + 'px ' + ((e.clientY - r.top - r.height / 2) * .28).toFixed(1) + 'px'; });
      b.addEventListener('pointerleave', function () { b.style.translate = ''; });
    });
    var lt = 0;
    addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var now = performance.now(); if (now - lt > 34) { lt = now; FX.trail(e.clientX, e.clientY); } }, { passive: true });
  }

  /* ---------- intro: the doors open ---------- */
  var intro = $('#intro'), opened = false;
  function startGroup(name) { $$('[data-manual="' + name + '"]').forEach(function (el) { el.classList.add('in'); }); }
  function ready() {
    document.body.classList.add('ready'); startGroup('hero');
    ['heroTitle', 'heroGroom'].forEach(function (id) { $('#' + id).classList.add('in'); });
  }
  function closeIntro() {
    if (!intro) return;
    var el = intro; intro = null;
    document.body.classList.remove('locked'); el.classList.add('out'); FX.petals(0);
    document.removeEventListener('keydown', introKey);
    setTimeout(ready, reduce ? 0 : 350);
    setTimeout(function () { el.remove(); window.scrollTo(0, 0); }, reduce ? 0 : 1100);
  }
  function openDoors() {
    if (opened || !intro) return; opened = true;
    var r = $('#seal').getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + r.height / 2, 70);
    intro.classList.add('opening');
    setTimeout(function () {
      if (!intro) return; intro.dataset.stage = 'b'; FX.petals(14); startGroup('intro'); $('#introGroom').classList.add('in'); $('#open').focus({ preventScroll: true });
    }, reduce ? 0 : 1000);
    setTimeout(function () { var dr = $('#doors'); if (dr) dr.remove(); }, reduce ? 0 : 2500);
  }
  function introKey(e) { if (e.key === 'Escape') closeIntro(); }
  $('#seal').addEventListener('click', openDoors);
  $('#open').addEventListener('click', closeIntro);
  $('#skip').addEventListener('click', closeIntro);
  document.addEventListener('keydown', introKey);
  $('#seal').focus({ preventScroll: true });
  document.addEventListener('animationend', function (e) { if (e.animationName === 'st') e.target.classList.add('done'); });

  /* ---------- closing: petals while visible, celebrate ---------- */
  var closing = $('#closing');
  new IntersectionObserver(function (en) { if (en[0].isIntersecting) closing.classList.add('lit'); if (!intro) FX.petals(en[0].isIntersecting ? 14 : 0); }, { threshold: .3 }).observe(closing);
  $('#celebrate').addEventListener('click', function () {
    var r = this.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + r.height / 2, 120);
    setTimeout(function () { FX.burst(innerWidth * .25, innerHeight * .4, 60); FX.burst(innerWidth * .75, innerHeight * .4, 60); }, 350);
  });

  /* ---------- share ---------- */
  $$('[data-share]').forEach(function (b) {
    var label = b.textContent;
    b.addEventListener('click', function () {
      var url = location.href.split('#')[0];
      var done = function () { b.textContent = 'Link copied'; setTimeout(function () { b.textContent = label; }, 2200); };
      var fallback = function () {
        var t = document.createElement('textarea'); t.value = url; document.body.appendChild(t); t.select();
        try { document.execCommand('copy'); done(); } catch (e) {} t.remove();
      };
      if (navigator.share) navigator.share({ title: E.groom + ' — ' + E.title, text: 'You are invited to the ' + E.title + ' of ' + E.groom + '.', url: url }).catch(function () {});
      else if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(done, fallback);
      else fallback();
    });
  });

  /* ---------- countdown: rings (before) / "today" (event day) / thank-you (after) ---------- */
  function getTarget() {
    if (d.year == null) return { s: 'unconfigured' };
    var t = new Date(Date.UTC(d.year, d.month - 1, d.day));
    var ok = Number.isInteger(d.year) && d.year >= 2024 && d.year <= 2100 && t.getUTCFullYear() === d.year && t.getUTCMonth() === d.month - 1 && t.getUTCDate() === d.day;
    if (!ok || (E.time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(E.time))) return { s: 'invalid' };
    var start = Date.parse(d.year + '-' + pad(d.month) + '-' + pad(d.day) + 'T' + (E.time || '00:00') + ':00' + E.utcOffset);
    return isNaN(start) ? { s: 'invalid' } : { s: 'ok', start: start, end: start + 864e5 };
  }
  var box = $('#cdBox'), T = getTarget(), cells = null, totalDays = 0, badge = $('#liveBadge');
  function msg(html, cls) { box.innerHTML = '<p class="cd-msg ' + (cls || '') + '">' + html + '</p>'; }
  function build() {
    box.innerHTML = '<div class="cd" role="timer">' + ['Days', 'Hours', 'Minutes', 'Seconds'].map(function (l) {
      return '<div class="cd-cell"><svg class="rg" viewBox="0 0 100 100" aria-hidden="true"><circle class="trk" cx="50" cy="50" r="46"/><circle class="bar" cx="50" cy="50" r="46" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg>' +
        '<div class="cd-num" aria-hidden="true">0</div><span class="cd-label">' + l + '</span></div>';
    }).join('') + '</div><p class="cd-note">Counting down to the start of ' + esc(fullDate) + ' (Pakistan time). The ceremony is ' + esc(timeText.charAt(0).toLowerCase() + timeText.slice(1)) + '.</p>';
    cells = $$('.cd-cell', box).map(function (c) { return { num: $('.cd-num', c), bar: $('.bar', c), v: '', f: 0 }; });
  }
  function setCell(c, v, frac) {
    if (c.v !== v) { c.v = v; c.num.textContent = v; if (!reduce) { c.num.classList.remove('tick'); void c.num.offsetWidth; c.num.classList.add('tick'); } }
    var off = (100 - Math.max(0, Math.min(1, frac)) * 100).toFixed(2);
    if (frac > c.f + .01) { c.bar.style.transition = 'none'; c.bar.style.strokeDashoffset = off; void c.bar.getBoundingClientRect(); c.bar.style.transition = ''; }
    else c.bar.style.strokeDashoffset = off;
    c.f = frac;
  }
  function tick() {
    var now = Date.now();
    if (now >= T.end) { badge.hidden = true; msg('Thank you for being part of this beautiful celebration.', 'cd-thanks'); return false; }
    if (now >= T.start) {
      badge.hidden = false;
      box.innerHTML = '<div class="live"><span class="moon-s" aria-hidden="true"></span><p class="cd-msg cd-thanks">Today is the day</p><p class="cd-sub">The ' + esc(E.title) + ' takes place today — ' + esc(timeText) + ', In sha Allah.</p></div>';
      return false;
    }
    if (!cells) build();
    var s = Math.floor((T.start - now) / 1000), dd = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sc = s % 60;
    if (!totalDays) totalDays = Math.max(dd, 1);
    setCell(cells[0], String(dd), dd / totalDays); setCell(cells[1], pad(h), h / 24); setCell(cells[2], pad(m), m / 60); setCell(cells[3], pad(sc), sc / 60);
    $('.cd', box).setAttribute('aria-label', dd + ' days, ' + h + ' hours, ' + m + ' minutes remaining');
    return true;
  }
  if (T.s === 'unconfigured') msg('The countdown will appear once the date is confirmed.<br><strong>' + esc(dateLabel) + '</strong>');
  else if (T.s === 'invalid') msg('The countdown is unavailable. Please check the event date in <code>js/config.js</code>.');
  else if (tick()) {
    var id = setInterval(function () { if (!tick()) clearInterval(id); }, 1000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); });
  }

  /* ---------- lightbox: full-screen invitation card ---------- */
  var lb = $('#lb'), stage = $('#lbStage'), opener = null, zoom = false;
  function setZoom(z) { zoom = z; stage.classList.toggle('zoomed', z); var b = $('#lbZoom'); b.textContent = z ? '−' : '+'; b.setAttribute('aria-label', z ? 'Zoom out' : 'Zoom in'); }
  function openLb() {
    opener = document.activeElement; var c = $('#nkCard').cloneNode(true); c.removeAttribute('id');
    stage.innerHTML = ''; stage.appendChild(c); setZoom(false); lb.hidden = false; document.body.classList.add('locked');
    requestAnimationFrame(function () { lb.classList.add('open'); }); $('#lbClose').focus();
  }
  function closeLb() {
    lb.classList.remove('open'); document.body.classList.remove('locked');
    setTimeout(function () { lb.hidden = true; stage.innerHTML = ''; }, reduce ? 0 : 300);
    if (opener && opener.focus) opener.focus();
  }
  frame.addEventListener('click', openLb);
  $('#lbClose').addEventListener('click', closeLb);
  $('#lbZoom').addEventListener('click', function () { setZoom(!zoom); });
  stage.addEventListener('dblclick', function () { setZoom(!zoom); });
  stage.addEventListener('click', function (e) { if (e.target === stage) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    else if (e.key === 'Tab') {
      var fs = $$('button', lb), a = document.activeElement;
      if (e.shiftKey && a === fs[0]) { e.preventDefault(); fs[fs.length - 1].focus(); }
      else if (!e.shiftKey && a === fs[fs.length - 1]) { e.preventDefault(); fs[0].focus(); }
    }
  });
})();
