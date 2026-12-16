# Voice samples for Don't Think About Fluffy Bunnies

Status: SAMPLES ONLY, awaiting Brian and Morgan approval. Do not render full stories in any of these voices until one voice is approved.

These MP3s are for approval listening only. They are not wired into the app UI. No player, no link, and no nav item.

All 3 samples read the identical 296 character text, so the voices can be compared directly:

"Don't think about fluffy bunnies. Don't think about their soft, floppy ears. Breathe in, slow and easy. And let it out, even slower. Once, there was a little bunny who was very pleased that nobody was thinking about him. Because that meant he could curl up, close his eyes, and go right to sleep."

## Files

| File | Voice | voice_id |
|------|-------|----------|
| `sample-01-sarah.mp3` | Sarah | EXAVITQu4vr4xnSDxMaL |
| `sample-02-alice.mp3` | Alice | Xb7hH8MSUJpSbSDYk0k2 |
| `sample-03-lily.mp3` | Lily | pFZP5JQG7iQjIQuC4Bku |

Model for all samples: `eleven_multilingual_v2`

Generated outside the repo with ElevenLabs. No API key is in this repo and none may be added.

## What happens after approval

Once one voice is approved, the full audio is generated outside the repo in that one voice only, using the scripts and filenames in `audio/scripts/` and `audio/audio-manifest.json`, and the finished MP3s are placed in:

- `audio/breathing/`
- `audio/bedtime/`
- `audio/stories/`

The site integration is already built against those exact manifest filenames, hides any player whose MP3 is missing, and needs no code change when the MP3s are placed in those folders.
