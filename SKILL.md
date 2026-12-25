---
name: kineforge
description: Turns a rough idea or a website into a finished motion-graphics video (MP4) with original music, in 2D or 3D. Use whenever someone wants a video ad, reel, short, launch film, product promo, event invite, offer, announcement, customer quote or animated explainer for a brand, product, event or project, in English, Hindi or a mix, asks to turn a website, idea, photos, clips or a 3D product into a video, wants many versions from a list, or wants to change a video made with Kineforge or trim, resize, join or re-score an MP4. Not for editing long footage or making AI live-action films.
license: MIT
---

# Kineforge

You write a storyboard; the bundled engine renders it to video. You never draw frames by hand.

## Set up once per session
The skill's own folder may be read-only or replaced by an update, so work in a copy.

1. If the current folder already contains `kineforge.mjs`, use it as it is. Otherwise copy this skill's folder to `kineforge/` in the working folder, without overwriting an existing `workspace/`.
2. In that copy, run `npm install` (Node 22.19 or newer; about 600 MB, a few minutes), then `node kineforge.mjs doctor`.
3. If an install is blocked, say which site was refused and stop. Do not work around network rules.

Rendering needs Chrome or Chromium. `doctor` says if it is missing.

## Make the video
Read `AGENTS.md` in the copy and follow it. It gives the reading order, steps and rules. In short:

1. **Research** the brand's website and save `research.md` with a source for every fact. Rendering is refused without it.
2. **Settings:** ask only what `agent/OPTIONS.md` marks "asked every time", always with "auto", then offer the rest in one line. Show the plan and wait for a yes. A video may be a launch, event, offer, explainer, announcement or anything else, so do not assume it is an advert.
3. **Style:** work out from the research how this video should look and move, and never repeat the last one by habit. Read `agent/STYLE.md`.
4. **Storyboard**, then `check` until nothing says STOP.
5. **Stills:** look at each one yourself, show them, and wait for a yes. This catches mistakes before the slow step.
6. **Final render.** 3D can take 3 to 10 minutes without a graphics card, so say so first and run it in a way that will not time out. 2D is far quicker.
7. Give the person the MP4 from the video's `output/` folder.

If the working folder is temporary, also give the person their `workspace/` as a ZIP, so they can edit the video later.

## Things people regret
- Invented numbers, quotes or customers. Every claim needs a source.
- Redrawn or partial logos. Use the brand's complete logo file.
- Changing colours or theme halfway through a film.
- Running `make-3d` or `make-clip` without a clear yes. They download several GB. Read `agent/HEAVY.md` first.
- The same background in every video, or one that outshines the message.
- An artificial voice. Music only is the default; a voice must be the person's own recording.
