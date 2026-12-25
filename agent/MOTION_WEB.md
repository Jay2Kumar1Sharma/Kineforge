# Kineforge Motion for web pages

`engine/motion-web.js` makes timelines from `engine/motion.js` run live: with a clock, the scroll position, a mouse or a finger. **It is not used for filming.** The renderer moves time itself, so never load this file in a video. It is for websites and for a future visual editor. It was written from scratch and contains no other library's code.

```html
<script src="motion.js"></script>
<script src="motion-web.js"></script>
```

See most of it working in `examples/motion-web/index.html` (opens from disk). Test it with `node tests/motion-web.mjs`. How deep each part goes, and what is missing, is in `agent/MOTION_DEPTH.md`.

**One rule:** each property of an element has one owner, whoever was told to move it last. A new move takes over from the present place, and with a spring also from the present speed. The old move lets go. Other properties are left alone.

## Play

| Write | What happens |
|---|---|
| `Motion.animate('.card', { x: 200 }, { duration: .6 })` | Moves it now, from wherever it is |
| `Motion.animateFrom('.card', { y: 60, autoAlpha: 0, stagger: .05 })` | Arrives from there |
| `Motion.animateFromTo('.card', { x: 0 }, { x: 90 })` | Both ends given |
| `const p = Motion.play(tl, { repeat: 2, yoyo: true })` | Plays a timeline |
| `await p.finished` | Waits. It also ends when the move is stopped or taken over |
| `Motion.later(2, fn, 'a')` | Calls `fn('a')` in 2 seconds. `.kill()` cancels it |
| `Motion.apply('.card', { x: 20 })`, `Motion.read('.card', 'x')` | Set or read a live value |
| `Motion.restore('.card')` | Puts the page's own styling back |
| `const go = Motion.follow('.dot', 'x y', { time: .5, bounce: .2 })` | `go(x, y)` as often as you like. The dot chases it on a spring |
| `const set = Motion.setter('.bar', 'scaleX')` | `set(.4)` at once, for very frequent updates |
| `Motion.stop('.card', 'x y')` | Ends whatever moves these properties, or all of them. `{ restore: true }` also puts the old styling back |
| `Motion.moving('.card', 'x')`, `Motion.velocity('.card', 'x')` | Is it moving? How fast, per second? |
| `Motion.effect('hop', (who, o) => Motion.animate(who, { y: -o.high }), { high: 40 })` | A move of your own with a name: `Motion.effects.hop('.b', { high: 80 })` |
| `Motion.named('intro')` | Finds a player, trigger, drag, gesture or inspector made with `id: 'intro'` |

**Options:** `speed repeat yoyo repeatDelay delay paused from to ease reduced whileVisible`, and `onStart onUpdate onRepeat onComplete onReverse onInterrupt`. `onReach: { drop: fn, 1.5: fn }` calls at a label or a time. `repeat: -1` never stops. `whileVisible: true` rests while the element is off the screen. `from`, `to` and `ease` (the pace of the whole) are for timelines. `takeover: 'all'` ends every other move of the element, not only those of the same property. Callbacks get the player, also as `this`.

**Player:** `play() pause() resume() reverse() restart() seek(1.2 or 'label') progress(.5) speed(2) time() reach('label', fn) kill() restore()`. `speed(0, .6)` glides to a halt, a speed below 0 runs backwards.

- `seek` and `progress` are silent. `seek('b', { calls: true })` calls back for everything it passes, as playing would. A scrubbed timeline does that by itself.
- `p.glide('b', { duration: 1, ease: 'power2.inOut' })` moves the playhead there with a move of its own.
- `p.skip()` goes straight to the end. `p.renew(() => newTimeline)` swaps the timeline and stays at the same place.
- `finished` is a new promise after each replay.

Without an `ease`, one-line moves use `spring(0)`, which carries speed over. Change it with `Motion.webDefaults({ duration: .4, ease: 'spring(.2)' })`.

`Motion.clock` is the one clock behind everything. It sleeps when nothing moves. After a stall longer than `limit` (.5 s) it goes on by one small `step`. A hidden tab pauses it, or set `Motion.clock.hidden = 'run'`. `Motion.clock.add(fn, 'after')` runs your own work on each frame, and gives back a function that stops it. For everything at once: `Motion.clock.speed = .2` is slow motion, `Motion.clock.fps = 30` draws less often, `Motion.clock.pause()` and `.resume()` freeze and go on. Scroll positions and triggers keep working meanwhile. `limit = Infinity` catches up after a stall instead.

## Scroll

