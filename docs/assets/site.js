// Site behaviour: table of contents controls and search. No dependencies at load time.
(function () {
  var root = document.documentElement.getAttribute('data-root') || '';
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
  };

  // ----- table of contents -----
  var toc = document.getElementById('toc');
  var chapters = Array.prototype.slice.call(toc.querySelectorAll('details'));
  var allBtn = document.getElementById('toc-all');
  var saved = store.get('bm-toc') || {};
  chapters.forEach(function (d) {
    var slug = d.getAttribute('data-chapter');
    var current = d.hasAttribute('open'); // the chapter being read always starts open
    if (!current && saved[slug]) d.open = true;
    d.addEventListener('toggle', function () {
      saved[slug] = d.open;
      store.set('bm-toc', saved);
      label();
    });
  });
  function allOpen() { return chapters.every(function (d) { return d.open; }); }
  function label() { allBtn.textContent = allOpen() ? 'Collapse all' : 'Expand all'; }
  allBtn.addEventListener('click', function () {
    var open = !allOpen();
    chapters.forEach(function (d) { d.open = open; });
  });
  label();
  var here = toc.querySelector('.here');
  if (here && here.scrollIntoView) here.scrollIntoView({ block: 'center' });

  var toggle = document.getElementById('toc-toggle');
  toggle.addEventListener('click', function () {
    var open = document.body.classList.toggle('toc-open');
    toggle.setAttribute('aria-expanded', String(open));
  });

  // ----- search (index and engine load on first use) -----
  var q = document.getElementById('q');
  var box = document.getElementById('results');
  var engine = null, loading = null, active = -1;

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = root + src; s.onload = resolve; s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  function ready() {
    if (engine) return Promise.resolve();
    if (!loading) {
      loading = Promise.all([loadScript('assets/minisearch.js'), loadScript('assets/search-index.js')]).then(function () {
        engine = new MiniSearch({ fields: ['title', 'text'], storeFields: ['title', 'url', 'number', 'chapter', 'text'],
          searchOptions: { boost: { title: 4 }, prefix: true, fuzzy: 0.15 } });
        engine.addAll(window.BM_SEARCH);
      });
    }
    return loading;
  }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function snippet(text, terms) {
    var lower = text.toLowerCase(), at = -1;
    terms.forEach(function (t) { var i = lower.indexOf(t.toLowerCase()); if (i >= 0 && (at < 0 || i < at)) at = i; });
    var start = Math.max(0, at - 60);
    var out = esc((start > 0 ? '…' : '') + text.slice(start, start + 170) + '…');
    terms.forEach(function (t) {
      out = out.replace(new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>');
    });
    return out;
  }
  function show() {
    var term = q.value.trim();
    if (!term) { box.hidden = true; return; }
    ready().then(function () {
      var hits = engine.search(term).slice(0, 8);
      active = -1;
      box.innerHTML = hits.length ? hits.map(function (h) {
        return '<a href="' + root + h.url + '"><div class="r-title">' + esc(h.number + ' ' + h.title) + '</div>' +
          (h.chapter ? '<div class="r-where">' + esc(h.chapter) + '</div>' : '') +
          '<div class="r-snip">' + snippet(h.text, h.terms) + '</div></a>';
      }).join('') : '<p class="r-none">Nothing found for “' + esc(term) + '”.</p>';
      box.hidden = false;
    }).catch(function () {
      box.innerHTML = '<p class="r-none">Search could not be loaded.</p>';
      box.hidden = false;
    });
  }
  q.addEventListener('input', show);
  q.addEventListener('focus', function () { ready().catch(function () {}); if (q.value) show(); });
  q.addEventListener('keydown', function (e) {
    var links = box.querySelectorAll('a');
    if (e.key === 'Escape') { box.hidden = true; q.blur(); return; }
    if (!links.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      active = (active + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
      links.forEach(function (a, i) { a.classList.toggle('active', i === active); });
    } else if (e.key === 'Enter') {
      location.href = links[Math.max(active, 0)].href;
    }
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.search')) box.hidden = true;
    if (document.body.classList.contains('toc-open') && !e.target.closest('#toc') && e.target !== toggle) {
      document.body.classList.remove('toc-open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); }
  });
})();
