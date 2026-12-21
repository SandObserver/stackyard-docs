---
title: Back up and restore Stackyard
description: Export your Stackyard configuration to one JSON file and import it back. Covers what an import replaces, stored secrets, and which volumes to back up.
---

<div data-sy-example="backup"></div>

See the [Settings reference](/docs/settings-reference/).

Stackyard's whole configuration is one JSON file. <span class="sy-btn sy-btn--ghost">Export</span> and <span class="sy-btn sy-btn--ghost">Import</span> are under **General**.

## Export

Downloads your configuration as `stackyard-config.json`, containing apps, folders, widgets, badges, and settings. Use it as a backup, or to move an install to another machine.

:::caution
Stored secrets are never included in an export. API keys, tokens and passwords must be entered again after importing. The [login service](/docs/login-service/) and its accounts are not included either.
:::

## Import

Reads a file produced by Export. Stackyard shows how many items will be added, updated and deleted, says when settings will be replaced too, and asks you to confirm before writing anything. A file matching your current configuration changes nothing and says so.

An import replaces apps, folders, widgets, badges and settings. The password is never replaced. An export from an older release is upgraded as it is imported.

A setting this release does not know is dropped. The container log names it under `unknown settings dropped`.

If the file names an uploaded wallpaper that this install does not hold, the current background stays.

After an import that replaces settings, reload the page before you change any settings. Until then, Settings shows the values from before the import.

To restore an export without the admin, see [Restore an export from a script](/docs/contributing/other-clients/#restore-an-export-from-a-script).

## What the volumes hold

The config file lives on `/data`. Uploaded icons and stored wallpapers live on `/icons`. An export holds no API keys, tokens or passwords, and no uploaded files. A copy of both volumes holds everything.

The install examples name the volumes `stackyard_data` and `stackyard_icons`. `docker volume ls` lists yours. Stop the container, then copy each volume to a file:

```sh
docker compose stop
docker run --rm -v stackyard_data:/from -v "$PWD":/to alpine tar czf /to/stackyard_data.tgz -C /from .
docker run --rm -v stackyard_icons:/from -v "$PWD":/to alpine tar czf /to/stackyard_icons.tgz -C /from .
docker compose start
```

To restore, stop the container and unpack each file into its volume:

```sh
docker run --rm -v stackyard_data:/to -v "$PWD":/from alpine sh -c 'rm -rf /to/* && tar xzf /from/stackyard_data.tgz -C /to'
```

## A corrupt config

If the config fails to parse, or parses with the wrong shape, Stackyard copies it to `apps.json.corrupt-<timestamp>` and never overwrites the broken one. Each distinct breakage keeps its own backup. Sign-in and saving stay off until the file is fixed, and the dashboard shows the steps to fix it. See [Stackyard cannot read its settings file](/docs/troubleshooting/#stackyard-cannot-read-its-settings-file).

An entry in the app list that is not an object is skipped instead. Stackyard copies the file the same way first, and the rest of the dashboard keeps working.

Restoring an export brings back everything except the password and the stored secrets. Set the password again in **General**, **Password Protection** straight away. Then enter the API keys and tokens again.

After an import, Stackyard names each app, widget or setting whose credential must be entered again.

## Coming from another dashboard

To import a gethomepage or Dashy config instead, see [Import from Homepage or Dashy](/docs/import-export/migrating/).