```js
Motion.onScroll({ trigger: '.story', pin: true, end: '+=200%', scrub: .4, animation: tl, snap: 'labels' });
Motion.animateFrom('.photo', { y: 80, opacity: 0 }, { scroll: { start: 'top 85%' } });
```

| Option | Meaning |
|---|---|
| `start`, `end` | `'top 80%'`: the top of the element meets the line at 80% of the view. Also `'center center'`, `'top+=40 top'`, `'+=500'`, `'+=150%'`, `'+=50vh'`, `'max'`, `'max-=100'`, a number or a function |
| `scrub` | `true` ties the animation to the scroll; a number lets it catch up in about so many seconds |
| `pin`, `pinSpacing: false` | Holds the element. Without spacing, the next part slides over it |
| `snap` | `.25`, `[0, .3, 1]`, `'labels'`, a function, or `{ to, duration, ease, delay, nearest, onStart, onComplete, onInterrupt }`. It leans the way you scroll, unless `nearest: true`. `duration: [.2, .6]` are limits |
| `actions` | `'play none none reverse'`: on entering, leaving, coming back in, leaving at the top. Also `pause resume restart reset complete` |
| `animation: () => timeline` | Built again for each new size. For one-line moves: `renew: true` |
| `fastEnd: true`, `alone: 'group'` | Leaving fast (over 2500 px/s, or your number) finishes the animation. Entering finishes the others of the group |
| `clamp: true` | Start and end stay within what can be scrolled. Scrubbed ones do so anyway |
| `toggleClass`, `once`, `horizontal`, `scroller`, `endTrigger`, `priority`, `id`, `markers: true` | As named |
| `onEnter onLeave onEnterBack onLeaveBack onToggle onUpdate onSettle onRefresh` | Get the trigger, with `progress direction velocity active start end next previous`. `onSettle`: a soft scrub has caught up |

A trigger can `disable()`, `enable()`, `refresh()` and `kill()`. `at('label')` is the scroll position of a label.

| Write | What happens |
|---|---|
| `Motion.batch('.card', { onEnter: E => ... })` | Many elements, handed over in groups. Cheap. Also `interval`, `max` (a number or a function), `once`, and `.add(more)` |
| `Motion.horizontal('.row-section')` | A row moves sideways while the page scrolls down. Use `inside: thatResult` in `onScroll` for triggers in the row |
| `Motion.scrollTo('#prices', { offset: -80 })` | Glides there. The reader's wheel, finger or keys stop it. Also `'max'`, `'+=300'`, `{ x: 0, y: 500 }`, `axis: 'both'`, `focus: true`. Pins and `scroll-margin` are counted |
| `Motion.scrollLinks()` | Links like `#prices` glide, take the focus along and keep the back button right |
| `Motion.keepScroll()` | The same place after a reload, also when pins make the page longer |
| `const free = Motion.lockScroll()` | The page stands still behind a dialog, without a jump. `free()` lets go |
| `Motion.inView(el)`, `Motion.whereInView(el, 'center')` | How much can be seen (0 to 1). Where it is in the view (0 top, 1 bottom) |
| `Motion.scrolls()`, `Motion.scrolling()` | All triggers in order. Is the page scrolling? |
| `Motion.scrollProxy(box, { get, set, max })` | For a box that something else scrolls. Call `.update()` when it has moved |
| `Motion.smoothScroll()` | The wheel glides. The page really scrolls, so scrollbar, keys, search and screen readers still work. `data-scroll-native` on a box leaves it out. Boxes inside that scroll by themselves keep the wheel. `stop() start() velocity progress onStop` |
| `Motion.parallax('.hill', { speed: .8, lag: .3 })` | Slower than the page, or trailing. With `smoothScroll`, `data-speed` and `data-lag` do the same. `speed: 'auto'` moves a tall image exactly through its frame, `'clamp(.8)'` leaves the first and last screen as designed |
| `Motion.refreshScroll()` | Measures again. Happens by itself after resizing, fonts, images and changes of page height |

Pins may be created in any order, inside each other, several on one element, and in flex, grid and scaled parents. They use the browser's own `position: sticky` in an extra box around the element. What rules like `main > section` gave the element is copied into it, but rules for its children or neighbours (`section > p`, `h2 + p`) can stop matching if they name the parent. In a row of a grid the room after the pin makes the whole row taller. A table row is held without room after it. If a parent has `overflow: hidden`, the element is moved by hand instead and no longer runs quite as smoothly: use `overflow: clip` there. When several scrubbed timelines move the same property, write them with `fromTo`.

## Drag

```js
Motion.drag('.card', { axis: 'x', bounds: '.tray', inertia: true, snap: 120, onEnd: d => console.log(d.landing.x) });
```

