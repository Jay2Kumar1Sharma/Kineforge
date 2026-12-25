# How deep Motion goes

For each capability: what ours does in awkward cases, how deep it goes, and the test that holds it.

## Core

What `engine/motion.js` does in the awkward cases, checked against a list made from GSAP's public documentation pages. Written on our own; no GSAP code was read. Tests are in `tests/motion.mjs`. **Full** means every case we could think of is tested. **Most** means the usual awkward cases work and the rest is named in the row or below.

### Values

| Capability | Ours | How deep | Test |
|---|---|---|---|
| Lengths in any unit, mixed units, `calc`, `min`, `max`, `clamp`, `var()` | Blended in the browser with `calc`, so they follow the page | Full | lengths in any unit, mixed, and in sums |
| `x`, `y`, `z` in `em`, `rem`, `cm`, `vmin`, `cqw`, `calc(50% - 1em)`; angles in turns and radians | Measured when the move is written | Most: explicit reread and optional live size watcher | x and y in em, rem, cm, calc... |
| `50%` to pixels and back | Both parts move together | Full | from a share of its size to a length |
| `auto`, `none`, `normal`, `fit-content` to and from numbers | Measured, ends as the word itself | Most: cached until a reread | auto, none, normal and fit-content... |
| Shadows: other lengths, orders, inset against outside | Matched one by one, missing ones grow from nothing | Full | shadows of different lengths... |
| Filters: other lists and orders, `%` against numbers | Matched by name | Most: URL references switch at the midpoint while numeric filters blend | filters: matched by name... |
| Gradients: other numbers of stops, angles, corners, layers | Stop by stop; `linear`, `radial`, `conic` | Most: matched hints and mixed-unit gaps interpolate. Different hint structures can fade over | gradients: more stops... |
| Pictures of different kinds | Fade over | Most: a tiled picture also changes size on the way | pictures of another kind fade over |
| `clip-path`: other point counts, other kinds of shape, `path()` | Points grow out of edges; circles and boxes become one form | Most: basic CSS shape commands work, with limited fallback grammar. Mixed shape types use measured box dimensions | cut-outs... |
| Corner radius pairs, positions, `perspective`, dashes | Yes | Full | corner radius pairs... |
| Grid tracks: other counts, `fr` against `px`, `repeat()` | Missing tracks grow from 0 | Most: `auto-fill` only through measured sizes; the gap of a new track appears at once | corner radius pairs, grid tracks... |
| A written `transform`: same functions, or any two | Function by function, or taken apart | Full | written transforms... |
| 3D matrix in the CSS | Taken apart exactly, perspective too | Most: singular or depth-stretched matrices stay as a base for animated offsets | a 3D matrix in the CSS... |
| CSS `rotate`, `scale`, `translate` | The first two count as the element's own; all can move as text | Most: individual rotation interpolates across axes. Component transforms keep other axes separate | separate CSS rotate and scale... |
| Rules marked `!important` | Found, and beaten | Most: not in style sheets from other sites, which cannot be read | rules marked !important... |
| Hidden, detached, shadow root, iframe | All measured and moved. Pass elements: a selector does not look inside a shadow root or a frame | Most | hidden, not on the page... |
| Colours: modern ways of writing, wide gamut, `currentColor`, `var()`, choice of blend | Yes, live ones stay live | Full | colours: any way of writing... |
| CSS variables: lengths, colours, inside transforms | Yes | Full | CSS variables... |
| SVG attributes: units, `points`, `d`, `transform`, `viewBox` | Yes | Full | SVG attributes... |

### Time and structure

