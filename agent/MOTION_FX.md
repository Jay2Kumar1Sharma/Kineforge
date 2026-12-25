# Kineforge Motion effects

Ready-made effects on top of `engine/motion.js`, in `engine/motion-fx.js`. Load it straight after `motion.js`. All of it is our own work.

```js
tl.confetti('#scene', { count: 120 }, 1);              // who, options, when
tl.highlight('.hi', { color: '#ffd400' }, '4b');       // times work as in MOTION.md
```

- **A frame depends only on its time**, as everywhere in Kineforge. The same `seed` always gives the same effect. Change `seed` for another version.
- The first argument is the element that carries the effect. For particles and light it is the box they fill, such as the scene.
- An option or element name that does not exist stops with a sentence that says what to use.
- `Motion.fx.list()` returns every effect with its group, one line about it, its cost and its options.
- Hindi works everywhere. Joined letters stay whole.

## Restraint first

One effect a scene, two at most. An effect should answer "why here?": confetti for a win, a highlight for the one word that matters, a whip for a change of place. Most scenes need none. Never run two particle effects together, and keep loud ones (confetti, glitch, shockwave) to one or two moments in a film.

**Cost** is the extra time to film one 1080 x 1920 frame on a two-core machine without a graphics card. *Light*: usually 0 to 15 ms. *Medium*: about 15 to 35 ms. *Heavy*: `extrude` about 50 ms, `transition` with `zoom` about 90 ms because the whole picture is blurred. Several light effects together add up, and a busy machine makes all of them slower.

## In a storyboard

```json
{ "type": "headline", "beats": 6, "lines": ["We did it,", "*10,000 orders*"], "fx": "confetti" }
{ "type": "headline", "beats": 6, "lines": ["Simply", "*better*"], "fx": [{ "name": "highlight", "at": 1 }, "grain"] }
```

`at` is seconds from the start of the scene, or beats: `"2b"`. Leave it out for a sensible moment. Any option of the effect can be added. The colours come from the brand. Particles turn faint wherever they cross words, and nothing runs on past its scene.

| Use | Names |
|---|---|
| Celebrate | `confetti` `burst` `stars` `hearts` `coins` `sparks` `shockwave` `ribbons` |
| Mark the *highlighted* words | `highlight` `underline` `circle` `strike` `neon` `wave` |
| Atmosphere | `bokeh` `dust` `snow` `rain` `bubbles` `ripple` `lightleak` |
| Behind everything | `blob` `mesh` `grid` |
| Film look | `grain` `vignette` `scanlines` `letterbox` `spotlight` |
| Movement | `push` `handheld` |
| Shock | `glitch` `chroma` |

Neon on a light scene becomes an underline. So does a highlight when no brand colour is readable behind the words.

## Particles

Shared options: `avoid: '.title'` (stay faint over these elements), `behind: true`, `opacity`, `seed`, `z`. Places are `[x, y]` in pixels, `['50%', '40%']`, or an element.

| Write | What you see | Cost | Use it for |
|---|---|---|---|
| `tl.confetti('#s', { from: 'corners' }, 1)` | Paper that flips and flutters. `from`: `corners`, `top`, a place | light | A win, a launch, a sale |
| `tl.sparks('#s', { from: '.btn' }, 1)` | Hot sparks. `flow: true` with `angle`, `spread` for a steady jet | light | A hit, a tool, power |
| `tl.burst('#s', { from: '.badge', radius: 260 }, 1)` | Lines and dots pop out | light | A tick, a tap, a badge |
| `tl.shockwave('#s', { from: '.logo' }, 1)` | Rings race outwards | light | A logo landing on the beat |
| `tl.shower('#s', { shape: 'heart', mode: 'rise' }, 1)` | `shape`: `heart star coin drop petal leaf spark diamond`, an emoji, an SVG path or a list. `mode`: `fountain fall rise burst` | light | Likes, money, seasons |
| `tl.gather('.logo', { colors: ['#f46'] }, 0)` | Particles become the text or picture. `out: true` scatters it | light | One big reveal |
| `tl.dust('#s', {}, 0)` | Specks that hang in the light | light | Calm, premium products |
| `tl.bokeh('#s', {}, 0)` | Soft discs of light | medium | Evening, festive |
| `tl.snow('#s', { wind: 40 }, 0)` | Snow in three depths | light | Winter |
| `tl.rain('#s', { slant: 10 }, 0)` | Rain with splashes | light | Mood, monsoon offers |
| `tl.bubbles('#s', {}, 0)` | Bubbles rise and wobble | light | Drinks, cleaning, children |

## Text

Use them after the fonts have loaded and the text has its final size. An effect that changes letters should not share them with another one that does.

