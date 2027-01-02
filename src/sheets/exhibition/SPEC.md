---
parent: docs/INTENTION.md#exhibition
refs:
  [
    patent-office-model-room-brady-1865,
    patent-office-model-room-masson-plan-1868,
    patent-office-model-room-stereoview-1860s,
    patent-office-great-hall-2024-schulenburg,
  ]
---

# Exhibition

The sheet one turn north of the Crossroads, at `/exhibition`. It is the Patent Office's model room in Washington, before its fire, cut in card and seen straight across the aisle: a row of arches on tall columns standing on panelled pedestals, the side aisle behind them lit by its tall windows, and glass cases full of models, some between the columns and some in the aisle beyond. Ten numbered cases lie along the hall, and a visitor walks it from the side edges two cases at a time. Case No. 1 holds a working brass model with its specification pinned behind it, and the cases after it stand empty. Now and then a small robot rolls in behind the arcade, opens the Office's own case, and winds up his older prototype.

The sheet's six features, proposed here for the board's epic 8 and all covering the Exhibition item of the Intention: the Exhibition Spec (this section), the Scene Port, Walking the Hall, Cases, Doors and Exhibits, Light and Dust, and The Office Visit.

The boundary with its neighbours:

- `src/shell` mounts and unmounts the sheet, draws the south edge label, draws the east and west labels in the words the sheet gives them, turns the leaf, and passes the sheet its lean. The sheet draws no label and no turn.
- `src/scene` stacks the layers, drifts them, folds them up on arrival, runs the fixed light and the motes, draws particles and steps quality down. This sheet hands it a description and takes what it gives.
- `tools/pipeline` builds the sheet's layers, shadows and description from the art source in this folder.
- `src/shared` holds Anth0x with his predecessor v.0, his duster and his grabber, the case plaque, the glint's drawing, the light cards and the mote field. It does not hold the model of the engine, the flip sign, the Office's miniatures or the specification card: this sheet draws those itself.
- `src/tokens` holds the sheet's colour mode and its type styles.

The sheet imports `src/core`, `src/tokens`, `src/shared` and `src/scene`, and nothing from the shell or from another sheet. Its values are the sealed Exhibition's, version 13 (`prototypes/exhibition-revamp/index.html`, the artifact version `1797479009-d3ba`); the stills and measurements below come from it.

Proof types: `utest` (a unit test, no browser), `itest` (a test in a real browser or on the built site), `vtest` (a screenshot test against a sealed still). Lines marked **by eye** are judged when the sheet is sealed and carry no id.

## The Exhibition Spec

### Purpose

Hold the sheet's own promises in one place, and trace them to the Intention: what is shown here is built unasked, each exhibit is finished and working, and each is set beside the problem it answers and the reasoning behind how it answers it.

### Scope

In: the promises, the sheet's contract with the shell, and the proof stills. Out: everything the other five sections specify.

### Behaviour

**The promises.** At a glance the sheet shows a hall of numbered glass cases. Case No. 1 holds a working model beside its specification, which names the project, the problem it answers and the reasoning behind the answer. The cases after it, Nos. 2 to 10, stand empty behind their glass, each with its number on a brass plaque. Nothing goes in a case until it is finished. The sheet holds no link, form or button: its only controls are the glazed doors of the cases, which open to the visitor's click, and the shell's edges.

**The contract.** The sheet module offers `mount`, `ready`, `unmount` and `lean`, as the shell defines them. It reports `ready` when its layers are in the page. It answers a lean with nothing, since only the Crossroads draws one. It holds one subscription to the shared ticker of its own, which steps the walk, the working model, the flip sign, the Office visit and the sheet's particles, and gives it back on unmount. It asks the shell for its east and west edges (Walking the Hall).

**Proof stills.** Every `vtest` of this sheet takes its still in Reduced motion, in the Full tier, with no pointer, after `ready`, at 1600 by 900, with the hall at its first position and every door shut unless the test says otherwise, and compares it with the sealed still of version 13 taken the same way, without the shell's edge labels. A pixel counts as different when any channel differs by more than 32 of 255. The worst parity recorded when the sealed sheet was imported into Figma was 0.333 per cent of pixels (the rest still 0.282 per cent), so the threshold is 0.4 per cent.

### Criteria

#### The sheet speaks the shell's contract

`req~exhibition-contract~1`

The sheet module SHALL offer `mount`, `ready`, `unmount` and `lean`, SHALL draw nothing in answer to a lean, and SHALL import nothing from `src/shell` or from another sheet's folder.

Covers:

- `feat~exhibition~1`

Needs: utest

#### The sheet is ready with its art in place

`req~exhibition-ready~1`

WHEN the sheet is mounted, it SHALL report `ready` once its layers are in the page, and SHALL NOT wait for the pop, the first Office visit, or any image of another sheet.

Covers:

- `feat~exhibition~1`

Needs: itest

#### The sheet has one subscription of its own

`req~exhibition-one-subscription~1`

The sheet SHALL hold exactly one subscription to the shared ticker besides the scene's, SHALL step its walk, model, flip sign, visit and particles in it, and SHALL hold none once it is unmounted.

Covers:

- `feat~exhibition~1`

Needs: utest

#### Chance comes from one function

`req~exhibition-one-random~1`

Every random choice the sheet makes while it runs (the waits between visits, and the spread of the puffs and dust) SHALL come from one function given to the sheet, and WHEN a test gives it a fixed sequence, the same visits SHALL result.

Covers:

- `feat~exhibition~1`

Needs: utest

#### The doors are the only controls

`req~exhibition-controls~1`

