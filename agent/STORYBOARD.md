# Storyboard format

`workspace/projects/<brand>/<video>/storyboard.json`. See `examples/projects/nimbrel/all-scenes/storyboard.json` for an example of every scene type (Nimbrel is a made-up demo brand).

## Top level
| Field | Meaning |
|---|---|
| `title` | For people, not shown |
| `type` | What the video is for. See `OPTIONS.md` |
| `brand` | Folder name in `workspace/brands/` |
| `look` | `"2d"` or `"3d"`. Same scenes either way |
| `theme` | Optional. `"dark"`, `"light"`, `"brand"` or `"bright"` keeps one constant background and accent set for the whole film, and overrides every scene's `tone` |
| `style` | The look worked out from the research: objects, surface, movement and why. See `STYLE.md`. Left out, the program picks a background that differs from your recent videos |
| `logo` | Optional. `false` leaves the logo out everywhere and shows only the name. A brand kit without a `logo` does the same |
| `formats` | `["9x16"]`. Reels only for now |
| `fps` | 30, or 60 for smoother motion and twice the render time |
| `bpm` | 90-140. One beat = 60 / bpm seconds |
| `music` | `{"style":"sleek"}`, `punchy`, `bold` or `off`. Optional `"level"`: `low`, `normal`, `high`. Own track: `{"file":"song.mp3","offset":0,"volume":0.8}` from `workspace/music/`; set `bpm` to match it |
| `claims` | `[{"text","source"}]` for every fact or number shown |
| `openings` | Optional. Other first scenes to try. See below |
| `effects` | Optional. `off`, `low`, `normal`, `high` |
| `language` | Optional. `english`, `hindi`, `hinglish` or another. Write every on-screen word in it |
| `cover` | Optional. Which moment becomes the cover picture: a scene `id`, or a time in seconds. Auto: the first scene with a headline |
| `post` | Optional. `{"caption","hashtags":[3 to 5],"alt"}` for posting. Left out, it is written from the words in the video |
| `voice` | Optional. The person's own recording with captions. See `VOICE.md` |
| `loop` | Optional. `true` makes the end flow into the first frame, so replays look seamless. It covers the last half second, so hold the ending a little longer. Works best when all beats add up to a multiple of 4 |
| `scenes` | In order |

## Every scene
`id` (lower-case, unique), `type`, `beats`, `tone` (`dark`, `light`, `brand`, `bright`) and usually `lines`.

- `lines`: headline, one string per line, up to about 18 characters. `*Stars*` highlight a phrase: `"*without the wait.*"`. A highlight must start and end on the same line.
- `enter` (2D only, optional): `wipe`, `iris`, `push` or `grow`.
- `finish: "glass"` (3D only, optional): liquid glass for that scene. Panels and objects bend what is behind them. Use it in some scenes, not all, or it loses its effect. Best with `orbit`, `approve`, `layers` and `logo`
- `fx` (optional): one effect, such as `"confetti"`, `"highlight"`, `"glitch"`, `"bokeh"` or `"grain"`, or `{"name":"confetti","at":"3b"}`, or a list. Names and advice: `MOTION_FX.md`, under "In a storyboard". Most scenes need none. Loud ones (confetti, glitch, shockwave) once or twice in a video.
- `accent: true` (optional): the words pulse gently on the beat. Use it on one scene, not all.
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
| `details` | 7-9 | `rows` [[label, value]], 2-4 short ones, optional `day` and `month` (a calendar tile), `note` | Event date, time, place and price. Job facts. Opening hours. Hold the date long enough to read |
| `quote` | 9-10 | `quote` (under 150 characters), `who`, `role`, optional `image` (a photo the person supplied) | A real customer's words. It must also be in `claims` with a source. Never invent one |
| `doc` | 10 | `heading`, `rows` [[mark, text]] where mark is `" "` kept, `"-"` removed or `"+"` added, `note`, `tag`, optional `sub` | A document being rewritten line by line |
| `compare` | 6-8 | `left`, `right`: `label`, `value`, `items` | Before and after |
| `shot` | 6 | `image` (file in the video or brand folder), `focus` [x, y, width] as 0-1 fractions, `callout` | A real screenshot with a zoom |
| `media` | 4-7 | `file` (photo or clip), optional `from` (start, in seconds), `focus` [x, y] as 0-1 (the part to keep in view), `move` (`in`, `out`, `left`, `right`, `none`), `fit: "card"`, `place` (`bottom`, `middle`, `top`), `sound` (`true`, `"low"`, `"high"`), `sub`, `credit` | A real photo or footage, filling the frame. With `sound`, the music steps back while the clip plays |
| `gallery` | 6-8 | `items`: 2-5 photos, each a file name or `{"file","label"}` | Photos landing in a pile |
| `model` | 6-8 | `file` (a `.glb`), optional `items` (2-3 short facts), `size` (1 is normal), `angle` in degrees, `turns` | 3D look only. The real product turning in the light |
| `kinetic` | 1 beat or more a phrase, plus 1 | `phrases`: 3-6, one to three words each, optional `style` (`mix`, `punch`, `left`, `right`, `drop`, `flip`, or `stack` to keep them all on screen). No `lines` | The words are the picture. Strong opener or change of pace |
| `logo` | 5-6 | `tagline`, `cta`, optional `url`, `fine` (small print) | Ending. Put price, trial and other conditions in `fine` and hold it long enough to read |

