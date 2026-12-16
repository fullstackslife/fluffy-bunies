# Don't Think About Fluffy Bunnies

A sleepy reverse-psychology web app to help you fall asleep. Telling someone not to think about fluffy bunnies makes them think about fluffy bunnies. This page leans into that joke with calm, slow, boring activities.

No build step. No framework. No npm. Open the files as they are.

## Bedtime Mode (main feature for parents)

**Bedtime Mode** is the primary way to use this with a child at bedtime.

1. Open the page on a phone.
2. Tap the large **Start Bedtime Mode** button at the top.
3. Put the phone nearby and leave it alone for about 20 minutes.

What happens after that one tap:

- A full-screen, almost-black night sky covers the page.
- Soft brown noise starts at a low volume (Web Audio only, no audio files).
- Fluffy bunny silhouettes fade in and float away as clouds on their own. No tapping required.
- One gentle line of text fades in and out at a time.
- Every 3 minutes the screen gets dimmer and bunnies appear less often.
- In the last 2 minutes the sound and screen fade to black.
- The end screen shows only **Goodnight.** in very dim text.

There is a small, dim **Stop** button in the corner for a parent. If a child taps the sky, a tiny bunny floats away. The mode does not exit and nothing else opens.

When the browser supports it, the page requests a screen Wake Lock so the display stays on a little longer. Some phones still dim or sleep anyway. That is okay. The mode still runs.

Scrolling is locked while Bedtime Mode is open. No bright colors, no flashing, no sudden sounds.

## Other sections (older kids and adults)

Below Bedtime Mode, the same page has calm interactive tools:

1. **Hero** with a **Start Winding Down** button that scrolls to Bunny Patrol and starts a 20 minute wind-down timer.
2. **Wind-Down Timer** for 5, 10, 20, or 30 minutes. The page dims slowly. Sounds fade in the last minute. Ends on a quiet Goodnight screen.
3. **Bunny Patrol** where soft bunnies appear and you tap them to shoo them away as clouds.
4. **Breathe, No Bunnies** using a 4-7-8 breathing circle.
5. **Don't Count Bunnies** where you count clouds instead.
6. **Bore Me To Sleep and Sleep Sounds** with dull mini-stories plus Brown Noise, Soft Rain, and Wind generated in the browser.

Footer note: this is not medical advice.

## Run locally

1. Clone or download this repository.
2. Open `index.html` in a browser (double-click the file, or drag it into a browser window).

That is enough. There is no install and no build.

Wake Lock and some audio features work more reliably over `http://` or `https://` than over `file://`. For a quick local server you can use anything you already have, for example Python:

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

Relative paths are used for `styles.css` and `app.js`, so the site works in a project Pages URL.

## Files

| File | Purpose |
|------|---------|
| `index.html` | Page structure, Bedtime Mode overlay, six sections, moon favicon |
| `styles.css` | Night theme, layout, motion, Bedtime Mode styles |
| `app.js` | Bedtime Mode, timer, patrol, breath, clouds, stories, Web Audio |
| `README.md` | This file |
| `.nojekyll` | Tells GitHub Pages to serve the root as static files |

## Design notes

- Dark night theme only. Deep navy gradient, soft moon yellow, muted lavender.
- System fonts only. Bunnies, clouds, stars, and the moon are CSS and inline SVG.
- Large tap targets for use in bed.
- `prefers-reduced-motion` shortens animations.
- Keyboard focus styles and `aria-label`s on controls.
