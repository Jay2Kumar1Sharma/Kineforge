# Kineforge Motion

The animation engine in `engine/motion.js`. It was written from scratch for filming. It contains no code from any other library.

One rule explains the whole design: **a frame depends only on its time.** Ask for 4.2 seconds and you get the same picture whether you came from 4.1, from 9, or straight from nothing. So there are no "when it finishes, do this" callbacks. Write down what happens and when.

```js
const tl = Motion.timeline();
tl.fromTo('.title', { y: 80, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .6, ease: 'expo.out' }, .3);
tl.to('.title', { scale: 1.1, duration: .4, ease: 'spring(.3)' }, 2);
tl.set({}, {}, 5);          // the film is 5 seconds long
```

## Moves

| Write | Meaning |
|---|---|
| `tl.fromTo('.a', { x: -200 }, { x: 0 }, 1)` | From one state to another, starting at 1 s. The first state shows from the start of the film |
| `tl.to('.a', { x: 50 }, 2)` | From wherever it is at that moment. Safe in the middle of another move |
| `tl.from('.a', { opacity: 0 }, 0)` | From this state to the way the page draws it |
| `tl.set('.a', { zIndex: 3 }, 1)` | At once |

The first argument can be a selector, an element, a list, or a list of lists (each inner list moves as one).

**What can move:** `x y z xPercent yPercent rotation rotationX rotationY skewX skewY scale scaleX scaleY transformPerspective`, `opacity`, `autoAlpha` (opacity that also hides at 0), any CSS property (`backgroundColor`, `clipPath`, `filter`, `boxShadow`, `width`...), CSS variables (`'--glow'`), SVG and HTML attributes (`attr: { r: 20, viewBox: '0 0 50 50' }`), `scrollTop`, `scrollLeft`, and the numbers of a plain object. `shiftX shiftY` are a second x and y, added on top. Colours can be written in any way CSS allows, also inside gradients and shadows. A rotated or scaled element keeps its CSS transform when you move it, 3D and the separate CSS `rotate` and `scale` included.

**From and to need not be written the same way.** `width: 'auto'` to `200`, `10%` to `calc(50% - 1em)`, one shadow to three, two gradient stops to five, `polygon(...)` to `circle(...)`, `10px 20px` corners to `50%`: all of these blend. Two pictures that have nothing in common, such as a photo and a gradient, fade from one to the other.

**Values:** `100`, `'50%'`, `'10vw'`, `'2em'`, `'calc(50% - 1rem)'`, `'.5turn'`, `'+=40'` (from where it is), or `(i, el, list) => i * 20`. More ways to say a value:

| Write | Meaning |
|---|---|
| `x: [0, 100, 50]` | Several places, evenly spaced in time. `null` first means "from where it is". `between: 'sine.inOut'` is the curve of each step |
| `x: '+=40'`, `width: '*=2'` | Added to, or times, what it is now |
| `rotation: '10 short'` | Turns the nearer way. Also `'10 cw'` and `'10 ccw'` |
| `x: 'random(-50,50)'` | A random number, the same in every render. `'random(0,100,25)'` in steps, `'random([red,blue])'` from a list. `seed: 3` gives another set |
| `{ x: 300, snap: { x: 10 } }` | Only steps of 10. Also a list, or `{ values: [0, 90], radius: 5 }` |
| `{ x: 900, modify: { x: v => v % 100 } }` | Your own last word on the value. The function may use nothing but the value |
| `{ x: 9, y: 9, eases: { y: 'bounce.out' } }` | Another curve for one property |
| `{ backgroundColor: 'blue', colors: 'oklch' }` | Another way to blend colours: `srgb`, `linear`, `hsl`, `oklch`, and `'oklch longer'` for the long way round the colour wheel |
| `{ text: 'नई बात' }` | New words replace the old ones letter by letter. `{ text: { to: '...', by: 'words' } }` for whole words. Hindi letters are never broken |
| `{ text: { to: 'New', mode: 'erase' } }` | Takes the old words back first, then types. `mode: 'type'` types into an empty place. Also `from: 'end'`, `cursor: '|'`, `same: true` (leaves what does not change) and `speed: 20` (letters a second, instead of `duration`) |
| `{ text: { to: 'A <b>bold</b> word', html: true } }` | Keeps the tags |
| `{ rotation: 90, svgOrigin: '100 50' }` | An SVG element turns round this point of the drawing |

