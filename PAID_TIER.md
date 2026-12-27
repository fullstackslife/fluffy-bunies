# Fluffy Bunnies Plus (paid tier prep)

This is the prep sheet for the paid tier. No prices are final. No audio files were made or changed. The tier ships dark until the checkout link is filled in.

## What stays free

Everything that works today stays free and open:

- Tonight's Routine: 10, 15, or 20 minutes, with Brown Noise, Soft Rain, Wind, or No Sound.
- Breathe: silent breathing circle and the Guided Breathing Meditation audio.
- Bunny Patrol.
- Sleep Sounds: Brown Noise, Soft Rain, Wind.
- Stories: Goldilocks and the Three Bears, Goldilocks and the Three Bears (British), Robin Hood, Cinderella, Little Red Riding Hood.
- Choose Our Story Voice: all ten narrator samples.

## What is paid: Fluffy Bunnies Plus

One pack that adds five new bedtime stories. These are the planned stories already listed in `audio/audio-manifest.json`:

1. The Bunny Who Was Not Being Thought About
2. The Long Yawn
3. The Quiet Burrow
4. Counting Breaths, Not Bunnies
5. Goodnight, Fluffy Bunnies

No free story, sound, routine, or meditation moves into the paid tier.

## Where the paywall sits

- Config: `tier-config.js`, in the `PAYMENT_LINK` field. This is the exact place Claude or Muse puts the checkout URL. Keep the value as the literal text `PAYMENT_LINK` until then.
- UI: the More Stories section (`#plus`) and the unlock dialog (`#paywall-dialog`) in `index.html`, wired up in `plus-tier.js`.
- The More Stories section is hidden while `PAYMENT_LINK` is the placeholder or is not a full `https://` URL. It shows only when a real link is set.
- When visible, each Plus story row has an Unlock button. The button opens the unlock dialog. The dialog links to `PAYMENT_LINK` in a new tab. No price is printed in the app. The checkout page shows the price.
- After payment, set the payment link's success return URL to `https://fluffybunnies.site/?plus=unlocked`. On load, the app sees `plus=unlocked`, saves the unlock in the browser (`fluffy-plus-unlocked`), and shows the Plus stories.
- If a Plus story's audio file is missing, an unlocked row says "Audio coming soon." It does not play anything.

## Price prep for Brian

Checked against public pricing in December 2026.

Reference points:

- Calm (Calm Kids): about $14.99 to $16.99 a month, or $69.99 to $79.99 a year.
- Moshi Kids: $9.99 a month or $49.99 a year on its site.
- Gula Stories: $4.99 a month or $29.99 a year, with 5 stories free.
- Little Stories: $9.99 a month or $59.99 a year.
- Bedtime Story Co (Tap to Sleep): $1.99 a month, $14.99 a year, or $39.99 lifetime.
- TheraTales: $8.99 a month or $59.99 a year. One story for $2.99 or five stories from one category for $9.99 as a one-time buy.
- StoryChoose: $2.99 to $4.99 a month.
- Koala Moon: free feed, paid club at $7.99 a month or about $5 a month billed yearly.

Options for Fluffy Bunnies Plus:

- One-time: $14.99 for the five-story pack. Reasoning: five-story one-time packs sit around $9.99 to $14.99 (TheraTales, Bedtime Story Co), so the middle of that range fits a small, ad-free pack that never expires.
- Monthly: $3.99 a month. Reasoning: small bedtime apps sit at $1.99 to $4.99 a month (Bedtime Story Co, StoryChoose, Gula Stories), and $3.99 stays under Gula and well under Moshi at $9.99 while leaving room for new stories over time.

Recommended primary price: $14.99 one time for the five-story Plus pack. Best fit for a small, static story pack and for parents who do not want another subscription.

These are prep numbers only. Brian sets the final price. Do not show a price in the app until he does.

## Audio gaps (not made in this issue)

- All five Plus stories have no MP3 file yet. The manifest marks them as `planned`. The files needed are:
  - `audio/stories/story-01-the-bunny-who-was-not-being-thought-about.mp3`
  - `audio/stories/story-02-the-long-yawn.mp3`
  - `audio/stories/story-03-the-quiet-burrow.mp3`
  - `audio/stories/story-04-counting-breaths-not-bunnies.mp3`
  - `audio/stories/story-05-goodnight-fluffy-bunnies.mp3`
- The narrator choice is still pending with the family. All Plus stories should use the same chosen voice as the free stories so the app sounds like one product.
- The manifest entries need a status change from `planned` to `rendered` and a voice note after the audio is made. That is a later audio issue, not this one.

## What still needs Brian

- Pick the final price and plan (one-time, monthly, or both).
- Get the family's narrator choice for the Plus stories, then order the five MP3s in a separate audio issue.
- Have Claude or Muse create the real checkout link and paste it into `PAYMENT_LINK` in `tier-config.js`.
- Decide how paid access is checked for real. The `?plus=unlocked` return is a placeholder. A public link can be shared, so real launch needs a provider-managed check or a small backend.
- Decide whether Plus stays dark until all five story MP3s exist.

## Deploy

GitHub Pages publishes from the `main` branch. No GitHub Actions workflow is used.