**Twelve more types** are in `SCENES_MORE.md`: `offer`, `countdown`, `people`, `messages`, `notify`, `timeline`, `faq`, `race`, `map`, `slider`, `code`, `review`.

In 3D, `steps` become flying tiles, `counter` a dial, `approve` a switch, `chart` solid bars, `layers` floating slabs, `logo` a ringed mark (with liquid drops when `finish` is `glass`). `app`, `chat` and the other types get the background objects of the video's style.

Examples: `nimbrel/all-scenes`, `kettlo/new-scenes`, `kettlo/more-scenes` and `kettlo/effects` in `examples/projects/`.

## Photos, clips and 3D models
Put them in `workspace/projects/<brand>/<video>/media/` and use the file name. The brand's folder and its `assets/` also work. Originals are never changed.

- Photos: JPG, PNG, WebP. Save iPhone HEIC photos as JPG first. At least 1080 px wide.
- Clips: MP4, MOV or WebM. Trimmed, turned upright and cropped to fill the frame automatically, so set `focus` if the subject is off-centre. A clip shorter than its scene holds its last frame.
- 3D: one `.glb` file with everything inside. Do not use Draco compression.
- Use only material the person owns or is allowed to use. Put a required credit in `credit`.
- Look at each photo or clip yourself before writing words over it, and keep words off faces and the product.

## Hindi and other Indian languages
Write normally: `"lines": ["थकान?", "*एक कप काफी है।*"]`. Hindi, Marathi and Nepali work as installed, and mix freely with English and ₹. For Bengali, Gujarati, Gurmukhi, Kannada, Malayalam, Odia, Tamil and Telugu, the first build names one free font to install. Arabic, Urdu, Chinese, Japanese, Korean and Thai are not supported yet. Have a native speaker read the words before publishing.

## Several openings from one storyboard
The first seconds decide who stays, so it is worth testing 3 to 5. Keep the main one as the first scene and list the others:

    "openings": [
      { "name": "question", "scene": { "type": "headline", "beats": 5, "lines": ["Where did", "*your pay go?*"] } },
      { "name": "number", "scene": { "type": "big3d", "beats": 6, "text": "0", "lines": ["spreadsheets."] } }
    ]

`stills <video> --openings` shows them, `final <video> --openings` makes one video for each, and `--opening question` makes just that one. Change only the opening, so the result tells you which one worked. Each opening is a full render, so allow the time.

One storyboard for many people, products or cities: `BATCH.md`.

## Small print
Put conditions in the last scene's `fine`. That scene then ends above 1152 px, because apps cover the bottom 40% of a video that carries conditions.

## Output rule for models
Return valid JSON only. No comments, no trailing commas. Use only the fields above.