| Capability | Ours | How deep | Test |
|---|---|---|---|
| Overlapping moves, `overwrite` | `auto`, `all`, `none` | Full | overwrite: auto, all and none |
| Length and wait for one property | `times` | Full | each property may have a length... |
| Length 0, negative places and waits | Yes | Full | zero length... |
| New values in every round | `refresh`. The same in any order, also with yoyo | Most: nested timelines can refresh seeded and pure endpoint values | refresh: new values... |
| Stagger with its own repeat, yoyo, curve | Yes, also inside a repeat of the group | Full | a stagger with a repeat... |
| A curve for the way back | `yoyo: 'bounce.out'` | Full | the way back... |
| Places: labels, beats, several offsets, the move before | Yes | Full | places: labels... |
| Timelines in timelines, retimed and reversed | Exact at five levels | Full | five timelines deep... |
| Hours long; 23.976, 29.97, 60, 120 frames a second | No drift | Full | hours long... |
| Effects by name | `Motion.effect` | Full | effects by name... |
| Find and drop moves | `find`, `drop` | Most: opt-in deep search and drop. Child times stay local | find moves by id... |
| Put back, read again | `undo`, `reread` | Most: paths reread geometry and flip restores target placement. Arbitrary callback effects need a rebuild | undo puts the page back... |
| Keyframes: lists, percentages, steps with waits and curves | Yes | Full | keyframes... |
| Callbacks (`onStart`, `onComplete`), play, pause, call | Not here, on purpose: a frame depends only on its time. `motion-web.js` has them | Not done | |

### Shapes and lines

| Capability | Ours | How deep | Test |
|---|---|---|---|
| Morph between very different shapes | Holes with holes, parts come and go, least twist | Full | morph: letters with holes... |
| Open against closed | Cut where the ends fit best | Full | morph: open against closed... |
| Parts matched by hand | `parts`, `match: 'place'`, `start` | Most: a scalar or per-part list chooses closed starts | morph: parts matched by hand... |
| Tiny drawings, thousands of points | Measured by ourselves | Full | morph: tiny drawings... |
| Curves on the way | Optional exact sliced cubic handles | Most: default output still uses short lines | |
| Canvas | `draw`, `update: false` | Full | morph: drawn on a canvas... |
| Path data tools | tidy, parts, points, slice, reverse, nearest, curve | Full | path data... |
| Draw a line: scaled, `pathLength`, strokes that do not scale | Yes | Most: the scale is read once | draw: scaled... |
| Dashes kept, round ends, lengths in px | Yes | Full | draw: dashes stay in place... |
| Several lines in one path | `drawParts` splits the strokes and reveals them one after another | Most | path data... |
| Along a path in turned, scaled, zoomed, scrolled parents | Yes | Most: optional projective alignment for an HTML follower. Strongly distorted bounds remain approximate | along: in turned... |
| Place on the element, offset, align, radians, round and round, roundness, handles | Yes | Full | along: place on the element..., along: how round... |
| Coordinates between elements | `place.convert`, `place.between`, `path.where` | Most: flat transforms only | places told in the coordinates... |
| `flip` in turned and scaled parents | Lands exactly | Most: does not take over the other element's turn | flip lands exactly... |
| A visual editor for paths and curves | | Not done: a tool, not a library feature | |

### Text

| Capability | Ours | How deep | Test |
|---|---|---|---|
| Letters keep their place: nested tags, links, `<br>`, spacing, indent, justified, words half in a tag | Measured before and after | Full | split keeps every letter... |
| Right to left, both ways in one line | Yes | Most: Arabic letters are never cut, by choice; a font that is replaced by the browser may shift a little | split: right to left... |
| Hindi, Tamil, Bengali, Thai, Khmer, Chinese, Japanese, emoji | Clusters stay whole; marks stay with their word | Full | split: Hindi, Tamil... |
| Hyphenated words | Cut at the line, the hyphen stays | Full | split: a hyphenated word... |
| Lines with pictures and big words | Yes | Full | split: lines with pictures... |
| Own divider, left whole, classes, index variables, labels | Yes | Full | split: own divider... |
| Put back exactly, cut again | `unsplit`, `resplit` | Most: explicit resplit or a live layout watcher | split: put back exactly... |
| Underlines, capitals | Kept | Most: opt-in paint for first-letter fonts and a shared text gradient | split: underlines and capitals... |
| Text inside SVG | Words and glyphs are wrapped in tspans | Partial: SVG line boxes and masks are out of scope | SVG split uses tspans |
| Change text: by word, tags kept, typed, taken back, from the end, speed | Yes | Full | text: keeps tags..., text: so many letters... |
| Classes on the new and the old words | `oldClass` and `newClass` with trusted `html` | Most | text: keeps tags... |
| Scramble: new words, sets, spaces, words, late start | Yes | Most: explicit or measured width reservation | scramble... |