**Start times:** `1.5`, `'4b'` (beat 4), a label, `'label+=0.5'`, `'<'` (with the move before), `'>'` (after it), `'<+=0.2'`, `'+=1'` (after everything so far). Percentages: `'<25%'` is a quarter into the move before, `'>-10%'` a tenth before its end, `'drop+=50%'` is half the length of the *new* move after the label. Offsets can be added up: `'drop+=1b-=.1'`. Leave it out to start after everything so far.

### Options

| Option | Example |
|---|---|
| Length, wait | `{ x: 9, duration: .5, delay: .1 }` or in beats: `duration: '2b'` |
| Speed curve | `{ x: 9, ease: 'back.out(1.6)' }` |
| One after another | `{ y: 0, stagger: .07 }` |
| ...in another order | `{ y: 0, stagger: { each: .05, from: 'center' } }` (`start end center edges random` or a number; `amount` sets the total) |
| ...across a grid | `{ scale: 1, stagger: { each: .05, grid: 'auto', from: 'center' } }`. `grid: [3, 4]` is rows and columns, `axis: 'x'` counts one way only, `from: [1, 0]` is a corner |
| ...with your own delays | `stagger: [0, .3, .4]` or `stagger: (i, el, n) => i * i * .02` |
| Again | `{ y: 9, repeat: 3, yoyo: true, repeatDelay: .1 }` (`repeat: -1` never stops) |
| Several steps | `{ keyframes: [{ x: 50, duration: .3 }, { x: 0, duration: .5 }] }`, `{ keyframes: { x: [0, 100, 50], opacity: [0, 1, 1], ease: 'none' }, duration: 2 }`, or `{ keyframes: { '0%': { x: 0 }, '30%': { x: 90, ease: 'expo.out' }, '100%': { x: 50 } }, duration: 2 }` |
| New values each time | `{ x: 'random(-50,50)', repeat: 9, refresh: true }`. Every round rolls again, and `'+=20'` goes on from where the last round ended. A function gets the round as its fourth value |
| Another curve on the way back | `{ y: 9, repeat: 1, yoyo: 'bounce.out' }` |
| A repeat inside the stagger | `stagger: { each: .1, repeat: 2, yoyo: true }` repeats each item. A `repeat` next to it repeats the whole group |
| A length for one property | `{ x: 300, opacity: 0, duration: 1, times: { opacity: .2, x: [.1, .9] } }`: a length, or a wait and a length |
| Two moves of one property | The later one takes over. `overwrite: 'all'` stops everything else the element was doing. `overwrite: 'none'` lets the longer, earlier move go on afterwards |
| Motion blur | `{ x: 900, blur: true }`, or a strength: `blur: 2`. `blur: { move: 1, spin: 1 }` also blurs turning, by softening the whole element |
| Curved way | `{ x: 300, y: 100, arc: 80 }` bows out by 80 px. Use minus for the other side |
| Follow a line on the page | `{ along: { path: '#road', turn: true } }`: the centre of the element stays on it, and `turn` points it forward (`turn: 90` adds degrees) |
| Follow points | `{ along: [[0, 0], [200, -80], [400, 0]] }`: x and y themselves. `{ path: [...], straight: true }` for corners, `from: .2, to: .8` for part of the way (a closed line goes round again past 1), `relative: true` to start from where the element is now. `curve: 0` to `2` is how round, `closed: true` comes back, `handles: true` if the list has its own handles |
| Which part of the element follows | `{ along: { path: '#road', origin: [0, 1], offset: [0, -10] } }`: its bottom left corner, 10 px higher. `align: '#map'` reads a list of points in the coordinates of that element. `radians: true` for the angle of a plain object |
| Draw a line | `tl.fromTo('path', { draw: 0 }, { draw: 1 }, 0)` for path, circle, line, polyline, polygon, rect. `draw: '20% 60%'` or `'50px 200px'` shows only that part. A dashed line keeps its dashes. `Motion.toParts('path')` makes one `<path>` for each line of a drawing, to draw them one after another |
| Change one shape into another | `tl.to('#blob', { morph: '#star' }, 1)` or `morph: 'M0 0L...'`. The numbers of points need not match. The moving one must be a `<path>`: `Motion.toPath('circle')` makes one of any shape, with the same look |
| ...that turns or grows on the way | `morph: { to: '#star', turn: true }`: turns and grows as a body instead of shrinking in the middle. `start: .25` picks the point of the target where the first point lands. `to: ['#a', '#b']` goes through several shapes |
| ...with parts matched by you | Holes go to holes, long parts to long parts. `match: 'place'` takes the nearest, `parts: [1, 0, null]` is your own list. `digits: 3` for finer numbers. `draw: d => ...` hands you each drawing, for a canvas, and `update: false` leaves the element alone |

