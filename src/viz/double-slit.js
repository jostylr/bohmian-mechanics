// Two-slit picture: the wave passes through both slits, each particle through one,
// and the wave guides the particle. Units with hbar = m = 1.
//
// The wave behind the wall is modeled as two Gaussian packets of width s0 centered on
// the slits at x = +a and x = -a, spreading freely. Time runs left to right.
BM.viz(function (stage, opts, figure) {
  var a = 1, s0 = 0.1, tau = 2 * s0 * s0, T = 0.5, X = 4.4;
  var C = BM.colors;

  // psi and its x-derivative, up to a common factor that cancels in the velocity
  function wave(x, t) {
    var u = t / tau, d = 4 * s0 * s0 * (1 + u * u);
    var Ap = (x - a) * (x - a) / d, Am = (x + a) * (x + a) / d, A0 = Math.min(Ap, Am);
    var ep = Math.exp(A0 - Ap), em = Math.exp(A0 - Am);
    var pr = ep * Math.cos(Ap * u), pi = ep * Math.sin(Ap * u);
    var mr = em * Math.cos(Am * u), mi = em * Math.sin(Am * u);
    var kp = 2 * (x - a) / d, km = 2 * (x + a) / d; // psi' = k (-1 + i u) psi for each packet
    return {
      re: pr + mr, im: pi + mi,
      dre: kp * (-pr - u * pi) + km * (-mr - u * mi),
      dim: kp * (u * pr - pi) + km * (u * mr - mi),
    };
  }
  // guiding equation: v = Im(psi'/psi)
  function v(x, t) {
    var w = wave(x, t);
    return (w.dim * w.re - w.dre * w.im) / (w.re * w.re + w.im * w.im);
  }
  function step(x, t, dt) {
    var k1 = v(x, t), k2 = v(x + 0.5 * dt * k1, t + 0.5 * dt), k3 = v(x + 0.5 * dt * k2, t + 0.5 * dt), k4 = v(x + dt * k3, t + dt);
    return x + dt * (k1 + 2 * k2 + 2 * k3 + k4) / 6;
  }
  function density(x, t) {
    var u = t / tau, d = 4 * s0 * s0 * (1 + u * u);
    var Ap = (x - a) * (x - a) / d, Am = (x + a) * (x + a) / d;
    var re = Math.exp(-Ap) * Math.cos(Ap * u) + Math.exp(-Am) * Math.cos(Am * u);
    var im = Math.exp(-Ap) * Math.sin(Ap * u) + Math.exp(-Am) * Math.sin(Am * u);
    return re * re + im * im;
  }
  // n starting points in one slit, evenly spaced in probability
  function quantiles(n) {
    var out = [], acc = 0, next = 0.5 / n, dz = 0.002;
    for (var z = -5; z < 5 && out.length < n; z += dz) {
      acc += Math.exp(-z * z / 2) / 2.5066282746 * dz;
      if (acc >= next) { out.push(z); next += 1 / n; }
    }
    return out;
  }

  var DT = 0.0004, STEPS = Math.round(T / DT);
  var paths = [];
  [a, -a].forEach(function (c) {
    quantiles(18).forEach(function (z) {
      var x = c + s0 * z, pts = [x];
      for (var i = 0; i < STEPS; i++) { x = step(x, i * DT, DT); if (i % 5 === 4) pts.push(x); }
      paths.push(pts);
    });
  });

  var bg = document.createElement('canvas'), geo = null;
  var view = BM.canvas(stage, 2.1, function (ctx, w, h) {
    geo = { x0: Math.round(w * 0.05), x1: Math.round(w * 0.9), w: w, h: h };
    geo.px = function (t) { return geo.x0 + (t / T) * (geo.x1 - geo.x0); };
    geo.py = function (x) { return h / 2 - (x / X) * (h / 2); };
    paint(w, h);
    ctx.drawImage(bg, 0, 0, w, h);
  });

  function paint(w, h) {
    bg.width = w; bg.height = h;
    var b = bg.getContext('2d');
    b.fillStyle = BM.css(C.paper); b.fillRect(0, 0, w, h);
    // faint wave intensity, scaled column by column so it stays visible as it spreads
    var cols = geo.x1 - geo.x0, img = b.createImageData(cols, h), col = new Float64Array(h);
    for (var i = 0; i < cols; i++) {
      var t = Math.max(1e-4, (i / cols) * T), max = 0, j;
      for (j = 0; j < h; j++) { col[j] = density((h / 2 - j) / (h / 2) * X, t); if (col[j] > max) max = col[j]; }
      for (j = 0; j < h; j++) {
        var s = 0.8 * Math.pow(col[j] / max, 0.7), o = 4 * (j * cols + i);
        img.data[o] = C.paper[0] + (C.gold[0] - C.paper[0]) * s;
        img.data[o + 1] = C.paper[1] + (C.gold[1] - C.paper[1]) * s;
        img.data[o + 2] = C.paper[2] + (C.gold[2] - C.paper[2]) * s;
        img.data[o + 3] = 255;
      }
    }
    b.putImageData(img, geo.x0, 0);
    // trajectories
    b.strokeStyle = BM.css(C.ink, 0.42); b.lineWidth = 1;
    paths.forEach(function (pts) {
      b.beginPath();
      pts.forEach(function (x, k) { var px = geo.px(k * 5 * DT), py = geo.py(x); if (k) b.lineTo(px, py); else b.moveTo(px, py); });
      b.stroke();
    });
    // the wall with its two slits
    var gap = Math.max(3, (2.6 * s0 / X) * (h / 2));
    b.fillStyle = BM.css(C.ink, 0.85);
    var wallX = geo.x0 - 5;
    b.fillRect(wallX, 0, 5, geo.py(a) - gap);
    b.fillRect(wallX, geo.py(a) + gap, 5, geo.py(-a) - geo.py(a) - 2 * gap);
    b.fillRect(wallX, geo.py(-a) + gap, 5, h - geo.py(-a) - gap);
    // the detection screen
    b.fillStyle = BM.css(C.line, 0.45); b.fillRect(geo.x1, 0, w - geo.x1, h);
    b.fillStyle = BM.css(C.ink, 0.6); b.fillRect(geo.x1, 0, 1.5, h);
  }

  // particles sent one at a time, each starting somewhere in one of the slits
  var flying = [], hits = [], sinceLaunch = 1;
  function launch() {
    var c = Math.random() < 0.5 ? a : -a;
    flying.push({ x: c + s0 * BM.gauss(), t: 0, trail: [] });
  }
  BM.loop(stage, function (dt) {
    var ctx = view.ctx, w = geo.w, h = geo.h;
    sinceLaunch += dt;
    if (sinceLaunch > 0.4) { launch(); sinceLaunch = 0; }
    var advance = T * dt / 5.5;
    flying.forEach(function (p) {
      var left = advance;
      while (left > 0 && p.t < T) { var d = Math.min(DT, left, T - p.t); p.x = step(p.x, p.t, d); p.t += d; left -= d; }
      p.trail.push([p.t, p.x]);
      if (p.trail.length > 26) p.trail.shift();
      if (p.t >= T) { hits.push([Math.random(), p.x]); p.done = true; }
    });
    flying = flying.filter(function (p) { return !p.done; });
    if (hits.length > 1200) hits.shift();

    ctx.drawImage(bg, 0, 0, w, h);
    ctx.fillStyle = BM.css(C.accent, 0.8);
    hits.forEach(function (hit) {
      ctx.beginPath(); ctx.arc(geo.x1 + 5 + hit[0] * (w - geo.x1 - 10), geo.py(hit[1]), 2, 0, 6.2832); ctx.fill();
    });
    flying.forEach(function (p) {
      ctx.strokeStyle = BM.css(C.accent, 0.55); ctx.lineWidth = 2;
      ctx.beginPath();
      p.trail.forEach(function (q, k) { var px = geo.px(q[0]), py = geo.py(q[1]); if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py); });
      ctx.stroke();
      ctx.fillStyle = BM.css(C.accent);
      ctx.beginPath(); ctx.arc(geo.px(p.t), geo.py(p.x), 3.6, 0, 6.2832); ctx.fill();
    });
  });
});