### Curves and physics

| Capability | Ours | How deep | Test |
|---|---|---|---|
| All curves at their ends, outside, rising | Yes | Full | every curve..., curves that only rise... |
| Steps at either end | `start`, `middle`, `both` | Full | steps at the start... |
| Own curves of many pieces, from the page, back to a drawing | Yes | Full | own curves... |
| Wiggle, rough, slow, bounce with squash | All forms, seeded | Full | wiggle, rough and slow... |
| Time to reach a place, ends when there | `when`, `until` | Full | physics: the moment... |
| Landing with a given speed, low or high, with friction | Yes | Full | physics: landing... |
| Metres, depth, rest in three directions | `meter`, `tilt`, `[x, y, z]` | Most: coupled simulation supports vector gravity and wall planes | physics: metres... |
| Many at once, nested, reversed, any property | Yes | Full | physics: many at once... |
| Objects that hit each other | Coupled contacts and links | Most: numerical, without continuous collision response | coupled physics |

### Robustness

| Check | Result | Test |
|---|---|---|
| Random films, about 1,000 in every run (about 7,500 while this was made) | No broken value, the same styles in any order | random films |
| Exact end, 500 random moves | Equal to the value asked for | the end of a move... |
| Wrong input, 1,500 random pieces | A plain error, or no harm | wrong input... |
| 6,000 elements and 6,000 objects | Work grows with their number | thousands of targets... |
| 9,000 frames | Memory does not grow | nine thousand frames... |

### Still shallower, and why

- **Measured once.** Measurement is separate from frame selection. Call `reread()` to refresh snapshots, or use the web watcher for external changes in size.
- **Curves inside a morph.** Pass `curves: true` when real cubic handles matter.
- **One browser.** All of this is tested in Chrome, which films the videos. Firefox and Safari are not tested.
- **Years of use.** Tests find what we think of, users find the rest. GSAP has had many years of that.

## Web

What `engine/motion-web.js` does in the awkward cases. The checklist came from GSAP's public documentation pages and from known trouble on real pages. Written on our own; no GSAP code was read. Tests are in `tests/motion-web.mjs`, run in Chrome with real mouse, touch, wheel and keyboard input. Run one with `node tests/motion-web.mjs "part of its name"`. **Full**: every case we could think of is tested. **Most**: the usual awkward cases are tested and the gap is named. **Partial**: works, with clear gaps.

### Player and clock

| Capability | Ours | How deep | Test |
|---|---|---|---|
| Callbacks when seeking, reversing, passing several labels | In the right order both ways; silent unless asked | Full | deep player: callbacks when jumping... |
| `this`, promises after kill and replay | Player as `this` and argument; a new promise after each replay | Full | deep player: "this" and arguments... |
| Speed 0 and below 0, also during the delay | Runs back to the start and says so | Full | deep player: negative speed... |
| Moving the playhead with an animation | `p.glide('label')`; playing or pausing cancels it | Full | deep player: an animation moves... |
| Pause, slow motion, frame cap, sleep | For everything at once, while triggers go on | Full | deep clock: pause, slow motion... |
| Hidden tab, back button, stalls | No jump; or catch up, if you ask | Most: the back button is imitated by its event | deep clock: a hidden tab... |
| Stop by element or property, is it moving, how fast | Also moves that have not begun | Full | deep player: stop by element... |
| Two moves of one property | The last one wins, or ends all others (`takeover`) | Most: core timeline supports opt-in numeric addition | takeover: ..., deep player: takeover "all"... |
| Putting styles back | `!important`, shorthands, attributes, the same child nodes, no empty `style` | Full | deep player: restore is exact... |
| Reusable effects, finding by id | `Motion.effect`, `Motion.named` | Full | deep player: ids and named effects |
| The same timeline twice, nested, changed while playing | The newer player takes over | Full | deep player: the same timeline... |
| New random or relative values on each repeat | Not there. Start a new move in `onComplete` | Not done | |