## Physics

Worked out on paper, not step by step, so any frame can be drawn alone. Pixels and seconds. An angle of 0 goes right, -90 goes up. The end comes by itself if you leave out `duration`.

| Write | What you see |
|---|---|
| `tl.physics('.bit', { velocity: 'random(300,700)', angle: 'random(-120,-60)', gravity: 1200, duration: 2 }, 1)` | A burst |
| `tl.physics('.ball', { gravity: 1800, floor: 400, bounce: .6, squash: .25 }, 0)` | Falls 400 px, bounces lower each time, rests. `squash` flattens it at each landing (set `transform-origin: 50% 100%`) |
| `tl.physics('.ball', { velocity: 500, angle: -65, gravity: 1200, floor: 120, radius: 40, slide: .2 }, 0)` | Also rolls to a stop. `radius` turns it as a wheel, `slide` is how strongly the floor slows it |
| `tl.physics('.ball', { to: [300, -40], height: 150, gravity: 1500 }, 0)` | Thrown so that it lands exactly there. With `duration` instead of `height` it takes that long |
| `tl.physics('.puck', { velocity: 800, friction: 2 }, 0)` | Slides out. `acceleration` pushes, along `angle` or `towards` |
| `tl.physics('.wheel', { rotation: { velocity: 900, friction: 2, end: 90 } }, 0)` | Any number works. `end` stops it on a step of 90, or on a value of a list |

| `tl.physics('.ball', { to: [420, -60], speed: 1100, gravity: 1500 }, 0)` | Thrown at that speed so that it lands there. `high: true` takes the high way. Too slow is an error that says how fast it must be |
| `tl.physics('.ball', { velocity: 300, gravity: 800, until: { y: 250 } }, 0)` | Ends at the moment it gets there |
| `tl.physics('.ball', { gravity: 9.81, floor: 2, meter: 200 }, 0)` | In metres, 200 px each. `tilt: 30` throws towards the viewer, and `to: [x, y, z]` works too |

`Motion.utils.physics({...})` answers questions: `.at(t)`, `.when('y', 300)`, `.seconds`.

`tl.to('.ball', { physics: {...} }, 0)` is the same thing, together with other options such as `stagger`.

## Ready-made

