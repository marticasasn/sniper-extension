# Ticket Sniper

A Chrome extension (Manifest V3) that reloads a ticket page at an exact time and adds a ticket to the cart as soon as it becomes available.

It is the browser extension version of [foodhub-app](https://github.com/marticasasn/foodhub-app), a desktop bot for booking USU Food Hub tickets at the University of Sydney on Humanitix.

## Why

Food Hub tickets are released at a fixed time and run out within moments. The desktop app handles the whole flow, but needs Python and its own browser. This extension does the time-critical part inside the browser you already use, with no installation beyond loading it.

## How it works

1. You open the event's ticket page and set a target time in the popup.
2. The extension shows a countdown in a small overlay on the page.
3. At the target time it reloads the page until the "+1" button becomes active.
4. It clicks "+1" and then "Continue". You complete the checkout form yourself.
5. Every step is reported in the popup log and in the on-page overlay.

The armed state and target time are kept in `chrome.storage.local`, so the countdown resumes after each reload. A `fired` flag stops it from acting twice.

The content script only runs on `events.humanitix.com`. It needs no access to any other site.

## Stack

- **JavaScript**, no build step and no dependencies
- **Chrome Extensions Manifest V3**: content script, popup, `chrome.storage`, `chrome.tabs` messaging

## Installation

1. Clone or download this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the project folder.

It also works in other Chromium browsers (Edge, Brave).

## Usage

1. Open the Humanitix ticket page for the session you want.
2. Click the extension icon, set the time (`HH:MM:SS`) and press **Armar**.
3. Keep the tab open. Press **Desarmar** to cancel.

If the popup says to reload the page, reload it once so the content script is injected, then arm again.

The popup and log messages are in Spanish.

## Screenshots

<!-- TODO: add a screenshot of the popup and the on-page overlay, or a short GIF of a run -->

_Coming soon._

## Project structure

```
sniper-extension/
├── manifest.json  # Extension manifest (MV3): permissions, popup, content script
├── popup.html     # Popup UI: time picker, arm button, log panel
├── popup.js       # Popup logic: saves settings, sends arm/disarm to the tab
├── content.js     # Runs on the page: countdown, reload loop, "+1" and "Continue" clicks
└── icon.png       # Toolbar icon
```

## Disclaimer

This project is a personal and educational experiment in browser automation. It is not affiliated with or endorsed by the USU, the University of Sydney or Humanitix.

Anyone using it is responsible for complying with the terms of service of the platforms involved. The author does not encourage using it in ways that give an unfair advantage over other students or that break those terms.

## License

MIT. See [LICENSE](LICENSE).