### Scroll

| Capability | Ours | How deep | Test |
|---|---|---|---|
| Start and end | Words, numbers, functions, `+=50vh`, `max-=100`, another element, clamped | Full | deep scroll: every way to write... |
| Pins in flex, grid, inline, centred, shifted parents | Neighbours do not move; what `main > *` gave is kept | Most: rules for the children of a pinned element can be lost | deep pin: a stretched flex row, and six more |
| Pin inside a pin, triggers inside a pinned part | Counted by itself | Full | deep pin: one pin inside another... |
| Several pins on one element, removed in any order | Yes | Full | deep pin: several pins... |
| Scaled parents, another element, tables, fixed, hidden, removed | Yes; a table row gets no room after it | Most: not in tilted parents | deep pin: another element..., triggers and pins inside a scaled parent |
| Content that grows, late fonts and images, new window size | Measured again, the reader stays in place | Most: images and fonts are only listened for, not tested | deep pin: the pinned part grows... |
| Address bar, rubber band, finger at rest | No new measuring, no false leaving, no snap under a finger | Most: real touch in Chrome, not on a phone | deep scroll: an address bar... |
| Soft scrub, labels while scrubbing, timelines rebuilt for a new size | Yes | Full | deep scroll: scrubbing calls back... |
| Snap | Nearest or in your direction, limits, delay, callbacks, cut short and tried again | Full | deep snap: ... |
| Fast leaving, preventing overlaps, on and off again | `fastEnd`, `alone`, `disable`, `enable` | Full | deep scroll: leaving fast..., switch off and on... |
| Sideways rows with triggers inside | Also the Tab key | Most: child pins and snaps work for linearly driven tracks | scroll: a sideways section... |
| Groups | Interval, a changing maximum, elements added later | Full | deep scroll: groups that grow... |
| Boxes scrolled by something else | Pins are moved by hand there | Most | deep scroll: a box scrolled by... |
| Scroll to a place | Both axes, steps, margins, pinned targets, focus | Most: only one box at a time, not all around it | deep scroll: scroll-to with both axes... |
| Links, back button, reload | Address, focus and place are kept, also with pins | Full | deep scroll: links on the page... |
| Smooth wheel | Real scrolling: keys, search and screen readers work. Dialogs and inner boxes keep the wheel | Most: the wheel only. Touch stays as the phone does it, on purpose | scroll: smooth wheel..., deep smooth: ... |
| Speed, lag, images that fit their frame | Yes | Full | deep parallax: ... |
| 200 triggers and 20 pins | About 20 to 40 ms to measure and 0.1 ms a frame on a slow machine | Full | deep scroll: 200 triggers... |

### Drag and sort

| Capability | Ours | How deep | Test |
|---|---|---|---|
| Turned, scaled, mirrored, tilted parents; SVG | Stays under the pointer, bounds included | Most: optional HTML perspective plane for drag | deep drag: stays under the pointer..., SVG shapes... |
| Fixed elements, boxes inside boxes near an edge | The inner box scrolls first | Full | deep drag: a fixed element... |
| Two fingers, press and hold, swipe to scroll | Yes | Full | deep drag: two fingers..., press and hold... |
| Escape, off, a button let go outside the window | Ends cleanly | Full | deep drag: Escape puts it back... |
| Bounds that follow the window, limits of a throw, turning within limits | Yes | Full | deep drag: bounds that follow... |
| Several together, resistance, places to drop on | Yes | Full | deep drag: several together... |
| Fields, links, buttons, right click, another element's event | Yes | Full | deep drag: fields can be used..., started from another... |
| Overlap | Exact area, also when turned | Full | deep overlap: ... |
| Sorting | Different heights, grids, several lists, refusing lists, keys, own words, Escape, long lists that scroll | Most: nearest-list ownership and grouped sorting | sortable: ..., deep sortable: ... |

