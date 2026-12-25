# Kineforge

**Turn a one-line idea into a finished video.**

Kineforge is a free, open-source skill for Claude and other AI agents. It researches your brand, writes the storyboard, and renders vertical reels in 2D or 3D with original music: launches, events, offers, explainers, announcements, adverts and more. Use your own photos, clips and 3D products, in English, Hindi or a mix.

![Scenes from the demo, for a made-up brand](docs/preview.jpg)

![More scenes, with photos, footage, a 3D product and Hindi text](docs/scenes.jpg)

*Frames from the bundled demos. Nimbrel and Kettlo are made-up brands, and their prices and figures are invented.*

> **Version 0.3, early release.** Tested on Linux, and with one full 3D video on Windows with a graphics card. macOS is not tested yet. See [STATUS.md](agent/STATUS.md).

## What it does
- **Researches first.** Reads your website and saves a source for every fact. It won't render without that.
- **Asks very little.** A few questions, each with an auto choice, and it tells you why it picked what it did. Background, music, sound levels and more are there if you want them.
- **Fits the purpose.** 11 kinds of video, each with its own scenes and ending. It will not turn your event into a sales pitch.
- **Tries several openings.** One storyboard can make a separate video for each first scene, so you can see which works.
- **Shows stills before rendering,** so you catch mistakes early.
- **33 scene types** in 2D or 3D: photos and footage, 3D products, offers, countdowns, speakers, agendas, maps, chats, app screens, charts, reviews, moving words, logo endings and more.
- **33 effects** with one line, such as confetti, highlight, glitch or film grain.
- **Hindi and other Indian scripts,** mixed freely with English and ₹.
- **Your website becomes a brand kit:** logo, colours, fonts and wording.
- **Your own voice,** recorded by you, with captions that follow it. There is no artificial voice.
- **One storyboard, many videos** from a spreadsheet.
- **Ready to post:** every video comes with a cover picture, a caption and hashtags.
- **Uses your graphics card** if it works, otherwise the processor.
- **Original music and sound effects,** made on your computer and timed to the beat.
- **Stays editable.** Change one line and render again. Every version is kept.

## Install

**Claude Code**

    claude plugin marketplace add Jay2Kumar1Sharma/Kineforge
    claude plugin install kineforge@kineforge

**Claude app:** add this repository as a plugin marketplace (paid plans), or download it as a ZIP and upload it as a skill. Code execution must be on.

**Codex, Cursor, Gemini CLI and other agents:** clone this repository and open the folder. They follow `AGENTS.md`.

Then ask:

> Make a 20-second reel for my website, example.com

## Use it without an agent
You need [Node.js](https://nodejs.org) 22.19 or newer and Chrome. The first install downloads about 600 MB.

    git clone https://github.com/Jay2Kumar1Sharma/Kineforge.git
    cd Kineforge
    npm install                                   (Windows: double-click setup.bat)
    node kineforge.mjs doctor
    node kineforge.mjs stills nimbrel/first-look  (try the demo)

To let any LLM write the storyboard, copy `.env.example` to `.env` and add an API key from a provider you use. Then:

    node kineforge.mjs new-brand mybrand
    node kineforge.mjs choose mybrand/summer      (press Enter for auto)
    node kineforge.mjs write mybrand/summer "short reel about our summer offer"
    node kineforge.mjs stills mybrand/summer
    node kineforge.mjs final mybrand/summer

All commands: `node kineforge.mjs help`.

## Your files stay yours
Your brands, research and videos go in `workspace/`, which git ignores. To keep them somewhere else, set `KINEFORGE_HOME` to that folder. Rendering happens on the computer running it. Your AI agent or API provider still sees what you give it.

## How long does it take?
| Video | Computer | Time |
|---|---|---|
| 15 seconds, 2D | Two processor cores, no graphics card | 30 to 45 seconds |
| 15 seconds, 3D | Two processor cores, no graphics card | About 3.3 minutes |
| 21.5 seconds, 3D | Windows PC with an RTX 3050 | 1.4 minutes |

## Optional add-ons
`make-3d` turns a photo into a 3D model and `make-clip` makes a short AI background clip. Both need a lot of memory and a large download. They show what your computer has and ask before every use. They have not been tried with the real AI models yet. See [HEAVY.md](agent/HEAVY.md).

## The animation engine
Kineforge has its own, [Kineforge Motion](agent/MOTION.md), also MIT. It draws any moment on its own, so films come out the same every time. An [add-on for web pages](agent/MOTION_WEB.md) covers scrolling, dragging and gestures; films never load it. Tested in Chrome only.

## Before you publish a video
Check every claim, and make sure you may use the logo, fonts and screenshots in it.

## Licence
Kineforge's own code is [MIT](LICENSE). It installs other tools that keep their own licences. See [THIRD_PARTY.md](THIRD_PARTY.md).
