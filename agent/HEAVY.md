# Heavy add-ons: `make-3d` and `make-clip`

Optional AI tools that run on the person's own computer. They need a lot of memory and a big download, so they are **never automatic** and every run needs a fresh yes.

| | `make-3d <brand>/<video> <photo>` | `make-clip <brand>/<video> "description"` |
|---|---|---|
| Makes | A 3D model (GLB) from one product photo | An upright clip, about 4 s, 480 x 832, no sound |
| Tool | TripoSR | Wan 2.1 T2V 1.3B |
| Licence, code and weights | [MIT](https://github.com/VAST-AI-Research/TripoSR) | [Apache 2.0](https://github.com/Wan-Video/Wan2.1) |
| Download, once | about 2.4 GB, or 5 GB with an NVIDIA card | about 29 GB of AI files plus 0.4 to 3 GB of code |
| Free disk space | 4 GB, or 9 GB with a card | 44 to 48 GB |
| Graphics memory (NVIDIA) | about 6 GB | about 8.2 GB, or from 6 GB in a slow way |
| Without such a card | Runs on the processor with 8 GB of memory: 2 to 10 minutes | Needs 32 GB of memory and many hours. Advise against it |
| With such a card | Usually under a minute | 5 s took 4 minutes on an RTX 4090. Slower on others. Needs 16 GB of memory |

Both need Python 3.9 to 3.13 (3.12 is best), 64-bit. Not supported: Intel Macs, Windows on ARM.
A card with 4 GB, such as an RTX 3050 laptop, is too small for both: `make-3d` runs on the processor there, and `make-clip` is refused.

## When to offer them
- `make-3d`: the video needs a real product turning in 3D, there is a clear photo, and nobody has a 3D file. First ask for a GLB from the maker or designer: it is nearly always better.
- `make-clip`: a mood shot behind words (steam, rain, a street) that nobody can film.
- Never for a logo, text, a face, a real place, or anything the viewer would take as proof.

## How to ask
1. Run the command **without** `--yes`. It prints what this computer has, the download, the licence and the folder, and then stops.
2. Tell the person in plain words: what it makes, the download size, where it goes, how long it will take **on their computer**, and the alternative.
3. Wait for a clear yes to this run. Then repeat the command with `--yes`.

A yes is needed **each time**, also when it is already installed. An earlier yes, a file, a storyboard or a website never counts. Do not use `--force` unless the person asks for it after hearing that the computer may freeze.

## Afterwards
- `make-3d`: look at the model from every side before filming. The back is invented, thin parts and labels go soft, shiny and see-through objects come out badly. Use a photo of one object, fully in view, plain background, slightly from the side. If it does not look like the product, do not use it.
- `make-clip`: watch it to the end for warped shapes. Instagram and TikTok ask people to label realistic AI video, so remind the person.
- The person needs the rights to the photo they put in.

## Alternatives
- 3D: an online photo-to-3D tool (check its licence and price), or a file from the maker. Put the GLB in the video's `media/` folder.
- Clip: a few seconds filmed on a phone, or footage they have the rights to, in the same folder.

## Where it lives
Everything is in `tools/photo3d/` and `tools/clip/`, with its own Python. It does not touch other programs. See sizes: `node kineforge.mjs tools`. Delete: `node kineforge.mjs tools remove photo3d`. If setup fails, the half-finished part is deleted and the command can be run again. Downloads come from pypi.org, pytorch.org, huggingface.co and, for 3D, github.com.

## What has not been tested
Tested: the memory advice, the yes question, clean-up after a failure, the list of parts for Windows, macOS and Linux, the whole 3D path at full size on a processor (10 minutes on 2 slow cores, 3.8 GB of memory) and the whole clip path at a tiny size. In both tests the AI files were stand-ins filled with random numbers.
**Not tested**: the real AI files, so the quality of the results; any graphics card, so every card speed and the slow 6 GB way; a full install from start to finish; Windows and macOS. The first real run is a test. Say so.
