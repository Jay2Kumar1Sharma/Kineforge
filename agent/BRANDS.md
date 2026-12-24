# Brand kits

`node kineforge.mjs new-brand <name>` makes `workspace/brands/<name>/` with `brand.json`, `assets/` and `source/`.

## Choose a route
| The brand has | Do this |
|---|---|
| Code project (HTML, React, Remotion, Three.js) | Copy it to `source/`. Read exact colours, fonts, easing and timing. Port a scene into the engine only if a scene type cannot match it |
| Design files (SVG, Figma export, PSD, After Effects) | Copy to `source/`. Export the logo as SVG or PNG and screens as PNG. After Effects motion must be rebuilt |
| Finished videos | `node kineforge.mjs intake <brand> --video file.mp4` gives stills and main colours. Take the look from them, never the claims |
| Website only | `node kineforge.mjs intake <brand> --site https://...`, or read the page's CSS in a browser |
| Nothing | Propose 2-3 directions (palette, fonts, tone) and let the person pick |

## brand.json
- `colors`: `dark` and `light` are backgrounds, `brand` the main colour, `bright` a lighter energetic partner, `accent` a small highlight. Text must stay readable on each.
- `fonts`: `display`, `body`, `ui`. Free fonts: `npm i @fontsource/<font-name>`. Own fonts: put `<font-name>-<weight>.woff2` in `assets/`, once the licence allows video.
- `weights`, `tracking` (letter spacing in em), `radius` (corners in px), `shape` (`petal` or `circle`, the 2D background shape).
- `logo`: path in the brand folder. SVG or transparent PNG, taken from the brand.
- `wordmark: true`: the logo is a word, not a symbol. It is always shown complete. If the SVG is made only of circles and M/L/V/H lines with strokes, the 3D ending rebuilds it as solid letters; parts in a second colour land last. Other word logos need a new builder.
- `metal`: colour of the metal parts in 3D. Leave out for gold.
- `cta: "solid"`: plain button instead of a gradient.
- `source`: where the values came from and when. `bannedWords`: words that block a render.

Then make a test ad and look at the stills before anything else.
