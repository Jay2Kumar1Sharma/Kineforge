# Third-party tools

None of these are included in this repository. `npm install` downloads them from their publishers, and each keeps its own licence.

| Tool | Used for | Licence |
|---|---|---|
| HyperFrames | Turns the page into video | Apache 2.0. Its package carries a copy of GSAP, under [GSAP's own licence](https://gsap.com/community/standard-license/). Kineforge does not use that copy |
| puppeteer-core | Reads websites, checks pages, runs the tests | Apache 2.0 |
| Three.js | 3D | MIT |
| esbuild | Bundling | MIT |
| ffmpeg-static | Downloads FFmpeg, for sound and video | GPL-3.0-or-later |
| ffprobe-static | Reads video details | MIT package; the program inside has its own licence |
| Fontsource fonts | Text | Each font's own licence, in its package |

## Optional add-ons
Downloaded only after you say yes, by `make-3d` and `make-clip`. Links and sizes are in `agent/HEAVY.md`.

| Tool | Used for | Licence |
|---|---|---|
| TripoSR | Photo to 3D model | MIT |
| Wan 2.1 | Short background clips | Apache 2.0 |
| Python packages such as PyTorch and Diffusers | Running both | Each package's own licence |

If you build a product on Kineforge, read the GPL's terms before you redistribute FFmpeg.
