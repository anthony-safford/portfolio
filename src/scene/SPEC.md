---
parent: docs/INTENTION.md#the-site
refs: []
---

# Scene

The runtime that makes a sheet's art live: it stacks a sheet's layers, drifts them against the pointer, folds them up on arrival, runs the fixed light and the motes, draws particles and the turning leaf on the graphics card, and steps quality down when a device cannot keep up. It holds the six board features of epic 4: the Scene Runtime, Lazy Full-Motion Timelines, Lighting, Shading and Motes, WebGL, Adaptive Quality, and the Frame Bench. All of them cover the site's purpose, because a scene that moves smoothly on a modest laptop is care that a visitor can feel; the leaf also covers Navigation.

The boundary with its neighbours:

- `src/shared` holds what a piece is (the drawing of a light card, a mote field's rules, a glint's multiples). The scene decides when and where each piece is shown and hands it its inputs.
- `tools/pipeline` makes the layers and writes the scene description that this runtime reads.
- `src/shell` mounts and unmounts a sheet and turns the leaf. The scene is a library that sheets use; the shell does not import it, and the scene does not import the shell or any sheet.
- Each sheet's spec holds what is specific to it: its layer amplitudes and order, its light mask, its effects.

The scene imports only `src/core`, `src/tokens` and `src/shared`. The values below are the sealed demos' (`prototypes/*-final/index.html`), and the speed findings come from `prototypes/workshop-final/OPTIMIZATION.md`.

Proof types: `utest` (a unit test, no browser), `itest` (a test in a real browser or on the built site), `vtest` (a screenshot test against a sealed still). Lines marked **by eye** are judged when a sheet is sealed and carry no id.

## Scene Runtime

### Purpose

Give every sheet the same depth: layers that sit one behind another, drift a little against the pointer at their own rates, and fold up when the sheet arrives, so a flat stack of cut paper reads as a small stage.

### Scope

In: the scene description the runtime reads, the stage and layer geometry, the pointer and its smoothing, the layer shift, the travel offset, the pop-up arrival, ambient loops, the use of the shared ticker, and clean unmounting. Out: how layers are made and what they are made of (`tools/pipeline`), the pieces drawn inside layers (`src/shared`), the sheet's own layer list and amplitudes (each sheet's spec), the mounting contract (`src/shell`).

### Behaviour

**Scene description.** A sheet hands the runtime a typed description: a Scene holds Layers, and a Layer holds Parts. Each layer states:

| Field   | Meaning                                                                                                                             |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `id`    | its name, unique in the scene                                                                                                       |
| `kind`  | `far` (seen through openings), `depth` (0 to 4), `shade`, `glow`, or `live` (holds only moving pieces such as canvases and figures) |
| `amp`   | its drift amplitude; negative for a far layer, which drifts against the others                                                      |
| `order` | its place in the arrival, a number such as 0, 1.4 or 3.6                                                                            |
| `hinge` | `base` (rises from its foot) or `top` (drops from its top edge, as a front frame does)                                              |
| `box`   | its extent in scene units, `[0, 0, 1600, 900]` (the stage) unless the description gives another, for a layer wider than the stage   |

Layers are stacked in the order given. The runtime draws nothing of its own: a layer's art is an image or markup the pipeline made, and the prerendered page already holds it (`tools/pipeline`, the markup for the page). The runtime finds each layer in the page by its `id` and creates only a layer that is missing, so the art is on screen before any script runs.

**Stage and layers.** The scene is drawn on the 16:9 stage (1600 by 900 units). Every layer is 106 per cent of the stage's width and height and centred on it, which leaves 3 per cent of overscan on every side that the drift may reveal and never more (`src/tokens`). A layer whose description gives a `box` is instead as wide and as tall as its box, at the same scale (one unit is 1.06 × W ÷ 1600 pixels), and sits where the box puts it; how far such a layer may drift is set by its sheet's spec.

**The pointer.** The runtime reads the pointer over the stage and expresses it as a fraction of the stage's width and height from its centre, clamped to −0.6 to 0.6 on each axis. A touch pointer does not count, and neither does a pointer that has left the window. With no pointer the target is the centre. The target is multiplied by the motion token `depth.driftScale`, which is 0 in Reduced motion, so a Reduced visitor's scene has no drift and no code branches on a flag.

