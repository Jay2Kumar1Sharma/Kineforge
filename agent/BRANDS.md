# Brand kits

`node kineforge.mjs new-brand <name>` makes `workspace/brands/<name>/` with `brand.json`, `assets/` and `source/`.

## Choose a route
| The brand has | Do this |
|---|---|
| Code project (HTML, React, Remotion, Three.js) | Copy it to `source/`. Read exact colours, fonts, easing and timing. Port a scene into the engine only if a scene type cannot match it |
| Design files (SVG, Figma export, PSD, After Effects) | Copy to `source/`. Export the logo as SVG or PNG and screens as PNG. After Effects motion must be rebuilt |
| Finished videos | `node kineforge.mjs intake <brand> --video file.mp4` gives stills and main colours. Take the look from them, never the claims |
| Website | `node kineforge.mjs intake <brand> --site https://...`. See below |
| Nothing | Propose 2-3 directions (palette, fonts, tone) and let the person pick |

## From a website
`intake --site` opens the page as a visitor would and writes `brand.json`, the logo, `source/website/text.md`, two screenshots and any large photos. Then **you** must:
1. Look at `desktop.png` beside the colours and the logo. The logo must be the complete one.
2. Read the notes it prints, such as a font it had to replace.
3. Write `tone`, set `product` to `physical` if it is one, and add `bannedWords`.
4. Ask the person whether they may use the site's photos.

It reads one page and never signs in. If a site refuses automatic visits, stop and fill the kit in from screenshots. If a finished `brand.json` exists, the result goes to `brand.suggested.json`.

## brand.json
- `colors`: `dark` and `light` are backgrounds, `brand` the main colour, `bright` a lighter energetic partner, `accent` a small highlight. Text must stay readable on each.
- `fonts`: `display`, `body`, `ui`. Free fonts: `npm i @fontsource/<font-name>`. Own fonts: put `<font-name>-<weight>.woff2` in `assets/`, once the licence allows video.
- `weights`, `tracking` (letter spacing in em), `radius` (corners in px), `plate` (optional: `false` leaves out the white disc behind the logo in dark 3D videos, for a logo that has its own background), `world` (optional: one background for every video of this brand, see `OPTIONS.md`. Leave it out for variety).
- `logo`: path in the brand folder. SVG or transparent PNG, taken from the brand.
- `wordmark: true`: the logo is a word, not a symbol. It is always shown complete. If the SVG is made only of circles and M/L/V/H lines with strokes, the 3D ending rebuilds it as solid letters; parts in a second colour land last. Other word logos need a new builder.
- `metal`: colour of the metal parts in 3D. Leave out for gold.
- `cta: "solid"`: plain button instead of a gradient.
- `language`: the usual language on screen. `fonts.partner`: optional Fontsource font for Hindi and other Indian scripts, such as `Baloo 2`. Auto: Anek.
- `hashtags`: added to every post text.
- `source`: where the values came from and when. `bannedWords`: words that block a render.

Then make a test ad and look at the stills before anything else.
