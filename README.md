# Kineforge

**Turn a one-line idea into a finished video.**

Kineforge is a free, open-source skill for Claude and other AI agents. It researches your brand, writes the storyboard, and renders vertical reels in 2D or 3D with original music: launches, events, offers, explainers, announcements, adverts and more. Use your own photos, clips and 3D products, in English, Hindi or a mix.

<p align="center">
  <a href="docs/how-to-use-kineforge.mp4"><img src="docs/how-to-use-kineforge.gif" width="300" alt="A guide to Kineforge: install it, ask for a video, approve the plan and the stills, get your MP4"></a>
</p>
<p align="center"><b>What it is and how to use it, in 35 seconds.</b><br><a href="docs/how-to-use-kineforge.mp4">Watch it with sound</a>. Kineforge made this video from <a href="examples/projects/kineforge/how-to/storyboard.json">this storyboard</a>.</p>

> **Version 0.3.1, early release.** Tested on Linux, and with one full 3D video on Windows with a graphics card. macOS is not tested yet. See [STATUS.md](agent/STATUS.md).

**Jump to:** [Quick start](#quick-start) · [Without an agent](#without-an-agent) · [Change a video](#change-a-video) · [Commands](#commands) · [If something goes wrong](#if-something-goes-wrong)

## Quick start
You need [Node.js](https://nodejs.org) 22.19 or newer and Google Chrome. The first setup downloads about 600 MB.

### 1. Install it once

**Claude Code**

    claude plugin marketplace add Jay2Kumar1Sharma/Kineforge
    claude plugin install kineforge@kineforge

**Claude app:** add this repository as a plugin marketplace (paid plans), or download it as a ZIP and upload it as a skill. Code execution must be on.

**Codex, Cursor, Gemini CLI and other agents:** clone this repository and open the folder in your agent. It follows `AGENTS.md`.

    git clone https://github.com/Jay2Kumar1Sharma/Kineforge.git

### 2. Ask for a video
Say what you want in your own words:

> Make a 20-second reel for my website, example.com

> 15-second Diwali offer in Hindi and English. The photos are in this folder. ₹499, ends Sunday.

> Invite people to our launch event on 14 March at 6 pm. Use a 3D look.

### 3. Say yes twice
1. **The plan.** It asks a few questions. Say "auto" to anything you are unsure about.
2. **The stills.** It shows one picture of each scene. Ask for changes here, before the slow part.

### 4. Get your files
They are in `workspace/projects/<brand>/<video>/output/`:

| File | What it is |
|---|---|
| `..._v1.mp4` | The video, 1080 × 1920, with music |
| `..._v1_cover.jpg` | The cover picture |
| `..._v1_post.txt` | Caption, hashtags and a description |

## Without an agent
**Set up and try the demo** (on Windows you can double-click `setup.bat` instead of `npm install`):

    git clone https://github.com/Jay2Kumar1Sharma/Kineforge.git
    cd Kineforge
    npm install
    node kineforge.mjs doctor
    node kineforge.mjs final nimbrel/first-look

**Make your own.** `me` is your brand and `sale` is the video. Use any names.

| Step | Command |
|---|---|
| 1. Read your website into a brand kit | `node kineforge.mjs new-brand me --site https://example.com` |
| 2. Choose the settings, Enter means auto | `node kineforge.mjs choose me/sale` |
| 3. Write the storyboard | `node kineforge.mjs write me/sale "short reel about our summer sale"` |
| 4. Look for mistakes | `node kineforge.mjs check me/sale` |
| 5. See one picture of each scene | `node kineforge.mjs stills me/sale` |
| 6. Make the video | `node kineforge.mjs final me/sale` |

Look at the logo and colours in `workspace/brands/me/` after step 1.

Step 3 needs an API key: copy `.env.example` to `.env` and fill it in. **No key?** Write `workspace/projects/me/sale/storyboard.json` by hand, using [STORYBOARD.md](agent/STORYBOARD.md) and the [examples](examples/projects). Also save your facts and their links in `research.md` in the same folder. A video is refused without it.

## Change a video
Tell your agent what to change, or edit one line in `storyboard.json` and run `stills` and `final` again. Every version is kept.

| You want | Do this |
|---|---|
| Your own photos, clips or a 3D product | Put them in the video's `media` folder and name them in a scene. [How](agent/STORYBOARD.md) |
| No logo | Add `"logo": false` to the storyboard |
| Another background or idea | Tell your agent, or `choose me/sale --world crystals`. [Ideas and styles](agent/STYLE.md) |
| Hindi, or Hindi and English | `choose me/sale --language hinglish` |
| No music | `choose me/sale --music off` |
| Your recorded voice with captions | [VOICE.md](agent/VOICE.md) |
| Confetti, highlights, film grain | Add `"fx": "confetti"` to a scene. [All effects](agent/MOTION_FX.md) |
| The same video for 50 products | [BATCH.md](agent/BATCH.md) |
| An older version back | `restore me/sale 1` |

## Commands
Start each with `node kineforge.mjs`.

| Command | What it does |
|---|---|
| `doctor` | Checks that everything is installed |
| `new-brand`, `intake` | Make a brand kit, or add to it from a website |
| `choose`, `plan` | Set the options, and see what was chosen and why |
| `write`, `revise` | Let an AI write or change the storyboard (API key) |
| `check` | Finds mistakes in the storyboard |
| `stills`, `draft`, `final` | Pictures, a quick rough video, the finished video |
| `post` | Cover, caption and hashtags for the newest version |
| `batch` | Many videos from one list |
| `versions`, `restore` | See older versions, go back to one |
| `mp4` | Trim, join, resize or change the music of any MP4 |
| `help` | The full list, with every option |

## If something goes wrong

| You see | Do this |
|---|---|
| Node is too old | Install the LTS version from [nodejs.org](https://nodejs.org), then open a new terminal |
| No browser found | Install Google Chrome |
| `STOP` in the check | Fix that line. Nothing is made until it is gone |
| `No saved research` | Add `research.md` with a link beside each fact |
| `Font missing` or a message about Hindi, Tamil or another script | Run the `npm i` command it shows |
| 3D is slow | Normal without a graphics card. Use `"look": "2d"` or a shorter video |
| Anything else | Run `doctor`, then [open an issue](https://github.com/Jay2Kumar1Sharma/Kineforge/issues) with what it prints |

## What it does
- **Researches first.** Reads your website and saves a source for every fact. It won't render without that.
- **A visual idea for each video.** Savings that stack up, a first domino, tea leaves opening: worked out from the research and moving on the beat. Never one fixed template, and never louder than the message.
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
