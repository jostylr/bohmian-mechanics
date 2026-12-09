// A plane wave psi = exp(i(kx - wt)) with w = k^2/2 (hbar = m = 1), shown as phase
// colour, with its real part drawn underneath and a particle moving at v = k.
// Option: k (starting wave number).
BM.viz(function (stage, opts, figure) {
  var k = opts.k || 2, L = 12, t = 0, x = 1, C = BM.colors;
  var view = BM.canvas(stage, 3.4, draw);
  BM.slider(figure, { label: 'wave number k', min: 0.5, max: 6, step: 0.1, value: k, format: function (v) { return v.toFixed(1); } },
    function (v) { k = v; view.redraw(); });

  function draw(ctx, w, h) {
    var band = Math.round(h * 0.42), mid = band + (h - band) / 2, amp = (h - band) * 0.32, i;
    ctx.fillStyle = BM.css(C.paper); ctx.fillRect(0, 0, w, h);
    for (i = 0; i < w; i++) {
      var ph = k * (i / w) * L - 0.5 * k * k * t;
      ctx.fillStyle = BM.css(BM.hue(ph));
      ctx.fillRect(i, 0, 1, band);
    }
    ctx.strokeStyle = BM.css(C.line); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, mid); ctx.lineTo(w, mid); ctx.stroke();
    ctx.strokeStyle = BM.css(C.soft, 0.9); ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (i = 0; i <= w; i++) {
      var y = mid - amp * Math.cos(k * (i / w) * L - 0.5 * k * k * t);
      if (i) ctx.lineTo(i, y); else ctx.moveTo(i, y);
    }
    ctx.stroke();
    var px = (x / L) * w;
    ctx.fillStyle = BM.css(C.paper); ctx.strokeStyle = BM.css(C.ink); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(px, band / 2, 6, 0, 6.2832); ctx.fill(); ctx.stroke();
  }
  BM.loop(stage, function (dt) {
    var d = dt * 0.3;
    t += d;
    x = (x + k * d) % L; // guiding equation for a plane wave: v = k
    view.redraw();
  });
});
