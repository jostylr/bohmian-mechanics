#!/usr/bin/env node
// Builds the site: src/text (markdown) + src/viz + src/theme  ->  docs/
// Run with `npm run build`. Every link written into docs/ is relative.

const fs = require('fs');
const path = require('path');
const MarkdownIt = require('markdown-it');
const container = require('markdown-it-container');
const attrs = require('markdown-it-attrs');
const katex = require('katex');

const ROOT = path.join(__dirname, '..');
const SRC = __dirname;
const TEXT = path.join(SRC, 'text');
const OUT = path.join(ROOT, 'docs');
const SITE_TITLE = 'Bohmian Mechanics';

const MACROS = { '\\R': '\\mathbb{R}', '\\C': '\\mathbb{C}', '\\Im': '\\operatorname{Im}', '\\Re': '\\operatorname{Re}' };

// ---------- small helpers ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const read = (f) => fs.readFileSync(f, 'utf8');
function write(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
}
function copyDir(from, to, filter) {
  if (!fs.existsSync(from)) return;
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, e.name), b = path.join(to, e.name);
    if (e.isDirectory()) copyDir(a, b, filter);
    else if (!filter || filter(e.name)) { fs.mkdirSync(to, { recursive: true }); fs.copyFileSync(a, b); }
  }
}
// Front matter: `key: value` lines between --- fences.
function parsePage(file) {
  const raw = read(file);
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?/);
  const meta = {};
  if (m) for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: m ? raw.slice(m[0].length) : raw };
}
// book.txt: a chapter slug per unindented line, its section slugs indented beneath.
function parseBook() {
  const chapters = [];
  for (const line of read(path.join(TEXT, 'book.txt')).split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (/^\s/.test(line)) chapters[chapters.length - 1].sections.push({ slug: line.trim() });
    else chapters.push({ slug: line.trim(), sections: [] });
  }
  return chapters;
}

// ---------- markdown ----------
let root = ''; // relative prefix back to the site root for the page being rendered

function mathPlugin(md) {
  const render = (tex, displayMode) => {
    try { return katex.renderToString(tex, { displayMode, throwOnError: true, macros: { ...MACROS } }); }
    catch (e) { throw new Error(`KaTeX: ${e.message}\n  in: ${tex}`); }
  };
  md.inline.ruler.after('escape', 'math_inline', (state, silent) => {
    const src = state.src, start = state.pos;
    if (src[start] !== '$' || src[start + 1] === '$') return false;
    if (/\s/.test(src[start + 1] || ' ')) return false;
    let end = start + 1;
    while ((end = src.indexOf('$', end)) !== -1 && src[end - 1] === '\\') end++;
    if (end === -1 || /\s/.test(src[end - 1]) || /\d/.test(src[end + 1] || '')) return false;
    if (!silent) state.push('math_inline', 'math', 0).content = src.slice(start + 1, end);
    state.pos = end + 1;
    return true;
  });
  md.block.ruler.before('fence', 'math_block', (state, startLine, endLine, silent) => {
    const lineText = (l) => state.src.slice(state.bMarks[l] + state.tShift[l], state.eMarks[l]);
    let first = lineText(startLine);
    if (!first.startsWith('$$')) return false;
    if (silent) return true;
    first = first.slice(2);
    const lines = [];
    let next = startLine, done = false;
    if (first.trim().endsWith('$$')) { lines.push(first.trim().slice(0, -2)); done = true; }
    else {
      lines.push(first);
      while (++next < endLine) {
        const t = lineText(next);
        if (t.trim().endsWith('$$')) { lines.push(t.trim().slice(0, -2)); done = true; break; }
        lines.push(t);
      }
    }
    if (!done) return false;
    state.line = next + 1;
    const token = state.push('math_block', 'math', 0);
    token.block = true;
    token.content = lines.join('\n');
    token.map = [startLine, state.line];
    return true;
  }, { alt: ['paragraph', 'blockquote', 'list'] });
  // keep punctuation that follows inline math on the same line as the math
  md.renderer.rules.math_inline = (t, i) => {
    const html = render(t[i].content, false), next = t[i + 1];
    const m = next && next.type === 'text' && next.content.match(/^[,.;:!?)]+/);
    if (!m) return html;
    next.content = next.content.slice(m[0].length);
    return `<span class="nowrap">${html}${m[0]}</span>`;
  };
  md.renderer.rules.math_block = (t, i) => `<div class="math-display">${render(t[i].content, true)}</div>\n`;
}

