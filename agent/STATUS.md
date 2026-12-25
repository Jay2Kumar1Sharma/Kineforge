# Status

Version 0.3.1. Keep this file neutral and current; it is not a diary.

## New in 0.3.1
- **No two videos alike.** Before, every 3D video had the same ribbon and gold ring. Now each video gets its own visual idea, worked out from the research (`STYLE.md`): a pyramid that grows with each scene, falling dominoes, a swinging cradle, petals opening, and more, all on the beat and built from 16 kinds of object. Or choose one of 11 backgrounds. Works in 2D and 3D. Left on auto, it avoids the backgrounds of the last five videos.
- **Light backdrops:** soft colour, beams, a rising horizon, a grid or a stage light, alone or together with an idea. Or nothing at all behind the words.
- **Logo optional:** `"logo": false`, or a brand kit without one, shows only the name.
- **The message leads.** Backgrounds are dimmer, fewer and kept clear of the words.
- A 3D background that cannot be drawn stops with a message instead of giving an empty picture.
- To keep the old look for a video, add `"world": "ribbons"` to its storyboard.

## New in 0.3
- **Your own material:** photos, footage with its sound, photo piles and 3D products (GLB).
- **33 scene types**, up from 17. See `SCENES_MORE.md`.
- **33 effects** for a scene with `fx`. See `MOTION_FX.md`.
- **Hindi and other Indian scripts**, mixed with English and the rupee sign.
- **Website to brand kit:** `intake --site`.
- **Own voice** with captions, **many videos from a list**, seamless loops.
- **Cover picture, caption and hashtags** with every video.
- **Look check:** finds text that is hard to read, tiny, cut off or overlapping.
- **Own animation engine** instead of GSAP, with an add-on for web pages.
- **Optional heavy add-ons** that ask before every use.

Coming from 0.2: run `npm install` again. Your files in `workspace/` keep working.

## Tested
- Linux, no graphics card: all scene types, 2D and 3D, Hindi, settings, batch, voice with stand-in sounds, all test suites, in Chrome.
- Windows with an RTX 3050: one full 3D video. The graphics card drew it, and it matched the Linux version. The short engine tests passed there too.
- The website reader on 13 home-made sites.

## Not tested yet
- macOS.
- The website reader on many real public sites, and captions with real speech.
- The API-key mode with a real provider.
- `make-3d` and `make-clip` with the real AI models.
- The web add-on in Firefox, Safari, and on real phones and trackpads.

## Limits
- Reels (9x16) only for now.
- No Arabic, Urdu, Chinese, Japanese, Korean or Thai on screen yet.
- The look check cannot read words drawn inside the 3D world.
- Product screens are simplified rebuilds. Label them "Example", and prefer real screenshots.

## Ideas for later
- A visual editor
- Natural voiceover
- Style packs and free stock clips