**Smoothing.** The smoothed pointer closes half of its gap to the target every `pointer.halfLifeMs` (187 ms), whatever the frame rate. This is the sealed feel (0.06 of the gap per frame at 60 frames a second) made independent of the screen: a 165 Hz screen must not feel quicker than a 60 Hz one. The time passed comes from the shared ticker, so it is never more than 100 ms.

**The layer shift.** Each frame a layer is moved, in pixels, by

- across: −pointer × `amp` × 1.4 × W ÷ 1600
- down: −pointer × `amp` × 0.7 × W ÷ 1600

where W is the stage's width in pixels and the pointer is the smoothed one. A layer with a negative amplitude therefore moves with the pointer while the others move against it. The sealed demos' amplitudes run from −9 to 44, and the furthest sealed drift is 30.8 units (`parallax.reachX`).

**Travel offset.** During a turn the shell may hand the runtime a travel offset, a position from −1 to 1 on each axis. The runtime adds it to the target pointer, multiplied by `depth.travelScale` (0 in Reduced), so layers drift against the turn at their own rates. How the shell computes the offset is set when the turn is built (Open questions: Travel offset).

**A sheet's own offset.** A sheet may set an offset, in scene units, for any of its layers. The runtime adds it to the layer's shift in the same write and does not scale it by the pointer. The Exhibition uses it to walk its hall.

**The fixed light.** A scene has one light, and its cards never follow the pointer the way art does. The shade layer's amplitude is the value `src/shared` gives it (0 on every sheet but the Exhibition, whose shade drifts by 12 with the arcade it falls from), and the glow layer's is the small value that holds it on its opening (`src/shared`, Light Cards). The runtime applies the same shift formula to them and nothing else.

**One glint.** The runtime hands each shared glint the smoothed pointer's horizontal position in the same frame as the layer shift. The glint's own multiples are in `src/shared`.

**The ticker.** A mounted scene subscribes to the shared ticker once, and does all of its per-frame work in that one call: the pointer, the layer shift, the glints and the motes. It never asks for animation frames itself. When the smoothed pointer has settled on its target (within 0.0005 of it), no travel offset is moving and nothing else is changing, the frame writes nothing to the page, because a still write each frame costs a compositor pass for no change.

**Pop-up arrival.** When a sheet arrives, each layer folds up from flat like a pop-up page, as the sealed demos do: it turns about its hinge from 84° flat to upright, seen with a perspective of 1400 px, on the curve `cubic-bezier(.2, 1.25, .4, 1)`, which overshoots a little and settles. A layer starts `order` × `arrival.staggerMs` + `arrival.firstDelayMs` after the arrival begins, and takes `arrival.popMs`. Layers of kind `live` appear in place, unless their description gives a `hinge`, in which case they fold up on it like the others. In Reduced motion `arrival.popMs` is 0, so every layer is upright at once. The pop plays once each time the sheet is mounted, and a pointer move never replays it. When it begins during a turn is an open question (Open questions: When the pop plays on a turn).

**Ambient loops.** Small things move for ever: wheels turn, flames flicker, banners sway, birds bob. A sheet registers each loop with the runtime instead of starting it alone. WHILE `ambient.isPlaying` is false (Reduced motion) every registered loop is paused, and it resumes when the value changes back. A loop's rest pose is the one the sealed still shows.

**Ready.** The sheet reports `ready` when its art is in place. The pop does not need to have played, because it plays as the sheet is revealed.

**Unmounting.** The scene gives back everything it took: its ticker subscription, pointer and resize listeners, observers, canvases, graphics contexts and registered loops.

**Resizing.** When the stage changes size the runtime re-fits its canvases to the new size and device pixel ratio. It waits 300 ms after the last change, and skips the work when the scale has changed by less than 2 per cent.

### Criteria

#### A scene is built from its description

`req~scene-layers-built~1`

WHEN a scene is built from a description, the runtime SHALL find each layer that the prerendered page already holds by its `id`, SHALL create any that is missing, SHALL keep the layers in the order given, each with its kind, amplitude, order and hinge, and SHALL draw nothing that the description does not hold.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A layer is 106 per cent of the stage

