// A free Gaussian packet (hbar = m = 1): height shows |psi|, colour shows the phase,
// and the dots are particles started at evenly spaced probability positions.
// Option: k (starting value of the packet's wave number k0).
BM.viz(function (stage, opts, figure) {
  var s0 = 0.7, tau = 2 * s0 * s0, k0 = opts.k === undefined ? 2 : opts.k;
  var XMIN = -4, XMAX = 16, T = 5, t = 0, C = BM.colors;
  var starts = [-1.6, -1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2, 1.6]; // in units of the width s0

  var view = BM.canvas(stage, 2.6, draw);
  BM.slider(figure, { label: 'wave number k₀', min: 0, max: 4, step: 0.1, value: k0, format: function (v) { return v.toFixed(1); } },
    function (v) { k0 = v; t = 0; view.redraw(); });
  BM.button(figure, 'Restart', function () { t = 0; view.redraw(); });

  function draw(ctx, w, h) {
    var base = Math.round(h * 0.84), top = h * 0.1, u = t / tau, g = 1 + u * u;
    ctx.fillStyle = BM.css(C.paper); ctx.fillRect(0, 0, w, h);
    for (var i = 0; i < w; i++) {
      var x = XMIN + (i / w) * (XMAX - XMIN), y = x - k0 * t;
      var mod = Math.exp(-y * y / (4 * s0 * s0 * g)) / Math.pow(g, 0.25);
      if (mod < 0.004) continue;
      var phase = y * y * u / (4 * s0 * s0 * g) + k0 * x - 0.5 * k0 * k0 * t - 0.5 * Math.atan(u);
      ctx.fillStyle = BM.css(BM.hue(phase));
      ctx.fillRect(i, base - mod * (base - top), 1, mod * (base - top));
    }
    ctx.strokeStyle = BM.css(C.ink, 0.5); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, base + 0.5); ctx.lineTo(w, base + 0.5); ctx.stroke();
    // each trajectory is known exactly: x(t) = k0 t + x(0) sqrt(1 + (t/tau)^2)
    ctx.fillStyle = BM.css(C.paper); ctx.strokeStyle = BM.css(C.ink); ctx.lineWidth = 1.6;
    starts.forEach(function (z) {
      var px = ((k0 * t + z * s0 * Math.sqrt(g) - XMIN) / (XMAX - XMIN)) * w;
      ctx.beginPath(); ctx.arc(px, base + (h - base) / 2, 4, 0, 6.2832); ctx.fill(); ctx.stroke();
    });
  }
  BM.loop(stage, function (dt) {
    t += dt * 0.7;
    if (t > T) t = 0;
    view.redraw();
  });
});
