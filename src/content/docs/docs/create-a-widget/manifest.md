---
title: Widget manifest reference
description: Every widget.json option for a Stackyard widget. Views, sizes, list icons, card backgrounds, field types and option pickers.
---

`widget.json` describes a widget: its `label`, the card `sizes` it offers, the settings form, and for a multi-view widget, its views.

```json
{
  "name": "mywidget",
  "label": "My Widget",
  "sizes": ["small", "medium"],
  "fields": [
    { "key": "url", "type": "text", "label": "Service URL", "placeholder": "http://host:port" }
  ]
}
```

- **`name`** must match the folder name.
- **`label`** is the name in the admin list and the type picker, and the default widget name when the user saves without one.
- **`sizes`** is the set of card sizes offered: `small`, `medium`, `large`, `xlarge`.

An invalid manifest is skipped at startup with a logged reason. Only that widget is disabled.

## Views

A widget can ship more than one page and let the user pick, like the [Git](/docs/widgets/git/) and [Clock](/docs/widgets/clock/) widgets. Declare each view and its file, the field that holds the choice, and the default:

```json
{
  "viewField": "clockStyle",
  "defaultView": "digital",
  "views": {
    "digital": { "label": "Digital", "src": "digital.html" },
    "analog":  { "label": "Analog",  "src": "analog.html" }
  }
}
```

`viewField` names a field the user sets, usually a `select`. Its value is matched against the `views` keys. With no `views` block, the page is `index.html`. A single-view widget whose file is not `index.html` declares it as one view, with no `viewField`.

`viewField` must name a declared field. If that field lists `options`, its values and the `views` keys must be the same set. A manifest that breaks either rule is rejected, because both failures are otherwise silent. A field using `optionsFrom` is not checked, since its choices are fetched at runtime.

### Sizes per view

A view can narrow the widget sizes, for a layout that works at one size only. The [Connections](/docs/widgets/connections/) map is Medium only:

```json
"views": {
  "map": { "label": "Map", "src": "connections-map.html", "sizes": ["medium"] },
  "vpn": { "label": "VPN", "src": "connections-vpn.html" }
}
```

Each list must be a subset of the top-level `sizes`. A view without `sizes` offers all of them.

## List icon

Settings lists every item with an icon. A widget that names a `glyph` shows it. One that names none shows its card size.

| `glyph` | What it depicts |
| --- | --- |
| `clock` | A dial with hands |
| `weather` | A sun behind a cloud |
| `gauge` | A rising line, for live system figures |
| `shield` | Queries flowing out, one blocked |
| `drive` | A drive with a status light |
| `archive` | A circular arrow around a clock |
| `shelf` | Book spines, one leaning |
| `play` | A play mark in a frame |
| `network` | Three linked nodes |
| `merge` | A branch leaving a line |
| `panels` | One card between its neighbours |
| `calendar` | Agenda rows, a day beside each title |

