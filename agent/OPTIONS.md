# What the person can choose

Kineforge makes reels (vertical 9x16) for any purpose. Everything can be left on **auto**. Choices are saved in `workspace/projects/<brand>/<video>/brief.json`.

## How to ask
1. Start with the idea and the website or brand, if missing.
2. Ask only the questions in **Asked every time**, each with "Auto (decide for me)". Skip any the person already answered. If the idea names the type ("webinar", "sale"), do not ask it.
3. Then one line: "Want to change anything else?" Never go through the optional list unasked, but accept any of it whenever it comes up.
4. Show the result of `node kineforge.mjs plan <brand>/<video>` in a few lines: the settings, the scenes, and why. The person can object to any of it.

Never overwrite an explicit choice. If someone is unsure, use `auto`.

## Asked every time
| Setting | Choices | Auto |
|---|---|---|
| `type` | `launch`, `event`, `offer`, `demo`, `explainer`, `news`, `testimonial`, `data`, `hiring`, `ad`, `other` | Worked out from the idea |
| `length` | 5 to 120 seconds | 15 to 25, by type |
| `look` | `2d`, `3d` | The brand kit's `look`. Otherwise 3D for launches and physical products, 2D for the rest |

## Optional
| Setting | Choices | Auto |
|---|---|---|
| `audience`, `message`, `action` | Free text. `action` is what viewers should do next, or `nothing` | From the research |
| `language` | `english`, `hindi`, `hinglish`, or another by name | Hindi if the idea is written in Hindi. Otherwise the brand kit's `language`, else English |
| `theme` | `dark`, `light`, `brand`, `bright`, `mixed` | The brand kit's `theme`. Otherwise dark for 3D, light for 2D |
| `world` | `ribbons`, `spheres`, `blocks`, `crystals`, `embers`, `stones`, `sheets`, `shapes`, `columns`, `dots`, `clean` | The `style` worked out from the research. Without one: the brand kit's `world`, else one that suits the type and differs from your last five videos |
| `glass` | `none`, `some`, `all` | Some scenes in 3D, none in 2D |
| `music` | `sleek`, `punchy`, `bold`, `off`, or a file in the music folder | `sleek` for dark 3D, otherwise `punchy` |
| `music-volume` | `low`, `normal`, `high` | `normal` |
| `effects` | `off`, `low`, `normal`, `high` | `normal` |
| `pace` | `calm`, `normal`, `fast` | `normal`, or `fast` with bold music |
| `fps` | `30`, `60` | 30 |
| `device` | `gpu`, `cpu` | The graphics card if it works, otherwise the processor |

## Decided by what the video needs
Not asked: scene types and order, timing, the opening, transitions, camera, 3D objects, sound cues, small print, and which scenes get glass. `plan` lists them.

**Effects on a scene** (confetti, highlight, glitch, bokeh and 29 more) are set in the storyboard with `fx`. Auto: none, except where a moment calls for one, such as confetti on an offer.

## Always asked before using
`make-3d` and `make-clip` need a lot of memory and a large download. They are never part of auto. See `HEAVY.md`.

## Always on
Safe zone, sources for claims, complete logo, one theme per video, loudness, no black frames.

## Commands
    node kineforge.mjs choose <brand>/<video>                        asks the questions
    node kineforge.mjs choose <brand>/<video> --type event --length 20 --music off
    node kineforge.mjs plan <brand>/<video>

Order of authority: the person's choice, then a value already in the storyboard, then auto. While the storyboard is still an untouched template, `choose` rebuilds it to match. After that it only changes settings, never your words.

`type`, `length`, `audience`, `message` and `action` guide whoever writes the storyboard. The rest are applied automatically.
