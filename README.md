# Bohmian Mechanics

Source for a textbook-site on Bohmian mechanics. The text is Markdown under `src/`, and a small Node script turns it into a static site in `docs/`.

The 2016–2017 manuscript and blog drafts are kept on the `archive-2017` branch.

## Building

```
npm install
npm run build     # src/ -> docs/
npm run serve     # preview at http://localhost:8080
```

`docs/` is rebuilt from scratch on every build, so never edit it by hand. Every link in it is relative, so the site works from any domain or folder.

## Layout

```
src/
  build.js            the build script
  serve.js            local preview server
  text/
    book.txt          reading order: chapters and their sections
    index.md          home page
    <chapter>/
      index.md        chapter overview (the list of sections is added automatically)
      <section>.md    one page per section
  viz/
    bm.js             shared library for visualizations (colours, canvas, animation, sliders)
    <name>.js         one file per visualization
  theme/              style.css and site.js (contents panel, search)
  images/             ordinary images, if any
  static/             copied as-is to the site root (holds CNAME)
docs/                 the built site
```

Chapter and section numbers come from the order in `book.txt`. File names and web addresses carry no numbers, so reordering never breaks a link.

## Writing pages

Each page starts with a few lines of front matter:

```
---
title: Velocity first
description: One or two sentences, shown in chapter overviews and used by search.
status: draft
---
```

`status: draft` adds an "outline" banner. Leave the line out when the page is written.

**Mathematics** is LaTeX between `$...$` (inline) and `$$...$$` (display), rendered at build time by KaTeX. A mistake in the LaTeX stops the build with a message. `\R`, `\C`, `\Im` and `\Re` are predefined in `build.js`.

**Links to other pages** are written from the text root, whatever page they appear on: `[the toolkit](toolkit/index.md)`.

### Invitations, hints and folded calculations

Blocks use fenced divs, the same syntax Pandoc uses:

```
:::: explore
What velocity does the guiding equation give for this wave?

::: hint
Write the wave as a size and a phase first.
:::

::: hint A second nudge
Only one term is imaginary.
:::

::: calculation
The full working goes here.
:::
::::
```

- `explore` is a visible box that poses the question.
- `hint` and `calculation` are folded until the reader opens them. Text after the name becomes part of the label.
- `note` is a visible aside.
- When nesting, the **outer** block needs more colons than the inner ones.

### Visualizations

A visualization is included like an image whose file is a script, with options in braces:

```
![Caption text, which may contain $math$.](viz/plane-wave.js){k=2}
```

The script calls `BM.viz` with a function that receives the element to draw in, the options, and the figure:

```js
BM.viz(function (stage, opts, figure) {
  var view = BM.canvas(stage, 3, function (ctx, w, h) { /* draw */ });
  BM.slider(figure, { label: 'k', min: 0, max: 4, value: opts.k }, function (v) { /* ... */ });
  BM.loop(stage, function (dt) { /* animate, only while on screen */ });
});
```

Scripts load only when their figure nears the screen. Complex values are always coloured with `BM.hue(phase)` or `BM.phaseColor(re, im, strength)`, so every picture in the book reads the same way: hue is phase, strength of colour is size.

## Publishing

GitHub Pages serves the `docs/` folder of `master`. The domain is set by `src/static/CNAME`, currently `test.bohmianmechanics.org`.
