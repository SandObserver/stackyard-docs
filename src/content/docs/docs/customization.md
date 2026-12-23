---
title: Wallpaper, themes and language
description: Wallpaper, themes, app names, language, and running Stackyard from a phone home screen.
---

**In Settings:** Appearance. See the [Settings reference](/docs/settings-reference/).

Everything under **Appearance** is saved as you make it.

**Show App Names** sets where app names show under their icons. **Never** gives a denser grid of icons alone. The phone setting also applies to narrow browser windows.

**Display Mode** sets light or dark for the dashboard and the Settings pages. System Default follows the device and changes with it, so a device that switches at sunset switches Stackyard too.

**Icons & Widgets** set to **Clear** turns app tiles, folders and some widget cards into glass, in light and dark. Each app keeps the icon file chosen for it.

Display Mode and Icons & Widgets are stored in the browser, so each device has its own.

**Type to Search** opens search when you type a letter anywhere on the dashboard. Turn it off if search opens by accident, for example with voice control. The search button still opens search.

Widget cards are white in light mode and near-black in dark mode. A few widgets are drawn only in dark and keep a dark card in both. The Weather widget follows its own day and night, never the display mode. In Clear, the widgets that support it get a glass card: light with dark text in light mode, dark with light text in dark mode. The card gets more solid only as far as its text needs over a busy wallpaper. Reduce Transparency and Increase Contrast keep every card solid.

Increased contrast and reduced motion are honored.

**Glass** sets the glass from **Clear** to **Tinted**. Clear shows more of the wallpaper. Tinted is more solid and adds contrast to text and controls. In Clear, it also sets the glass of app tiles, folders and widget cards. It is stored in this browser and is off while Reduce Transparency is on.

**Reduce Transparency** replaces the glass with solid surfaces and keeps the motion. The system setting of the same name turns it on where the browser reports it. Safari does not report it, so use the switch under **Appearance** on that device. The system setting Increase Contrast also makes the surfaces solid.

:::caution
Browsers only allow **Keep Screen Awake** over HTTPS. On a plain HTTP address the toggle has no effect. See [Troubleshooting](/docs/troubleshooting/).
:::


<figure class="sy-shot">
  <img class="sy-shot__light" src="/img/admin/appearance-b18849de.png" alt="The Appearance section of Settings" loading="lazy"><img class="sy-shot__dark" src="/img/admin/appearance-dark-0751dd29.png" alt="The Appearance section of the admin UI" loading="lazy">
  <figcaption>Appearance, in Settings.</figcaption>
</figure>

## Wallpaper

<div data-sy-example="wallpaper"></div>

With no wallpaper set, Stackyard shows its own. It has a light and a dark version, and a version for upright screens. It also shows while Unsplash has no API key. **Brightness** is hidden until you set a wallpaper.

| Source | What it does |
| --- | --- |
| Image | Upload a file, or paste a link that is downloaded once. |
| Solid color | A single color behind the grid. |
| Unsplash | A new photo each day, at random or from a collection. Needs an Unsplash API key. The dashboard credits the photographer and Unsplash in a corner. |

**Brightness** dims the wallpaper so tiles and labels stay readable. **Fit** chooses **Fill** or **Fit**.

With Unsplash, **Shuffle** in **Today's Photo** shows another photo at once. Every open dashboard switches to it.

Uploaded and linked images are stored on your own server and served from it. Choosing Image or Solid color means Unsplash is never contacted. See [Security](/docs/security/).

### Getting an Unsplash key

Unsplash needs a free developer account. The key is a plain string you paste into **Appearance**, **Wallpaper**, **API Key**.

1. Sign in at [unsplash.com/developers](https://unsplash.com/developers).
2. Choose **Your apps**, then **New Application**. Accept the API terms.
3. Give it any name and description. A demo application is enough for personal use.
4. Open the application and copy the **Access Key**.

Paste the Access Key, not the Secret Key. Stackyard only reads public photos and never needs the secret.

A demo application is rate limited to 50 requests per hour. Stackyard asks for one photo a day, and one more for each press of **Shuffle**.

### Finding a Collection ID

Leave **Collection ID** blank for a random photo from all of Unsplash. Set it to pull only from one collection.

The ID is the number in the collection's own URL:

```txt "1234567"
https://unsplash.com/collections/1234567/collection-name
```

Paste only the highlighted number, not the whole URL.

## Language

Six languages ship: English, Persian, Simplified Chinese, Spanish, German, and French. Change it in **General**.

Persian is right to left. The whole layout flips, not only the text.

## On a phone

Stackyard has a real mobile layout, not a shrunken desktop one. The grid re-flows, the search bar moves within thumb reach, and the settings sidebar becomes a tab bar.

Add it to your home screen and it opens in its own window, without browser chrome. Chrome and Edge install it only over HTTPS or on localhost, not from a plain HTTP address on your network.

:::note
There is no offline mode, by design. Every tile is live, so a cached copy would show stale badges and widget data.
:::
