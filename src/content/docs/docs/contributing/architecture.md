---
title: How Stackyard works
description: Stackyard architecture. Nginx and a dependency-free Node API in one container, a single JSON config, and widgets in frames.
---

Stackyard is one container. Nginx serves the interface from `ui/` and passes `/api/` to a Node server in `api/`. The API has no npm dependencies.

## Config

All state is one JSON file, `apps.json`. The admin writes it and the dashboard reads it. Secrets stay on the server and never reach the browser.

## Widgets

Each widget is a frame on the dashboard. The frame asks the API for its data. The API runs that widget's `data.js`, which calls the service. See [Build your first widget](/docs/create-a-widget/).

## Outbound requests

Every request to another host goes through `api/src/proxy.js`. A URL that arrives in a request is checked against private addresses. A URL from saved config is not. `ALLOW_PRIVATE_IPS` turns the check off.

## Frontend

Plain HTML, CSS and ES modules, with no build step in development. The image build joins each page's modules into one file with `scripts/bundle-pages.js`. The dashboard and the admin are separate pages.

## Glass

The glass is in `ui/js`. It has one engine, two users and one entry file per page.

| File | What it does |
| --- | --- |
| `glass-gpu.js` | The engine. A WebGL2 shader bends, blurs and tints a picture inside a shape. It imports nothing. |
| `glass-paint.js`, `glass-prefs.js` | Color helpers. The Reduce Transparency, Reduce Motion and contrast checks. |
| `glass-backdrop.js` | Draws glass behind page surfaces from the wallpaper. It gets the surfaces and custom property names from the page. |
| `dashboard-glass.js` | Entry file for the dashboard. It describes the dashboard's glass surfaces to `glass-backdrop.js`. |
| `glass-control-base.js` | The shared base of a control with a lens. |
| `glass-switch.js`, `glass-slider.js`, `glass-bar.js`, `glass-tabs.js` | The toggle, slider, segmented control and tab bar. |
| `glass-controls.js` | Entry file for Settings. It upgrades the Settings controls. |

- A page imports only its own entry file.
- To give a dashboard element glass, add its selector to `surfaces` in `dashboard-glass.js` and to the rim list in `dashboard.css`. A test fails when the two lists differ.
- Under Reduce Transparency, forced colors or without WebGL2, the glass stays CSS.
