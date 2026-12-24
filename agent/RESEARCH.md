# Research library

General findings behind this pipeline, saved so nobody has to research them twice. Checked 24 Dec 2026; prices in USD. Re-check anything older than three months before relying on it. Ad style research is in `PLAYBOOK.md`. Research about one company goes in that ad's `research.md`.

## Before every render
1. Read the brand's site, its `NOTES.md` and any files supplied.
2. Search for what is new about the product, its audience and competing ads.
3. Save it all in `workspace/projects/<brand>/<ad>/research.md`: facts with links, what was left out and why, and open questions.
4. Add general findings to this file or `PLAYBOOK.md`, with date and source.

`final` refuses to render an ad whose `research.md` is missing or has no source.

## Tools chosen
| Job | Choice | Why | Cost | Source |
|---|---|---|---|---|
| Video engine | HyperFrames | HTML to MP4, Apache 2.0, no company-size limit, works with GSAP and Three.js | Free | https://github.com/heygen-com/hyperframes |
| Alternative engine | Remotion | Mature React option | Free up to 3 people, then $25 a seat a month | https://www.wireflow.ai/blog/remotion-pricing |
| Animation | GSAP | All plugins free, commercial use included | Free | https://gsap.com/community/standard-license/ |
| 3D | Three.js | Runs in the same page | Free | https://threejs.org |
| Music and effects | Built in (`engine/audio.mjs`) | Original, on the beat, no licence to track | Free | |

## Music upgrades, if the built-in music is too simple
| Option | Cost | Note | Source |
|---|---|---|---|
| ACE-Step 1.5 on your computer | Free, MIT | 4 GB of graphics memory is the bare minimum; about 10 GB of disk | https://ace-step.github.io/ACE-Step-1.5/en/INSTALL |
| Google Lyria 3.5 | $0.08 a song | Inaudible AI watermark; no free tier | https://aistudio.google.com/docs/pricing |
| ElevenLabs Music | $0.15 a minute by API, or from $6 a month | Commercial use from the $6 plan; film and TV need its enterprise tier | https://www.reviewramble.com/models/eleven-music-v2-5 |
| Pixabay | Free | Tracks can trigger YouTube Content ID claims | https://pixabay.com/service/faq/ |
| Mixkit | Free | Covers online ads, not TV or radio | https://mixkit.co/llm-info/ |

## Voiceover, not built in
Kokoro (Apache 2.0) runs locally for free: https://huggingface.co/hexgrad/Kokoro-82M. HyperFrames can call it with its `tts` command.

## Measured from reference motion ads
Seven professional motion-graphics ads were measured: 12 to 45 s, 60 fps, about -14 LUFS, music at roughly 117-129 beats a minute with no sign of a voiceover, most visual changes on the half second, few hard cuts.

## Vertical safe zone (1080 x 1920)
Keep text between 288 and 1248 px down, and 120 and 888 px across. The app's own buttons and captions cover the rest. The layouts already do this.

## Render time without a graphics card
15 s in 2D: about 30 seconds. 15 s in 3D: about 6 minutes. 35 s in 3D with some glass: about 17 minutes. All at 30 fps on a two-core machine.
