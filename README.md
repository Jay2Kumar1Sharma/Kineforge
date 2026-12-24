# Kineforge

**Turn a one-line idea into a finished video.**

Kineforge is a free, open-source skill for Claude and other AI agents. It researches your brand, writes the storyboard, and renders 2D or 3D motion graphics with original music.

![Scenes from the demo, for a made-up brand](docs/preview.jpg)

*Frames from the bundled demo. Nimbrel is a made-up brand and its figures are invented.*

> **Version 0.1, early release.** Tested on Linux only. Windows and macOS are not tested yet. See [STATUS.md](agent/STATUS.md).

## What it does
- **Researches first.** Reads your website and saves a source for every fact. It won't render without that.
- **Lets you choose, or choose for you.** Length, look, theme, format, music and pace can each be left on auto, and it tells you why it picked what it did.
- **Shows stills before rendering,** so you catch mistakes early.
- **15 scene types** in 2D or 3D: app screens, chat, charts, counters, steps, big 3D numbers, glass layers, logo endings and more.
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
On a two-core machine with no graphics card: about 30 seconds for a 15-second 2D video, 6 minutes for 15 seconds of 3D, and 14 to 17 minutes for 35 seconds of 3D.

## Before you publish a video
Check every claim, and make sure you may use the logo, fonts and screenshots in it.

## Licence
Kineforge's own code is [MIT](LICENSE). It installs other tools that keep their own licences, including GSAP, which is free but not open source. See [THIRD_PARTY.md](THIRD_PARTY.md).

Kineforge is an independent project. It is not made or endorsed by Anthropic.