| Write | What you see |
|---|---|
| `tl.count('.n', { to: 100000, grouping: 'indian', prefix: '₹' }, 1)` | 0 to ₹1,00,000. Also `from`, `suffix`, `decimals`, `grouping: 'western'` or `'none'`, `digits: 'hindi'` |
| `tl.scramble('.code', { duration: 1 }, 0)` | Text settles out of changing letters. Also `rate`, `seed`, `order: 'random'`, `by: 'words'`, `hold: .5` (when the first letter settles), `to: 'New words'`, and `chars`: your own, or `upper lower letters digits binary hex symbols blocks` |
| `tl.pulse('.logo', { scale: .1, decay: .3 }, ['1b', '3b'])` | Jumps by this much at each time, then settles |
| `tl.shake('.stage', { x: 24, y: 16, rotation: 1, duration: .5 }, 2)` | A hit that dies away. Also `speed`, `seed` |
| `tl.wiggle('.leaf', { x: 6, rotation: 2, speed: 1, seed: 3 }, 0, 5)` | A gentle drift from 0 to 5 s |
| `tl.shine('.card', { angle: 20 }, 1)` | Light crosses the card. `text: true` lights only the letters. Also `color`, `width`, `duration` |
| `tl.trail('.ball', { copies: 4, gap: .035, fade: .45 })` | Faint copies follow while it moves |
| `tl.flip('.photo', '.frame', { duration: .6 }, 2)` | Glides to the place and size of another element |
| `tl.flip('.photo', () => { box.className = 'wide' }, {}, 2)` | The layout changes, and the listed elements glide from old to new |
| `tl.toClass('.card', 'big', { duration: .6 }, 2)` | Changes from the present look to the look with this class. `'+big -small'` for more. Only the element itself, not what is in it |
| `tl.origin('.card', '0% 100%', 2)` | From 2 s it turns and grows round another point, without a jump. Write it after the moves before it |
| `tl.marquee('.strip', { speed: 120, gap: 40 }, 0)` | The content runs past for ever, without a seam. Minus for the other way, `vertical: true` |
| `tl.chase('.tag', '.card', { speed: 2, bounce: .4 })` | Hangs on another element as if by a spring. `props`, `amount`; `delay` for each further one |
| `tl.stretch('.ball', { amount: .15 })` | Longer along its path the faster it goes. Reads x and y moves |
| `tl.react('.logo', { scale: .3 }, Motion.levels(list, 30), 0)` | Moves with the sound. The list has one loudness per frame. `Motion.levels(list, fps, { gain, attack, release })` |
| `tl.add(otherTimeline, 3)` | Puts one timeline inside another. Finish the inner one first |
| `tl.beats(120, .25)` | 120 beats a minute, the first at .25 s. Then `'4b'` works as a time |
| `tl.label('drop', 4)` | Names a moment |

Pulse, shake and wiggle are added on top of the other moves, so they never fight with them.

## Whole timelines

| Write | Meaning |
|---|---|
| `Motion.timeline({ defaults: { duration: .6, ease: 'expo.out' } })` | For every move that says nothing else |
| `tl.add(k => k.to('.a', { x: 9 }), 2)` | A timeline made on the spot. It inherits the defaults |
| `tl.add(kid, 2, { speed: 2 })` | Twice as fast. Also `duration`, `repeat`, `repeatDelay`, `yoyo`, `reverse`, `retime` |
| `Motion.timeline({ repeat: 2, yoyo: true })` | The same options for a whole film |
| `tl.retime([{ at: 2, speed: .2, over: .3 }, { at: 3.5, speed: 1, over: .3 }])` | Slow motion for the whole film. `at` is film time, `over` how long the change takes. `speed: 0` is a freeze frame |
| `tl.retime('power2.inOut')` | The film played through a curve. Also `[[0, 0], [2, 1], [3, 4]]` (film time, inner time) or a function |
| `tl.shift(.5, { after: 2 })` | Everything from 2 s on comes half a second later. `who: '.a'` for some elements only |
| `tl.remove('.a', 'x, rotation')` | Forgets these moves. Without the second part, all of them |
| `tl.find('intro')`, `tl.drop('intro')` | The moves with `id: 'intro'`; forgets them. Also `{ who, prop, data, from, to }` |
| `tl.undo()` | Puts every element back as it was. The next `seek` draws the film again |
| `tl.reread()` | The page has changed: reads again where every element starts from |
| `Motion.effect('rise', (tl, items, o) => { tl.from(items, { y: o.far }) }, { far: 40 })` | Makes `tl.rise('.a', { far: 90 }, 2)`, on every timeline |

A timeline that is only added, or added with `speed`, melts into the outer one: moves of the same element hand over smoothly. With any other option it stays one block, and holds the properties it touches from its start on. Its labels stay inside.

**Splitting text**

```js
tl.fromTo(Motion.split('h1', 'words', { mask: true }), { yPercent: 130 }, { yPercent: 0, stagger: .06, ease: 'expo.out' }, 0);
```

`Motion.split(what, 'words' | 'letters' | 'lines', { mask })`. Joined Hindi letters, emoji and "ffi" stay whole. Arabic and Urdu words are never cut. Tags inside the text stay, letters keep their exact places, and screen readers get the whole sentence. Split after the fonts have loaded and the text has its final size.

