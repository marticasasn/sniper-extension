# ⚡ Ticket Sniper

Chrome extension that automatically clicks the **+1** button and **Continue** on Humanitix ticket pages at an exact time.

## How it works

1. You set the exact time tickets go on sale
2. The bot counts down in the background
3. At the exact second → reloads the page
4. Checks if the +1 button is enabled
5. If not → reloads again (repeats until available)
6. Once available → clicks +1 → clicks Continue

## Installation

> No Chrome Web Store needed. Load it directly as an unpacked extension.

1. Download or clone this repo
2. Open Chrome and go to `chrome://extensions`
3. Enable **Developer mode** (top right toggle)
4. Click **Load unpacked**
5. Select the folder containing `manifest.json`

The **⚡ Ticket Sniper** icon will appear in your Chrome toolbar.

## Usage

1. Open the Humanitix event page in Chrome
2. Click the Ticket Sniper icon in the toolbar
3. Set the **exact time** tickets go on sale (e.g. `11:00:00`)
4. Click **Armar**
5. Leave the tab open — the bot will handle the rest

A small overlay in the bottom-right corner of the page shows live status:

```
Armado → disparo a las 11:00:00
T-4m 32s
T-4m 31s
⏱ ¡Hora! Recargando…
No disponible, recargando…
🚀 ¡Disponible! Disparando…
✔ +1 pulsado
✔ Continue OK
```

## Notes

- Works on **Humanitix** events (tested). May work on other platforms using the same button structure.
- The extension reloads the page at the target time and keeps reloading until the ticket button becomes available — no need to set a pre-reload offset.
- After clicking Continue, the bot stops automatically and won't interfere with the rest of the checkout (which you complete manually).
- To stop the bot at any time, click the extension icon and press **Desarmar**.