### Gestures

| Capability | Ours | How deep | Test |
|---|---|---|---|
| One push of a trackpad is one step | Its tail is ignored, a stronger push counts | Most: with imitated trackpads | deep gestures: one push... |
| Lines and pages, tolerance, one direction, ignored parts, prevented or not | Yes | Full | deep gestures: lines and pages... |
| Added up per frame, stop, turning round, tap, pause, off | Yes | Full | deep gestures: added up... |
| Boxes inside that scroll, fields, scrolling as a source | Yes | Full | deep gestures: a box inside... |
| Pinch | Two fingers, wheel with Ctrl, Safari's own events | Partial: Safari's are imitated | deep gestures: pinch..., gestures: swipe and pinch... |

### Layout

| Capability | Ours | How deep | Test |
|---|---|---|---|
| Scaled, turned, tilted parents | Begins and ends within half a pixel | Most: turning ancestors get screen-center correction | deep layout: begins exactly... |
| Elements that turn on the way | The short way round | Most: a turned element that also changes shape grows evenly | deep layout: elements that are turned... |
| Round corners, pills, shadows, images | Corrected in every frame | Most: computed shadow layers interpolate and compensate scale | deep layout: circles, pills... |
| Text not stretched, out of the flow, on top, stopped halfway | `resize`, `absolute`, `zIndex` | Full | deep layout: real sizes... |
| Compare two states, fit one onto another | Yes | Full | deep layout: compare two states... |
| Leaving, grandchildren, 500 at once | About 70 ms to begin, 2 ms a frame | Full | deep layout: leaving from... |
| Shared ids, interrupted, moved to another parent | Keeps place and speed | Full | layout: ... |

### Structure, tools, robustness

| Capability | Ours | How deep | Test |
|---|---|---|---|
| Scopes | Later additions, code after `await`, mistakes halfway, ignored parts | Full | deep scope: ... |
| Several conditions with their values | Yes | Full | deep media: ... |
| React | Strict mode, new values, events after it has gone | Most: the test imitates React; tried once by hand with React 19 | deep react hook: ... |
| Server rendering | These two files do nothing there | Partial: `motion.js` itself must be loaded in the browser | deep server: ... |
| Vue, Svelte, Next | Lifecycle helpers and injected lifecycle tests | Most: real frameworks pending | |
| Inspector | Kept after a reload, several at once, hidden, label keys | Most: zoom and nested first-traversal rows | deep inspector: ... |
| Path editor | Undo, grid, handles in one line, round and sharp, closed shapes | Most: several paths with separate histories and an easing curve editor | deep path editor: ... |
| Safari and Firefox | Reviewed, **not run**. New features are taken away in a test | Partial | deep browsers: ... |
| 10,000 made and killed, 500 elements, 8,000 random orders | No error, no leftover | Full | deep robust: ... |
| Mistakes in plain words | Yes | Most | deep errors: ..., errors say what is wrong |

### Still shallower, and why

- **Other browsers.** Only Chrome could be run. The npm and pip packages for Firefox and WebKit are small installers that fetch the browser from elsewhere, so none could be had. Expect surprises in Safari first.
- **Years of real pages.** A mature library has met thousands of odd pages. Random orders found about ten mistakes here that no planned test had found, so more will turn up.
- **Real devices.** Phones, trackpads and pens were imitated through Chrome.
- **Pins need a box.** That gives pins that never shake, but rules that name the parent can miss.
- **Touch is not smoothed**, and scrolling is never taken over. That is a choice.