| Option | Meaning |
|---|---|
| `axis` | `both x y rotate scroll` (`scroll` drags the contents of a scrolling box) |
| `bounds` | An element, `'parent'`, `'view'`, `{ x: [0, 300], y: [0, 0], rotation: [0, 90] }`, a box like `{ left, top, right, bottom }`, or a function. They follow the window's size |
| `edge` | How far it gives at the edges. `0` is a wall, the default is `.4` |
| `inertia` | `true`, or the friction (4 is normal, more stops sooner), or `{ friction, max: 2000, time: [.2, 1] }`. `d.landing` is known at `onEnd` |
| `snap`, `live: true` | `50`, `[0, 90, 200]`, `{ x: 50, y: fn }`, `{ points: [[0, 0], [200, 80]], radius: 60 }`, a function. `live` snaps while dragging too |
| `handle`, `threshold`, `lock`, `lift`, `autoScroll`, `keyboard`, `step`, `cursor` | Grip, pixels before a click becomes a drag, first direction only, on top while dragging, page scrolls near its edges, arrow keys (Shift for more) |
| `drop: '.bin'` | Places to drop on: `onOver onOut onDrop(d, place)`, and `d.zone`. More: `{ on: '.bin', share: .5, className: 'over' }`, where `share` asks for that much overlap instead of the pointer |
| `group: '.selected'` | These move along, and the bounds hold for all |
| `hold: .3` | Only after pressing that long, so a list can still be scrolled with a finger |
| `resistance`, `ignore: '.x'`, `buttons: true`, `menu: true`, `id` | Follows more slowly. No drag from there. Drag from buttons too. Allow the long-press menu |
| `onPress onStart onMove onEnd onRest onClick` | Get the drag, with `x y rotation vx vy landing cancelled event` |

It stays under the pointer in parents that are turned, scaled or tilted, in SVG, and in fixed elements. Escape puts it back. `d.grab(event)` starts from another element's event, `d.cancel()` ends it, `d.refresh()` measures again, `d.disable()` gives the page its own cursor and touch behaviour back.

`d.hits('.bin', .5)` or `Motion.overlap(a, b)` say how much of one covers the other. Fields and buttons inside a dragged element keep working; `data-no-drag` protects others.

`Motion.sortable('.list', { onEnd: order => ... })` sorts lists and grids by hand or with the arrow keys. Give several lists to move items between them, also with the keys. Escape puts it back. `accept: (item, list) => true` refuses, `words: { role, hint, moved: (i, n) => '...' }` is what screen readers say, in your language.

## Gestures

`Motion.gestures('.slides', { once: true, keys: true, onDown: next, onUp: back })` treats wheel, finger, mouse and keys alike. Also `onLeft onRight onDrag onDragStart onDragEnd onPress onRelease onTap onHover onMove onPinch onWheel`, `tolerance`, `wheelSpeed`, `use: 'wheel touch'` (or `'scroll'`), `lock` (first direction only), `ignore: '.x'`. `onChange` adds everything up and tells it once per frame, `onStop` when it is quiet (`stopDelay`), `onTurn` when it turns round.

"Down" means further down the page: wheel down, or swipe up. `with: 'finger'` turns it round, for cards that follow the finger. `once` gives one call for each push of the wheel or swipe, also with a trackpad's long tail. `rest: .8` waits that long between two calls. `pause()` keeps the page held but tells nothing, `disable()` lets go. A box inside that can still scroll keeps the wheel.

## Layout

```js
Motion.layout('.item', () => list.append(first), { duration: .5, stagger: .02 });     // change, then glide
const was = Motion.capture('.item'); change(); Motion.layout(was, { ease: 'spring(.1)' });
```

Works for sorting, filtering, showing, hiding and moving to another parent, and can be interrupted. New elements fade in (`enter`) and removed ones fade out (`leave`): give values, a function or `false`. Name the children too (`'.item, .item img'`) and they keep their shape while the parent grows. Two elements with the same `data-layout-id` turn into each other. `scale: false` only moves. `capture('.item', { props: ['backgroundColor'] })` also blends styles.

- Turned elements turn on the way, and turned or scaled parents are fine. Round corners and shadows keep their look. Images with `object-fit` are cut, not squeezed.
- `resize: true` changes the real size, so text wraps anew instead of being stretched. `absolute: true` takes the element out of the flow while a twin keeps its place. Both take a selector too.
- `zIndex`, `whileClass: 'busy'`, `spin: 1` (whole turns) do what they say. What does not change place is left alone.
- `was.changes()` gives `{ moved, came, left }`. `Motion.stop('.item')` ends a glide.
- `Motion.fit('.photo', '.frame', { how: 'contain' })` moves one element onto another: `fill`, `contain`, `cover` or `move`.

