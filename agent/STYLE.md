# Style: from research, new for each video

Two videos about different things must not look alike. Work the style out from what you learned, before writing scenes. The built-in backgrounds are a fallback, not a menu to repeat.

## Work it out
1. **The subject.** What real things, materials, places and movements belong to it? A bakery: loaves, flour, warmth, slow rising. A payments app: coins, slips, quick taps.
2. **The audience.** What do they already watch and trust? Calm or loud, dense or roomy?
3. **Similar videos.** Look at 3 to 5 from the same field, with links. Note what they share, then choose something else that still fits. Never copy one.
4. **The brand.** Its colours, fonts, logo and wording stay fixed. Read its earlier videos: `node kineforge.mjs plan` shows what was used.
5. **Find the idea.** One visual idea that says what this video says, without words. See below. Then choose pieces, surface and movement to serve it, and write one sentence for "why" that names the finding. "Looks modern" is not a reason.

Save the findings with links in `research.md` under `## Style`.

## Find the idea
Objects floating behind a headline are decoration, not an idea. Ask: *what does this thing do for people, and what in the real world moves like that?*

| The video says | An idea |
|---|---|
| Savings add up | A pile of coins that grows with every scene |
| One small habit changes the rest | The first domino falls |
| Steady, fair, always in balance | A cradle ticking on the beat |
| A team that turns up every day | A row of pieces marching across |
| Fresh, seasonal, just opened | Petals opening from below |
| Everything around one place | Small things circling a large one |
| Made here, with skill and heat | Sparks flying at every hammer strike |

**Test it: swap in a competitor's logo. If the video still fits, the idea is generic. Think again.** Write down three ideas and drop the first, which is usually the one everybody has. Let the idea develop: the last scene should show something the first did not. Use the headline, the scene types and the `fx` for the same idea too, not only the background.

## Write it in the storyboard
```json
"style": {
  "idea": "Stones turn slowly, like the mill",
  "objects": ["stone"],
  "arrange": "orbit",
  "finish": "matte",
  "travel": "slide",
  "amount": "few",
  "words": "soft",
  "enters": ["iris", "grow"],
  "why": "Customers praise the slow stone-milling, and rival bakeries all use glossy close-ups",
  "source": "https://example.com/reviews"
}
```

| Field | Choices |
|---|---|
| `objects` | 1 to 5 of `ball` `cube` `slab` `gem` `stone` `cone` `tube` `capsule` `arch` `coin` `hoop` `star` `heart` `leaf` `bolt` `drop`. Pick what the subject suggests |
| `idea` | The idea in one sentence, for people. Not shown |
| `arrange` | What the pieces do, on the beat: `march` (a hopping row), `stack` (a pyramid, taller in each scene), `cradle` (swinging balls), `domino` (a falling row), `helix` (two winding strands), `wall` (a grid with a wave through it), `orbit` (small around large), `bloom` (petals opening), `scatter` (drifting, the plainest) |
| `backdrop` | `none`, `aurora`, `beams`, `horizon`, `grid`, `spot`. Alone, or together with objects |
| `world` | Instead of `objects`, a ready-made background: `ribbons` `spheres` `blocks` `crystals` `embers` `stones` `sheets` `shapes` `columns` `dots` `clean` |
| `finish` (3D) | `glossy`, `matte`, `metal`, `glass`. Glass is the slowest to make |
| `travel` (3D) | How the camera moves on: `dive` forward, `slide` sideways, `rise` upward |
| `amount` (3D) | `few`, `some`, `many` |
| `words` | How headlines arrive: `rise`, `drop`, `soft`, `pop`, `slide`, `swing` |
| `enters` (2D) | Scene changes, used in turn: `wipe`, `iris`, `push`, `grow` |
| `why`, `source` | The finding behind it, and its link |

The research also decides these, in their own fields: `look`, `theme`, `bpm`, `music`, the scene types and their order, and `fx`. A person's own choice always wins.

## Objects, light, both, or nothing
Decide this before anything else. Do not add objects because the space looks empty.

| Choose | When | How |
|---|---|---|
| **Nothing** | The words, the product or the footage are strong; serious or premium subjects | `"world": "clean", "backdrop": "none"` |
| **Light only** | Software, launches, most explainers. The safest good-looking choice | `"world": "clean"` with a `backdrop` |
| **An idea in objects** | The subject has a clear picture of its own | `objects` with `arrange` |
| **Both** | The idea needs a place to happen, such as sparks over a glowing horizon | a quiet `backdrop` with one idea. Never two loud things |

Backdrops: `aurora` (soft drifting colour), `beams` (light from above), `horizon` (a glowing edge that rises through the video), `grid` (squares lighting up), `spot` (a soft stage light), `none`. In 3D they carry a faint, still grain. Never let grain change from frame to frame: it made a 35 s file 187 MB.

What research says: in 2,520 viewings of 42 public-service films, short and simple scenes held attention and visual complexity weakened it (https://researchportal.bath.ac.uk/en/publications/the-dynamic-effects-of-visual-complexity-and-scene-cuts-on-viewer/). With product pictures, busy backgrounds took the eye to the background, and moderate ones helped people take in the product (https://ideas.repec.org/a/eee/jbrese/v111y2020icp270-280.html). Trend articles for 2026, which are opinion, favour grain, soft light and blurred colour over polished 3D shapes.

Show two or three different directions as stills when the person has not said what they like.

## The subject comes first
Words, products, photos and the logo are the video. What floats behind them only sets the mood. The program already dims it, keeps it below the words and limits how much there is. Do not work against that: if a still makes you look at the background first, use `few`, or `clean`.

## Keep it whole
One style for the whole video: same objects, surface, theme and movement in every scene. Difference belongs between videos, not inside one. If the subject needs quiet, use `clean`.

## Left out
Without `style`, the program picks a background that suits the type and differs from the last five videos, and varies the movement by the video's name. It is kept in `look.json`, so the same video looks the same when made again. `check` warns that the style did not come from research.