## Area 1 browser compatibility review

| Capability | Depth | Cases reviewed and tests |
|---|---|---|
| Styles and geometry | Most | Typed OM absent, unresolved widths, class diffs, property enumeration, missing style in an iframe, detached HTML, MathML, SVG, custom properties, absent image cross-fade. See `without Typed OM, Segmenter, cross-fade or Array.at` and `unusual targets`. |
| Text and paths | Most | Segmenter absent, Indic conjunct, emoji ZWJ, flags, skin tones, combining marks, CJK punctuation, fallback words, backward text, nested easing without Array.at. See `without Typed OM, Segmenter, cross-fade or Array.at`. |
| Live page | Partial | ResizeObserver absent, pointer capture absent, lost pointer capture, visual viewport absent, scrollend absent, Web Animations absent, fonts absent, checkVisibility absent, reportError absent, inert absent, shadow stylesheet fallback, strict CSP, late DOM resize, matchMedia, mouse, keyboard and touch. See `deep browsers`; real Firefox, WebKit, Safari 15 and device input remain in handoff. |

## Area 2 measurement review

| Capability | Depth | Cases reviewed and tests |
|---|---|---|
| Length snapshots | Most | Positive, negative and zero lengths, px, em, rem, ch, viewport, container, absolute units, percent, calc, min, max, clamp, var, relative deltas, font-size changes, transformed border boxes, hidden and detached targets, classes, keyframes, nested repeats. See `reread: units, keyframes, nested paths and named SVG lengths`, `x and y in em, rem, cm, calc, clamp, vmin, turns`. |
| Geometry refresh | Most | Absolute and percentage draw, pathLength, non-scaling stroke, path data changes, path element transforms, alignment targets, parent transforms, transform origin, reverse samples, late seek, shared child, yoyo. See `reread: units, keyframes, nested paths and named SVG lengths`. Callback layout flips and arbitrary generated values still require a rebuild. |
| Resize notifications | Partial | Container changes, viewport events, coalescing, explicit refresh, disposal, missing observer, scoped ownership. See `measurement watcher`. Keep the watched box outside the animated dimensions to avoid feedback. |

## Area 3 timing review

| Capability | Depth | Cases reviewed and tests |
|---|---|---|
| Nested refresh and selection | Most | Random literals, callback endpoints, repeat delay, yoyo pairs, reverse, cold seek, end seek, shuffled seek, cache eviction, cloned child, deep ID, prop, target and data, removing across rounds, retained siblings, bounding times. See `nested refresh: stable new endpoints, yoyo pairs and deep drop`. Parent-time filters apply to direct moves. Nested keyframe refresh and arbitrary callback layout remain open. |
| Sharing one value | Most | Replacing and adding, two offsets, negative offsets, explicit start, relative offset, exact final, drop and remove, shared target, multiple properties, soft overwrite, invalid nonnumeric input, delay, overlapping limits, blur, nested tracks. See `additive moves compose independently with replacement and can be dropped`. |
| Undo | Most | Target restyle, original parent, sibling order, absent class, one or repeated seeks, CSS priority, physics and path transforms, child nodes, reapply after undo. See `undo restores a flip target and an absent class attribute` and `undo puts the page back`. Arbitrary layout callback side effects beyond listed targets are outside the snapshot. |

## Area 4 SVG review

| Capability | Depth | Cases reviewed and tests |
|---|---|---|
| Curved morph | Most | Cubics, quadratics, arcs, lines, shorthand, relative commands, mixed contours, open to closed, holes, empty parts, unequal lengths, rotated or reversed winding, exact endpoints, per-part offsets, automatic start, shuffled seek, precision, very short segments. See `SVG curves: handles, per-part start and open and closed endpoints`. |
| Sequential drawing | Most | Unequal and equal parts, prestart, midpoint, finish, restoration, replay, single path, empty path, fractional duration, dash patterns, inherited styling, scaling. See `SVG drawParts reveals unequal strokes one by one`. Fill and ID-based styling need separate authoring. |
| SVG text and perspective | Partial | Existing tspan, joined letters, ligatures, whitespace, Unicode, class and vars, opacity, node identity, explicit path alignment under perspective, large boxes, edge-on and tilted sources. See `SVG split uses tspans` and `SVG path alignment through a perspective parent`. |