`req~scene-layer-span~1`

Every layer SHALL be 106 per cent of the stage's width and height and centred on the stage, unless its description gives a `box`, in which case it SHALL fill that box at the same scale.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### The pointer is clamped

`req~scene-pointer-clamped~1`

The pointer SHALL be measured from the stage's centre as a fraction of its width and height, and SHALL be clamped to −0.6 and 0.6 on each axis.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### No pointer means the centre

`req~scene-pointer-none~1`

IF the pointer is a touch, has left the window, or has not yet been seen, THEN the target SHALL be the centre of the stage.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### Drift follows its token

`req~scene-drift-token~1`

The target pointer SHALL be multiplied by `depth.driftScale`, so that WHILE the motion mode is Reduced every layer rests at the centre, and no code SHALL branch on the mode to get this.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### Smoothing does not depend on the frame rate

`req~scene-smoothing-half-life~1`

The smoothed pointer SHALL close half of its gap to the target every 187 ms, so that after 1 second it SHALL be the same, within 0.001, whether frames came at 60 Hz or at 165 Hz.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A layer shifts by its amplitude

`req~scene-layer-shift~1`

A layer SHALL be shifted by −pointer × `amp` × 1.4 × W ÷ 1600 across and −pointer × `amp` × 0.7 × W ÷ 1600 down, in pixels, where W is the stage's width in pixels; for an amplitude of 30, a pointer at (0.3, −0.2) and a W of 1600, the shift SHALL be (−12.6, 4.2).

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A far layer drifts the other way

`req~scene-far-opposite~1`

IF a layer of kind `far` has an amplitude of zero or more, THEN the build check SHALL fail.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### Drift never shows the edge of a layer

`req~scene-overscan-held~1`

IF any layer's furthest shift, at a pointer of 0.6 on each axis, is more than 3 per cent of the stage's width across or of its height down, THEN the build check SHALL fail.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A sheet's own offset moves its layer

`req~scene-layer-offset~1`

WHEN a sheet sets an offset for a layer, the runtime SHALL add it to that layer's shift in the same write, SHALL NOT scale it by the pointer, and SHALL NOT let it change the layer's amplitude.

Covers:

- `feat~site-purpose~1`
- `feat~navigation~1`

Needs: utest

#### Travel drifts the layers

`req~scene-travel-offset~1`

WHEN the shell hands over a travel offset, the runtime SHALL add it to the target pointer multiplied by `depth.travelScale`, and WHILE the motion mode is Reduced no layer SHALL move because of it.

Covers:

- `feat~site-purpose~1`
- `feat~navigation~1`

Needs: utest

#### The light only drifts by its own amplitude

`req~scene-light-fixed~1`

A layer of kind `shade` and a layer of kind `glow` SHALL each have the amplitude that `src/shared` gives it (0 for a shade layer on every sheet but the Exhibition), and neither SHALL be moved by anything except the layer shift and the travel offset.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A glint moves in step with the layers

`req~scene-glint-same-frame~1`

In every frame, the runtime SHALL hand each glint the smoothed pointer from the same step that moved the layers.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### One subscription per scene

`req~scene-single-subscription~1`

A mounted scene SHALL hold exactly one subscription to the shared ticker, and none once it is unmounted.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### The scene asks for no frames itself

`req~scene-no-own-frames~1`

IF any file in `src/scene` asks for animation frames, THEN the lint check SHALL fail.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A settled scene writes nothing

`req~scene-settled-quiet~1`

WHILE the smoothed pointer is within 0.0005 of its target and nothing else is changing, a frame SHALL write no layer transform to the page.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### Unmounting gives everything back

`req~scene-unmount-clean~1`

WHEN a scene is unmounted, it SHALL have removed its ticker subscription, its listeners, its observers, its canvases, its graphics contexts and its registered loops.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### A resize is settled before it is drawn

`req~scene-resize-refit~1`

WHEN the stage changes size, the runtime SHALL re-fit its canvases 300 ms after the last change, and SHALL do nothing if the scale has changed by less than 2 per cent.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### The pop follows the schedule