## Structure

```js
const s = Motion.scope('.app', () => { Motion.animate('.a', { x: 9 }); return () => socket.close(); });
s.revert();                                                       // everything inside is undone
Motion.media({ '(min-width: 800px)': () => { ... }, reduced: () => { ... } });   // made and undone by itself
```

Selectors in `Motion.animate`, `drag` and friends look only inside the scope. For timelines use the helper: `({ $ }) => tl.to($('.a'), ...)`. Two copies of a part of the page do not disturb each other, because `trigger`, `bounds` and the like are looked for inside the scope first.

- **Later additions:** `s.run(fn)` adds more. `s.wrap(fn)` is for event handlers and for code after an `await`: it adds, and does nothing once the scope is gone.
- **Left out:** `Motion.scope('.app', fn, { ignore: '.widget' })`.
- **Several conditions together:** `Motion.media({ wide: '(min-width: 800px)', small: '(max-width: 799px)', reduced: true }, on => on.wide ? ... : ...)`. It is made again when one changes, as long as at least one is true.

Short names for `media`: `reduced motion touch mouse dark portrait landscape`.

**Reduced motion** is respected. Moves jump to their end, endless ones stand still, throws, gliding, parallax and lag are off; what follows the scroll directly still does. Opt out for one move with `reduced: 'ignore'`, or everywhere with `Motion.reducedMotion('ignore')`.

## React, Vue, Svelte, Next

```jsx
import { motionHooks } from './motion-react.js';   // engine/motion-react.js
const { useMotion } = motionHooks(React);
const box = useRef(null);
const { wrap } = useMotion(({ $ }) => { Motion.animate('.photo', { x: open ? 200 : 0 }); }, { scope: box, deps: [open] });
// <div ref={box}><img className="photo" onClick={wrap(() => Motion.animate('.photo', { rotation: '+=90' }))} /></div>
```

- **React:** strict mode's double mounting is fine. Without the hook: `useLayoutEffect(() => { const s = Motion.scope(box.current, fn); return () => s.revert(); }, [])`.
- **Vue:** `onMounted(() => { s = Motion.scope(el.value, fn) })`, `onBeforeUnmount(() => s.revert())`.
- **Svelte:** `onMount(() => { const s = Motion.scope(el, fn); return () => s.revert(); })`.
- **Next and other servers:** `motion-web.js` and `motion-react.js` do nothing on a server. Load `motion.js` in the browser only, for example with a `<Script>` tag or `await import()` in an effect.
- Pinning puts a box around the element. Revert before the framework removes the parent, which the lines above do. Do not let it move a pinned element's siblings around by hand.

## Tools

| Write | What you get |
|---|---|
| `Motion.inspect(tl, { id, hidden, keep })` | A panel: scrub, play, speed, loop a part, labels, every move as a bar. Keys: Space, arrows, Home, End, `[` `]` (labels), I, O, L, H (hide), Esc. The place, loop and speed come back after a reload, unless `keep: false`. Several panels stand on each other |
| `Motion.editPath('#road', { onChange: fn })` | Drag points and handles. Double-click the line for a new point, or a point to make it round or sharp. Delete removes one, Ctrl+Z and Ctrl+Y undo and redo, Shift keeps one direction, Alt moves one handle alone, `snap: 10` is a grid, a button copies the text |
| `Motion.graph('spring(.3)', { speed: true })` | An SVG picture of a curve. `.dot(p)` moves a dot along it |

## Canvas, Three.js and Pixi

`Motion.animate(mesh, { x: 2, rotationY: 90, scale: 1.5, opacity: .5, color: '#f00' })` works on Three.js and Pixi objects, in degrees. Any object works, also inside: `Motion.animate(scene, { 'camera.position.z': 4 }, { onUpdate: draw })`. In a timeline, write `tl.to(Motion.adapt(mesh), ...)`.

## Limits

- Run only in Chrome, with real mouse, touch, wheel and keyboard input. **Safari and Firefox have not been run.** The code was checked against what they are known to support, and is meant for Safari 15.4+ and Firefox 115+. The tests also run with the newest browser features taken away. Most likely to differ: momentum in Safari's wheel and touch scrolling, `touch-action`, `position: sticky` in unusual layouts, and dragging SVG shapes inside scaled HTML in older Firefox.
- A real pen has not been tested. Three.js and Pixi support was tested with stand-ins of the same shape, not the libraries.
- It writes `transform`, `opacity` and so on into the element's style. If other code writes the same ones, they fight. Layout, parallax and hand-made pins use `translate`, and layout also `scale` and `rotate`.
- Nothing can be pinned or snapped inside a sideways row. A page with pins switches off the browser's scroll anchoring.
- `Motion.split` changes the text for good; `revert` does not join it again.
- Safe with a strict content policy: no `eval`, no inline styles. Only the inspector in Safari before 16.4 needs a `<style>` element.
- About 165 KB as written, 112 KB minified, 45 KB compressed.