| Write | Meaning |
|---|---|
| `{ divider: '|' }` | Cuts there instead of at spaces. Also a pattern: `/-/` |
| `{ ignore: 'sup, .logo' }` | Leaves these whole |
| `{ class: 'w', vars: true }` | Every piece gets the class, and `--word`, `--letter` or `--line` with its number |
| `{ aria: false }` | No labels for screen readers |
| `Motion.unsplit('h1')` | The text as it was, the very same nodes |
| `Motion.resplit('h1')` | The same cut again, after the size or the words changed. Make the moves anew afterwards |

`Motion.number(1234567, { grouping: 'indian' })` gives `12,34,567`.

## Which speed curve

| Curve | Use it for |
|---|---|
| `expo.out`, `power3.out` | Things that arrive: titles, cards. The default choice |
| `power2.in`, `power3.in` | Things that leave |
| `power2.inOut`, `power3.inOut` | Things that travel from one place to another, wipes, camera moves |
| `none` | Slow zooms, drifts, spinning, progress bars |
| `sine.inOut` | Breathing, floating, with `yoyo` |
| `back.out(1.6)` | Small things that pop in: badges, icons |
| `spring(.25)` | Anything that should feel real. `0` glides, `.3` is lively, `.6` is rubbery. Keeps its speed when it interrupts a move |
| `bounce.out` | Something that falls and lands. `bounce.out(.7)` is more elastic |
| `elastic.out(1,.3)` | A twang. Use it rarely |
| `circ.out`, `power1.out`, `power4.out` | Other strengths of the same idea |
| `steps(6)` | Ticking, stop motion. `steps(6,start)`, `middle` or `both` jump at other ends |
| `bezier(.2,.9,.3,1)` | A curve copied from a design tool |
| `wiggle(6)` | Swings 6 times and comes back: `{ rotation: 15, ease: 'wiggle(6)' }`. Second value: `out` (dies away), `in`, `even`, `both`, `random`, `windup` (a small pull back first), or a curve |
| `squash(.5)` | Goes with `bounce.out(.5)`: `{ scaleY: .7, scaleX: 1.2, ease: 'squash(.5)' }` with the same length flattens it at each landing |
| `slow(.6,.2)` | Quick, slow motion for the middle 60% at a fifth of the speed, quick. `slow(.6,.2,back)` goes there and back |
| `zoom(1,8)` | A scale from 1 to 8 that looks equally fast all the way. Give it the real start and end |
| `rough(.2,20,1)` | Jagged: strength, number of points, seed. Then the curve underneath, where it calms down (`in out both`), and `inside` to stay between start and end |

Each named family has `.in`, `.out` and `.inOut`. A function `p => ...` works too.

**Your own curves.** `Motion.curve('hop', 'M0,0 C.2,1.4 .5,.8 1,1')` makes `ease: 'hop'`. The drawing may have any size or number of pieces, but must run from left to right. A `<path>` on the page works too: `Motion.curve('hop', '#hop')`. A list of points works too: `[[0, 0], [.3, .8], [1, 1]]`.

| Write | Gives |
|---|---|
| `Motion.bend.flip('expo.in')` | The curve turned round: in becomes out |
| `Motion.bend.mirror('expo.in')` | There and back: in, then out |
| `Motion.bend.blend('power2.out', 'bounce.out', .3)` | A mix. The last value can be a curve itself |
| `Motion.bend.chain(['power2.in', .4, .3], ['bounce.out', 1, 1])` | One after another: curve, until when, up to which value |

## Tools

`Motion.utils`, all without memory. In the first group, leave out the last value and you get a function: `clamp(0, 10)` is `v => ...`.

