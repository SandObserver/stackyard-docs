---
title: Build another client
description: How an app or script signs in to Stackyard and reads the dashboard. Unstable, with no compatibility promise.
---

The API serves the dashboard and the admin. It has no version and can change in any release. Read the version first, and refuse one you have not tested.

## Sign in

1. `GET /api/auth/check`. If `enabled` is `false`, sign-in is off and no cookie is needed.
2. `POST /api/auth/login` with `{"password": "..."}`.
3. Keep the session cookie from the response. Send it on every request. It is `__Host-ds` over HTTPS and `ds` over plain HTTP.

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
| `GET /api/health` | The health of each app with a health check, by item id. See [Health replies](#health-replies). |
| `GET /api/widget-data/<item id>` | A widget's data, or its error with a `code`. See [Widget data replies](#widget-data-replies). |

`GET /health` needs no session. It returns `{"ok": true}`, or a `503` when the data folder cannot be written. The image's Docker health check calls it.

`_rev` in the config changes on every save. Poll `/api/config` and redraw when it changes. The dashboard polls every 15 seconds. Do not poll faster.

## Health replies

`GET /api/health` returns an object keyed by item id. An app is in it when it names a container, or its health check names a ping URL or a Proxmox guest. A container counts only while a socket proxy is set. The object is empty when **Health Checks** is off.

| Field | Present | Value |
| --- | --- | --- |
| `unhealthy` | Always | `true` when any check failed. |
| `state`, `status` | Container check | Docker's state, such as `running`, and its status text. `state` is `unknown` when no container has that name. |
| `containerCode`, `containerStatus` | The socket proxy failed | The error code, and the proxy's HTTP status when it sent one. |
| `pingStatus` | Ping check | The HTTP status. `0` when nothing answered. |
| `pingError`, `pingCode` | The ping failed | The reason, and its error code when it has one. |
| `guestState` | Proxmox guest | The guest's status, such as `running`. `missing` when Proxmox does not list the guest. |
| `proxmoxError`, `proxmoxCode` | Proxmox failed | The reason, and its error code. |

## Widget data replies

| Status | Body |
| --- | --- |
| `200` | The widget's own data. The `Age` header gives its age in seconds. |
| `202` | `{"pending": true}`. The data is not ready yet. Ask again. |
| `404` | No widget has that id, or its type is not installed. |
| `502` | The error, with a `code`. |

Only `endpoint` and the query names in the manifest's `params` reach the widget. Other query names are ignored.

Both routes are rate limited. A `429` has `blocked.rate-limit`.

## Save the config

`POST /api/config` replaces the whole config. Read it first, change it, and send all of it back.

1. `GET /api/config`.
2. Change `items` or `settings`.
3. `POST /api/config` with the whole object, `_rev` included.

A save without `_rev` gets a `428` with `invalid.missing-rev`. A `_rev` that no longer matches gets a `409` with `invalid.stale`: read again and repeat. A save returns the new revision as `rev`.

Leave a secret field out to keep the stored value. An empty string clears it.

A widget keeps its stored secret only while the fields that say where it is sent stay the same, such as its URL. Change one, and send the secret again. Otherwise the secret is not kept, and the reply names the item in `withheld`.

The reply names an item in `missing` when the posted item says a secret is stored but the server holds none for it. This happens when an export from another install is posted. Each entry has an `id` and a `label`. A missing Unsplash key has the id `background`, and a missing Proxmox secret has the id `proxmox`.

A setting this release does not know is dropped and named in `dropped`. A known setting with a value it cannot use is refused.

Item shapes, setting keys, widget fields and every error code are on [Config reference](/docs/contributing/config-reference/).

## Restore an export from a script

`GET /api/config/export` leaves out `_rev`. Posting that file to `/api/config` as it is gets a `428` with `invalid.missing-rev`. Build the save from the file and the live config:

1. `GET /api/config`. Keep its `_rev` and its `settings`.
2. Set `_rev` in the file to the live value. Keep the file's `_schemaVersion`. The server then upgrades an export from an older release.
3. If the file has no `settings`, copy in the live `settings`. A save without `settings` clears every setting except the password, `allowedHosts` and the Unsplash key.
4. If `settings.background.url` starts with `/icons/wallpaper/`, send a `HEAD` request to that path. On a `404`, replace `settings.background` with the live one, or remove it when the live config has none. Otherwise the save points at a missing file and deletes the stored wallpaper.
5. Remove each folder child that is not the id of an app. An export from an early release can hold one, and the save gets `invalid.bad-children`.
6. `POST /api/config` with the result and an `Origin` header.

The password and the sign-in settings are never replaced. The server ignores `settings.auth` in the file. The export holds no secrets. A stored secret is kept for an item with the same id while its target stays the same. Enter every other secret again. The reply lists them in `missing`.

## Widgets

Show a widget by loading its page in a web view:

```text
/widgets/<widgetType>/<page>?id=<item id>&size=<widgetSize>
```

`<page>` is `index.html`, unless the widget's entry in `GET /api/widgets` has `views`. Then it is the `src` of the view that the item's `widgetConfig[viewField]` names, or of `defaultView` when that is unset.

The page fetches its own data with the session cookie. The data each widget returns is private to its page and changes without notice.

## Errors

See [API errors](/docs/contributing/api-errors/).
