/* Lightweight canvas effects: falling petals, cursor sparkles, confetti bursts.
   The animation loop only runs while particles exist, and pauses when the tab is hidden. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cv = document.createElement('canvas');
  cv.className = 'fx'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
  var ctx = cv.getContext('2d'), W = 0, H = 0, P = [], raf = 0, last = 0, ambient = 0;
  var GOLD = ['#f6e4aa', '#e2bd68', '#c9a04e', '#fff3c8'];
  var PETAL = ['#fffaf0', '#f6e4aa', '#e8d7b0', '#d6e4ff', '#ffffff'];

  function size() {
    var d = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  size(); window.addEventListener('resize', size);
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var pick = function (a) { return a[(Math.random() * a.length) | 0]; };

  function petal(x, y) {
    return { t: 'petal', x: x, y: y, vx: rnd(-12, 12), vy: rnd(28, 60), r: rnd(0, 6.28), vr: rnd(-1.4, 1.4), s: rnd(6, 11),
      ph: rnd(0, 6.28), sw: rnd(.8, 1.8), c: pick(PETAL), a: 0, life: Infinity };
  }
  function start() { if (!raf && !reduce && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } }

  function loop(now) {
    var dt = Math.min(.05, (now - last) / 1000); last = now;
    ctx.clearRect(0, 0, W, H);
    var petals = 0, i;
    for (i = 0; i < P.length; i++) if (P[i].t === 'petal') petals++;
    if (ambient > petals && Math.random() < dt * 5) P.push(petal(rnd(-20, W + 20), -20));
    for (i = P.length - 1; i >= 0; i--) {
      var p = P[i];
      if (p.t === 'petal') {
        p.ph += dt * p.sw; p.x += (p.vx + Math.sin(p.ph) * 34) * dt; p.y += p.vy * dt; p.r += p.vr * dt;
        p.a = Math.min(1, p.a + dt * 1.5);
        if (p.y > H + 24) { if (ambient) { p.y = -20; p.x = rnd(0, W); } else { P.splice(i, 1); continue; } }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(1, .55 + .45 * Math.abs(Math.cos(p.ph)));
        ctx.globalAlpha = p.a * .9; ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.moveTo(0, -p.s); ctx.bezierCurveTo(p.s, -p.s * .6, p.s * .8, p.s * .8, 0, p.s); ctx.bezierCurveTo(-p.s * .8, p.s * .8, -p.s, -p.s * .6, 0, -p.s); ctx.fill(); ctx.restore();
      } else {
        p.life -= dt; if (p.life <= 0) { P.splice(i, 1); continue; }
        p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= (1 - dt * (p.drag || 0));
        var k = p.life / p.max; ctx.globalAlpha = Math.max(0, k);
        if (p.t === 'spark') {
          ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = p.c; var s = p.s * (.4 + k * .6);
          ctx.beginPath(); ctx.moveTo(p.x, p.y - s * 1.6); ctx.lineTo(p.x + s * .35, p.y - s * .35); ctx.lineTo(p.x + s * 1.6, p.y); ctx.lineTo(p.x + s * .35, p.y + s * .35);
          ctx.lineTo(p.x, p.y + s * 1.6); ctx.lineTo(p.x - s * .35, p.y + s * .35); ctx.lineTo(p.x - s * 1.6, p.y); ctx.lineTo(p.x - s * .35, p.y - s * .35); ctx.fill();
          ctx.globalCompositeOperation = 'source-over';
        } else { // confetti
          p.r += p.vr * dt; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(1, Math.abs(Math.cos(p.r * 2)) + .15);
          ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66); ctx.restore();
        }
      }
    }
    ctx.globalAlpha = 1;
    if (P.length || ambient) raf = requestAnimationFrame(loop); else { raf = 0; ctx.clearRect(0, 0, W, H); }
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (P.length || ambient) start(); });

  window.FX = {
    /* golden sparkle + confetti explosion at (x,y) viewport px */
    burst: function (x, y, n) {
      if (reduce) return; n = n || 70;
      for (var i = 0; i < n; i++) {
        var a = rnd(0, 6.28), sp = rnd(80, 420), c = Math.random() < .55;
        P.push(c ? { t: 'spark', x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, g: 160, drag: 1.4, s: rnd(2, 5), c: pick(GOLD), life: rnd(.8, 1.7), max: 1.7 }
                 : { t: 'conf', x: x, y: y, vx: Math.cos(a) * sp * .8, vy: Math.sin(a) * sp * .8 - 140, g: 380, drag: .8, s: rnd(6, 11), r: rnd(0, 6), vr: rnd(-8, 8), c: pick(GOLD.concat(PETAL)), life: rnd(1.4, 2.6), max: 2.6 });
      }
      for (i = 0; i < 10; i++) P.push(petal(x + rnd(-30, 30), y + rnd(-30, 30)));
      P.forEach(function (p) { if (p.t === 'petal' && p.a === 0) { p.vy = rnd(-120, 20); p.vx = rnd(-160, 160); p.a = 1; } });
      start();
    },
    /* soft sparkle trail */
    trail: function (x, y) {
      if (reduce || P.length > 160) return;
      P.push({ t: 'spark', x: x + rnd(-4, 4), y: y + rnd(-4, 4), vx: rnd(-16, 16), vy: rnd(-10, 24), g: 40, drag: .5, s: rnd(1.4, 3.2), c: pick(GOLD), life: rnd(.5, .95), max: .95 });
      start();
    },
    /* ambient falling petals: pass target count (0 = stop spawning; existing petals fall out) */
    petals: function (n) { ambient = reduce ? 0 : n; if (ambient) start(); }
  };
})();
