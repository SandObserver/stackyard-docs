---
title: Stackyard settings reference
description: Every setting in Stackyard, in the order you meet it, with a link to the page that explains it.
prev: false
next: false
---

Settings has four sections down the left. This page follows them in order, using the same group headings you see on screen, so you can find a setting here by remembering where it sits in the app.

Open Settings from the Settings icon on the dashboard.

## General

Everything about the server itself.

At the top, before any group:

| Setting | What it does |
| --- | --- |
| Language | The interface language. English, Persian, Simplified Chinese, Spanish, German or French. Persian flips the whole layout to right to left. See [Wallpaper and themes](/docs/customization/#language). |

### Monitoring

| Setting | What it does |
| --- | --- |
| Health Checks | Turns on the health badge for every app with a check. On by default. Off hides **Show Healthy Badge**. See [Health check](/docs/badges/#health-check). |
| Show Healthy Badge | Shows a green dot on apps that are up. Off by default, so the health badge shows only when something is wrong. |

### Connections

| Setting | What it does |
| --- | --- |
| Host IP | Your server's own IP address. The editor can then test badges, ping health checks and widgets on that IP, which the SSRF guard would otherwise block. See [Security](/docs/security/). |
| Docker Socket | Opens its own screen. **Docker Socket URL** is where your Docker socket proxy is, never the Docker socket itself. Container checks and **Import from Docker Labels** use it. **Test** checks the address before you save. |
| Proxmox | Opens its own screen. **Proxmox Address**, **Token ID** and **Secret** connect the Proxmox VE server for Proxmox checks, for example `https://pve.local:8006`. The token needs the PVEAuditor role. The secret stays on the server. **Allow Self-Signed Certificate** accepts the certificate Proxmox installs by default. **Test** reports how many guests the token can see. |

If every app suddenly shows as unhealthy, the socket proxy address is the usual cause. See [Troubleshooting](/docs/troubleshooting/docker/#every-app-with-a-container-shows-as-unhealthy-at-once).

### Security

| Setting | What it does |
| --- | --- |
| Password Protection | Sets or changes the dashboard password. 15 to 1024 characters, entered twice. Common passwords are refused. A shorter password set in an earlier release keeps working. Leave blank to keep the existing one. Changing the password, or turning protection off, asks for the current password. |
| Login Service | Opens its own screen. Three steps add a sign-in button for an OpenID Connect service. After that, the screen shows the settings below. **Button Name** is the text on the button. **Connect an Account** adds an account that may sign in. **Service Details** shows the addresses and client ID, and changes the service. Shown while a password is set. See [Sign in with a login service](/docs/login-service/). |
| Sign Out All Devices | Ends every session everywhere, including this browser. Use it if you think a session may be compromised. |
| Allowed Addresses | Host names Stackyard answers on while no password is set, separated by commas. IP addresses and local names such as `nas` or `nas.local` always work and need no entry. While a password is set and the page is open on a name that is not listed, **+ Add** puts that name in the list. See [Security](/docs/security/#addresses-without-a-password). |

Locked out? See [password recovery](/docs/troubleshooting/#forgotten-password).

### Backup

| Setting | What it does |
| --- | --- |
| Import / Export | Downloads your whole config as one file, or restores it. See [Backup and restore](/docs/import-export/backup-and-restore/). |
| Import from Another Dashboard | Reads gethomepage and Dashy files. Apps and folders are added. See [Import](/docs/import-export/migrating/). |
| Import from Docker Labels | Reads gethomepage labels on your containers through the **Docker Socket URL**. Apps and folders are added. See [From Docker labels](/docs/import-export/migrating/#from-docker-labels). |

### Diagnostics

| Setting | What it does |
| --- | --- |
| Logging Level | How much detail goes to the container log. Debug, Info, Warnings or Errors. Warnings logs warnings and errors. Errors logs errors only. Security events are always logged. See [Support](/docs/support/#reading-the-logs). |

## Display

How the dashboard looks. Every change is saved as you make it. There is no Save button. Explained in full on [Wallpaper and themes](/docs/customization/).

### Appearance

Stored in this browser, so each device has its own.

| Setting | What it does |
| --- | --- |
| Display Mode | **System Default**, **Light** or **Dark**, for the dashboard and these settings pages. System Default follows the device. |
| Icons & Widgets | **Default** or **Clear**. Clear turns app tiles, folders and the widget cards that support it into glass. It works in light and dark. |
| Glass | Sets the glass from **Clear**, which shows more of the wallpaper, to **Tinted**, which is more solid and adds contrast to text and controls. In Clear, it also sets the glass of tiles, folders and cards. Off while Reduce Transparency is on. |

### Home Screen

Stored on the server, so every device shows the same.

| Setting | What it does |
| --- | --- |
| Show App Names | Where each app's name shows under its tile: **Always**, **Desktop Only**, **Phones Only** or **Never**. The phone setting also applies to narrow browser windows. |
| Type to Search | Typing a letter anywhere on the dashboard opens search. On by default. |
| Keep Screen Awake | Stops the screen dimming while the dashboard is open. Browsers only allow this over HTTPS. |

### Wallpaper

Stored on the server. A text field is saved when you press Return or leave it. A linked image is saved after the server has stored its copy.

| Setting | What it does |
| --- | --- |
| Source | Unsplash, an image, or a solid color. |
| API Key | Unsplash only. See [Getting an Unsplash key](/docs/customization/#getting-an-unsplash-key). |
| Collection ID | Unsplash only. Leave blank for a random photo. See [Finding a Collection ID](/docs/customization/#finding-a-collection-id). |
| Today's Photo | Unsplash only. **Shuffle** shows another photo now, on every screen. |
| Image | Upload a file, or link one by URL. Both are stored on your own server. |
| Fit | Fill crops to cover the screen. Fit shows the whole image. |
| Color | A solid background color. Pick Black, Gray or Light gray, or open **Custom color** for hue, saturation and brightness. **Color Code** takes `#rrggbb` or a CSS color name. |
| Brightness | Dims the wallpaper so tiles and labels stay readable. |

Choosing Image or Solid color means Unsplash is never contacted.

### Accessibility

| Setting | What it does |
| --- | --- |
| Reduce Transparency | Replaces the glass with solid surfaces. Stored in this browser, so each device has its own. The system setting of the same name also makes the surfaces solid, where the browser reports it. So does Increase Contrast. |

## Dashboard

The contents of your dashboard, and the only place you add things.

Search narrows the list. The **All**, **Apps**, **Widgets** and **Folders** filters limit it by kind. Drag the handle on a row to reorder.

| To do this | See |
| --- | --- |
| Add an app, a folder, or another dashboard page | [Apps and folders](/docs/apps-and-folders/) |
| Put a live value or a health dot on an app | [Badges](/docs/badges/) |
| Add a widget and fill in its fields | [Widgets](/docs/widgets/) |

## About

Version, an update notice when one is available, and links to the documentation, the source, issue reporting and support.

Check the version here before filing a bug. See [Support](/docs/support/#filing-a-bug-report).
