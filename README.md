# Don't Think About Fluffy Bunnies

A bedtime add-on for Morgan's kids, ages 8 and 11. After pajamas, teeth, and a book, they use this so they don't stay stuck thinking about fluffy bunnies. Copy is simple and gently funny for that age, not baby talk, and not adult sleep advice.

## Tonight's Routine

The main feature. One tap runs the whole night flow:

1. Breathe together (about 3 minutes)
2. Shoo the bunnies (the rest of the time)
3. Lights fade out

Before starting, pick a length (10, 15, or 20 minutes, default 15) and a sound (Brown Noise, Soft Rain, or Wind, default Brown Noise). Those choices are remembered in the browser. While the routine runs there is no nav and no extra buttons, only a small dim Hold to stop control that needs a 2 second press. A quick tap just shows a tiny bunny that drifts away.

## Breathe

A quiet breathing circle for ages 8 to 11: inhale 4, hold 2, exhale 6. The same timing is used in Phase 1 of Tonight's Routine. When breathing clips are present, Play Guided Breathing speaks them in time with the circle. Voice off keeps the circle silent.

## Bunny Patrol

A night sky where cute bunnies fade in. Tap one and it stays a bunny, closes its eyes, drifts up, fades out, and leaves a tiny star. Quiet counter only. No rewards or levels.

## Sounds

Brown Noise, Soft Rain, and Wind, made with the Web Audio API only. Play, Stop, and a volume slider. Only one sound at a time.

## Stories

Slow bunny bedtime stories. Each story appears only when its MP3 is present in `audio/stories/`. Play, Stop, and a simple progress bar. Only one story at a time.

## Audio

All spoken audio is pre-rendered with ElevenLabs outside this repo. No API key is in the repo. Files live in `audio/`. The manifest is `audio/audio-manifest.json`. The budget is `audio/BUDGET.md`. Approval samples are in `audio/samples/` for listening only and are not shown in the UI. Adding a finished MP3 with a manifest filename needs no code change.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

## Fluffy Bunnies Plus (paid tier prep)

See `PAID_TIER.md` for the tier structure, price prep, audio gaps, and the `PAYMENT_LINK` placeholder. The tier ships dark until `PAYMENT_LINK` in `tier-config.js` is a real https link. No price is final.

## Deploy

Live at [https://fluffybunnies.site/](https://fluffybunnies.site/). Published with GitHub Pages from the `main` branch, site root. Fallback GitHub Pages address: https://fullstackslife.github.io/fluffy-bunies/