## Browser verification

The short suites use installed Chrome by default. They discover the usual Windows, macOS and Linux Chrome locations or take `PUPPETEER_EXECUTABLE_PATH`. On the verification machine, install Playwright and its browsers, then run `BROWSER=firefox node tests/motion-web.mjs` or use `BROWSER=webkit`. The core suite takes the same setting. Playwright's WebKit build does not establish compatibility with Safari 15 on Apple hardware. Tests that need Chromium's touch injection or heap counters print an explicit skip elsewhere. `FULL=1` enables heavy stress and benchmark cases.

The core avoids relying on `Array.prototype.at`, falls back from Typed OM to resolved CSS and uses deterministic segmentation when `Intl.Segmenter` is missing. The scroll view can operate with explicit refresh and window resize when `ResizeObserver` is absent.

### Sideways and flow pins

A trigger with `inside: sideways` can pin a descendant of the track and snap through the outer scroller's axis. The inner pin holds the item in place during its interval and keeps the row's layout. Give the outer and inner snap intervals separate work to avoid competing snap targets.

For a single in-flow pin whose child selectors need the original parent, use `pinMode: 'flow'`. It reserves room with the pinned element's trailing margin and keeps the original parent. Use `pinSpacing: false` to omit the extra room. This mode works best in normal block flow. The existing wrapper remains the general option for flex, grid and nested pins.

### Nested sorting and perspective drag

For nested lists, register every list in one `Motion.sortable` call. An item belongs to its nearest registered list. Pass `selected: '.selected'` or a predicate to move selected items from the leader's list as a group. Their relative order stays the same on pointer and keyboard moves. A destination must accept every member. Use individual selection controls in the page when users need to change the group.

Pass `project: true` when dragging an HTML element whose parent applies perspective. This measures the translation plane at pickup and after `refresh()`. Numeric bounds stay local. Bounds defined by another tilted element and large perspective-distorted boxes still use approximated geometry.

### Pinch sessions and turning layouts

Add `onPinchStart` and `onPinchEnd` for gesture boundaries. `onPinch` still reports a change for each input and now also includes `totalScale` and `totalRotation` for that session. A Safari native pinch suppresses simultaneous Control-wheel pinch input. A wheel session ends after the configured quiet interval.

Layout glides compensate a child's screen position when an included ancestor turns. Use `resize: 'auto'` to resize a rotated element when its aspect ratio changes. Layout captures computed shadows at both endpoints, then blends their geometry and corrects for scale, including lengths originally written in font units.

### Inspector, curve editor and component helpers

Use the inspector's Zoom control or `panel.zoom(4)` to enlarge its time axis. Scroll sideways to see the whole duration. Nested move rows show the first traversal of each enclosed timeline and indent by depth. Repeat and retime changes still play through the parent.

`Motion.editPaths('svg path', options)` edits several curves and shapes together. Each path has its own undo history. Use `undo(index)`, `redo(index)` and `kill()`. `Motion.editCurve(path, { onChange, onInvalid })` uses the same handles for an open left-to-right easing path. Read `editor.ease` for the last valid curve, or receive it as the first argument to `onChange`.

- Vue: call `useVueMotion({ onMounted, onBeforeUnmount }, setup, { scope: elementRef })` from setup with the imports from Vue.
- Svelte: call `useSvelteMotion(onMount, setup, { scope: () => element })` and bind the element with `bind:this`.
- Next: in a Client Component, initialize `const { useMotion } = motionNextHooks(React)`. Pass `{ scope: ref, deps: [...] }` to the hook. It loads the engines in an effect, and a cancelled mount does not create a late scope.

Each returns a `wrap` helper to bind events to the active scope. Vue and Svelte can call the handle's `mount()` to rebuild explicitly. Server imports leave the document alone.

### Workshop demo

Open `examples/motion-web/index.html` in an installed browser. The page has isolated examples for measured values, repeats, cubic SVG shapes, text, styles, collisions, sideways scroll, sorting, gestures, layout, effects and editors. It uses regular script tags, so the demo has no build step. The browser support card shows the fallback branches on the current browser.