| Write | Gives |
|---|---|
| `clamp(0, 10, v)`, `normalize(10, 20, v)`, `mapRange(0, 10, 100, 200, v)` | Held inside; as 0 to 1; from one range to another |
| `interpolate(a, b, .3)` | Between numbers, colours, texts with numbers, lists or objects |
| `snap(10, v)`, `wrapYoyo(0, 10, v)` | Like the `snap` option; to and fro |
| `wrap(0, 360, v)`, `wrap(['a', 'b'], i)` | Round and round |
| `distribute({ base: 10, amount: 90, from: 'center' })` | A value for each item of a group: `{ x: distribute(...) }` |
| `random(0, 9, seed, step)`, `random(list, seed)`, `shuffle(list, seed)` | The same for the same seed |
| `pipe(f, g)`, `unitize(f)`, `splitColor('red')` | f then g; f on the number inside `'12px'`; `[255, 0, 0, 1]` |
| `selector('.card')('b')`, `toArray('.a')`, `getProperty(el, 'x')`, `setProperty(el, { x: 9 })` | Finding, reading, writing |
| `path.length(p)`, `path.at(p, .5)`, `path.nearest(p, [x, y])` | Length; `{ x, y, angle }`; the closest point and its place 0 to 1 |
| `path.where(el, p)` | How far along the line an element is now, 0 to 1 |
| `path.tidy(p, 2)`, `path.parts(p)`, `path.points(p, 20)` | Short and rounded; each line on its own; points on it |
| `path.ofCurve('back.out', 100, 60)` | A speed curve as a drawing |
| `place.convert([x, y], from, to)`, `place.between(a, b)` | A point told in the coordinates of another element; how far one is from the other. Parents may be turned or scaled |
| `path.slice(p, .2, .7)`, `path.reverse(p)` | New drawing commands. `p` is a drawing, points, or a shape on the page |

## Check your work

`node tests/motion.mjs` tests the engine itself in a real Chrome.

`tl.problems()` returns plain sentences: moves that match nothing on the page, two moves fighting over one property, jumps, moves cut off by the end of the film, things that are never visible. An empty list is what you want. Pass the length of the film if `tl.set({}, {}, total)` has not set it.

How deep each part goes, and what is still shallow: `MOTION_DEPTH.md`.

Misspelt properties, curves, labels, colours and times stop with an error that names them.

## Good to know

- With `mask: true`, start words at `yPercent: 130` or more, so tall Hindi marks are fully out of sight.
- `trail` copies the element as it is. Movement inside it is not copied.
- `scale: false` in `flip` keeps text from stretching.
- `shine` needs an element that can hold others. Put an `<img>` in a box first.
- For SVG shapes that turn or grow, set `transform-box: fill-box; transform-origin: center` in CSS.
- One element takes one number format. A second `count` keeps the first one's unless you change it.
- Physics rows, `along`, `random` and lists cannot be mixed for one property in one move.
- `text` replaces everything in the element, tags too, unless you write `html: true`.
- What `auto`, `em` or a share of the size comes to is measured when you write the move, not in every frame. After a change of the page, call `tl.reread()`.
- A `draw` over a drawing of several lines draws them all at once. Use `Motion.toParts` first if they should come one by one.
- `chase` reads the leader's own moves, not another chase further up. Let all of them chase the same leader.
- Text painted with a gradient background should not be split.
- Two timelines that move the same element must be joined with `add`, or they overwrite each other.

## Size and speed

`engine/motion.js` is about 227 KB as written.

600 elements, 3 moves each, 900 frames, headless Chrome, slow two-core machine. Median of 9 rounds after a warm-up round, taking turns at going first, while other work ran on the machine. Milliseconds for all 900 frames, so lower is better. Measured on 25 December 2026, before and after the work described in `MOTION_DEPTH.md`.

| | Before | Now |
|---|---|---|
| Building the timeline | 15 | 24 |
| Frames in order | 317 | 324 |
| Frames in random order | 1,473 | 1,481 |
| In order, page laid out every frame | 522 | 543 |
| Random order, page laid out every frame | 2,674 | 2,479 |

Building takes longer because each element is now also checked for `!important` rules and for values that must be measured. That happens once for a film, not in every frame.

Costs more per frame: `chase` (looks back 160 times), `text`, and `morph` of long shapes.

## Newer abilities

### Refresh measured values

Call `tl.reread()` after a layout change, then seek to the desired time. If changing an inline property that the timeline animates, call `undo()` before editing that property. Lengths authored with font or viewport units, expressions such as `calc(50% + 1em)`, keyframes, absolute SVG draw distances and aligned paths are measured again together. CSS-native percentages still follow CSS layout. Values generated by arbitrary callback functions use their original result unless the timeline is rebuilt.