| Write | What you see | Cost | Use it for |
|---|---|---|---|
| `tl.typewriter('.t', { typo: 'Make it relly' }, 0)` | Typing with a cursor. `typo` is typed first, then corrected | light | Chat, search, code |
| `tl.handwrite('.t', {}, 0)` | Written as if by hand. Also draws SVG line art | light | Signatures, warmth |
| `tl.highlight('.hi', { color: '#ffd400' }, 1)` | A marker behind the words | light | The one word that matters |
| `tl.underline('.hi', { double: true }, 1)` | A hand-drawn line | light | The quiet version |
| `tl.encircle('.hi', {}, 1)` | A loose ring | light | A price, a date |
| `tl.strike('.old', { until: 3 }, 1)` | Crossed out | light | Old price, old habit |
| `tl.odometer('.n', { to: 125000, grouping: 'indian', digits: 'hindi' }, 0)` | Rolling digits. Also `from prefix suffix decimals turns` | light | A big number |
| `tl.swap('.w', { every: 1 }, 0)` | "fast\|simple\|yours" in place. `style`: `up flip blur pop` | light | Several promises, one line |
| `tl.flipBoard('.t', {}, 0)` | An airport board | medium | Travel, times, launches |
| `tl.focusPull('.t', {}, 0)` | Blur to sharp, letter by letter | medium | A slow, elegant opening |
| `tl.bounceIn('.t', {}, 0)` | Letters drop and squash | light | Playful brands |
| `tl.wave('.t', { height: 18 }, 0)` | A wave through the letters | light | Short words, music |
| `tl.alongPath('.t', { path: '#road', from: '-40%', to: 0 }, 0)` | One line of text slides along a curve | light | Around a shape |
| `tl.fillMove('.t', { colors: ['#f46', '#fb0'] }, 0)` | A moving gradient, or `image`, inside the letters | light | Large, heavy type |
| `tl.neon('.t', { color: '#ff3fa4' }, 0)` | A tube flickers on | light | Dark scenes only |
| `tl.liquid('.t', {}, 0)` | Ripples, then settles. `out: true` dissolves it | light | Water, dreams |
| `tl.glitch('.t', { strength: 1 }, 1)` | Split colours and jumping slices | medium | Under half a second |
| `tl.extrude('.t', { depth: .32 }, 0)` | Solid 3D letters swing in | heavy | One or two words |

## Reveals and transitions

| Write | What you see | Cost | Use it for |
|---|---|---|---|
| `tl.reveal('.photo', { kind: 'tear' }, 1)` | Opens an element. `out: true` closes it | light | Photos, cards, scenes |
| `tl.transition('.next', { from: '.now', kind: 'whip' }, 3)` | One scene becomes the next. `at` is the middle point | heavy | Between scenes |

Kinds: `circle` and `shape` (`shape: 'heart'`) grow from a place, `blinds`, `wipe`, `tiles`, `pixels`, `liquid`, `tear`, `clock`, `brush`, `curl`. Transitions add `zoom`, `whip` and `push`. `angle` turns the direction, `count` sets how many slats, tiles or strokes. Choose one kind for a film and keep to it.

## Camera and stage

| Write | What you see | Cost | Use it for |
|---|---|---|---|
| `tl.camera('#world', { shots: [{ to: '.a', zoom: 1.8 }, { to: '.b', dip: .2 }] }, 0)` | Glides from one element to the next. `dip` pulls back on the way, `layers: { '.far': .4 }` adds depth | light | A long page or map |
| `tl.handheld('#world', { amount: .6 }, 0)` | Unsteady, alive | medium | Real footage, urgency |
| `tl.parallax('.layer', { y: -120, depth: [.2, .6, 1] }, 0)` | Layers slide at different speeds | light | Depth in a still scene |
| `tl.spotlight('#s', { to: ['.a', '.b'] }, 1)` | A round light, the rest dark | light | Guiding the eye |
| `tl.focus('#s', { on: '.row3' }, 1)` | One element stays bright | light | Lists, screenshots |
| `tl.vignette('#s', {}, 0)` | Darker corners | light | Photos and video |
| `tl.lightLeak('#s', { side: 'left' }, 1)` | Warm light from the edge | medium | Memories, travel |
| `tl.grain('#s', { opacity: .1 }, 0)` | Film grain | medium | A film look |
| `tl.scanLines('#s', {}, 0)` | An old screen | light | Retro |
| `tl.letterbox('#s', { size: 150 }, 0)` | Black bars in and out | light | A trailer moment |
| `tl.grade('.photo', { to: 'mono' }, 1)` | Colour mood: `normal warm cold mono faded night punch` | medium | Before and after |
| `tl.chroma('.photo', { amount: 10 }, 1)` | Colours pull apart, then close | medium | A bass hit |

Make the camera's world larger than the frame, or its edge shows. The camera, handheld and parallax add to the other moves of an element, so they can be combined.

## Shapes

