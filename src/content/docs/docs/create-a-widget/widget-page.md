---
title: Widget page reference
description: The index.html and widget.js side of a Stackyard widget. Frame parameters, the content policy, canvas sizes, text direction and the widget toolbox.
---

A widget page runs in a frame, scaled uniformly from a fixed design size to its card. It reads its `id` from the query string, fetches its own data, and draws it.

- Put the page's script in a file next to the page. Styles may stay inline. There is no shared widget stylesheet.
- Never call an external host. Reach a service through `data.js`.
- The saved config, without secrets, is at `/api/widget-config/<id>`.

## Frame parameters

| Parameter | What it is |
| --- | --- |
| `id` | The dashboard item id. Pass it to `/api/widget-data/<id>` and `/api/widget-config/<id>`. |
| `size` | The size the user placed this widget at, one of the manifest `sizes`. |
| `mobile` | `1` on the mobile layout, absent otherwise. |
| `lang` | The selected language code. See [Translations](/docs/contributing/translations/#widget-strings). |
| `v` | The cache version, stamped at release. Nothing to read. |

## Canvas sizes

| Size | Canvas |
| --- | --- |
| small | 170 × 170 |
| medium | 360 × 170 |
| large | 360 × 360 |
| xlarge | 360 × 540 |

Match the existing look: a transparent background, the system font stack, the dark palette. See [Design system](/docs/contributing/design-system/).

The frame's `<html>` carries two attributes:

- `data-glass` while a `translucent` card shows the wallpaper. Text under it must clear 4.5:1 over a white and over a black wallpaper. The frame then sets `--glass-ink-2` and `--glass-red` for secondary and error text, and `--glass-ink-3` for icons; each clears that bar.
- `data-transparency="reduce"` when the viewer turned on Reduce Transparency, on the device or in the system, or Increase Contrast in the system. Drop any blur under it.

## What a page may load

The widget frame has a stricter Content-Security-Policy than the dashboard. Scripts load from Stackyard. Inline script still runs in this release. Stackyard reports it, and a later release blocks it. See [Script in a file](#script-in-a-file). Styles may be inline. `connect-src` is `'self'`, so the only host a widget can call is Stackyard. Images may come from the icon CDN or a `data:` URI. Forms and plugins are blocked: `form-action` and `object-src` are `'none'`.

### Script in a file

Load the page's code from a file in the widget folder:

```html
<script type="module" src="widget.js"></script>
```

`index.html` loads `widget.js`. A view page such as `analog.html` loads `analog.js`. Relative imports in the file resolve against the file. Relative URLs in `fetch` resolve against the page, as before. A widget in this layout also runs on older Stackyard releases.

A page must not run inline script: a `<script>` without `src`, an `on...=` attribute, or a `javascript:` URL. Stackyard logs a warning at startup for each widget with such a page. A later release blocks them.

### Markup through Trusted Types

Write markup with ``setHtml(el, html`...`)`` and parse it with `parseMarkup`. Values inside ``html`...` `` are escaped. Wrap markup you built yourself in `raw()`. A string written straight to `innerHTML`, `outerHTML` or `insertAdjacentHTML` is reported as a Trusted Types violation, and a later release blocks it. `textContent` and DOM methods are always allowed.

A violation is written to the container log as `content security policy violation`, with the page path and the rule.

## Text direction

The dashboard sets the frame direction and language when it mounts the widget. A widget must not set `dir` on its own `<html>`. In Persian the frame becomes right to left, and text, flex rows and grid columns reverse with it.

Write spacing next to text with logical properties, so it reverses too:

```css
.flag { margin-inline-end: 5px }
.meta { padding-inline-start: 13px }
.left { border-inline-end: 1px solid rgba(255, 255, 255, 0.1) }
```

`left: 0; right: 0` is symmetric and needs no change. `left: 50%` with a translate is centring. Artwork is artwork, and mirroring it is usually wrong. `ui/test/rtl-logical-properties.test.mjs` enforces the rule for properties that carry text.

Content that reads the same in every language, such as an IP address, a log tail or a chart axis, pins its own direction on the element:

```html
<div dir="ltr">10.0.0.1</div>
```

Never on the document. The test refuses `dir` on `<html>` or `<body>`, and `direction` on `html`, `body` or `:root`.

## Mobile active state

A widget with an interior state a tap turns on, such as a selected row, takes part in this protocol. Without it, two widgets end up active at once.

```js
parent.postMessage({ type: 'widget-active' }, window.location.origin);

window.__clearActive = () => { /* drop the active state, hide any tooltip */ };
```

The dashboard resets every other widget when it receives the message, and calls `__clearActive` when a tap lands outside any widget. The frames are same-origin, so a widget needs no `message` listener. If you add one, check `e.origin` against `window.location.origin` first.

For a card that a first tap reveals and a second tap opens, `twoTap(el, { reveal, conceal, open })` from the toolbox does all of this. A finger that moves more than 8px is a swipe and does nothing. `timeout` conceals the card after that many milliseconds without a second tap.

## Off-screen pages

Every dashboard page is mounted at once. The dashboard slows the polling of widgets on other pages through `window.__setPollRate`, which the toolbox defines. A widget that uses `poll()` needs nothing. A widget with its own timer must read the same hook.

Returning to a page refreshes a widget at once when its data is older than one normal interval.

## Cache busting

Every `/css/` and `/js/` reference carries a `?v=` stamp of the file's content. After you add a reference, or edit a file in `ui/js` or `ui/css`, run `node scripts/bump-cache-busting.js` from the repository root and commit the result. It adds missing stamps and updates stale ones. Never edit a stamp by hand. CI fails a missing or stale stamp.

The release build hashes each widget entry file and stamps the version into the manifest.

## Toolbox

Optional, and it bundles the pieces widgets keep needing. Import from `/js/widget-toolbox.js`, then run `node scripts/bump-cache-busting.js` to stamp the import:

```js
import { poll, fetchData, sparkline } from '/js/widget-toolbox.js';
```

### Data

- `widgetId()` returns this widget id from the frame URL.
- `fetchData(endpoint?, { params })` fetches `/api/widget-data/<id>` and returns the parsed JSON. Throws on a non-OK response. Each name in `params` must be listed in the manifest's [`params`](/docs/create-a-widget/manifest/#query-parameters).
- `readingTime(data)` returns when the service produced data that `fetchData` returned. While a slow refresh runs, the server can answer with the previous result, so use this, not `Date.now()`, for an "updated" label.
- `getConfig()` fetches this widget config, without secrets.

### Polling

`poll(opts)` runs the fetch and render loop and handles the loading, empty, stale and error states. A single failed poll never blanks a working widget.

```js
poll({
  render: data => { root.textContent = `${data.items.length} items`; },
  isEmpty: data => data.items.length === 0,
  interval: 30000,
});
```

A failure keeps the last good render. After `staleAfter` consecutive failures, 2 by default, it shows the failure and how long ago the last success was. `sinceLabel(ts)` gives that label on its own.

`interval` is in milliseconds, 30000 by default. `poll()` waits at least 3 seconds between fetches, whatever `interval` says.

The first fetch runs at once. Each repeat is spread by up to 15%, so widgets on one dashboard do not fetch on the same tick.

### Failure and empty states

Empty and failed are different claims and must look different. `isEmpty(data)` decides which applies. Without a custom handler, `poll()` draws both. With `onError`, add `onEmpty` too.

`errorState(opts)` draws a failure state:

```js
const state = errorState({ root, content: chartEl, caption: metaLineEl });

poll({
  render: d => { state.ok(); draw(d); },
  isEmpty: d => d.items.length === 0,
  onEmpty: () => state.empty(wt('ui.noItems', 'Nothing here')),
  onError: ({ error, everOk, stale, since }) => {
    if (!everOk || stale) state.fail(error, { since, inert: everOk });
  },
});
```

- `content` is what goes inert. Without it, every child of `root` except the caption does.
- `caption` is the widget metadata slot. Without one, a line is placed at the foot of `root`, or over its center with `place: 'center'`.
- `fail(err, { since, inert })` returns the line it drew. Pass `inert: false` when the widget never had data.
- Set `--wt-cap-color` on a widget with a light card.

The wording comes from the failure code when it names a certificate, rate limit or permission problem, and from the failure kind otherwise. It never comes from the upstream message. `errorLine(err)` and `errorGlyph(err)` return the same wording and glyph for a widget with its own designed state. Pass `{ kind, code }` for a failure that came back in the data.

### Links, markup and visuals

- `openUrl(href)` opens a link in a new tab. Use it instead of `window.open`, which the sandbox can block.
- `linkTo(el, href)` makes `el` a link to `href`: a tab stop that opens on click and on Enter. Call it again to change the link. An empty `href` removes it. Keep buttons out of `el`.
- ``html`...` `` builds markup and escapes every value inside it. `raw(markup)` passes markup through unescaped.
- `setHtml(el, markup)` writes an `html` or `raw` result into `el`. It refuses a plain string.
- `parseMarkup(markup, type)` parses an `html` or `raw` result with `DOMParser`.
- `esc(value)` HTML-escapes a value, for an attribute or text you join by hand.
- `sparkline(values, opts?)` returns an `<svg>` area and line chart.
- `barFill(percent, opts?)` returns a track and fill bar. It skips its transition under reduced motion.
- `setBar(track, percent)` moves a `barFill` bar to `percent`, clamped to 0 to 100.
- `smoothPath(points)` returns a smoothed SVG path through `[[x, y], ...]`.
- `setCardAppearance(dark)` gives the card the dark card's edge and border. Call it when the widget paints its own dark background, for example at night.
- `toneForColor(color)` returns `'light'` or `'dark'`, the text tone that meets WCAG contrast on that fill, or `null` for a colour it cannot read.
- `formatBytes(bytes, opts?)` returns a size such as "1.5 GB", and `formatByteRate(bytesPerSecond, opts?)` a rate such as "1.5 MB/s". Both count in steps of 1000 and use the reader's digits and unit names.
- `reducedMotion(onChange?)` returns whether the reader asks for reduced motion. `onChange` runs with the new answer each time the setting changes.

Check the toolbox before drawing a visual by hand.