On a live page, `Motion.watchLayout(container, refresh)` coalesces external size changes and calls your refresh function outside `seek()`. Observe a container whose size does not depend on the animation. For a playing timeline, use the existing player `renew()` callback to rebuild it. Call `kill()` to detach the watcher or create it in a scope.

### Repeating timeline edits and additive moves

For nested repeats, pass `{ repeat: 3, refresh: true }` as the third argument to `tl.add(child, at, options)`. Seeded random values and function endpoints can change each round. For yoyo, the return uses the same values as the outward pass. Use a pure callback that returns a value without measuring layout. The fourth callback argument identifies the repeat. Keyframe arrays keep their scheduled values.

`tl.find({ id: 'part', deep: true })` also returns moves in enclosed timelines. Their times are local to their child. Filter by ID, target, property or data, and pass the resulting array to `tl.drop()` to remove the child move across all rounds.

Use `compose: 'add'` for numeric offsets that sum with a regular move. The default offset starts at zero. Set a `fromTo` move for an explicit starting offset. An offset holds its final value until the move is dropped, removed or overwritten. Callback `flip` can put the listed targets back in their original parents, with their original classes and inline styles. For arbitrary mutations outside those targets, manage the matching undo in your application.

### Curves and SVG text

Set `morph: { to: target, curves: true }` to interpolate sliced cubic handles. Shapes can have a different number of curves, holes and open contours. Use `start: [.25, null, .5]` to choose closed target starts by source-part index. Use `null` for automatic alignment. Default morphs keep their original matching.

`tl.drawParts(path, { duration: 2 }, at)` draws one part at a time, dividing the time by path length. Use a stroke-only path. The temporary paths copy the original presentation attributes except ID. Style them with a class if needed. `undo()` restores the original node.

`Motion.split(svgText, 'words')` or `'letters'` returns SVG tspans. Use opacity, fill or SVG text attributes on them. SVG text does not use HTML line or clipping boxes. For an HTML follower in a perspective parent, `along: { path, project: true }` measures its plane once. It follows the projected path with its bounding-box center. Strongly tilted large targets and perspective-transformed SVG sources may need manual alignment.

### Responsive text and paint

Pass `{ paint: true }` when splitting HTML into letters to carry the first-letter font and text gradient to the pieces. The shared gradient is measured for an ordinary text background. Use custom styling for multiple independently positioned background layers.

In a text move with `html: true`, use `oldClass` and `newClass` to wrap the old and new pieces during the change. Both endpoint strings keep their original markup. Use `scramble(..., { to: '...', width: 'stable' })` to reserve the larger endpoint width, or pass a width in pixels. Plan extra space if the scramble glyphs are wider than both endpoint strings.

`Motion.watchText(el, 'lines', options, changed)` splits again after size and font changes and passes you the new pieces. Rebuild animations that refer to those pieces inside the callback. Its `refresh()` requests a new split and `kill()` restores the original nodes.

### Advanced CSS interpolation

Motion blends matched `shape()` commands and can convert line and Bézier commands to pixel paths on browsers without CSS shape support. That fallback needs lengths in percentages or pixels. Use matching commands for a responsive native shape. Gradient hints blend when they occupy matching slots. Implicit stops between mixed-unit stops keep a CSS expression. Different gradient structures may cross-fade.

SVG filter URLs change at the midpoint and other filters keep interpolating. Grid auto-fill and auto-fit use resolved track sizes for the animation. Individual rotations between different axes interpolate as orientations. A singular or depth-stretched transform that cannot be decomposed stays attached to the element as a matrix under component moves. Such component moves use offsets from the retained matrix.

### Coupled physics

`Motion.simulate({ duration, gravity, bodies, walls, links, hz, bounce })` prepares a 2D or 3D system. Pass positions, initial velocities, radii and masses for bodies. Give a wall its inward `normal` and optional `offset`, or a link `{ between: [0, 1], length: 30 }`. Use `fixed: true` for an anchor. The result has `at(seconds)` with one position vector per body.

`tl.simulate(targets, options, at)` writes the same motion to a timeline with one target per body. Sampling is independent of seek order. Contacts and constraints are solved at fixed steps, then interpolated, so very fast small bodies can tunnel. Use a higher step rate or wider shapes within the allowed workload.