The icons come from the shared [icon set](/docs/contributing/design-system/#icons).

To add a glyph, [draw the icon](/docs/contributing/design-system/#add-an-icon). Map a glyph name to it in `GLYPH_ICON` in `ui/js/widget-glyphs.js`. Add the same name to `VALID_GLYPHS` in `api/src/widget-registry.js`, then set it as `"glyph"` in `widget.json`.

Two widgets may not name the same glyph. A test refuses it. A name not on this list is rejected at startup.

## Card background

The card behind a widget follows the display mode: white in light, `#1c1c1e` in dark. A widget can name another:

| `card` | What it looks like |
| --- | --- |
| `dark` | Solid `#1c1c1e` in both themes. |
| `graphite` | Solid `#2c2c2e` in both themes, for a widget drawn on that gray. |
| `light` | Solid white in both themes. |
| `translucent` | Glass. The wallpaper shows through a tinted fill, dark or light with the display mode. Reduce Transparency and Increase Contrast make it solid. |

A `card` inside a `views` entry overrides the widget-level one for that view.

Keep the default card when the widget paints its own interior. The [Weather](/docs/widgets/weather/) widget does this, white by day and dark by night.

A widget that paints a picture to the card's edge drops the card's outline and top highlight:

```json
{ "edge": false }
```

Increase Contrast keeps the outline. An `edge` inside a `views` entry overrides the widget-level one for that view. The value must be `true` or `false`. The Captain style of the [Clock](/docs/widgets/clock/) widget uses it.

## Widgets drawn only in dark

A widget with no light design declares it, and keeps its dark card and dark interior on a light dashboard:

```json
{ "appearance": "dark" }
```

`dark` is the only value. An unknown `card` or `appearance` is rejected at startup.

## Glass in Clear

A widget that reads well on glass declares it:

```json
{ "clear": true }
```

When **Icons & Widgets** is set to **Clear**, its card turns to glass. The text follows the display mode: dark text in light mode, light text in dark mode. The frame's `data-theme` matches the text: `light` for dark text, `dark` for light text. The frame also gets `data-glass`. Style the widget's text from both attributes.

With **Default**, the card is the `card` the widget names. Reduce Transparency, Increase Contrast and forced colors keep it too.

A `clear` inside a `views` entry overrides the widget-level one for that view. The value must be `true` or `false`.

## Field types

| Type | What the user sees |
| --- | --- |
| `text` | An inline-edit row. |
| `number` | An inline-edit row that stores a number. |
| `secret` | An inline-edit row for a masked value. Shows `Configured` once set. The value stays on the server. Leaving it blank keeps the stored value, unless a field that is not `cosmetic` changed. |
| `toggle` | An on and off switch, stored as a boolean. |
| `color` | Up to four preset colors and **Custom color**, which opens sliders and a color code. Saves `#rrggbb`. |
| `select` | A dropdown. `"variant": "pills"` renders a radio group. With `optionsFrom` the list loads when the user opens it. |
| `multiselect` | A checklist dropdown. The value is an array. |
| `group` | A repeatable set of sub-fields in a nested `fields` array, each entry its own card with Add and Remove. Groups cannot nest. |
| `picklist` | A fixed number of dropdowns filled from one list. Saves an array, `null` where unset. Needs `count` or `countBySize`, plus `options` or `optionsFrom`. |
| `object` | One nested set of sub-fields in a `fields` array, saved one level deep. Objects cannot nest. |

## Field options

| Key | Meaning |
| --- | --- |
| `label` | Shown to the user. Required, except on a field with `searches`. |
| `placeholder` | The hint in an empty `text`, `number` or `secret` row. |
| `default` | The value used when none is saved. |
| `hint` | Short help under the field. On a `group`, it shows at the bottom of the section. |
| `optional` | When `true`, the field is not required to save. A required `secret` counts as missing only when nothing is stored. |
| `cosmetic` | When `true`, changing the field keeps a stored `secret`. Use it only on a field that cannot change the server a secret is sent to, the user name sent with it, or a path on a user-entered server. Links, labels, colors and units qualify, and so does a value sent to a fixed vendor host, such as a profile ID or a user to look up. A repeated key needs it on every declaration. The keys a cosmetic picker `carries` count as cosmetic too. |
| `plain` | When `true`, a `text` row turns off capitalisation, autocorrect and spell check. Use it for names that must match exactly, such as a pool or share. A key ending in `url`, `href`, `user`, `username`, `id` or `profile` gets this without it. |
| `link` | When `true`, a `text` field holds a link. A save is refused when the link uses a scheme that can run script, such as `javascript:` or `data:`, at top level or in a `group` row. On a phone, tapping the widget opens the item's address, else the first filled `link` field that is shown. Only on a `text` field, and not inside an `object`. |
| `transient` | When `true`, the field is sent to an `optionsFrom` fetch but not saved. Use it for a search box. Top-level fields only. |
| `searches` | On a `transient` `text` field: the `key` of the `select` it searches. The two show as one row that searches as the user types. The `select` needs `optionsFrom`, and must not be `optional` or have a `variant`. Top-level fields only, one per `select`. |
| `carries` | For a `select` with `optionsFrom`: extra config keys this picker writes, from the chosen option's `set` block. |
| `showIf` | Shows the field only when a sibling matches: `{ "field": "provider", "equals": "adguard" }`, or `{ "field": "provider", "in": ["adguard", "pihole"] }`. Anything else is rejected. |
| `options` | For a `select`, `multiselect` or `picklist`: an array of `{ "value", "label" }` objects. An option may add a `hint`. A `"pills"` control shows the picked option's `hint` in place of the field `hint`. Any other entry is rejected. |
| `optionsFrom` | For a `select`: the data endpoint that returns the options at config time. |
| `variant` | For a `select`: `"pills"` renders a radio group. |
| `presets` | For a `color`: the preset colors, 1 to 4 different names from `red`, `orange`, `yellow`, `green`, `mint`, `teal`, `cyan`, `blue`, `indigo`, `purple`, `pink`, `brown` and `gray`. Without it, the presets are red, yellow, green and blue. |
| `min`, `max` | For a `group`: the fewest and most entries. |
| `maxBySize` | For a `group`: a cap per size, such as `{ "small": 2, "medium": 5 }`. Extra entries are trimmed on a smaller size. |
| `countBySize` | For a `group`: a fixed row count per size, such as `{ "small": 1, "medium": 3 }`, with no Add or Remove. |

## One key, asked for differently

Two sibling fields may share a `key`, so the same value is asked for differently depending on another field. Give each one a `showIf`:

```json
{ "key": "url", "type": "text", "label": "Metrics URL", "placeholder": "conduit:9090",
  "showIf": { "field": "type", "equals": "conduit" } },
{ "key": "url", "type": "text", "label": "Management API URL", "placeholder": "netbird:33073",
  "showIf": { "field": "type", "equals": "netbird" } }
```

Hidden fields are skipped when values are read back, so only the visible one saves. A repeated key without a `showIf` on every declaration is rejected. The validator does not check that the conditions exclude each other.

## A fixed list of picks

A `picklist` stores a plain array of ids, one per physical slot, filled from one call. [Disk health](/docs/widgets/disk-health/) uses it for bays:

```json
{ "key": "bays", "type": "picklist", "label": "Bays", "rowLabel": "Bay",
  "optionsFrom": "devices", "countBySize": { "small": 4, "medium": 10 } }
```

Opening any row loads the options once for every row. The saved value is always `count` entries long, such as `["sda-abc", null, ...]`.

A `group` whose `min` equals its `max` is fixed-length too.

## Nested settings

Use `object` for config stored one level deep:

```json
{ "key": "vpn", "type": "object", "label": "Connection", "fields": [
  { "key": "url", "type": "text", "label": "Control server URL" },
  { "key": "apiKey", "type": "secret", "label": "API key", "optional": true }
] }
```

That saves `{ "vpn": { "url": "...", "apiKey": "..." } }`. A sub-field `showIf` names a sibling inside the same object. Its secrets are scrubbed and kept like top-level ones.

## Options from the service

When a `select` can only be filled after the user enters a URL and key, give it `"optionsFrom": "<endpoint>"`. Opening the list calls `data.js` with `ctx.endpoint` set to that name. Return `{ options: [{ value, label }, ...] }`. If the service listed more than you return, add `truncated: true`. The form then says the list was cut short.

The fetch receives the current form values, `transient` fields included.

An option can write other keys too. List them in `carries` and return them in the option's `set`. [Weather](/docs/widgets/weather/) stores coordinates this way:

```json
{ "key": "city", "type": "select", "optionsFrom": "geocode", "carries": ["lat", "lon"] }
```

```js
return { options: [{ value: 'Ottawa, Ontario, Canada', label: 'Ottawa, Ontario, Canada', set: { lat: 45.42, lon: -75.7 } }] };
```

Saved values under carried keys are kept when the widget is edited without touching the picker.

A `select` inside a `group` can use `optionsFrom`. Each row fetches on its own, and `ctx.row` holds that row's values:

```js
if (ctx.endpoint === 'jobs') {
  const slot = ctx.row || {};
  const r = await ctx.fetchJSON(`${ctx.normalizeBase(slot.url)}/api/jobs`, { /* ... */ });
  return { options: r.data.map(j => ({ value: j.id, label: j.name })) };
}
```

## Query parameters

`data.js` receives only the query parameters the manifest lists in `params`, plus `endpoint`. Any other parameter is dropped.

```json
{ "params": ["range"] }
```

- At most 8 names.
- Each name starts with a letter and holds letters, digits, `_` or `-`, up to 32 characters.
- Do not list `endpoint`. It is always passed.

Each distinct set of values is cached on its own, up to 16 per widget.
