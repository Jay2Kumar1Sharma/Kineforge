# What the user can tune

Everything below can be set by the person or left on **auto**. Choices are saved in `workspace/projects/<brand>/<ad>/brief.json`.

**How to ask.** Offer these as short choices and always include "Auto (decide for me)". Ask at most four at a time, most important first: placement, length, look, theme. Never insist: if the person is unsure or skips one, set it to `auto`, then show what auto chose and why (`node kineforge.mjs plan <brand>/<ad>`). Never overwrite an explicit choice.

| Setting | Choices | What auto does |
|---|---|---|
| `idea`, `audience`, `message` | Free text | Taken from the brand's website and research |
| `placement` | `reels`, `feed`, `launch`, `website` | `reels` |
| `goal` | `signup`, `buy`, `learn`, `remember` | `signup`. Use the brand's own button wording |
| `length` | 6 to 120 seconds | 15, or 60 for a launch |
| `look` | `2d`, `3d` | The brand kit's `look` if set. Otherwise 3D for physical products, launches and websites; 2D for the rest |
| `theme` | `dark`, `light`, `brand`, `bright`, `mixed` | The brand kit's `theme` if set. Otherwise dark for 3D, light for 2D |
| `glass` | `none`, `some`, `all` | Some scenes in 3D, none in 2D |
| `formats` | `9x16`, `4x5`, `1x1`, `16x9` | The native shape for the placement |
| `fps` | `30`, `60` | 30 |
| `music` | `sleek`, `punchy`, `bold`, or a file in `workspace/music/` | `sleek` for dark 3D, otherwise `punchy` |
| `pace` | `calm`, `normal`, `fast` | `normal`, or `fast` with bold music |

Order of authority: the person's choice, then a value already in the storyboard, then auto.

Commands: `node kineforge.mjs choose <brand>/<ad>` asks each question (Enter means auto). `node kineforge.mjs choose <brand>/<ad> --length 30 --theme auto` sets some directly.

Finer control, in `storyboard.json`: scene order and types, wording, beats per scene, `finish`, `tone`, `music.volume`, `music.offset`. In `brand.json`: colours, fonts, weights, corner radius, metal colour, 2D shape, `look` and `theme` defaults.

`length`, `goal`, `audience` and `message` guide whoever writes the storyboard. The other settings are applied automatically at render time.