`req~scene-pop-schedule~1`

A layer SHALL begin to fold `order` × `arrival.staggerMs` + `arrival.firstDelayMs` after the arrival begins, SHALL take `arrival.popMs`, and SHALL turn from `arrival.foldDeg` to upright on the curve `cubic-bezier(.2, 1.25, .4, 1)` with a perspective of 1400 px.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### Each layer hinges where it should

`req~scene-pop-hinge~1`

A layer whose hinge is `base` SHALL turn about its foot, a layer whose hinge is `top` SHALL turn about its top edge, and a layer of kind `live` SHALL appear in place unless its description gives a hinge, in which case it SHALL fold up on it.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### Reduced motion skips the pop

`req~scene-pop-reduced~1`

WHILE the motion mode is Reduced, every layer SHALL be upright from the moment the sheet is shown, with no animation.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### The pop plays once

`req~scene-pop-once~1`

The pop SHALL play once each time a sheet is mounted, and SHALL NOT replay on a pointer move or a resize.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### Ambient loops follow the mode

`req~scene-ambient-pauses~1`

WHILE `ambient.isPlaying` is false, every registered ambient loop SHALL be paused, and WHEN it becomes true again they SHALL resume, with no reload.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### A sheet is ready before its pop

`req~scene-ready-art-only~1`

The sheet SHALL report `ready` when its art is in place, and SHALL NOT wait for the pop to play.

Covers:

- `feat~site-purpose~1`
- `feat~navigation~1`

Needs: itest

#### The scene's imports are limited

`req~scene-imports~1`

IF any file in `src/scene` imports from an area other than `src/core`, `src/tokens` or `src/shared`, THEN the lint check SHALL fail.

Covers:

- `feat~site-purpose~1`

Needs: utest

### Open questions

1. **Travel offset.** No sealed demo drifts its layers during a turn, so the offset's size is unsealed. Draft position: the shell computes it from the turn's progress and direction, along the axis of travel, peaking at 1 mid-turn, and the layers use the same amplitudes as at rest. Undecided: the curve and the peak, which are judged by eye when the turn is built.
2. **When the pop plays on a turn.** Draft position: it begins as the turn begins, so the destination assembles under the lifting leaf and settles about 600 ms after the leaf has landed (the last layer in the sealed Pumping Station is 528 ms late and takes 850 ms, against a 760 ms turn). Undecided: whether that reads well, which is judged by eye when the turn is built.

## Lazy Full-Motion Timelines

### Purpose

Keep the first load small: the library's small build serves single animations, and its full build, which adds timelines and sequences, is only fetched by a sheet that choreographs several movements together.

### Scope

In: how the full build is fetched, shared and failed. Out: the library choice and the adapter's interface (`src/core`), the binding that imports the library (`src/shell`, the one door the core spec names), what any sequence looks like (each sheet).

### Behaviour

The adapter's binding offers a `loadTimelines` call, and the adapter's interface in the core names it, so a sheet reaches the full build without importing the library. The full build is its own chunk of the built site, about 31 KB compressed (measured on 18 Dec; the small build is about 3 KB). It is not part of the shell's entry or of any sheet's entry. A sheet whose first view needs a sequence calls `loadTimelines` while it mounts and reports `ready` once it has loaded; a sheet that needs one later calls it when it first leans toward the action. The call returns one shared promise, so the chunk is fetched once however often it is asked for.

Sequences made through the full build take their durations from the motion tokens, so in Reduced motion they jump to their end state and report completion at once.

When the chunk cannot be fetched (the visitor is offline, say), the promise fails, the sheet stays in its resting pose, its ambient loops keep going, and the shell is not held up.

### Criteria

#### The full build is its own chunk

`req~timeline-own-chunk~1`

The built site SHALL hold the full build in a chunk of its own, and no entry of the shell or of any sheet SHALL import it statically.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A sheet without sequences never fetches it

`req~timeline-not-fetched~1`

WHEN a sheet that uses no sequence is visited, the browser SHALL NOT request the full build's chunk.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### It is fetched once

`req~timeline-loaded-once~1`

