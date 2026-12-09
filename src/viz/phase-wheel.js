// The colour convention for complex numbers used throughout the book: hue shows the
// phase and strength of colour shows the size. Move the pointer over the disc to read a value.
BM.viz(function (stage, opts, figure) {
  var C = BM.colors, disc = document.createElement('canvas'), geo = null, z = { re: 0.6, im: 0.45 };
  var view = BM.canvas(stage, 2, function (ctx, w, h) {
    var r = Math.round(h * 0.42);
    geo = { cx: Math.round(Math.min(w * 0.3, h * 0.5 + 10)), cy: Math.round(h / 2), r: r, w: w, h: h };
    disc.width = disc.height = 2 * r;
    var d = disc.getContext('2d'), img = d.createImageData(2 * r, 2 * r);
    for (var j = 0; j < 2 * r; j++) for (var i = 0; i < 2 * r; i++) {
      var re = (i - r) / r, im = (r - j) / r, m = Math.sqrt(re * re + im * im), o = 4 * (j * 2 * r + i);
      var c = m <= 1 ? BM.phaseColor(re, im, m) : C.paper;
      img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255;
    }
    d.putImageData(img, 0, 0);
    draw(ctx);
  });
  function draw(ctx) {
    var g = geo, m = Math.sqrt(z.re * z.re + z.im * z.im), ph = Math.atan2(z.im, z.re);
    ctx.fillStyle = BM.css(C.paper); ctx.fillRect(0, 0, g.w, g.h);
    ctx.drawImage(disc, g.cx - g.r, g.cy - g.r);
    ctx.strokeStyle = BM.css(C.ink, 0.35); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(g.cx, g.cy, g.r, 0, 6.2832);
    ctx.moveTo(g.cx - g.r - 8, g.cy); ctx.lineTo(g.cx + g.r + 8, g.cy);
    ctx.moveTo(g.cx, g.cy - g.r - 8); ctx.lineTo(g.cx, g.cy + g.r + 8); ctx.stroke();
    var px = g.cx + z.re * g.r, py = g.cy - z.im * g.r;
    ctx.strokeStyle = BM.css(C.ink); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(g.cx, g.cy); ctx.lineTo(px, py); ctx.stroke();
    ctx.fillStyle = BM.css(C.paper); ctx.beginPath(); ctx.arc(px, py, 5, 0, 6.2832); ctx.fill(); ctx.stroke();
    // read-out
    var tx = g.cx + g.r + 34, size = Math.max(12, Math.min(16, g.w / 42));
    ctx.fillStyle = BM.css(BM.phaseColor(z.re, z.im, m)); ctx.strokeStyle = BM.css(C.line);
    ctx.fillRect(tx, g.cy - 3.4 * size, 3 * size, 2 * size); ctx.strokeRect(tx, g.cy - 3.4 * size, 3 * size, 2 * size);
    ctx.fillStyle = BM.css(C.ink); ctx.font = size + 'px "Avenir Next", "Segoe UI", Helvetica, Arial, sans-serif'; ctx.textBaseline = 'top';
    var sign = z.im < 0 ? ' − ' : ' + ';
    ctx.fillText('z = ' + z.re.toFixed(2) + sign + Math.abs(z.im).toFixed(2) + ' i', tx, g.cy - 0.8 * size);
    ctx.fillText('size |z| = ' + m.toFixed(2), tx, g.cy + 0.8 * size);
    ctx.fillText('phase = ' + Math.round(((ph * 180 / Math.PI) + 360) % 360) + '°', tx, g.cy + 2.4 * size);
  }
  function point(e) {
    var b = view.canvas.getBoundingClientRect();
    var re = (e.clientX - b.left - geo.cx) / geo.r, im = (geo.cy - (e.clientY - b.top)) / geo.r, m = Math.sqrt(re * re + im * im);
    if (m > 1) { re /= m; im /= m; }
    z = { re: re, im: im };
    draw(view.ctx);
  }
  view.canvas.addEventListener('pointermove', point);
  view.canvas.addEventListener('pointerdown', point);
});