## Area 5 text review

| Capability | Depth | Cases reviewed and tests |
|---|---|---|
| Text paint | Most | First-letter size, weight, family, style, color, spacing, alignment, parent gradient phase, transparency, nested markup, plain-text restore, width changes, fallback browser segmentation. See `text paint: first letter and a shared gradient survive a cut`. Complex multi-layer backgrounds and pseudo-element box decorations remain shallow. |
| Word transitions and width | Most | Old and new classes, retained tags, bare markup, exact endpoints, reverse, erase, words versus letters, old node restoration, inline display, padding, explicit width, stable endpoint width, different glyph sets, bounded layout. See `text: classes on old and new words and fixed scrambling width`. |
| Responsive splitting and Unicode | Most | Lines, words, glyphs, resize, fonts, manual refresh, kill, scope, SVG tspan, bidi, Urdu and Hindi shaping, Korean Jamo, emoji tags, flags and skin tones, ligatures. See `text resize` and `without Typed OM, Segmenter, cross-fade or Array.at`. |

## Area 6 CSS review

| Capability | Depth | Cases reviewed and tests |
|---|---|---|
| CSS shapes and gradients | Most | Relative and absolute commands, hline, vline, quadratic and cubic handles, close, matching and different signatures, missing shape support, percentages versus pixels, hints, implicit stops, mismatched hints, color space, degenerate stops, exact endpoints. See `CSS shape commands` and `CSS styles: hints and implicit stops`. Arc syntax and advanced reference boxes need more work. |
| Filters and grids | Most | Shared and different URLs, missing URL, blur, brightness, order, drop-shadow, auto-fit, auto-fill, fixed counts, fr versus px, endpoints, implicit gaps and resize. See `CSS styles: filter references` and `corner radius pairs, grid tracks`. Track gaps still change discretely. |
| 3D transform values | Most | X to Y axes, normalized axes, angle units, sign and shortest path, zero rotation, depth at zero and stretched, translation, CSS priority and original matrix. See `CSS styles: arbitrary rotation, shallow and stretched matrices`. The singular case keeps a residual matrix. |

## Area 7 coupled physics review

| Capability | Depth | Cases reviewed and tests |
|---|---|---|
| Forces and collision | Most | 2D and 3D, empty/oversized inputs, axis and diagonal gravity, arbitrary wall normals, wall offset, fixed bodies, small bodies, unequal masses, radius zero, elastic and inelastic bounce, exact free flight, overlap, coincident centers, simultaneous contacts. See `coupled physics: elastic bodies, slope, links, and shuffled seeks`. |
| Constraints and time | Most | Two-link chain, held anchor, unequal masses, shifted start, rest length, invalid indices, self-link, frozen seek order, reverse, exact samples, fixed steps, memory cap, duration clamp, random access, abrupt contact, quiescent stops, default/invalid step rates and nonfinite inputs. See `coupled physics: elastic bodies, slope, links, and shuffled seeks`. Integration is numerical. Continuous collision response is open. |

## Area 8 scroll review

| Capability | Depth | Cases reviewed and tests |
|---|---|---|
| Sideways scrolling | Most | Pin a descendant, forbid the track, seek vertical outer scroller, sideways positions, offsets, boundaries, snap progress, directions, cancellation, keyboard Tab, reversed pass, resize, cleanup, desktop wheel. See `sideways pin and snap use the outer scroll axis`. Nonlinear track mapping and multiple competing snaps need more work. |
| Pin geometry and refresh | Most | Flow parent, descendant selectors, fractional flex sizes, flex column, grid, scroll room, margin restore, pinSpacing, inline elements, fixed and absolute elements, scaled or tilted parent, late font and image listeners, late growth, anchor position, zoom and phone address bars. See `flow pin keeps direct-child rules active` and `deep pin:`. Real mobile tests are pending. |