The sheet SHALL hold no link, form field or button element, its only focusable elements SHALL be its eleven glazed doors (the ten numbered cases and the Office's case), each named `Open Case No. n` or `Open the Office's case` and stating whether it is pressed, and the only other controls on the page while it is mounted SHALL be the shell's edge labels.

Covers:

- `feat~exhibition~1`
- `feat~explored-not-processed~1`

Needs: itest

#### The sheet matches the sealed still

`req~exhibition-still-parity~1`

The sheet's proof still SHALL differ from the sealed still of version 13 in no more than 0.4 per cent of its pixels, in Chromium, Firefox and WebKit.

Covers:

- `feat~exhibition~1`

Needs: vtest

### Open questions

1. **Reference ids.** The four references in the front matter (Brady's photograph of the model room, Masson's plan of its numbered cases, the stereoview of it, and the present-day Great Hall, from which the sheet borrows the sienna of its columns and the terracotta and slate of its floor) join the catalog when the catalog is made (the open item of the shell spec). Draft position: the ids above, each with a link and a licence line. Undecided: nothing but the catalog's own shape.

## Scene Port

### Purpose

Carry the sealed Exhibition onto the real machinery without changing what it looks like: the same stack of layers, drawn from source at build, shown by the scene runtime, with the prototype's own scaffolding and its dead code left behind.

### Scope

In: the layers and their fields, the hall's wide layers and their `box`, the layers cut by bay, the art source, colour, shadows, the code that is dropped, the test hooks and the budget. Out: what the art is drawn of (the sections below), and how the pipeline and the runtime work (their specs).

### Behaviour

**The layers.** The sealed Exhibition draws fourteen layers and a mote canvas. The port keeps their order and their numbers, with four of them held by the layer of the case they belong to, which leaves the ten rows below. Each layer's cast shadow is baked by the pipeline from the sheet's colour tokens.

| Layer id                    | Kind  | Depth | Amplitude | Order | Hinge | Box       | Holds                                                                                  |
| --------------------------- | ----- | ----- | --------- | ----- | ----- | --------- | -------------------------------------------------------------------------------------- |
| `street`                    | far   |       | −9        | 0     | base  | wide      | the street seen through the windows: the marble front across it, its trees, the sky    |
| `aisle`                     | depth | 0     | 5         | 1     | base  | wide      | the side aisle: back wall, seven tall windows, its vaults, dado and floor              |
| `office-n0` to `office-n11` | depth | 1     | 9         | 1.6   | base  | its bay   | the Office's own cases in that bay, with their models                                  |
| `event`                     | depth | 1     | 9         | 1.6   | base  | the stage | the working pieces of the Office's case (flip sign, v.0, its door) and Anth0x          |
| `arcade`                    | depth | 2     | 14        | 2.4   | base  | wide      | the arches, the six columns and their panelled pedestals                               |
| `shade`                     | shade |       | 12        | 0     | base  | wide      | the room's shade                                                                       |
| `cases-n1` to `cases-n11`   | depth | 2     | 18        | 3     | base  | its bay   | the numbered cases, stools and floor patches of that bay, with their plaques and doors |
| `hero`                      | depth | 3     | 25        | 3.8   | base  | the stage | Case No. 1: case, letters patent, working model, plaque, specification card, doors     |
| `glow`                      | glow  |       | 8         | 4.4   | base  | wide      | the window light                                                                       |
| `frame`                     | depth | 4     | 40        | 5.2   | top   | wide      | the near floor and the soffit over the top                                             |

The mote field is the scene's fixed canvas and is not a layer of this list; it is drawn above `glow` and below `frame`, as in the sealed sheet. The sheet has no layer of kind `live`: `event` is of kind `depth` so that it folds up with the cases it stands in, as sealed. The sealed layers `letters2` (the plaques and doors of Nos. 2 to 10, as page markup), and `mdl`, `letters1` and `doors1` (the working model's moving parts, and Case No. 1's plaque, card and doors) each carry the same depth, amplitude and order as the layer of their case, and are held by it, so each folds up with its case on arrival, as sealed. A shade layer has an amplitude of 12 here, as sealed; the scene spec holds that exception.

**The hall is longer than the stage.** The hall holds ten numbered cases and a side aisle that repeats along its length, and a visitor walks it (Walking the Hall). Two kinds of layer carry that length:

- _Wide layers_: `street`, `aisle`, `arcade`, `shade`, `glow` and `frame` are 2400 units wide, from −720, with the same height as any layer, so their description gives `box` as `[-720, 0, 2400, 900]`. Their pattern repeats every 640 units (one bay), except the street's, which repeats every 192, so a layer slides along by less than its own period and starts over unseen. The box is wide enough that the stage is covered at every position of the walk and at the furthest drift.
- _Layers cut by bay_: the Office's cases and the numbered cases fill a hall about 7600 units long, so each bay is its own layer with its own box. Bay `n` is the bay of Case No. `n`, centred at 1750 − 640n. `office-n` holds that bay's Office cases, one or two, and its box is `[1460 − 640n, 380, 580, 440]`, for n = 0 to 11. `cases-n` holds that bay's case, its two stools and the patch of shade on the floor under it, and its box is `[1430 − 640n, 380, 640, 520]`, for n = 1 to 11 (`cases-n1` holds only the floor patch under Case No. 1; `cases-n11` holds only stools). All layers of one family share one set of fields, so they fold up together and drift together.

**The art source.** The sheet's art is written in `src/sheets/exhibition/art/` as a Scene of Layers made of Parts, as the pipeline defines them. The sealed demo's generators (the street, the side aisle and its windows, the rosettes, the patent models, the glass case, the Office's cases, the arcade and its columns, the stools, the letters patent, Case No. 1, the near floor, the glow and the shade) are rewritten as typed Parts and run at build. The view is drawn flat in scene units and has no camera. The contents of every Office case are written out in the source as a table of the sealed picks, so that the walk shows what the sealed sheet shows. The sheet's seeded generator is the pipeline's, and the source never calls `Math.random`. Nothing of the art source reaches the browser.

**Anth0x and his things.** The robot, v.0, the feather duster and the grabber are the shared drawings (`src/shared`, Anth0x). The sheet holds no drawing of them of its own and places them by their foot point.

**Lettering.** Words drawn into art are outlined at build: the letters patent's heading and its line beneath, and the three labels on the card's little drawing. The plaques and the specification card are page text.

**Colour.** The sheet takes its colours from its mode in the sheet tokens, as plain values resolved at build. The mode holds twelve values: `sky` `#f7ebd3`, the depth ramp `c0` `#e3c5aa`, `c1` `#c99878`, `c2` `#a6654b`, `c3` `#784131`, `c4` `#4a261d`, `cut` `#22130e`, `accent` `#d9a84c`, `paper` `#f6eddd`, `tint` `#2a1812`, and the two slates `#4d726d` and `#2e4744`, which are the sheet's own. The sealed classes make colour by mixing a ramp step with another step, with paper or with black; the port writes each mix out as a named blend in the sheet's own tokens, with its recipe, and near-duplicates are kept as sealed and not merged.

**Shadows.** The sheet's shadows are the sealed ones: a hard shadow of 1.5 and 2.5 units with no blur at 30 per cent, and a soft one at 32 per cent of (2 + 3d) and (6 + 2d) units blurred by (10 + 2d), for the layer's depth d, in the card-shadow colour of the mode, `#1a0a04`. `aisle` takes the recipe of depth 1.5 (soft shadow of 6.5 and 9 units blurred by 13), because the sealed sheet gives a layer of depth 0 that recipe. The layers of kind `far`, `shade` and `glow` have none. Nothing that moves casts a shadow of its own, as in the sealed sheet: the flywheel, the governor, the flip sign, v.0 and Anth0x stand inside cases or behind the arcade, and `event` holds only moving parts, so it casts none.

**What is dropped.** The port leaves behind the prototype's own scaffolding and every piece of code the sealed sheet defines and never uses:

- the beside-the-photograph view (the B key, Brady's photograph, the caption and its buttons), the replay key (R), the O key for Case No. 1's door and the P key and its countdown label for the Office visit, the page's caption, and the `#still`, `#walk-n`, `#ev-n`, `#open` and `#beside` address switches;
- the demo's own timings for the visit (8 to 12 s first, then 55 to 80 s), which the site's own timings (below) replace;
- the south label `(CROSSROADS)` and the two walk buttons written into the page, which the shell draws;
- the live drop-shadow filter on every layer and the run-time rasteriser that turns each layer into a picture on load, the page's own pointer listener and smoothing, its layer-moving loop, its canvas sizing, and its fade-in classes, all of which the scene runtime and the pipeline replace;
- the mote circles, their start and their light function in the page's script (the shared field draws the motes, and the light mask below replaces the function), and the page's reading of every pane's position each frame for the glint;
- the drawings of Anth0x, v.0, the duster, the grabber and the plate, and their colour constants (four of which, `r2`, `in`, `inl` and `s1`, the sealed script never reads), which `src/shared` supplies;
- the unused items the sealed script defines and never reads: the `bays` list in its build function, the constants `GL_W` and `GL_CORE`, the `sun` gradient of the street, the style classes `gbd`, `irh`, `pedm` and `plh`, the unused `dk` argument of the stool maker, and the empty statements left in the street and the near-floor makers.

A build check lists every function, class, colour and layer-source item the sheet defines and does not use, and fails on any.

**Test hooks.** The prototype's address switches become start values, set before the page loads, that the site never sets. IF `globalThis.__exhibitionTest` is set when the sheet mounts, the sheet offers `globalThis.__exhibition` with these calls: `startVisit()` begins an Office visit at once; `at(seconds)` holds the visit at a time into its 24.6 s; `setWait(seconds)` sets the wait to the next visit; `walkTo(position)` puts the hall at a position from 0 to 8 at once; `mode` names the state (`wait` or `visit`). A `vtest` uses them to take stills of the visit and of the walk, and no other code reads them.

**The budget.** The sheet's art, its shadows and its script come within the size limit that the size gates of epic 1 hold for a sheet, measured with brotli on the built site.

### Criteria

#### The layers are the sealed ones

`req~exhibition-layers~1`

The sheet's description SHALL hold the layers of the table above in that order, each with its kind, depth, amplitude, order and hinge as given, `office-n0` to `office-n11` and `cases-n1` to `cases-n11` once for each bay, and no layer of kind `live`.

Covers:

- `feat~exhibition~1`

Needs: utest

#### The wide layers have the sealed box

`req~exhibition-wide-box~1`

Each of `street`, `aisle`, `arcade`, `shade`, `glow` and `frame` SHALL state a `box` of `[-720, 0, 2400, 900]`, and no other layer SHALL state a box wider than its bay's.

Covers:

- `feat~exhibition~1`

Needs: utest

#### A wide layer always covers the stage

`req~exhibition-wide-cover~1`

At every position of the walk and at a pointer of 0.6 on each axis, each wide layer's box SHALL cover the stage and its overscan on every side.

Covers:

- `feat~exhibition~1`

Needs: utest

#### Each bay is its own layer

`req~exhibition-bay-layers~1`

The box of `office-n` SHALL be `[1460 − 640n, 380, 580, 440]` and the box of `cases-n` SHALL be `[1430 − 640n, 380, 640, 520]`, and art that lies outside a bay layer's box SHALL NOT be drawn, as in the sealed sheet's baked pictures.

Covers:

- `feat~exhibition~1`

Needs: utest

#### No generator reaches the browser

`req~exhibition-build-only~1`

IF any script served for the sheet contains its art source, THEN the build check SHALL fail.

Covers:

- `feat~exhibition~1`

Needs: itest

#### Mixed colours are named

`req~exhibition-blends-named~1`

Every colour in the sheet's built art SHALL be a value that the Exhibition mode holds as a role, a primitive or a named blend of the sheet's own tokens, and IF any is not, THEN the build SHALL fail and name the layer and the value.

Covers:

- `feat~exhibition~1`

Needs: utest

#### Words in art are outlined

`req~exhibition-lettering~1`

Every word drawn into a built layer SHALL be outlined glyphs and none SHALL be text, and the plaques' labels and the specification card's text SHALL be text in the page.

Covers:

- `feat~exhibition~1`

Needs: utest

#### Anth0x is not redrawn here

`req~exhibition-shared-drawings~1`

IF the sheet's source holds a drawing of Anth0x, v.0, the duster or the grabber of its own, THEN the build check SHALL fail.

Covers:

- `feat~exhibition~1`

Needs: utest

#### Dead code is not ported

`req~exhibition-no-dead-code~1`

IF the sheet's source defines a function, class, colour or art item that nothing uses, or holds any of the scaffolding the list above names, THEN the build check SHALL fail.

Covers:

- `feat~exhibition~1`

Needs: utest

#### The test hooks are off by default

`req~exhibition-test-hooks~1`

WHEN `globalThis.__exhibitionTest` is not set, the page SHALL offer no `globalThis.__exhibition`; WHEN it is set, the page SHALL offer the calls the Behaviour names; and no file of the site SHALL set it.

Covers:

- `feat~exhibition~1`

Needs: utest

#### The shadows keep the sealed recipes

`req~exhibition-shadows~1`

The sheet's shadows SHALL be the sealed ones: none for `street`, `shade`, `glow` and `event`; for `aisle`, the recipe of depth 1.5; and for the other layers of kind `depth` (depths 1 to 4), a hard shadow of 1.5 and 2.5 units with no blur at 30 per cent and a soft shadow of (2 + 3d) and (6 + 2d) units blurred by (10 + 2d) at 32 per cent, each in the colour `#1a0a04`.

Covers:

- `feat~exhibition~1`

Needs: utest

#### The sheet comes within its budget

`req~exhibition-budget~1`

The sheet's art, shadows and script, with brotli, SHALL come within the size limit held for a sheet by the size gates.

Covers:

- `feat~exhibition~1`

Needs: itest

### Open questions

1. **The hall cut into bay layers.** The sealed sheet keeps one layer for all the Office's cases and one for all the numbered cases, each made of small pictures with their own boxes; the pipeline's description has no such small pictures. Draft position: each bay is its own layer, which gives 31 layers in all and needs no change to the pipeline or the scene description. Undecided: whether the page's 31 wrappers and their shadows come within the size gates, which is known at the first build; if not, the bays far down the hall can be written as one wider layer.
2. **The doodle's labels.** The three small labels A, B and C on the card's drawing are set in Georgia in the sealed sheet, a face the site does not ship. Draft position: they are outlined from IM Fell English italic, the card's own face. Undecided: whether the change of face reads well, which is judged by eye when the card is ported.

## Walking the Hall

### Purpose

Give the hall its length. Ten numbered cases lie along it, two in view at a time, and a visitor walks along the aisle one bay at a time from the side edges, so the hall is explored case by case and never shown all at once.

### Scope

In: the hall's positions, the claim on the east and west edges, the labels' words, the walk's timing and curve, how each layer moves in the walk, the ends of the hall, and Reduced motion. Out: how the shell draws a label, takes presses and locks input at an edge it has given to the sheet (`src/shell`, `src/core`), and where each case stands (Cases, Doors and Exhibits).

### Behaviour

**The hall.** Bay `n` holds Case No. `n`: Case No. 1 at the first position, then Nos. 2 to 10 along the hall to the west. The sheet starts at position 0, which shows Case No. 1 on the right and Case No. 2 left of centre. Positions run from 0 to 8, and each is one bay (640 units) further west than the last, so the last position shows Nos. 9 and 10.

**The edges.** The sheet asks the shell for its west and east edges, so that a press on either reaches the sheet and no turn begins. A press is a click or tap on the label, Enter on a focused label, an arrow key, or a swipe, as the shell takes them. A press on the west edge walks one bay west, and a press on the east edge one bay east. The shell draws each label in the words the sheet gives it, inside parentheses: the sheet gives `NO. p+3` for the west edge and `NO. p` for the east, where p is the position, so the labels read `(NO. p+3)` and `(NO. p)` and each names the case that the walk brings into view. The west label is not shown at position 8, and the east label is not shown at position 0. A press on an edge with no label does nothing.

**The walk.** A walk moves the hall by 640 units in 1350 ms, on the curve 4q³ for the first half and 1 − (2 − 2q)³ ÷ 2 for the second half, where q is the part of the 1350 ms gone. While it moves, input to the edges is ignored and not queued.

**How the layers move.** The hall's offset W runs from 0 at position 0 to 5120 at position 8, and moves each layer to the right by:

- `street`: 0.3 × W, wrapped to its own period of 192 units, so it moves slower than the rest and, at a whole position, rests where it began;
- `aisle`, `arcade`, `shade`, `glow` and `frame`: W wrapped to 640 units, which is the period of their pattern, so they slide one bay and start over unseen;
- every other layer (the Office's cases, the numbered cases, the working event and the hero case): W, carried the whole way, so a case that left the view is a case further along the hall.

The offset adds to the layer's drift in the same write and is not scaled by the pointer. The motes, which are drawn on the scene's fixed canvas, stay where they are, and the window beams that light them repeat with the bays.

**Things that keep their place.** A door stays as the visitor left it, open or shut, when the visitor walks away and back. The working model, the flip sign and an Office visit that is under way go on while the hall moves, and the visit's puffs and dust travel with the Office's layer.

**Reduced motion.** WHILE the motion mode is Reduced, a walk puts the hall at its new position at once, with no travel, and the labels change as for any walk.

**Lite.** Unchanged. The walk uses no blend.

### Criteria

#### The sheet takes its east and west edges

`req~exhibition-edges-claimed~1`

WHEN the sheet is mounted, its east and west edges SHALL belong to the sheet, so that a press on either one reaches the sheet, begins no turn and no spin, and shows no dead-end note.

Covers:

- `feat~exhibition~1`

Needs: itest

#### A press walks one bay

`req~exhibition-walk-step~1`

WHEN a visitor presses the west edge at a position below 8, the hall SHALL move 640 units west and rest at the next position, and WHEN the east edge is pressed at a position above 0, it SHALL move 640 units east.

Covers:

- `feat~exhibition~1`
- `feat~explored-not-processed~1`

Needs: utest

#### The walk takes 1350 ms on its curve

`req~exhibition-walk-curve~1`

A walk SHALL take 1350 ms on the curve 4q³ before the middle and 1 − (2 − 2q)³ ÷ 2 after it, so that at q = 0.25 the hall SHALL have moved 0.0625 of the 640 units, at 0.5 half of them, and at 1 all of them, at 60 Hz and at 165 Hz alike.

Covers:

- `feat~exhibition~1`

Needs: utest

#### The edges' labels name the next case

`req~exhibition-walk-labels~2`

At position p the sheet SHALL give `NO. p+3` as the west label's words and `NO. p` as the east label's, SHALL give no west words at position 8, and SHALL give no east words at position 0.

Covers:

- `feat~exhibition~1`

Needs: utest

#### The ends of the hall do nothing

`req~exhibition-walk-ends~1`

WHEN the west edge is pressed at position 8, or the east edge at position 0, the hall SHALL NOT move and no note or refusal SHALL be shown.

Covers:

- `feat~exhibition~1`

Needs: itest

#### Input waits while the hall moves

`req~exhibition-walk-lock~1`

WHILE a walk is moving the hall, presses on the east and west edges SHALL be ignored, and SHALL NOT be run when the walk ends.

Covers:

- `feat~exhibition~1`

Needs: utest

#### Each layer moves its own way

`req~exhibition-walk-modes~1`

For a hall offset W, `street` SHALL be moved by 0.3 × W wrapped to 192, `aisle`, `arcade`, `shade`, `glow` and `frame` by W wrapped to 640, and every other layer by W; and at every whole position the wrapped layers SHALL be at offset 0.

Covers:

- `feat~exhibition~1`

Needs: utest

#### Doors and the working pieces keep going

`req~exhibition-walk-keeps~1`

WHEN the hall is walked, every door SHALL keep its open or shut state, and the working model, the flip sign and a visit in progress SHALL go on without a jump.

Covers:

- `feat~exhibition~1`

Needs: itest

#### Reduced motion walks at once

`req~exhibition-walk-reduced~1`

WHILE the motion mode is Reduced, a press on a walking edge SHALL put the hall at its new position in the same frame, with no layer in motion.

Covers:

- `feat~exhibition~1`

Needs: itest

#### The walk shows the sealed positions

`req~exhibition-walk-stills~1`

With the hall at positions 1 and 8, the sheet's proof stills SHALL match the sealed stills of those positions within the threshold above.

Covers:

- `feat~exhibition~1`

Needs: vtest

#### The walk reads as moving along an aisle

By eye: a walk carries the hall past the visitor as one smooth glide, the street slower than the arches, the cases' floor and plaques sliding with their cases, and no bay pops, jumps or shows a seam when the sliding layers start over, in all three engines.

### Open questions

1. **The walk and the map's rule for a row of one.** The core spec makes the east and west edges of a sheet that is alone in its row a spin, and the shell spec has no way for a sheet to keep an edge for itself. The sealed Exhibition walks its hall from those two edges in place of the spin. Draft position: the sheet claims the two edges (the map data marks them), the shell hands their presses to the sheet and draws their labels in the sheet's words, an edge with no label does nothing, and a claimed edge is not leaned toward. Undecided: the exact wording in the core and shell specs, which is listed with this draft as edits to those specs; and whether the shell lifts the sheet's corner at a claimed edge, which the sealed sheet does not.

## Cases, Doors and Exhibits

### Purpose

Show each exhibit as a finished, working thing in a glass case, set beside the problem it answers and the reasoning behind its answer, and leave the cases that have no exhibit yet standing visibly empty.

### Scope

In: the cases and their plaques, the glazed doors, the shine on the glass, the Office's own cases and their miniatures, Case No. 1's working model and its letters patent, the specification card, and the file that holds the card's copy with its fit rule. Out: the light and dust (Light and Dust), the robot's visit (The Office Visit), and the walk (Walking the Hall).

### Behaviour

**The cases.** Ten numbered cases stand in walnut frames with a cornice, a glazed body and a panelled base cabinet, each between two columns of the arcade on the aisle floor. Case No. 1 is wider and taller than the rest and is the hero. The cases, in scene units:

| Case              | Stands                            | Width | Shelves                                    | Door                                                |
| ----------------- | --------------------------------- | ----- | ------------------------------------------ | --------------------------------------------------- |
| No. 1             | x 960 to 1410, top 268            | 450   | one glass shelf at 492                     | two leaves, 418 by 368 at (976, 332), stiles 14     |
| Nos. 2 to 10      | centred on their bay (c), top 412 | 260   | glass shelves at 548 and 622               | two leaves, 240 by 236 at (c − 120, 460), stiles 10 |
| the Office's case | x 606 to 716, top 420             | 110   | glass shelves at 536 and 616, floor at 694 | one leaf, 98 by 242 at (612, 458), stile 6          |

Each numbered case has a brass plaque on its frieze: `NO. 1` at (1140, 306), 90 by 22 units, for Case No. 1, and `NO. n` at (c − 34, 441), 68 by 18 units, for the others. They are the shared plaque, Large for the first and Small for the rest (`src/shared`).

**Empty cases.** Nos. 2 to 10 hold no exhibit. Their glass shelves stand empty, lit from behind, behind their doors, and the only lettering on them is their plaque. There is no banner and no note about what will come.

**The glazed doors.** Every case has glazed doors, each leaf a walnut frame round a pane with a brass knob at the meeting stile, hinged at the case's posts. A click on a door, or Enter or Space on a focused one, swings it open toward the visitor, and a second one swings it shut. A leaf opens in 1150 ms on the curve `cubic-bezier(0.3, 0.75, 0.25, 1)`, seen with a perspective of 900 units: the two leaves of a pair turn to 112° each, the left one hinged at its left edge and the right one at its right, and the single leaf of the Office's case turns to 118°. Each door is a control with the name `Open Case No. n`, or `Open the Office's case`, and shows whether it is pressed. In Reduced motion a door opens and shuts at once. Behind an open door, Case No. 1 shows its working model and its card without the stile across it.

**The shine.** One shine lies on the glass of the doors at a time: a single smooth slanted band, on each of the 21 leaf panes (two for Case No. 1, two for each of Nos. 2 to 10, and one for the Office's case). The band is a gradient of the paper colour `#fffdf6` across 34 units at the opacities 0, 0.12, 0.3, 0.12 and 0 at 0, 0.3, 0.5, 0.7 and 1 of its width, leaning right as it rises by 0.22 unit for each unit of height, clipped to the pane inside its stiles. Its place follows the pointer across the right-hand numbered case of the view. With the smoothed pointer at horizontal position x (from −0.6 to 0.6) and the hall at offset W, the shine's centre lies at c + 2 × h × x units, with b = min(1, |W| ÷ 640), c = 1185 + (1110 − 1185) × b and h = 214 + (126 − 214) × b. So it rests on the seam of Case No. 1's doors at the start, and sweeps that case's width from one edge of the stage to the other, and once the hall has been walked it sweeps the smaller case that stands on the right. Each pane draws the band where the shine falls on it, measured from the pane's own left edge as drawn at that moment with its layer's walk offset and drift, and draws none while the centre lies more than 70 units beyond the pane's span. With no pointer, or in Reduced motion, x is 0. No other glass of the sheet carries a moving shine; the Office's other cases carry one fixed pale streak each at the same lean.

**The specification card.** Case No. 1's card is pinned to the case's back with two brass pins: a sheet of aged paper, 222 by 142 units at (996, 344), with an inner glow, a soft sheen from its top left and a drop shadow. Its heading is `SPECIFICATION`, in Goudy Bookletter 1911 at 10.5 units tracked at 0.24 em. Beneath it is the line `Case No. 1 · ` and the project's name, in IM Fell English italic at 9.5 units. Beside a small line drawing of a machine, 60 units wide (30 per cent of the card's inner width), with the labels A, B and C, run two entries: a term, `THE PROBLEM`, in Goudy Bookletter at 8.2 units tracked at 0.12 em, with the problem beneath it, and `THE REASONING`, with the reasoning beneath it, each in IM Fell English italic at 10 units on lines of 12. The entries' column is 128 units wide. The paper crosses under the seam between the door's two leaves, so the left leaf's right stile covers the tails of the lines while the doors are shut; that is as sealed and is kept. The card's text is page text, and its lettering styles are the Exhibition's text styles of the type tokens.

**The card's copy.** The words of every exhibit's card are held in one data file, `src/sheets/exhibition/exhibits.ts`, as a list of entries, each with the case's number from 1 to 10, the project's name, the problem and the reasoning. A case with no entry has no card. Nothing is written into the card's markup but what the file holds. The fit rule: the name line is one line of the card's 200-unit inner width, and the two entries together come to no more than four lines of the 128-unit column, since a fifth line would overrun the card's foot by 0.35 unit; the build measures both with the self-hosted fonts and fails on any entry that does not fit.

**Case No. 1's content.** The sealed sheet holds a placeholder in the case until the first project is finished: a working model of a steam engine, and a card that reads `[Project name]`, `[What it answers, in a line]` and `[How it answers it, and why so]`. The port ships these placeholders until an entry is given. Behind the card, on the case's upper shelf, stand a pair of letters patent on a little brass easel, headed with an eagle over a shield, `THE UNITED STATES OF AMERICA` and `To all to whom these Letters Patent shall come:`, with engrossed lines, two signatures and a red ribbon laced through the margin under a scalloped paper seal, and in front of them the patent drawing rolled and tied with red tape.

**The working model.** The model stands on a mahogany baseboard from x 996 to 1376 at y 674: a brass cylinder with its steam chest and pipe, a crosshead between guides, a connecting rod, a flywheel with six spokes on an A-frame, and a governor on a belt from the flywheel. The flywheel has its centre at (1288, 604) and a radius of 60 units. It turns at 0.45 revolution a second, and a crank pin of radius 24 drives the crosshead through a rod of 112. The governor's two balls turn about its spindle at 1.1 revolutions a second, on arms that swing to a spread of 30 plus or minus 3 units. The model is registered with the scene runtime as an ambient loop. At rest, which is time 0 and the pose of the sealed still, the crank pin lies at (1312, 604), the crosshead at (1200, 604), and the governor's balls at x 1030 and 1090.

**The Office's own cases.** Beyond the arches, in the side aisle and with their ends to it, stand the Office's cases, one or two to a bay, crammed with small patent models of brass, iron and wood. Beside twelve plain models (a beam engine, a wheel, a plough, a loom, a pump, a sewing machine, a mill, a truss, a clock, a gun, a press and a boat) stand three miniatures of the other sheets' works, each on its own shelf with a brass placard: the Workshop's tilt hammers on their water wheel, the Drawing Room's steam launch on its cradle, and the Pumping Station's flip sign. The case beside the robot's, and the others of the first bay and the nearest ones, hold the sealed contents:

| Case                                   | Top shelf                  | Middle shelf    | Bottom shelf    |
| -------------------------------------- | -------------------------- | --------------- | --------------- |
| left of Case No. 1                     | tilt hammers, with placard | sewing machine  | wheel and truss |
| left, bay of No. 2                     | steam launch, with placard | plough and pump | loom            |
| right, bay of No. 2 (the robot's case) | mill and clock             | flip sign       | v.0             |
| right, bay of No. 3                    | gun                        | beam engine     | boat            |

Every other Office case holds the sealed picks, which the art source writes out as a table.

**The flip sign.** The flip sign's panel turns on a pivot at the middle of the robot's case, every 7 s: it rests for 5.6 s, then turns through a half turn in 1.4 s on a smooth start and stop, and shows its other face. One face is a roundel of a red disc with a gilt ring and a gilt mark; the other is a madder panel with a gilt star in a gilt frame. The panel starts on the roundel. In Reduced motion it rests on the roundel.

**Reduced motion.** WHILE the motion mode is Reduced, the working model rests at its pose at time 0, the flip sign rests on its first face, the shine rests as above, and the doors open at once.

**Lite.** Unchanged. The cases and doors use no blend.

### Criteria

#### The hall's cases are the sealed ones

`req~exhibition-cases~1`

The sheet SHALL hold ten numbered cases and no more, Case No. n standing in bay n, the first 450 units wide and the others 260, each where the table gives it, together with the Office's case and the Office's other cases.

Covers:

- `feat~exhibition~1`

Needs: utest

#### Each case wears its plaque

`req~exhibition-plaques~1`

Case No. 1 SHALL wear a Large plaque reading `NO. 1` at (1140, 306), 90 by 22 units, and each of Nos. 2 to 10 a Small plaque reading `NO. n` at (c − 34, 441), 68 by 18 units, each as page text.

Covers:

- `feat~exhibition~1`

Needs: itest

#### An empty case stays empty

`req~exhibition-empty-cases~1`

WHILE no entry in the exhibits file names a case, the case SHALL show empty glass shelves and its plaque, and SHALL show no card, banner or other text.

Covers:

- `feat~exhibition~1`

Needs: itest

#### A door opens to a click

`req~exhibition-door-open~1`

WHEN a visitor clicks a door, or presses Enter or Space on a focused door, its leaves SHALL swing open over 1150 ms to 112° each for a pair and 118° for a single leaf, and WHEN it is activated again they SHALL swing shut.

Covers:

- `feat~exhibition~1`
- `feat~explored-not-processed~1`

Needs: itest

#### Reduced motion opens a door at once

`req~exhibition-door-reduced~1`

WHILE the motion mode is Reduced, a door SHALL reach its open or shut state in the frame it is activated, with no leaf in motion.

Covers:

- `feat~exhibition~1`

Needs: itest

#### There are twenty-one glints

`req~exhibition-glint-count~1`

The sheet SHALL carry 21 glints, one on each leaf pane of its doors, each a single smooth band clipped to its pane, with the opacities, width and lean the Behaviour gives, and no filter, blur or blend mode.

Covers:

- `feat~exhibition~1`

Needs: utest

#### The shine follows the pointer across a case

`req~exhibition-glint-centre~1`

The shine's centre SHALL lie at c + 2 × h × x units, where x is the smoothed pointer's horizontal position and b, c and h are as the Behaviour gives them from the hall's offset, so that at x = 0 and position 0 it lies at 1185, and at x = 0.5 and position 0 at 1399.

Covers:

- `feat~exhibition~1`

Needs: utest

#### Each pane draws the part of the shine that falls on it

`req~exhibition-glint-pane~1`

A pane SHALL draw the band at the shine's centre measured from its own left edge as drawn at that moment, and SHALL draw none while that centre lies more than 70 units beyond the pane's span.

Covers:

- `feat~exhibition~1`

Needs: utest

#### The shine rests in Reduced motion

`req~exhibition-glint-rest~1`

WHILE the motion mode is Reduced or there is no pointer, x SHALL be 0, so that at the first position the band lies on the seam of Case No. 1's two leaves and on no other pane.

Covers:

- `feat~exhibition~1`

Needs: vtest

#### The card holds the sealed lines

`req~exhibition-card~1`

The card SHALL be 222 by 142 units at (996, 344), SHALL read `SPECIFICATION`, then `Case No. n · ` and the project's name, then the terms `THE PROBLEM` and `THE REASONING` each with its entry, and SHALL set them in the Exhibition's text styles, as page text.

Covers:

- `feat~exhibition~1`

Needs: itest

#### The card's copy comes from one file

`req~exhibition-card-data~1`

The words of every card SHALL come from `src/sheets/exhibition/exhibits.ts`, each entry holding a case number from 1 to 10, a name, a problem and a reasoning, and a case with no entry SHALL have no card.

Covers:

- `feat~exhibition~1`

Needs: utest

#### An entry that does not fit fails the build

`req~exhibition-card-fit~1`

IF a name is wider than 200 units in the card's name style, or an entry's problem and reasoning together set in 128-unit lines come to more than four lines, THEN the build check SHALL fail and name the entry, measured with the self-hosted fonts.

Covers:

- `feat~exhibition~1`

Needs: utest

#### The placeholders ship until an entry is given

`req~exhibition-card-placeholder~1`

WHILE the exhibits file holds no entry for Case No. 1, the card SHALL read `[Project name]`, `[What it answers, in a line]` and `[How it answers it, and why so]`, and the case SHALL hold the placeholder steam-engine model.

Covers:

- `feat~exhibition~1`

Needs: itest

#### The shut door covers the tails of the lines

By eye: with the doors of Case No. 1 shut, the left leaf's right stile hides the tails of the card's lines, the lines run on across the whole paper with a margin at its right, and an open door shows them whole, in all three engines. The text is not moved or cut to avoid the stile.

#### The engine's pose follows its time

`req~exhibition-model-pose~1`

At a time t in seconds, the flywheel SHALL be turned by t × 0.45 revolutions, the crank pin SHALL lie at 24 units from its centre at that angle, the crosshead SHALL lie on the line y = 604 at the crank pin's x minus the square root of 112² minus the crank pin's offset from that line squared, and the governor's balls SHALL be at 1.1 revolutions a second with a spread of 30 + 3 × sin(0.7 × t); at t = 0 the crank pin SHALL be at (1312, 604) and the crosshead at (1200, 604).

Covers:

- `feat~exhibition~1`

Needs: utest

#### The model and the flip sign are ambient loops

`req~exhibition-loops-registered~1`

The working model and the flip sign SHALL be registered with the scene runtime as ambient loops, and WHILE the motion mode is Reduced neither SHALL be running, the model resting at its pose at time 0 and the flip sign on its first face.

Covers:

- `feat~exhibition~1`

Needs: itest

#### The flip sign turns every seven seconds

`req~exhibition-flip-cycle~1`

The flip sign SHALL rest for 5.6 s of every 7 s and turn through half a turn in the remaining 1.4 s, showing the other face after each turn.

Covers:

- `feat~exhibition~1`

Needs: utest

#### The Office's cases hold the sealed contents

`req~exhibition-office-contents~1`

The Office's cases SHALL hold the contents of the table above and the sealed picks for every other case, with a brass placard under the tilt hammers, the steam launch, the flip sign and v.0.

Covers:

- `feat~exhibition~1`

Needs: vtest

#### The hall reads as the model room

By eye: the arches, the columns on their panelled pedestals with a stool beside each, the side aisle's vaults and windows, the street beyond, and the cases crammed with models read as the Patent Office's model room in Brady's photograph, cut in card, in all three engines. A `vtest` fixes a still of the first position with every door open, and of position 8, once the look is sealed.

### Open questions

1. **No. 1's content at launch.** Draft position: the placeholder engine and the bracketed card ship until the first project is finished, since nothing goes in a case until it is finished. Undecided: whether the sheet may launch with them, which the launch gate of epic 12 decides.
2. **Working demos for further exhibits.** Draft position: an exhibit's demo is drawn in its case as moving parts like the engine's, registered as an ambient loop and resting in Reduced, and its card is an entry in the exhibits file; the sealed sheet has no link from a case to its project. Undecided: each project's demo, which is designed when the project is finished.

## Light and Dust

### Purpose

Make the hall feel lit by the aisle's tall windows: soft light falling forward through the arches, shade gathering at the top of the vaults and at the foot of the columns, and fine dust turning in the beams.

### Scope

In: the glow card, the shade card, the mote field's recipe for this sheet and its light mask, and Lite and Reduced. Out: what a card or a mote is, and how the two tiers draw them (`src/shared`, `src/scene`).

### Behaviour

**The glow.** The `glow` layer holds the window light for each of the seven windows of the aisle, which are 160 units wide, 640 apart and span y 178 to 600 around the bay centres −1450, −810, −170, 470, 1110, 1750 and 2390. Each window has two shapes in the colour `#fff4dc`: a soft ellipse centred on the window 40 units below its middle, with radii of 150 and 220 units, fading from 20 per cent at its centre to 0; and a shaft that falls forward and to the right through the glass onto the aisle floor, from 30 units below the window's top (y 208), 8 units in from each side of the window, down to y 858, where its foot runs from 70 units right of the window's left edge to 130 units right of its right edge, at 60 per cent of a vertical gradient from 20 per cent at the top through 8 per cent at 0.6 and 2 per cent at 0.85 to 0 at the foot. The shaft's edges are soft, as the sealed sheet blurs them by 18 units; the port writes that softness into the shaft's shapes at build, since a light card holds no live filter. The card drifts by 8 units and is drawn with the screen blend. In Lite it is drawn as plain translucent gradients of the same shapes, and the shafts' softness is unchanged.

**The shade.** The `shade` layer holds three kinds of shape, in the colours `#6a3a28` and `#5a2c1e`: a band down from the top of the hall, from y −80 to 180, fading from 55 per cent to 0; a trapezoid of shade at the foot of each of the six columns, at 32 per cent, from the pedestal's foot at y 828, 136 units wide, widening to 170 units over 24 units down; and a gradient over the floor from y 684 to y 828, fading from 0 to 20 per cent. It drifts by 12 units and is drawn with the multiply blend. In Lite it is drawn as plain translucent gradients of the same shapes.

**The motes.** The field has the recipe of the shared motes table for this sheet: 180 cream motes. Seventy start in each of the two windows' beams that lie on the stage (the windows at 470 and 1110): from 96 units left to 164 units right of the window's centre and from 218 units down to 900. Forty start anywhere across the stage's width and between 60 and 880 units down. The sheet's light mask is the beams: for a mote at (x, y), within the beam of a window at centre c, a parallelogram from y 218 to 900 whose top edge runs from c − 76 to c + 76 and whose foot runs from c − 60 to c + 200, the mask is the smaller of 1 and 2.2 × m, times (1 − 0.4 × t), where m is its distance from the nearer side as a fraction of half the beam's width at that height and t is how far down the beam it lies, from 0 at y 218 to 1 at y 900; outside the beams it is 0.

**Lite.** The glow and the shade are plain gradients, and the field draws every other mote. Nothing else changes: the doors, shadows and walk are the same.

**Reduced motion.** WHILE the motion mode is Reduced, the field is drawn once at its seeded positions and the motes' depth shift is zero (`src/shared`, Motes). The cards do not drift. Nothing else in this section moves.

### Criteria

#### The glow is the sealed light

`req~exhibition-glow~1`

The `glow` layer SHALL hold, for each of the seven windows, the soft ellipse and the forward shaft that the Behaviour gives, in `#fff4dc`, with the shaft fading to 0 at its foot, SHALL drift by 8 units, and SHALL be drawn with the screen blend in Full.

Covers:

- `feat~exhibition~1`

Needs: utest

#### The shaft's softness is in its shapes

`req~exhibition-shaft-soft~1`

The built `glow` layer SHALL hold no filter and no blur, and its shafts' edges SHALL differ from the sealed sheet's blurred edges by no more than the parity threshold of the proof still.

Covers:

- `feat~exhibition~1`

Needs: vtest

#### The shade is the sealed shade

`req~exhibition-shade~1`

The `shade` layer SHALL hold the band at the top of the hall, a trapezoid at the foot of each of the six columns and the floor gradient that the Behaviour gives, SHALL drift by 12 units, and SHALL be drawn with the multiply blend in Full.

Covers:

- `feat~exhibition~1`

Needs: utest

#### Lite draws the light as plain gradients

`req~exhibition-light-lite~1`

WHILE the quality tier is Lite, the glow and the shade SHALL each be plain translucent gradients of the same shapes with no blend mode, and the field SHALL draw every other mote.

Covers:

- `feat~exhibition~1`

Needs: itest

#### The motes are the sheet's recipe

`req~exhibition-motes~1`

The sheet's mote field SHALL be 180 cream motes, 70 starting in each of the two beams that lie on the stage and 40 across the stage between 60 and 880 units down, with the beams as its light mask.

Covers:

- `feat~exhibition~1`

Needs: utest

#### The beams light the motes

`req~exhibition-mote-mask~1`

A mote inside a beam SHALL have a mask of up to 1, rising to 1 at 0.4545 of the way from a side to the middle and falling by 0.4 toward the foot, and a mote outside every beam SHALL have a mask of 0.

Covers:

- `feat~exhibition~1`

Needs: utest

#### The light is still in Reduced motion

`req~exhibition-light-reduced~1`

WHILE the motion mode is Reduced, the glow and the shade SHALL NOT drift, and the motes SHALL be drawn at their seeded positions without moving.

Covers:

- `feat~exhibition~1`

Needs: itest

### Open questions

None.

## The Office Visit

### Purpose

Give the hall one small life that anyone may wait for and nobody must: Anth0x rolls in behind the arcade, opens the Office's case with a long grabber, winds up his older prototype v.0, dusts the case while it runs, shuts the door and goes.

### Scope

In: the schedule of the visit, its route, its timeline, the grabber and the door, v.0, the duster, the puffs and dust, and its behaviour in Reduced motion, a hidden tab and unmount. Out: how Anth0x and v.0 are drawn (`src/shared`), and what moves the ticker (`src/core`).

### Behaviour

**The schedule.** One of two states holds at a time: waiting, or a visit. The first wait begins when the sheet is mounted, and lasts 40 to 70 s. A visit lasts 24.6 s, and the next wait after it lasts 150 to 240 s. The visits repeat for ever. These are the sealed sheet's own timings for the site (the demo's shorter ones are a setting of the demo and are dropped). Every random choice comes from the one function the sheet is given: the site gives it `Math.random`, and a test gives it a fixed sequence.

**His place and size.** Anth0x is placed by his foot at (x, 794) and drawn at 1.3 times his size, in the `event` layer, behind the arcade, so the column at x 790 passes in front of him. He has no ground shadow.

**The timeline.** All times are in seconds from the start of the visit.

| Time          | What happens                                                                                                                                                                                                     |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0 to 4.6      | Anth0x fades in over the first 0.6 s at x 1040 and rolls left in the side view, carrying the duster, with the grabber held upright in his near hand, to x 654                                                    |
| 4.4           | His funnel toots                                                                                                                                                                                                 |
| 4.6 to 5.0    | He stands in the side view; at 5.0 he is shown in the back view, his plate to the visitor, the duster in his left hand and the grabber upright in his right                                                      |
| 5.1 to 6.0    | The grabber swings out and extends toward the knob of the Office's door                                                                                                                                          |
| 6.0 to 7.2    | The pincers close on the knob and pull the door open, to 80° at 7.2                                                                                                                                              |
| 7.25 to 7.9   | The grabber lets go, retracts, and stands upright again                                                                                                                                                          |
| 8.0 to 8.6    | It extends to v.0's winding key                                                                                                                                                                                  |
| 8.6 to 11.6   | The pincers close on the key and carry it round in small circles of 2.2 units; the key turns at 1.3 revolutions a second                                                                                         |
| 11.6 to 12.0  | The grabber retracts and stands upright again                                                                                                                                                                    |
| 11.8 to 16.6  | v.0 wakes: its eye lights, its wheels turn and it trundles to and fro by up to 7 units on its shelf, bouncing a little and puffing from its funnel; it comes up to speed by 12.2 and runs down from 15.8 to 16.6 |
| 12.1 to 16.5  | The left arm comes up and dusts the case with the feather duster, throwing off gold motes of dust                                                                                                                |
| 12.6 and 13.2 | His funnel toots again, happily                                                                                                                                                                                  |
| 16.7 to 17.5  | The grabber extends again to the knob                                                                                                                                                                            |
| 17.6 to 18.6  | It pushes the door shut, which is at 25.6° at 18.2                                                                                                                                                               |
| 18.65 to 19.2 | It retracts and stands upright again                                                                                                                                                                             |
| 19.3 to 24.4  | He is shown in the side view again, facing right, and rolls to x 1040, fading out from 23.8                                                                                                                      |
| 24.6          | The visit ends, the door is shut, and the next wait begins                                                                                                                                                       |

**The grabber.** The grabber is a tool he holds in his right claws, as he holds the duster in his left: three nested iron sections with brass collars at their butt and at each joint, and a small two-pronged pincer at the tip. Collapsed, it stands upright beside his body, 24 units above his hand, throughout the visit except in its three reaches above (to the knob, to the key, and to the knob again); the arms and the body do not change when it extends. It never appears or vanishes: it is in his hand in the side view as he rolls in and out, and in the back view all the while. The pincers are open at 1 and shut at 0.25 of their span: they are shut from 6.0 to 7.2, 8.6 to 11.6 and 17.6 to 18.6, closing and opening over a quarter of a second at each end, and open at all other times.

**The door and the key.** The door of the Office's case follows the visit's own angle while the visit runs: shut at 0, 80° at most at 7.2, shut again by 18.6, with its leaf's inline angle taking the place of its click state, and the visit ends with it shut. v.0's key is a small brass key on its right side; while it is wound it turns at 1.3 revolutions a second, seen edge-on as its width squeezed by the cosine of its angle.

**Puffs and dust.** The toots send up seven puffs each, pale and soft, of 2.4 to 4.0 units that grow and fade over 1.1 to 1.6 s, drawn through the particle drawer on a canvas of the sheet's own. v.0 puffs from its funnel while it runs, and the duster throws dust. The puffs and dust follow the Office's layer through the walk and the drift.

**Reduced motion.** WHILE the motion mode is Reduced, no visit begins, and the Office's case shows v.0 at rest with its door as the visitor left it.

**Lite.** Unchanged. The puffs are plain discs and use no blend.

**Hidden tab and unmount.** The visit measures time by the shared ticker's time passed, which is never more than 100 ms, so a hidden tab holds it and it does not hurry on return. WHEN the sheet is unmounted, any visit is cut off and the robot, puffs, dust and timeouts are removed.

### Criteria

#### The first wait is long

`req~exhibition-visit-first-wait~1`

WHEN the sheet is mounted, the first wait SHALL be a random time of 40 to 70 s, and no visit SHALL begin before it ends.

Covers:

- `feat~exhibition~1`

Needs: utest

#### The next wait follows the visit

`req~exhibition-visit-next-wait~1`

WHEN a visit has ended at 24.6 s, the next wait SHALL be a random time of 150 to 240 s.

Covers:

- `feat~exhibition~1`

Needs: utest

#### A visit follows the sealed timeline

`req~exhibition-visit-timeline~1`

A visit SHALL run the timeline above, with the grabber extended in the windows 5.1 to 7.9, 8.0 to 12.0 and 16.7 to 19.2 and no other, the door at 80° at 7.2 and at 25.6° at 18.2, v.0 running from 11.8 to 16.6, the duster dusting from 12.1 to 16.5, toots at 4.4, 12.6 and 13.2, and the visit ending at 24.6 s with the door shut.

Covers:

- `feat~exhibition~1`

Needs: utest

#### Anth0x is placed by his foot

`req~exhibition-visit-place~1`

Anth0x SHALL be placed by his foot at x between 654 and 1040 and y 794 at 1.3 times his size, SHALL roll in from x 1040 to 654 by 4.6 s and out again from 19.3 to 24.4 s, and SHALL be drawn behind the arcade.

Covers:

- `feat~exhibition~1`

Needs: vtest

#### He turns his back to wind and dust

`req~exhibition-visit-views~1`

Anth0x SHALL be shown in the side view, facing left, from 0 to 5.0 s, in the back view from 5.0 to 19.3 s, and in the side view facing right from 19.3 s.

Covers:

- `feat~exhibition~1`

Needs: utest

#### The grabber is a held tool

`req~exhibition-visit-grabber~1`

The grabber SHALL be in Anth0x's right claws in every frame of the visit, collapsed upright 24 units above his hand outside its three reaches, SHALL extend and retract in place of any change to his arms, and SHALL hold its pincers at 0.25 of their span from 6.0 to 7.2, 8.6 to 11.6 and 17.6 to 18.6 s and open at 1 at all other times, with a quarter-second ramp at each end.

Covers:

- `feat~exhibition~1`

Needs: utest

#### His arms and body do not change

`req~exhibition-visit-arms~1`

Anth0x's drawing in the visit SHALL be the shared drawing, with his right arm a plain jointed arm with two-fingered claws and his left arm the same holding the duster, and neither arm SHALL telescope.

Covers:

- `feat~exhibition~1`

Needs: vtest

#### The grabber opens and shuts the door

`req~exhibition-visit-door~1`

WHILE a visit runs, the Office's door SHALL be pulled open to 80° between 6.0 and 7.2 s by the grabber at the knob, and pushed shut between 17.6 and 18.6 s, and SHALL be shut when the visit ends.

Covers:

- `feat~exhibition~1`

Needs: itest

#### The grabber's tip reaches its target

`req~exhibition-visit-reach~1`

The grabber's tip SHALL be at the door's knob from 6.0 to 7.2 s and from 17.6 to 18.6 s, following the knob as the door swings, and at v.0's key from 8.6 to 11.6 s, following the key as it is wound.

Covers:

- `feat~exhibition~1`

Needs: utest

#### v.0 wakes and runs

`req~exhibition-visit-v0~1`

From 11.8 to 16.6 s v.0 SHALL light its eye, turn its wheels and move to and fro by up to 7 units with a small bounce, rising to full from 11.8 to 12.2 s and falling away from 15.8 to 16.6 s, and SHALL rest at its place with its eye unlit at every other time.

Covers:

- `feat~exhibition~1`

Needs: utest

#### The funnel toots seven puffs

`req~exhibition-visit-toots~1`

At 4.4, 12.6 and 13.2 s the funnel SHALL send up seven puffs, each growing from 2.4 to 4.0 units and fading over 1.1 to 1.6 s, drawn through the particle drawer on a canvas of the sheet's own.

Covers:

- `feat~exhibition~1`

Needs: utest

#### The visit writes nothing while the hall waits

`req~exhibition-visit-quiet~1`

WHILE the state is waiting and no puff or dust is alive, a frame SHALL write nothing to the page for the visit, and the robot SHALL be hidden.

Covers:

- `feat~exhibition~1`

Needs: utest

#### No visit begins in Reduced motion

`req~exhibition-visit-reduced~1`

WHILE the motion mode is Reduced, no visit SHALL begin, no robot SHALL be shown, and no puff or dust SHALL be made.

Covers:

- `feat~exhibition~1`

Needs: itest

#### A hidden tab holds the visit

`req~exhibition-visit-hidden~1`

WHILE the tab is hidden, the wait and any visit SHALL stand still, and WHEN it is shown again they SHALL go on from where they stood, without a jump.

Covers:

- `feat~exhibition~1`

Needs: itest

#### Unmounting removes the visit

`req~exhibition-visit-unmount~1`

WHEN the sheet is unmounted, any visit SHALL be cut off and the robot, its puffs, its dust and its timeouts SHALL be removed.

Covers:

- `feat~exhibition~1`

Needs: itest

#### The poses match the sealed ones

`req~exhibition-visit-poses~1`

With `at` set to 4.2, 5, 6.6, 10, 14 and 18.2 s, the sheet's still SHALL match the sealed still of that time within the threshold above, apart from the puffs and the dust, which are random.

Covers:

- `feat~exhibition~1`

Needs: vtest

#### The visit reads well

By eye: Anth0x's roll in and out, his turn to the back view, the grabber's reach to the knob and the key, the door's opening and closing, v.0's run and the duster's sweep read as small, slow and charming, with no pop, no jump and nothing floating, in all three engines.

### Open questions

None.