WHEN `loadTimelines` is called more than once, whether together or one after another, the full build SHALL be fetched once and every call SHALL receive the same result.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A sheet waits only for what its first view needs

`req~timeline-ready-waits~1`

IF a sheet's first view uses a sequence, THEN the sheet SHALL NOT report `ready` until the full build has loaded; otherwise the sheet SHALL report `ready` without waiting for it.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A failed fetch leaves the sheet resting

`req~timeline-failure-rests~1`

IF the full build cannot be fetched, THEN `loadTimelines` SHALL fail with an error, the sheet SHALL stay in its resting pose with its ambient loops running, and the shell SHALL NOT be held up.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### Sequences honour Reduced motion

`req~timeline-reduced~1`

WHILE the motion mode is Reduced, a sequence made through the full build SHALL jump to its end state and report completion once, at once.

Covers:

- `feat~site-purpose~1`

Needs: utest

### Open questions

None.

## Lighting, Shading and Motes

### Purpose

Run the scene's one light and its drifting motes: choose each light card's form for the quality tier, host the motes' canvas, and step the field every frame.

### Scope

In: when and how the runtime applies `src/shared`'s light cards and mote field. Out: what a card or a mote is (`src/shared`), where a sheet's light falls and its motes begin (each sheet's spec), the particles a sheet draws for its own events.

### Behaviour

**Cards.** The runtime puts each glow and shade layer at the place the sheet's description gives it and gives the shared card the quality tier. Full draws a glow with the screen blend and a shade with the multiply blend; Lite draws the same shapes as plain translucent gradients. The runtime can change a card from one form to the other while the sheet is showing, without remounting it. In the sealed Pumping Station the two blends cost about 10 of 16 frames a second on a software-drawn screen, and about 7 per cent on a real card in Firefox (99 to 106 frames a second), which is why Lite drops them.

**Mote canvas.** One canvas draws the whole field. It is a fixed layer of the scene, is sized to the stage at the device's pixel ratio, and draws through the particle drawer (the WebGL section below). Each frame the runtime steps the field by the time passed with the smoothed pointer and the sheet's light mask, then draws it. WHILE the motion mode is Reduced the field does not step, so the runtime draws it once at its seeded rest positions and again only when the stage is resized.

### Criteria

#### The tier picks each card's form

`req~lighting-tier-form~1`

WHEN the quality tier is Full, the runtime SHALL give each glow card the screen blend and each shade card the multiply blend, and WHEN it is Lite, SHALL give each the plain gradient form of the same shape.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### A card changes form in place

`req~lighting-tier-live~1`

WHEN the quality tier changes while a sheet is showing, the runtime SHALL change every light card to the new form at once, without remounting the sheet or replaying its pop.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### The mote field has one canvas

`req~lighting-mote-canvas~1`

The scene SHALL draw its motes on one canvas, a fixed layer sized to the stage at the device's pixel ratio.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### The field steps with the frame

`req~lighting-mote-step~1`

WHILE the motion mode is Normal, each frame the runtime SHALL step the field by the time passed with the smoothed pointer and the sheet's light mask, and SHALL draw it once.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A Reduced field is drawn once

`req~lighting-mote-reduced-once~1`

WHILE the motion mode is Reduced, the runtime SHALL draw the field once at its seeded rest positions and SHALL draw it again only when the stage is resized.

Covers:

- `feat~site-purpose~1`

Needs: utest

### Open questions

None.

## WebGL: Particles and Leaf

### Purpose

Take the two heaviest drawing jobs off the page's own painter and give them to the graphics card: the particle layers, and the turning leaf. The sealed Workshop showed why. Full-screen 2D canvases redrawn every frame were the biggest cost in Firefox (hiding them took the scene from 99 to 158 frames a second), and the leaf built of 3D strips showed hairline seams between strips on real graphics cards.

### Scope

In: the particle drawer and its two back-ends, and the leaf renderer. Out: what any particle is or where it starts (`src/shared` and the sheets), the leaf's timing and its direction (the shell's turn), and how the Workshop's book uses the same mesh for its page turns (the Workshop spec).

### Behaviour