const md = new MarkdownIt({ html: true, typographer: true });
md.use(mathPlugin).use(attrs);

// Collapsible / boxed blocks.  `::: name Optional title` ... `:::`
// To nest, give the OUTER block more colons than the inner ones.
const BOXES = {
  explore: { tag: 'section', label: 'Explore' },
  note: { tag: 'aside', label: null },
  hint: { tag: 'details', label: 'Hint' },
  calculation: { tag: 'details', label: 'Full calculation' },
};
for (const [name, box] of Object.entries(BOXES)) {
  md.use(container, name, {
    render(tokens, idx) {
      if (tokens[idx].nesting !== 1) return box.tag === 'details' ? '</div></details>\n' : `</${box.tag}>\n`;
      const title = tokens[idx].info.trim().slice(name.length).trim();
      if (box.tag === 'details') {
        const label = title ? `${box.label}: ${md.renderInline(title)}` : box.label;
        return `<details class="${name}"><summary>${label}</summary><div class="details-body">\n`;
      }
      const label = title ? md.renderInline(title) : box.label;
      return `<${box.tag} class="${name}">${label ? `<p class="box-label">${label}</p>` : ''}\n`;
    },
  });
}

const isLocal = (href) => href && !/^([a-z]+:|#|\/\/)/i.test(href);

// Visualizations: ![caption](viz/name.js){key=value}  ->  <figure class="viz">
md.renderer.rules.image = (tokens, idx, options, env, self) => {
  const token = tokens[idx];
  const src = token.attrGet('src');
  if (/\.js$/.test(src)) {
    if (!fs.existsSync(path.join(SRC, src))) throw new Error(`Missing visualization script: ${src}`);
    const data = (token.attrs || [])
      .filter(([k]) => !['src', 'alt', 'title', 'class'].includes(k))
      .map(([k, v]) => ` data-${esc(k)}="${esc(v)}"`).join('');
    const cls = ['viz', token.attrGet('class')].filter(Boolean).join(' ');
    const caption = token.content ? `<figcaption>${md.renderInline(token.content)}</figcaption>` : '';
    return `<figure class="${cls}" data-viz="${esc(root + src)}"${data}><div class="viz-stage"></div><div class="viz-controls"></div>${caption}</figure>`;
  }
  if (isLocal(src)) token.attrSet('src', root + src);
  token.attrSet('alt', token.content);
  return self.renderToken(tokens, idx, options);
};
// Links between pages are written from the text root, e.g. [x](toolkit/waves.md)
const defaultLink = md.renderer.rules.link_open || ((t, i, o, e, s) => s.renderToken(t, i, o));
md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  const href = tokens[idx].attrGet('href');
  if (isLocal(href)) tokens[idx].attrSet('href', root + href.replace(/\.md(#.*)?$/, '.html$1'));
  return defaultLink(tokens, idx, options, env, self);
};
// ids on headings so sections can be linked
md.renderer.rules.heading_open = (tokens, idx, options, env, self) => {
  const text = tokens[idx + 1].content.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (text && !tokens[idx].attrGet('id')) tokens[idx].attrSet('id', text);
  return self.renderToken(tokens, idx, options);
};

function renderMarkdown(body, prefix) {
  root = prefix;
  return md.render(body).replace(/<p>(<figure class="viz[\s\S]*?<\/figure>)<\/p>/g, '$1');
}
function plainText(body) {
  return body
    .replace(/!\[([^\]]*)\]\([^)]*\)(\{[^}]*\})?/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^:{3,}.*$/gm, ' ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/\$[^$\n]*\$/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_`>]/g, '')
    .replace(/\s+/g, ' ').trim();
}

// ---------- load the book ----------
const chapters = parseBook();
const pages = []; // reading order: chapter overview, its sections, next chapter overview, ...
chapters.forEach((ch, ci) => {
  ch.number = ci + 1;
  Object.assign(ch, parsePage(path.join(TEXT, ch.slug, 'index.md')));
  ch.title = ch.meta.title || ch.slug;
  ch.url = `${ch.slug}/index.html`;
  ch.kind = 'chapter';
  ch.chapter = ch;
  pages.push(ch);
  ch.sections.forEach((s, si) => {
    Object.assign(s, parsePage(path.join(TEXT, ch.slug, `${s.slug}.md`)));
    s.title = s.meta.title || s.slug;
    s.number = `${ch.number}.${si + 1}`;
    s.url = `${ch.slug}/${s.slug}.html`;
    s.kind = 'section';
    s.chapter = ch;
    pages.push(s);
  });
});

// ---------- page shell ----------
function toc(prefix, current) {
  const items = chapters.map((ch) => {
    const open = current && current.chapter === ch ? ' open' : '';
    const here = (p) => (p === current ? ' class="here" aria-current="page"' : '');
    const secs = ch.sections.map((s) =>
      `<li><a href="${prefix}${s.url}"${here(s)}><span class="num">${s.number}</span> ${esc(s.title)}</a></li>`).join('');
    return `<li><details data-chapter="${ch.slug}"${open}><summary><span class="num">${ch.number}</span> ` +
      `<a href="${prefix}${ch.url}"${here(ch)}>${esc(ch.title)}</a></summary><ol>${secs}</ol></details></li>`;
  }).join('\n');
  return `<nav id="toc" aria-label="Table of contents">
<div class="toc-head"><a href="${prefix}contents.html">Contents</a><button type="button" id="toc-all">Expand all</button></div>
<ol class="toc-chapters">\n${items}\n</ol></nav>`;
}

function pager(prefix, page) {
  const i = pages.indexOf(page);
  if (i < 0) return '';
  const prev = pages[i - 1], next = pages[i + 1];
  const nextCh = chapters[chapters.indexOf(page.chapter) + 1];
  const label = (p) => `<span class="num">${p.number}</span> ${esc(p.title)}`;
  return `<nav class="pager" aria-label="Page navigation">
<div class="pager-row">
${prev ? `<a class="prev" rel="prev" href="${prefix}${prev.url}"><small>Previous</small>${label(prev)}</a>` : '<span></span>'}
${next ? `<a class="next" rel="next" href="${prefix}${next.url}"><small>Next</small>${label(next)}</a>` : '<span></span>'}
</div>
${nextCh && next !== nextCh ? `<a class="skip" href="${prefix}${nextCh.url}">Skip to Chapter ${nextCh.number}: ${esc(nextCh.title)} &raquo;</a>` : ''}
</nav>`;
}

function shell({ prefix, title, bodyClass, content, page }) {
  return `<!doctype html>
<html lang="en" data-root="${prefix}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title === SITE_TITLE ? title : `${title} · ${SITE_TITLE}`)}</title>
<link rel="stylesheet" href="${prefix}assets/katex/katex.min.css">
<link rel="stylesheet" href="${prefix}assets/style.css">
</head>
<body class="${bodyClass || ''}">
<header class="top">
<button type="button" id="toc-toggle" aria-controls="toc" aria-expanded="false">Contents</button>
<a class="brand" href="${prefix}index.html">${SITE_TITLE}</a>
<div class="search"><input type="search" id="q" placeholder="Search the book" aria-label="Search the book" autocomplete="off"><div id="results" hidden></div></div>
</header>
<div class="shell">
${toc(prefix, page)}
<main>
<article>
${content}
</article>
${page ? pager(prefix, page) : ''}
</main>
</div>
<script src="${prefix}assets/site.js"></script>
<script src="${prefix}viz/bm.js"></script>
</body>
</html>
`;
}

const draftBanner = (p) => (p.meta.status === 'draft'
  ? '<p class="draft">This page is an outline. The full text is still to be written.</p>\n' : '');
const sectionList = (prefix, ch) => `<ol class="section-list">\n${ch.sections.map((s) =>
  `<li><a href="${prefix}${s.url}"><span class="num">${s.number}</span> ${esc(s.title)}</a>` +
  `${s.meta.description ? `<p>${md.renderInline(s.meta.description)}</p>` : ''}</li>`).join('\n')}\n</ol>`;

// ---------- write everything ----------
fs.rmSync(OUT, { recursive: true, force: true });

for (const p of pages) {
  const prefix = '../';
  const heading = p.kind === 'chapter'
    ? `<p class="kicker">Chapter ${p.number}</p><h1>${esc(p.title)}</h1>`
    : `<p class="kicker"><a href="${prefix}${p.chapter.url}">Chapter ${p.chapter.number}: ${esc(p.chapter.title)}</a></p><h1><span class="num">${p.number}</span> ${esc(p.title)}</h1>`;
  let content = heading + '\n' + draftBanner(p) + renderMarkdown(p.body, prefix);
  if (p.kind === 'chapter') content += `<h2 id="sections">Sections</h2>\n${sectionList(prefix, p)}`;
  write(path.join(OUT, p.url), shell({ prefix, title: p.title, content, page: p }));
}

// home
const home = parsePage(path.join(TEXT, 'index.md'));
const chapterCards = `<h2 id="chapters">Chapters</h2>\n<ol class="chapter-list">\n${chapters.map((ch) =>
  `<li><a href="${ch.url}"><span class="num">${ch.number}</span> ${esc(ch.title)}</a>` +
  `${ch.meta.description ? `<p>${md.renderInline(ch.meta.description)}</p>` : ''}</li>`).join('\n')}\n</ol>`;
write(path.join(OUT, 'index.html'), shell({
  prefix: '', title: SITE_TITLE, bodyClass: 'home',
  content: renderMarkdown(home.body, '') + chapterCards,
}));

// full contents page
write(path.join(OUT, 'contents.html'), shell({
  prefix: '', title: 'Contents', bodyClass: 'wide',
  content: `<h1>Contents</h1>\n${chapters.map((ch) =>
    `<h2><a href="${ch.url}"><span class="num">${ch.number}</span> ${esc(ch.title)}</a></h2>\n${sectionList('', ch)}`).join('\n')}`,
}));

// search index, shipped as a script so the site also works when opened from disk
const index = pages.map((p, id) => ({
  id, url: p.url, title: p.title, number: String(p.number),
  chapter: p.kind === 'section' ? p.chapter.title : '',
  text: [p.meta.description || '', plainText(p.body)].join(' '),
}));
write(path.join(OUT, 'assets', 'search-index.js'), `window.BM_SEARCH = ${JSON.stringify(index)};\n`);

// assets
copyDir(path.join(SRC, 'theme'), path.join(OUT, 'assets'));
copyDir(path.join(SRC, 'viz'), path.join(OUT, 'viz'));
copyDir(path.join(SRC, 'images'), path.join(OUT, 'images'));
copyDir(path.join(SRC, 'static'), OUT);
const kdist = path.join(ROOT, 'node_modules', 'katex', 'dist');
fs.mkdirSync(path.join(OUT, 'assets', 'katex'), { recursive: true });
fs.copyFileSync(path.join(kdist, 'katex.min.css'), path.join(OUT, 'assets', 'katex', 'katex.min.css'));
copyDir(path.join(kdist, 'fonts'), path.join(OUT, 'assets', 'katex', 'fonts'), (n) => n.endsWith('.woff2'));
fs.copyFileSync(path.join(ROOT, 'node_modules', 'minisearch', 'dist', 'umd', 'index.js'), path.join(OUT, 'assets', 'minisearch.js'));
write(path.join(OUT, '.nojekyll'), '');

console.log(`Built ${pages.length + 2} pages (${chapters.length} chapters) into docs/`);
