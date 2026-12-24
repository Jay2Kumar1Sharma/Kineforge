# Storyboard format

`workspace/projects/<brand>/<ad>/storyboard.json`. See `examples/projects/nimbrel/all-scenes/storyboard.json` for an example of every scene type (Nimbrel is a made-up demo brand).

## Top level
| Field | Meaning |
|---|---|
| `title`, `goal` | For people, not shown |
| `brand` | Folder name in `brands/` |
| `look` | `"2d"` or `"3d"`. Same scenes either way |
| `theme` | Optional. `"dark"`, `"light"`, `"brand"` or `"bright"` keeps one constant background and accent set for the whole film, and overrides every scene's `tone` |
| `formats` | Any of `9x16`, `4x5`, `1x1`, `16x9`. Layout adapts |
| `fps` | 30, or 60 for smoother motion and twice the render time |
| `bpm` | 90-140. One beat = 60 / bpm seconds |
| `music` | `{"style":"sleek"}`, `punchy` or `bold`. Own track: `{"file":"song.mp3","offset":0,"volume":0.8}` from `workspace/music/`; set `bpm` to match it |
| `claims` | `[{"text","source"}]` for every fact or number shown |
| `placement` | Optional. `"any"` silences the length advice |
| `scenes` | In order |

## Every scene
`id` (lower-case, unique), `type`, `beats`, `tone` (`dark`, `light`, `brand`, `bright`) and usually `lines`.

- `lines`: headline, one string per line, up to about 18 characters. `*Stars*` highlight a phrase: `"*without the wait.*"`. A highlight must start and end on the same line.
- `enter` (2D only, optional): `wipe`, `iris`, `push` or `grow`.
- `finish: "glass"` (3D only, optional): liquid glass for that scene. Panels and objects bend what is behind them. Use it in some scenes, not all, or it loses its effect. Best with `orbit`, `approve`, `layers` and `logo`
- `energy: "low"` (optional): music drops back for that scene.

## Scene types
| Type | Beats | Extra fields | Use for |
|---|---|---|---|
| `chat` | 6 | `window`, `message`, `reply`, `dots` (optional number) | Product working, as an opener |
| `app` | 10-12 | `window`, `heading`, `chips` (3-4), `message`, `stages` (4 short words) | The interface flies in, the camera moves in, a brief is typed and sent. The strongest opener |
| `feed` | 13 with 4 stages | `heading`, `cards` (2: `score` out of 5, `title`, `meta`, `flag`), `button`, `done`, `stages`, `tag` | A phone flies in with a scored list. The first item is tapped, runs its stages, then shows `done`. Jobs, products, leads, listings |
| `headline` | 3-4 | `sub` (optional) | One bold statement |
| `steps` | 6-8 | `items`: 3-6 short labels | How it works. Needs at least items x 0.6 + 3 beats |
| `steps` with `style: "carousel"` | items x 1.5 + 2 | Same `items` | 3D only: large cards turning to the front one by one. In 2D it is a normal list |
| `orbit` | 7-9 | `items`: 5-6 short names | Channels, integrations or features around the logo |
| `layers` | 7 | `items`: exactly 3 short words | Several things becoming one view |
| `chart` | 9 | `bars` [[label, number]], up to 4, largest first; `prefix`, `suffix`, `ask` (a question), `note` | Real data. Say in `note` if it is a sample |
| `big3d` | 6 | `text` (1-4 characters), `sub` | A number or word as a solid 3D object |
| `counter` | 5 | `to`, `unit`, `lead`, optional `from`, `prefix`, `suffix` | One number. Long numbers shrink to fit |
| `approve` | 5-6 | `card`: `title`, `tag`, `rows` [[label, value]], `button`, `before`, `after`; optional `note` for a condition | A decision or control. The click lands on beat 3 |
| `doc` | 10 | `heading`, `rows` [[mark, text]] where mark is `" "` kept, `"-"` removed or `"+"` added, `note`, `tag`, optional `sub` | A document being rewritten line by line |
| `compare` | 6-8 | `left`, `right`: `label`, `value`, `items` | Before and after |
| `shot` | 6 | `image` (file in the ad or brand folder), `focus` [x, y, width] as 0-1 fractions, `callout` | A real screenshot with a zoom |
| `logo` | 5-6 | `tagline`, `cta`, optional `url`, `fine` (small print) | Ending. Put price, trial and other conditions in `fine` and hold it long enough to read |

In 3D, `steps` become flying tiles, `counter` a gold dial, `approve` a switch, `chart` solid bars, `layers` floating slabs, `logo` a ringed mark (with liquid drops when `finish` is `glass`). `app`, `chat` and the other types get ribbons and a ring.

Example of every type: `examples/projects/nimbrel/all-scenes`.

## Output rule for models
Return valid JSON only. No comments, no trailing commas. Use only the fields above.