**Particle drawer.** Particles are drawn through one small set of calls (`begin`, `circle`, `seg`, `rect`, `haze`, `add`, `end`) that draws a frame's discs, round-capped strokes, rotated boxes and soft radial puffs, with a normal or an additive blend. It has two back-ends behind the same calls: a WebGL canvas, and a 2D canvas used when WebGL is missing. A canvas that has taken one kind of context cannot give the other, so the choice is made once for each canvas. Each particle layer has its own canvas. In the WebGL back-end every particle is one quad whose shape the fragment shader draws with smooth edges, premultiplied alpha is used throughout, and the shader works at high precision, because at medium precision positions on a 3440-pixel screen are wrong by whole pixels. A lost graphics context is handled: the drawer redraws on the next frame after it is restored. WHILE the quality tier is Lite, `haze` draws nothing.

**The leaf.** The turning sheet is drawn as one mesh bent along a chain of 16 hinges, not as separate strips, with the two faces of the leaf as textures. Each face is a snapshot the browser draws from the sheet's own markup and styles through an SVG `foreignObject`, laid out at the screen's pixel scale, with the fonts it uses embedded so the snapshot cannot be taken before the font arrives. When the leaf has come to rest it stays on screen for three frames before the still sheet replaces it, because real graphics cards show a canvas a little later than a change to the page. Three frames is a starting value, tuned on real screens. The renderer also takes per-frame hinge places, a shade per face per hinge, a gutter-crease value from 0 to 1 and an optional second ply, which the Workshop's page turn uses. The leaf renderer takes its progress from the shell and reports nothing itself, so the shell still tells the navigator, once, when the turn is over.

The shell owns the leaf and its CSS fallback. The renderer is handed to it at start-up through a small interface (Open questions: Where the leaf's interface lives), and where the snapshot is refused or WebGL is missing the shell keeps its own leaf. Snapshots of this kind have been unreliable in Safari, so the visual test runs the leaf in all three engines.

### Criteria

#### Particles go through one set of calls

`req~gl-drawer-calls~1`

The particle drawer SHALL offer `begin`, `circle`, `seg`, `rect`, `haze`, `add` and `end`, and both its back-ends SHALL implement all of them.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### Each layer has its own canvas

`req~gl-canvas-per-layer~1`

Each particle layer SHALL be drawn on a canvas of its own.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### WebGL when it can, 2D when it cannot

`req~gl-fallback-2d~1`

IF WebGL is not available for a particle layer, THEN the layer SHALL be drawn by the 2D back-end with the same calls, and the choice SHALL be made once for each canvas.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### The shader works at high precision

`req~gl-highp~1`

The fragment shader of the particle drawer SHALL declare high precision, and SHALL use premultiplied alpha.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A lost context is recovered

`req~gl-context-restore~1`

WHEN a graphics context is lost and then restored, the particle drawer SHALL draw again from the next frame, with no reload and no error.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### The two back-ends look the same

`req~gl-backend-parity~1`

The same particles, drawn by the WebGL back-end and by the 2D back-end, SHALL differ by a mean of less than 1 of 255 per channel.

Covers:

- `feat~site-purpose~1`

Needs: vtest

#### Lite draws no haze

`req~gl-lite-no-haze~1`

WHILE the quality tier is Lite, the `haze` call SHALL draw nothing.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### The leaf is one mesh

`req~gl-leaf-one-mesh~1`

The WebGL leaf SHALL be drawn as one mesh bent along 16 hinges, with each face of the leaf a texture, and SHALL NOT be made of separate strips.

Covers:

- `feat~navigation~1`

Needs: itest

#### The leaf's faces are snapshots of the sheet

`req~gl-leaf-snapshots~1`

Each face of the leaf SHALL be a snapshot of the sheet's own markup and styles, laid out at the screen's pixel scale, with every font the sheet uses embedded in it.

Covers:

- `feat~navigation~1`

Needs: itest

#### The leaf is held after it lands

`req~gl-leaf-held~1`

WHEN the leaf has come to rest, it SHALL stay on screen for three frames before the still sheet replaces it.

Covers:

- `feat~navigation~1`

Needs: utest

#### The leaf reports nothing itself

`req~gl-leaf-no-report~1`

The leaf renderer SHALL draw the progress that the shell gives it and SHALL NOT report that the turn is over.

Covers:

- `feat~navigation~1`

Needs: utest

#### The shell's own leaf is the fallback

`req~gl-leaf-fallback~1`

IF a face's snapshot is refused or WebGL is missing, THEN the shell SHALL turn its own leaf, and the turn SHALL complete as normal.

Covers:

- `feat~navigation~1`

Needs: itest

#### The leaf looks right in all three engines

By eye: the leaf reads as one smooth sheet turning, with no hairline at any hinge, in Chromium, Firefox and WebKit. A `vtest` fixes a still of the leaf at mid-turn per engine once the look is sealed.

### Open questions

1. **Where the leaf's interface lives.** Draft position: a types-only interface for the leaf renderer, defined in `src/core` beside the animation adapter's, so that the shell and the scene both meet it without either importing the other; the start-up code of the site hands the scene's renderer to the shell. Undecided: whether the core spec takes one more criterion for it (it would be about the same as the adapter's door).

