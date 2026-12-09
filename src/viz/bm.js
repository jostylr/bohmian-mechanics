// Shared library for the book's visualizations, loaded on every page.
//
// A page includes a visualization with   ![Caption](viz/name.js){key=value}
// and viz/name.js contains               BM.viz(function (stage, opts, figure) { ... });
// The script is fetched only when its figure comes near the viewport.
window.BM = (function () {
  var BM = {};
  var registry = {};   // absolute script url -> setup function
  var waiting = {};    // absolute script url -> figures waiting for it

  BM.viz = function (setup) {
    var src = document.currentScript.src;
    registry[src] = setup;
    (waiting[src] || []).forEach(function (fig) { start(fig, setup); });
    delete waiting[src];
  };

  function start(fig, setup) {
    var opts = {};
    Object.keys(fig.dataset).forEach(function (k) {
      if (k === 'viz') return;
      var v = fig.dataset[k];
      opts[k] = v !== '' && !isNaN(v) ? Number(v) : v;
    });
    try { setup(fig.querySelector('.viz-stage'), opts, fig); }
    catch (e) { fig.querySelector('.viz-stage').textContent = 'This visualization could not start.'; console.error(e); }
  }
  function load(fig) {
    var a = document.createElement('a');
    a.href = fig.dataset.viz;
    var src = a.href;
    if (registry[src]) return start(fig, registry[src]);
    if (waiting[src]) return waiting[src].push(fig);
    waiting[src] = [fig];
    var s = document.createElement('script');
    s.src = src;
    document.head.appendChild(s);
  }
  function init() {
    var figs = document.querySelectorAll('figure.viz[data-viz]');
    if (!('IntersectionObserver' in window)) return figs.forEach(load);
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); load(e.target); } });
    }, { rootMargin: '300px' });
    figs.forEach(function (f) { io.observe(f); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  // ----- colours -----
  BM.colors = { paper: [255, 253, 249], ink: [46, 40, 35], accent: [176, 83, 44], gold: [201, 151, 63], line: [228, 216, 198], soft: [107, 96, 88] };
  BM.css = function (c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a === undefined ? 1 : a) + ')'; };

  // The book's one convention for complex numbers: hue shows the phase, strength of
  // colour shows the size. Phase 0 is red, and the hue runs smoothly once round the wheel.
  BM.hue = function (phase) {
    var t = phase, k = 2.0943951023931953;
    return [
      Math.round(238 * (0.56 + 0.44 * Math.cos(t))),
      Math.round(238 * (0.56 + 0.44 * Math.cos(t - k))),
      Math.round(238 * (0.56 + 0.44 * Math.cos(t - 2 * k))),
    ];
  };
  // Colour of the complex number re + i im; `strength` in [0,1] fades it into the page.
  BM.phaseColor = function (re, im, strength) {
    var c = BM.hue(Math.atan2(im, re)), p = BM.colors.paper, s = Math.max(0, Math.min(1, strength));
    return [Math.round(p[0] + (c[0] - p[0]) * s), Math.round(p[1] + (c[1] - p[1]) * s), Math.round(p[2] + (c[2] - p[2]) * s)];
  };

  // ----- canvas that tracks its container's width -----
  // draw(ctx, w, h) is called whenever the size changes; returns { redraw, size }.
  BM.canvas = function (stage, aspect, draw) {
    var canvas = document.createElement('canvas');
    stage.appendChild(canvas);
    var ctx = canvas.getContext('2d'), w = 0, h = 0;
    function fit() {
      var cw = Math.max(200, Math.round(stage.clientWidth));
      if (cw === w) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cw; h = Math.round(cw / aspect);
      canvas.width = w * dpr; canvas.height = h * dpr;
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (draw) draw(ctx, w, h);
    }
    fit();
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(stage); else window.addEventListener('resize', fit);
    return { canvas: canvas, ctx: ctx, redraw: function () { if (draw) draw(ctx, w, h); }, size: function () { return { w: w, h: h }; } };
  };

  // ----- animation that only runs while visible -----
  // frame(dt, t) with times in seconds. Honours the reduced-motion setting by drawing one frame.
  BM.loop = function (el, frame) {
    var visible = false, last = null, t = 0, id = null;
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function tick(now) {
      id = null;
      if (!visible) { last = null; return; }
      var dt = last === null ? 0 : Math.min(0.05, (now - last) / 1000);
      last = now; t += dt;
      frame(dt, t);
      id = requestAnimationFrame(tick);
    }
    if (still) { frame(0, 0); return; }
    new IntersectionObserver(function (entries) {
      visible = entries[entries.length - 1].isIntersecting;
      if (visible && id === null) id = requestAnimationFrame(tick);
    }).observe(el);
  };

  // ----- controls under a figure -----
  BM.slider = function (figure, o, onInput) {
    var label = document.createElement('label'), input = document.createElement('input'), out = document.createElement('output');
    input.type = 'range'; input.min = o.min; input.max = o.max; input.step = o.step || 'any'; input.value = o.value;
    var fmt = o.format || function (v) { return String(v); };
    out.textContent = fmt(Number(input.value));
    input.addEventListener('input', function () { out.textContent = fmt(Number(input.value)); onInput(Number(input.value)); });
    label.appendChild(document.createTextNode(o.label)); label.appendChild(input); label.appendChild(out);
    figure.querySelector('.viz-controls').appendChild(label);
    return input;
  };
  BM.button = function (figure, text, onClick) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = text; b.addEventListener('click', onClick);
    figure.querySelector('.viz-controls').appendChild(b);
    return b;
  };

  // Standard normal sample (Box-Muller).
  BM.gauss = function () {
    var u = 1 - Math.random(), v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185307179586 * v);
  };
  return BM;
})();
