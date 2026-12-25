# Research library

General findings behind this pipeline, saved so nobody has to research them twice. Checked 24 Dec 2026; prices in USD. Re-check anything older than three months before relying on it. Ad style research is in `PLAYBOOK.md`. Research about one company goes in that video's `research.md`.

## Before every render
1. Read the brand's site, its `NOTES.md` and any files supplied.
2. Search for what is new about the product, its audience and similar videos.
3. Save it all in `workspace/projects/<brand>/<video>/research.md`: facts with links, what was left out and why, and open questions.
4. Add general findings to this file or `PLAYBOOK.md`, with date and source.

`final` refuses to render a video whose `research.md` is missing or has no source.

## Tools chosen
| Job | Choice | Why | Cost | Source |
|---|---|---|---|---|
| Video engine | HyperFrames | HTML to MP4, Apache 2.0, no company-size limit, films any page whose timeline can be moved to a given second | Free | https://github.com/heygen-com/hyperframes |
| Alternative engine | Remotion | Mature React option | Free up to 3 people, then $25 a seat a month | https://www.wireflow.ai/blog/remotion-pricing |
| Animation | Kineforge Motion (`engine/motion.js`) | Our own, MIT, since 0.3. It replaced GSAP, whose licence restricts visual animation tools that compete with Webflow. Compared at 161 moments across 600 elements: same motion | Free | This folder |
| 3D | Three.js | Runs in the same page | Free | https://threejs.org |
| Music and effects | Built in (`engine/audio.mjs`) | Original, on the beat, no licence to track | Free | |

## Music upgrades, if the built-in music is too simple
| Option | Cost | Note | Source |
|---|---|---|---|
| ACE-Step 1.5 on the PC | Free, MIT | 4 GB of graphics memory is the bare minimum; about 10 GB of disk | https://ace-step.github.io/ACE-Step-1.5/en/INSTALL |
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

## Speed tests, 25 Dec 2026
Two-core cloud machine, 7.8 GB of memory, no graphics card, HyperFrames 0.10.68. One run each unless noted, so treat small differences as noise.

| Tried | 1 s of heavy 3D | 5 s of 2D | Verdict |
|---|---|---|---|
| As it was, 2 workers | 82 s | 12 s | |
| As it was, 1 worker | 70-75 s | - | |
| Another browser build (chrome-headless-shell) with frame-by-frame capture | 71-73 s | 10-11 s | No real gain. Not worth a second browser |
| HyperFrames' low-memory mode off | 75 s | 15 s | No gain |
| **Hardware drawing requested, even with no graphics card, 1 worker** | **31 s** | 26 s | **Used for 3D. Not for 2D, where it is slower** |

Why it works: with no graphics card, HyperFrames starts the browser with `--disable-gpu --disable-gpu-compositing`, which makes moving each 3D picture out of the canvas about 3 times slower. The result matches the old picture (SSIM 0.997). A full 15 s 3D video went from about 6 minutes to 3.3.

Drafts also skip edge smoothing and draw 3D at three quarters size. That part alone cut drawing and capture by roughly a third to a half in a separate test.

Still unknown: the gain with a real graphics card, and everything on Windows.

## Other tools considered, 25 Dec 2026
| Tool | For | Verdict |
|---|---|---|
| Kokoro-82M (Apache 2.0) | Voiceover | **Not used: sounds too artificial.** Quick (2.6-4.2 s of speech in 5-8 s with no graphics card, English and Hindi). Needs Python: `pip install kokoro-onnx soundfile`, then `hyperframes tts`. Sources: https://vdf.ai/blog/best-local-tts-models/ |
| Gemini 3.8 Flash TTS (online) | Natural voice | **To try next.** Over 130 languages including Hindi. Free tier, on which Google may use the text to improve its products. Paid: $0.00225 per 10 s of speech until 31 Dec 2026, then $0.0045. Needs the user's own key. https://aistudio.google.com/docs/models/gemini-3.8-flash-tts |
| ElevenLabs v3 (online) | Natural voice | Paid alternative. Tied with an earlier Gemini voice in one blind test. Free plan is not for commercial use. https://benchmarks.speko.ai/best-tts-apis-2026/ |
| Qwen3-TTS (Apache 2.0) | Voice cloning | Later, if wanted. Heavier, 10 languages. https://www.assemblyai.com/blog/free-open-source-text-to-speech |
| ACE-Step 1.5 (MIT) | Fuller music | Optional. Under 4 GB of graphics memory in its smallest setup, says the project. Not tested here. https://www.it-jim.com/blog/best-open-source-ai-music-generator/ |
| Stable Audio 3 Small | Music without a graphics card | Backup. Free licence only under $1M yearly revenue. https://freakyjolly.com/best-local-ai-background-music-generator/ |
| Remotion | Video engine | Faster on repeat renders in one public test (3.2 s against 8.5 s for 10 s of video), but companies of 4 or more must pay. Every scene would need rewriting. Stay on HyperFrames. https://orshot.com/blog/remotion-alternatives |
| Revideo, Motion Canvas (MIT) | Video engine | No normal page layout, so all scenes would be rewritten. No |
| WebCodecs with Mediabunny | Encoding inside the browser | Encoding is only 1-3 s of a render here, so little to gain. Interesting for a future in-browser preview |

## Render time without a graphics card
15 s in 2D: about 30-45 seconds. 15 s in 3D: about 3.3 minutes. A 35 s 3D video took 14-17 minutes before the speed-up and has not been re-timed. All at 30 fps on a two-core machine.