## Adaptive Quality

### Purpose

Let a device that cannot keep up lose its costliest effects and keep its motion smooth, with nothing for the visitor to choose or to notice, and with nothing remembered about them.

### Scope

In: the two tiers, how a slow device is found, and what changes. Out: how each effect looks in Lite (`src/shared` and each sheet's spec), and any cheap-device baseline, which comes after launch.

### Behaviour

**Two tiers.** Full draws everything. Lite draws the same scene with three costs removed: light cards use plain gradients in place of blends, the mote field draws every other mote, and particle haze is not drawn. Nothing else changes: the art, the drift, the motion and the pop are the same, and Reduced motion is a separate matter (it removes travel, and does not change the tier).

**Finding a slow device.** Each sheet that mounts while the tier is Full is sampled. Sampling begins when the pop has finished and runs for at least 2 seconds and at least 30 frames, using the gap between frames that the shared ticker reports. If the median gap is more than 25 ms (below 40 frames a second), the tier steps down to Lite at once. A sample that was interrupted by the tab being hidden is thrown away and started again. The numbers are starting values, to be tuned on an old laptop after launch.

**Step down only.** Once the tier is Lite it stays Lite for the rest of the visit, and later sheets mount in Lite and are not sampled. There is no step back up, because a scene that flips between tiers would flicker.

**Nothing is kept.** The tier lives in memory. The site stores nothing about it: no cookie, no local storage, no session storage, no database. A new visit starts in Full. There is no control for choosing a tier.

**Forcing a tier.** The tests and the frame bench set a tier before the page loads by giving the page a start value (`globalThis.__sceneTier`, `'full'` or `'lite'`). The site never sets it, and while it is set no sampling takes place.

### Criteria

#### A visit starts in Full

`req~quality-starts-full~1`

WHEN a visit begins and no start value is set, the tier SHALL be Full.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A sheet is sampled after its pop

`req~quality-sample-window~1`

WHILE the tier is Full, the runtime SHALL sample each mounted sheet from the end of its pop, for at least 2 seconds and at least 30 frames, using the gaps between frames.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A slow median steps down

`req~quality-step-down~1`

IF the median gap between frames in a sample is more than 25 ms, THEN the tier SHALL become Lite at once.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A fast device stays in Full

`req~quality-stays-full~1`

IF the median gap between frames in a sample is 25 ms or less, THEN the tier SHALL stay Full.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A hidden tab spoils a sample

`req~quality-hidden-restart~1`

IF the tab is hidden while a sample is being taken, THEN the sample SHALL be thrown away and taken again from the next frame the tab shows.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### There is no step back up

`req~quality-step-down-only~1`

WHEN the tier is Lite, it SHALL stay Lite for the rest of the visit, and later sheets SHALL mount in Lite and SHALL NOT be sampled.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### Nothing is stored

`req~quality-nothing-stored~1`

At the end of a visit that stepped down, the page SHALL have written no cookie, local storage, session storage or database entry.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### Lite removes exactly three costs

`req~quality-lite-set~1`

WHILE the tier is Lite, the scene SHALL draw light cards as plain gradients, the mote field with every other mote, and no haze, and SHALL change nothing else about the art, the drift or the pop.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### Reduced motion does not set the tier

`req~quality-reduced-independent~1`

The motion mode SHALL NOT change the tier, and the tier SHALL NOT change the motion mode.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### The tests can force a tier

`req~quality-forced~1`

IF `globalThis.__sceneTier` is `'full'` or `'lite'` when the scene starts, THEN the tier SHALL be that value and no sample SHALL be taken; and no file of the site SHALL set it.

Covers:

- `feat~site-purpose~1`

Needs: utest

### Open questions

None.

## Frame Bench

### Purpose

Measure how smoothly a sheet moves, the same way every time and on any browser, so that a change that makes a sheet slower is seen, and so that the starting values for quality can be tuned on a real old device. The bench reports; it does not yet judge.

### Scope

In: the scripted run, its measures, its report, the switches that turn one cost off, the CI run and the on-device kit. All of it lives in `tools/bench`. Out: any pass mark: the bench is report-only until a baseline from a real old device exists, and the performance budgets (the page's size and Lighthouse scores) belong to the quality gates of epic 1.

### Behaviour

The bench is ported from the sealed kit (`prototypes/workshop-final/tools/perf/kit`). It loads a sheet, waits for its pop, then runs a fixed timeline for each sheet: the pointer moves over the stage on a set path, `x = 0.5 + 0.45 sin(1.3 t)` and `y = 0.5 + 0.4 cos(0.9 t)` of the stage (t in seconds), and the sheet's own keys are pressed at set times, which its spec lists. Frame times are recorded per phase. Each phase reports its frame rate, its median and 95th-percentile frame gaps, the number of gaps over 33 ms, and the number of frames.

A report carries the browser and its version, the device pixel ratio, the window size, the tier, the time taken to be ready, and whether the screen is drawn in software (a WebGL renderer named SwiftShader or llvmpipe). Software-drawn numbers are recorded and are never compared with those of a real graphics card, because the sealed Workshop's headless run looked slower than it was.

A cost can be switched off for one run, by a start value (`globalThis.__sceneBench`, a list drawn from `particles`, `blends` and `webgl`), so that a slow sheet can be narrowed to its cause one switch at a time. Each switch used is written in the report.

In CI the bench runs on every ported sheet in Chromium, Firefox and WebKit and attaches its report to the run. The on-device kit runs the same bench full-screen in a fresh browser profile on a real machine and appends each report to a results file on that machine.

### Criteria

#### The run is scripted

`req~bench-scripted~1`

WHEN the bench runs, it SHALL move the pointer along the path `x = 0.5 + 0.45 sin(1.3 t)`, `y = 0.5 + 0.4 cos(0.9 t)` of the stage, SHALL press the sheet's listed keys at the listed times, and SHALL do nothing else.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### A phase reports its frame times

`req~bench-measures~1`

For each phase, the report SHALL hold the frame rate, the median and 95th-percentile gaps between frames in milliseconds, the number of gaps over 33 ms, and the number of frames.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A report says where it was made

`req~bench-report-fields~1`

Each report SHALL hold the browser and its version, the device pixel ratio, the window size, the tier, the time taken to be ready, whether the screen was drawn in software, and the switches used.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### One cost can be switched off

`req~bench-switches~1`

WHEN `globalThis.__sceneBench` lists `particles`, `blends` or `webgl`, the scene SHALL run without that cost and the report SHALL list the switch.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### The bench never fails the build

`req~bench-report-only~1`

The bench SHALL exit with success whatever frame times it measures, until a baseline from a real old device is recorded in the repo.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### CI runs it in three engines

`req~bench-ci-engines~1`

On every pull request that changes a ported sheet or `src/scene`, CI SHALL run the bench for each ported sheet in Chromium, Firefox and WebKit and SHALL attach each report to the run.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### The kit runs it on a real device

`req~bench-device-kit~1`

The on-device kit SHALL open each sheet full-screen in a fresh browser profile, run the bench, and append the report to a results file on that machine.

Covers:

- `feat~site-purpose~1`

Needs: itest

### Open questions

None.
