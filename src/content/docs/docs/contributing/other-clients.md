---
title: Build another client
description: How an app or script signs in to Stackyard and reads the dashboard. Unstable, with no compatibility promise.
---

The API serves the dashboard and the admin. It has no version and can change in any release. Read the version first, and refuse one you have not tested.

## Sign in

1. `GET /api/auth/check`. If `enabled` is `false`, sign-in is off and no cookie is needed.
2. `POST /api/auth/login` with `{"password": "..."}`.
3. Keep the `ds` cookie from the response. Send it on every request.

While no password is set, Stackyard answers only local addresses and the names in **Allowed Addresses**. Any other `Host` gets a `403`.

A session ends after 12 hours unused, or 30 days after sign-in. `SESSION_MAX_AGE_DAYS` changes the first. A `401` with `"kind": "auth"` means sign in again.

## Set the first password

Set `INITIAL_PASSWORD` before the first start, and skip this. See [Environment variables](/docs/installation/docker/#environment-variables).

Without it:

1. `GET /api/auth/check`. While no password is set, this prints a setup code to the container log.
2. Read the code with `docker logs stackyard`.
3. `POST /api/auth/set-password` with `{"password": "...", "code": "..."}`. The password is 15 to 1024 characters and not a common one.

A wrong code gets a `403` with `invalid.setup-code`.

## Origin header

Every `POST`, sign-in included, needs an `Origin` header with the same host as the `Host` header. Without it, the request gets a `403`.

```text
Origin: http://stackyard.lan:8700
```

## Read the dashboard

| Request | Returns |
| --- | --- |
| `GET /api/version` | `current`, the installed version. |
| `GET /api/config` | The layout: `items` and `settings`. Stored secrets are removed. |
| `GET /api/config/export` | The same file that **Export** downloads. |
| `GET /api/health` | The health of each app with a health check, by item id. |
| `GET /api/widget-data/<item id>` | A widget's data, or its error with a `code`. A `202` means the data is not ready yet. Ask again. |

`GET /health` needs no session. It returns `{"ok": true}`, or a `503` when the data folder cannot be written. The image's Docker health check calls it.

`_rev` in the config changes on every save. Poll `/api/config` and redraw when it changes. The dashboard polls every 15 seconds. Do not poll faster.

## Save the config

`POST /api/config` replaces the whole config. Read it first, change it, and send all of it back.

1. `GET /api/config`.
2. Change `items` or `settings`.
3. `POST /api/config` with the whole object, `_rev` included.

A save without `_rev` gets a `428` with `invalid.missing-rev`. A `_rev` that no longer matches gets a `409` with `invalid.stale`: read again and repeat. A save returns the new revision as `rev`.

Leave a secret field out to keep the stored value. An empty string clears it.

A widget keeps its stored secret only while the fields that say where it is sent stay the same, such as its URL. Change one, and send the secret again. Otherwise the secret is not kept, and the reply names the item in `withheld`.

A setting this release does not know is dropped and named in `dropped`. A known setting with a value it cannot use is refused.

Item shapes, setting keys, widget fields and every error code are on [Config reference](/docs/contributing/config-reference/).

## Widgets

Show a widget by loading its page in a web view:

```text
/widgets/<widgetType>/<page>?id=<item id>&size=<widgetSize>
```

`<page>` is `index.html`, unless the widget's entry in `GET /api/widgets` has `views`. Then it is the `src` of the view that the item's `widgetConfig[viewField]` names, or of `defaultView` when that is unset.

The page fetches its own data with the session cookie. The data each widget returns is private to its page and changes without notice.

## Errors

See [API errors](/docs/contributing/api-errors/).
