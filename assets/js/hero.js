/*
 * Background effect behind the name on the home page.
 * Pick one with `hero_effect:` in _config.yml:
 *
 *   field    arrows following a slow flow; near the pointer they swirl and warm up
 *   scatter  two point clouds (blue/orange, like a 2-D projection of activations);
 *            the pointer gently pushes points aside and they spring back
 *   dots     a quiet dot grid; the pointer is a soft lens that enlarges and lights it
 *   none     plain header (no canvas, no script)
 *
 * Respects prefers-reduced-motion and pauses when the header is off screen.
 */
(function () {
  "use strict";

  var canvas = document.querySelector("[data-hero-effect]");
  if (!canvas || !canvas.getContext) return;
  var hero = canvas.parentElement;
  var ctx = canvas.getContext("2d");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var BLUE = [106, 150, 214];
  var ORANGE = [242, 161, 75];
  var GREY = [200, 205, 212];

  var W = 0, H = 0;
  var t0 = performance.now();
  var pointer = { x: 0, y: 0, active: false, last: -Infinity };
  var focus = { x: 0.72, y: 0.5 };   // smoothed, normalised; wanders when idle
  var visible = true, raf = 0;

  function mix(a, b, w) { return Math.round(a + (b - a) * w); }
  function rgba(c1, c2, w, alpha) {
    return "rgba(" + mix(c1[0], c2[0], w) + "," + mix(c1[1], c2[1], w) + "," + mix(c1[2], c2[2], w) + "," + alpha.toFixed(3) + ")";
  }

  // The point the field/dots react to: the pointer, or a slow wander when idle.
  function updateFocus(now, t) {
    var idle = !pointer.active || now - pointer.last > 2500;
    var gx = idle ? 0.7 + 0.16 * Math.sin(t * 0.21) : pointer.x / W;
    var gy = idle ? 0.5 + 0.22 * Math.sin(t * 0.33 + 1) : pointer.y / H;
    var k = reduceMotion ? 1 : idle ? 0.03 : 0.1;
    focus.x += (gx - focus.x) * k;
    focus.y += (gy - focus.y) * k;
  }

  // ---- field ---------------------------------------------------------------
  var field = {
    spacing: 38,
    init: function () { this.spacing = W < 640 ? 30 : 38; },
    draw: function (now, t) {
      updateFocus(now, t);
      var s = this.spacing, cols = Math.ceil(W / s), rows = Math.ceil(H / s);
      var px = focus.x * W, py = focus.y * H;
      var sig = Math.max(110, Math.min(W, H) * 0.3), two = 2 * sig * sig;
      ctx.lineWidth = 1.5; ctx.lineCap = "round"; ctx.lineJoin = "round";
      for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
        var x = (i + 0.5) * s, y = (j + 0.5) * s, u = x / W, v = y / H;
        var base = 0.25 + 0.9 * Math.sin(3.4 * u + 1.3 * v + 0.6 * t) * Math.cos(1.6 * v - 0.7 * u - 0.36 * t);
        var dx = px - x, dy = py - y, w = Math.exp(-(dx * dx + dy * dy) / two);
        var st = Math.atan2(dy, dx) + Math.PI / 2;
        var a = Math.atan2((1 - w) * Math.sin(base) + w * Math.sin(st), (1 - w) * Math.cos(base) + w * Math.cos(st));
        var len = 13 + 13 * w, c = Math.cos(a), sn = Math.sin(a), tx = x + c * len / 2, ty = y + sn * len / 2, hd = 3.5 + 3 * w;
        ctx.strokeStyle = rgba(BLUE, ORANGE, w, 0.3 + 0.7 * w);
        ctx.beginPath();
        ctx.moveTo(x - c * len / 2, y - sn * len / 2); ctx.lineTo(tx, ty);
        ctx.moveTo(tx - hd * Math.cos(a - 0.5), ty - hd * Math.sin(a - 0.5)); ctx.lineTo(tx, ty);
        ctx.lineTo(tx - hd * Math.cos(a + 0.5), ty - hd * Math.sin(a + 0.5));
        ctx.stroke();
      }
    }
  };

  // ---- scatter -------------------------------------------------------------
  var scatter = {
    pts: [],
    init: function () {
      var seed = 7;
      function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
      function gauss() { return Math.sqrt(-2 * Math.log(rand() + 1e-9)) * Math.cos(2 * Math.PI * rand()); }
      var narrow = W < 760;
      var n = Math.max(140, Math.min(360, Math.round(W * H / 2600)));
      var clusters = [
        { cx: narrow ? 0.36 : 0.64, cy: 0.66, col: BLUE },
        { cx: narrow ? 0.68 : 0.84, cy: 0.46, col: ORANGE }
      ];
      var sx = (narrow ? 0.14 : 0.075) * W, sy = 0.09 * H, rot = -0.5;
      var top = 96, bottom = H - 24;   // keep clear of the nav
      this.pts = [];
      for (var k = 0; k < n; k++) {
        var cl = clusters[k % 2], gx = gauss() * sx, gy = gauss() * sy;
        var hx = cl.cx * W + gx * Math.cos(rot) - gy * Math.sin(rot);
        var hy = cl.cy * H + gx * Math.sin(rot) + gy * Math.cos(rot);
        if (hy < top || hy > bottom || hx > W - 8) { k--; continue; }
        this.pts.push({ hx: hx, hy: hy, x: hx, y: hy, vx: 0, vy: 0, ph: rand() * 6.283, col: cl.col, r: 1.6 + rand() * 1.2 });
      }
    },
    draw: function (now, t) {
      var R = Math.max(120, Math.min(W, H) * 0.28), active = pointer.active && now - pointer.last < 4000;
      for (var k = 0; k < this.pts.length; k++) {
        var p = this.pts[k];
        var tx = p.hx + 3 * Math.sin(0.5 * t + p.ph), ty = p.hy + 3 * Math.cos(0.43 * t + p.ph * 1.3);
        if (active) {
          var dx = p.x - pointer.x, dy = p.y - pointer.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
          if (d < R) { var f = Math.pow(1 - d / R, 2) * 52; tx += dx / d * f; ty += dy / d * f; }
        }
        if (reduceMotion) { p.x = tx; p.y = ty; }
        else {
          p.vx = (p.vx + (tx - p.x) * 0.06) * 0.8;
          p.vy = (p.vy + (ty - p.y) * 0.06) * 0.8;
          p.x += p.vx; p.y += p.vy;
        }
        ctx.fillStyle = "rgba(" + p.col[0] + "," + p.col[1] + "," + p.col[2] + ",0.78)";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
    }
  };

  // ---- dots ----------------------------------------------------------------
  var dots = {
    spacing: 26,
    init: function () { this.spacing = W < 640 ? 22 : 26; },
    draw: function (now, t) {
      updateFocus(now, t);
      var s = this.spacing, cols = Math.ceil(W / s), rows = Math.ceil(H / s);
      var px = focus.x * W, py = focus.y * H;
      var sig = Math.max(90, Math.min(W, H) * 0.22), two = 2 * sig * sig;
      for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
        var x = (i + 0.5) * s, y = (j + 0.5) * s, dx = x - px, dy = y - py, d2 = dx * dx + dy * dy;
        var w = Math.exp(-d2 / two), d = Math.sqrt(d2) || 1, bulge = w * 9;
        ctx.fillStyle = rgba(GREY, ORANGE, Math.min(1, w * 1.4), 0.14 + 0.8 * w);
        ctx.beginPath(); ctx.arc(x + dx / d * bulge, y + dy / d * bulge, 1 + 1.7 * w, 0, 6.283); ctx.fill();
      }
    }
  };

  var effect = { field: field, scatter: scatter, dots: dots }[canvas.getAttribute("data-hero-effect")];
  if (!effect) return;

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = hero.clientWidth; H = hero.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    effect.init();
    frame(performance.now());
  }

  function frame(now) {
    ctx.clearRect(0, 0, W, H);
    effect.draw(now, (now - t0) / 1000);
  }

  function loop(now) {
    raf = 0;
    frame(now);
    if (visible && !document.hidden) raf = requestAnimationFrame(loop);
  }

  function start() { if (!raf && !reduceMotion && visible) raf = requestAnimationFrame(loop); }

  hero.addEventListener("pointermove", function (e) {
    var r = hero.getBoundingClientRect();
    pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
    pointer.active = true; pointer.last = performance.now();
    if (reduceMotion) frame(pointer.last);
  });
  hero.addEventListener("pointerleave", function () { pointer.active = false; });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; start(); }).observe(hero);
  }
  document.addEventListener("visibilitychange", start);
  window.addEventListener("resize", resize);

  resize();
  start();
})();
