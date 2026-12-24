# Status

Version 0.2.0. Keep this file neutral and current; it is not a diary.

## New in 0.2
- Reels for any purpose: 11 video types with their own scene order, ending and length.
- `choose` asks at most four things and offers the rest once.
- New scenes: `details` (date, place, facts) and `quote`.
- Several openings from one storyboard (`--openings`).
- Music off, and separate music and effects levels.
- The graphics card is used if it works (`--device`), with the processor as fallback.
- 3D is about twice as fast without a graphics card.
- Small print stays clear of the area apps cover.

Coming from 0.1: your files in `workspace/` keep working. `placement`, `goal` and `formats` in an old `brief.json` are ignored.

## Tested on Linux
2D and 3D, all scene types except `shot` in 3D stills, settings with auto, checks, versions, openings, sound levels, MP4 editing.

## Not tested yet
- Windows and macOS, and any real graphics card.
- `feed` and `doc` in 2D.
- The API-key mode with a real provider.
- `intake --site`.

## Limits
- Reels (9x16) only for now.
- Only Latin letters. Hindi and other scripts need fonts that are not built in yet.
- Product screens are simplified rebuilds. Label them "Example", and prefer real screenshots.

## Ideas for later
- Natural voiceover with timed captions
- Hindi and other languages
- Photos, short clips and 3D product models
- Scenes for people, prices and maps
