# Don't Think About Fluffy Bunnies

A sleepy reverse-psychology web app to help you fall asleep. Telling someone not to think about fluffy bunnies makes them think about fluffy bunnies. This page leans into that joke with calm, slow, boring activities.

No build step. No framework. No npm. Open the files as they are.

## Bedtime Mode (main feature for parents)

**Bedtime Mode** is the primary way to use this with a child at bedtime.

1. Open the page on a phone.
2. Under **Start Bedtime Mode**, choose a length (10, 20, 30, or 45 minutes) and a sound (Brown Noise, Soft Rain, or Wind). Choices are remembered on this device.
3. Tap the large **Start Bedtime Mode** button at the top.
4. Put the phone nearby and leave it alone.

What happens after that one tap:

- A full-screen, almost-black night sky covers the page.
- The chosen soft sound starts at a low volume (Web Audio only, no audio files).
- Fluffy bunnies fade in, get sleepy, and drift away on their own, leaving a tiny star twinkle. No tapping required.
- One gentle line of text fades in and out at a time (about 14 seconds on screen, then a quiet pause, with a soft 3 second fade).
- The screen dims in steps across the chosen length. In the last 2 minutes the sound and screen fade to black.
- The end screen shows only **Goodnight.** in very dim text.

### Hold to stop (parent-proof)

There is a small, dim **Hold to stop** control in the corner. A quick tap does nothing except spawn a tiny bunny, just like tapping the sky. Press and hold for about 2 seconds (watch the dim progress ring) to exit. The final **Goodnight.** screen works the same way: hold to return to the main page.

If the browser supports it, the page requests a screen Wake Lock so the display stays on a little longer. If the page becomes visible again during Bedtime Mode, it tries to re-request Wake Lock. If Wake Lock is unavailable, one dim parent tip appears once at the start: set Auto-Lock to Never for bedtime. Some phones still dim or sleep anyway. That is okay. The mode still runs.

Scrolling is locked while Bedtime Mode is open. Double-tap zoom and text selection are blocked during Bedtime Mode only. No bright colors, no flashing, no sudden sounds.

## Install and offline use

This page is a small Progressive Web App.

1. Open the live site in your phone browser.
2. Use **Add to Home Screen** (or Install app) from the browser menu.
3. Open it from the new icon. It launches in standalone mode with the night theme.
4. After the first load, it works offline and in airplane mode. The service worker caches the page, styles, script, and manifest.

## Other sections (older kids and adults)

Below Bedtime Mode, the same page has calm interactive tools:

1. **Hero** with a **Start Winding Down** button that scrolls to Bunny Patrol and starts the remembered wind-down timer length (default 20 minutes).
2. **Wind-Down Timer** for 5, 10, 20, or 30 minutes. The last used length is remembered. The page dims slowly. Sounds fade in the last minute. Ends on a quiet Goodnight screen.
3. **Bunny Patrol** where soft bunnies appear and you tap them so they get sleepy and drift away.
4. **Breathe, No Bunnies** using a 4-7-8 breathing circle.
5. **Don't Count Bunnies** where you count clouds instead.
6. **Bore Me To Sleep and Sleep Sounds** with dull mini-stories plus Brown Noise, Soft Rain, and Wind generated in the browser. The last used sound and its volume are remembered on this device.

Footer note: this is not medical advice.

## Run locally

1. Clone or download this repository.
2. Open `index.html` in a browser (double-click the file, or drag it into a browser window).

That is enough. There is no install and no build.

Wake Lock, service workers, and some audio features work more reliably over `http://` or `https://` than over `file://`. For a quick local server you can use anything you already have, for example Python:

```bash
python -m http.server 8080
```

Then visit `http://localhost:8080/`.

## Deploy on GitHub Pages

1. Push this repository to GitHub.
2. Open the repo **Settings**.
3. Open **Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
5. Choose the **main** branch and the **/ (root)** folder.
6. Save. After a minute or two, the site will be at `https://YOUR_USERNAME.github.io/YOUR_REPO_NAME/`.

Relative paths are used for styles, scripts, the manifest, and the service worker, so the site works in a project Pages URL such as `/fluffy-bunies/`.

Keep **Deploy from a branch**. Do not switch the site to GitHub Actions for this project.

## Files

| File | Purpose |
|------|---------|
| `index.html` | Page structure, Bedtime Mode overlay, six sections, manifest link |
| `styles.css` | Night theme, layout, motion, Bedtime Mode styles |
| `app.js` | Bedtime Mode, timer, patrol, breath, clouds, stories, Web Audio, prefs |
| `manifest.webmanifest` | Installable app name, theme, icons |
| `sw.js` | Offline cache for the main files |
| `icon-192.svg` | App icon 192 |
| `icon-512.svg` | App icon 512 |
| `README.md` | This file |
| `.nojekyll` | Tells GitHub Pages to serve the root as static files |

## Design notes

- Dark night theme only. Deep navy gradient, soft moon yellow, muted lavender, warmer blush pink.
- System fonts only. Bunnies, clouds, stars, and the moon are CSS and inline SVG.
- Large tap targets for use in bed, including the Bedtime Mode setup choices.
- Bunny Patrol, Breathe, and Count areas keep a fixed minimum height so the page does not jump when things appear.
- `prefers-reduced-motion` shortens animations.
- Keyboard focus styles and `aria-label`s on controls.
- No accounts, no tracking, no analytics. Only a few preferences are stored in localStorage on this device.