| Write | What you see | Cost | Use it for |
|---|---|---|---|
| `tl.blobs('#s', { behind: true }, 0)` | Drops that melt together. `area: [x, y, w, h]` | light | Bold backgrounds |
| `tl.blob('#s', { from: '.cup' }, 0)` | One soft, changing shape | light | Behind a product |
| `tl.mesh('#s', { colors: ['#52e', '#e49'] }, 0)` | A living gradient | light | Any plain background |
| `tl.gridLines('#s', { floor: true }, 0)` | A grid draws itself, flat or to the horizon | light | Technology |
| `tl.ripples('#s', { from: '.pin' }, 0)` | Rings keep spreading | light | A place, a signal |
| `tl.orbit('.icon', { center: '.logo', radius: 300 }, 0)` | Items circle a point | light | Integrations, features |
| `tl.connect('#s', { links: [['#a', '#b']] }, 1)` | Lines that follow moving elements | light | How it works |
| `tl.arrow('#s', { from: '.note', to: '.btn' }, 1)` | A hand-drawn arrow | light | "This one" |
| `tl.ring('.score', { to: .72 }, 1)` | A progress ring around an element | light | A share, a score |
| `tl.bars('.wave', { levels: [.2, .8, .5], rate: 30 }, 0)` | Sound bars. `style`: `mirror bars round` | light | Voice, music |
| `tl.follow('.dot', { path: [[0, 0], [300, 200]] }, 0)` | A chain. Without `path` the others follow the first one | light | Playful movement |
| `tl.ribbon('#s', { follow: '.ball' }, 0)` | A tail of light behind a moving element, or along a `path` | light | Speed, flow |

## The ten most used, in depth

They all work with two or more lines, with right-aligned and centred text, with Hindi, on many elements, and inside a timeline that is added with `speed`, `retime` or `reverse`.

| Effect | More options |
|---|---|
| `typewriter` | `erase: .8` deletes the text again after that long. `out: true` only deletes, also half way through typing. `stagger: 'after'` types one element after another. `shape`: `bar block line`, `color`, `hold`, `speed` (keys a second) or `duration` |
| `handwrite` | `out: true` takes the text back, from wherever the pen is. Several elements are written one after another, or with a `stagger` |
| `alongPath` | Without `from` the text slides in from before the path. A second call goes on from where the text is, also half way. `align`: `start center end`, `fit: true` shrinks long text to the path, `offset` lifts it off the line, `stagger` for the letters |
| `glitch` | `show: 'in'` or `'out'` makes the element appear or vanish. `colors: ['#f0f', '#0ff']` for your own ghosts. `bursts: 3, every: 1.2`, `stagger`, `steady`, `slices` |
| `camera` | `to: ['.a', '.b']` frames both, `zoom: 'fit'` fills the frame with `margin` around, `home: true` returns. A new camera move may start before the last one ends. `bounds` (on) never shows the edge of a world that is larger than the frame |
| `confetti` | `from: ['.a', '.b']` for several places. `shapes: ['heart', '🎉']`, `flow: true` keeps it coming, `wind`, `gravity`, `power`, `size`, `colors` |
| `swap` | `style`: `up down flip blur pop letters`. `every: [1, .5, 2]`, `colors`, `loop: 3`, `out: true` clears the last word. `fixed: true` keeps the width, so the text around does not move |
| `odometer` | `values: [0, 980, 125000], every: 1.4` rolls through several numbers, up or down, also below zero. `delay` between elements, `color` |
| `highlight` | `style`: `marker half box`. `ink: '#111'` changes each letter's colour as the pen passes. `until: 4` takes it away, `leave: 'back'` in reverse. `stagger: 0` marks all lines together. The same for `underline`, `strike` and `encircle` |
| `reveal` (masks) | `soft: 200` gives `circle`, `wipe` and `clock` a soft edge. `open: .6` stops half way. A second call goes on from there, also with `out: true`. `stagger` with `order: 'center'`. Your own outline: `kind: 'shape', shape: 'M0 0...'` |

Write calls for the same element in the order they happen.

## Good to know

- `duration` of the atmosphere, light and background effects has no end unless you set one. Set it when the film has several scenes, so they are not drawn where nobody sees them.
- `glitch`, `liquid` and `chroma` need the element's `filter`, `reveal` needs its `clipPath`. If a move already uses it, put a box around the element and give the effect to the box.
- `gather` reads pictures that have loaded and come from the same place as the page.
- An `<img>` cannot carry a layer. Put it in a box.
- Canvas drawings are not copied when an element is cloned.
- Test: `node tests/motion-fx.mjs`, or only some: `node tests/motion-fx.mjs swap,reveal`.

### More control

| Effect | Options |
|---|---|
| Wave | `axis`, `phase` in degrees, and `attack` and `release` in seconds. |
| BounceIn | Entry `direction`, `spin`, `squash` and `rebound`. |
| Neon | Flicker `rate` and ending `state: 'on'` or `'off'`. |
| Liquid | Frequency and drift pairs, `octaves`, and two displacement `channels` such as `'BR'`. |
| Extrude | Perspective as a font-size multiplier, depth `shading` and `appear` time. |
| FlipBoard | Up or down `direction`, cell `gap` in em and `perspective` in pixels. |
| Parallax | Starting `from: [x,y,z]`, destination `z`, numeric or per-layer `depth`, and `yoyo`. |
| Vignette | Percentage `center` and `radii` pairs, and edge `softness`. |
| ScanLines | Line `angle`, `thickness`, `ink`, signed band `speed` and `bandHeight`. |
| Orbit | Start angle, an angular `spread`, and an elliptical `radius: [x,y]`. |
| Ring | Cap style, start angle, clockwise or counterclockwise direction, and circle or ellipse. |