## Area 9 drag review

| Capability | Depth | Cases reviewed and tests |
|---|---|---|
| Nested and selected sorting | Most | Inner and outer list, deepest destination, one item, group, selection predicate, same-list moves, cross-list accept, refusing one member, selection order, keyboard, focus, announcement, pointer, Escape, scaled scroller, cleanup, cycle prevention. See `nested sortable moves a selected group` and `deep sortable`. |
| Perspective and pen | Most | Vector translation, rotated and perspective parent, fixed baseline, pointer slop, flat and tilted geometry, remeasurement, local bounds, numeric x and y, pointer type, move, pointer cancel, restore. See `projective drag keeps a pen pointer over its target`. Device pen and long touch tests remain open. |

## Area 10 gestures and layout review

| Capability | Depth | Cases reviewed and tests |
|---|---|---|
| Pinch sessions | Most | Start/end, wheel deltas, line/page units, total scale, total rotation, native duplicate input, native end, touch pair, third contact, lost focus, idle, disable, pause, missing coordinates, invalid scale, keyboard modifiers. See `pinch lifecycle merges native gesture duplicates` and `deep gestures: pinch in Safari's own words`. Real hardware is open. |
| Turning and resizing | Most | Parent turn, child correction, ancestor and child translation, mirrored parent, replay, pause, release, shadow units, inset, multiple shadows, switched color, radius, size change, rotate and resize, implied transform origin, aspect change, hanging layouts. See `layout balances a child` and `deep layout:`. Perspective and complex transformed resize remain shallow. |

## Area 11 effects review

| Capability | Depth | Cases reviewed and tests |
|---|---|---|
| Text effects | Most | Horizontal wave, wave phase and envelopes, negative and positive height, direction, no spin, squash, rebound, neon reversed state and rate, channel order, oversampling, seed, drift, extrusion tilt, layers and appearance, flip direction and distance. See `motion-fx-options.mjs`. |
| Layers and shapes | Most | Parallax depth, negative depth, from offset, z, yoyo, off-center vignette, radii, softness, narrow and wide scan lines, signed speed, ellipse orbit, arc spread, ring start, cap, counterclockwise and small targets, end values, reverse seeks and cold frames. See `motion-fx-options.mjs`. The existing font-backed pixel suite is pending. |

## Area 12 tools review

| Capability | Depth | Cases reviewed and tests |
|---|---|---|
| Inspector and editors | Most | Zoom, time ruler, scrolling, nested rows, repeated child, child ID, reset, persistence, multiple inspectors, hidden control, detached pointer listeners, independent path histories, copy, valid eased curves, invalid vertical/reversed paths, multiple contours, cancel and disposal. See `tools: zoomed inspector` and `deep inspector`. Retime bars show the first traversal's linear placement. |
| Framework lifecycle | Most | Vue mount and remount, hooks without element, active and dead handlers, Svelte cleanup, server import, Next async load, error route, stale load, duplicate cleanup, no React dependency in engine, component-local scope. See `motion-frameworks.mjs`. Integration with installed frameworks is pending. |

## Area 13 workshop review

| Capability | Depth | Cases reviewed and tests |
|---|---|---|
| Interactive example page | Most | Engine fallback display, measurement slider, seek and repeat controls, additive move, SVG morph and draw, bilingual text, mixed CSS, collision replay, sideways scroll, nested selections, pinch and drag, layout turn, eleven effects, inspector zoom, path and easing editing, framework examples, mobile width, keyboard focus, labels, reduced motion and repeated input. See `demo page: no errors` and `demo workshop: all areas are reachable and controls work`. Real-device layout and full visual inspection remain pending. |
