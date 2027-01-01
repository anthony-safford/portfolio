---
parent: docs/INTENTION.md#drawing-room
refs:
  [
    kelmscott-house-drawing-room-new,
    kelmscott-house-from-thames,
    marquis-hammersmith-from-barnes-1881,
    morris-bird-woven-wool-met,
    davison-longcase-clock-va-w50-1937,
  ]
---

# Drawing Room

The sheet one turn south of the Crossroads (0,−1), at `/drawing-room`: the drawing room of Kelmscott House on the river at Hammersmith, about 1895, in cut card and Bird indigo. A red settle is cropped by the left edge with a longcase clock beside it (placed by the design, drawn after a museum piece); a wide fireplace stands between two tall sash windows, its shelf set with lustre dishes and two vases; the walls are hung with a pattern of paired birds; a cloth-covered table stands before the hearth; a dark curtain hangs over the doorway on the right. Through the glass lie the far bank, a bridge, and a river that brings one thing at a time. On the table lie a stack of envelopes and a pile of printed sheets. The envelopes are the way to write to Anthony, and the pile is his record of work to take away. Its north edge leads to the Crossroads and its south edge to the Pumping Station; its east and west edges spin the sheet (it is alone in its row), which the shell handles.

It is the only sheet with real controls, and there are three: the top envelope, the pile, and whatever is on a sheet once it is lifted. It holds the six board features of epic 9, named here because the board has not fixed them: the Drawing Room Spec (this file), the Scene Port, the Clock and the River, Fire, Light and Dust, Letters and Envelopes, and the Record of Work. All of them cover the Drawing Room item of the Intention.

The boundary with its neighbours:

- `src/shell` mounts and unmounts the sheet, draws the north and south edge labels in parentheses, turns the leaf, and passes the sheet its lean, which this sheet ignores. The sheet draws no label and no turn.
- `src/scene` stacks the layers, drifts them, folds them up on arrival, runs the fixed light and the motes, pauses ambient loops in Reduced motion, and steps quality down. This sheet hands it a description and takes what it gives.
- `tools/pipeline` builds the sheet's layers, shadows and description from the art source in this folder. A build step of the sheet's own writes the résumé PDF from the sheet's data (Record of Work).
- `src/shared` holds the shine, the glow card, the shade card and the mote field that the sheet uses. Anth0x does not appear on this sheet.
- `src/tokens` holds the sheet's colour mode, its text styles, its blends and its motion tokens.
- The sheet's own folder holds its data: `data/contact.ts` (the letterhead's fields, the address and the mail's subject) and `data/resume.ts` (the record's entries). Nothing outside the sheet reads them but the build step for the PDF.

The sheet imports `src/core`, `src/tokens`, `src/shared` and `src/scene`, and nothing from the shell or from another sheet. Its values are the sealed Drawing Room's, version 8 (`prototypes/drawing-room-final/v8-index.html`, the same file as `index.html`); the stills and measurements below come from it. Units are scene units (1600 by 900) unless a line says otherwise.

Proof types: `utest` (a unit test, no browser), `itest` (a test in a real browser or on the built site), `vtest` (a screenshot test against a sealed still). Lines marked **by eye** are judged when the sheet is sealed and carry no id.

## The Drawing Room Spec

### Purpose

Hold the sheet's own promises in one place, and trace them to the Intention: a visitor who has seen what Anthony makes can write to him here about working together, and can take his record of work with them, and nothing on the sheet asks for more than a letter or a pressed sheet.

### Scope

In: the promises above, the sheet's contract with the shell, its controls, and the proof stills. Out: everything the other five sections specify.

### Behaviour

**The promises.** At first sight the sheet shows a room, a stack of envelopes whose top one is addressed, and a pile of printed sheets headed `Record of Work`. Pressing the top envelope lifts a letter that opens a new mail to Anthony. Pressing the pile lifts his record and starts the download of the résumé as a PDF. The sheet holds no form, no field and no request to a server of its own; the only ways out are a new mail, two profile links, and the PDF. It shows no caption, plaque or note.

**The controls.** The top envelope and the pile are the controls, and a lifted sheet adds its own links. There are no others, apart from the shell's two edge labels.

**The contract.** The sheet module offers `mount`, `ready`, `unmount` and `lean`, as the shell defines them; `lean` has no effect here. It reports `ready` when its art is in place. It holds one subscription to the shared ticker of its own, which steps the clock, the river and the sway of the curtain, and gives it back on unmount. Every random choice (the river's first event and its waits) comes from one function that the sheet is given: the site gives it `Math.random`, and a test gives it a fixed sequence.

**Proof stills.** Every `vtest` of this sheet takes its still in Reduced motion, in the Full tier, with no pointer, after `ready`, at 1600 by 900, and compares it with the sealed still of version 8 taken the same way. There are three: the room at rest, the letter lifted and the record lifted (`drawing-room-figma/v8/figjam/rest.png`, `write.png` and `take.png`, 2400 by 1350 taken at a pixel ratio of 1.5, and so scaled to 1600 by 900). A pixel counts as different when any channel differs by more than 32 of 255. The clock, its date and the moon follow a fixed instant that the test gives (Scene Port, Test hooks). The four river events have sealed stills of their own from version 5, the river being unchanged since (`prototypes/drawing-room-final/barge-v5.png`, `sculler-v5.png`, `bargedown-v5.png` and `race-v5.png`).

### Criteria

#### The sheet speaks the shell's contract

`req~drawing-room-contract~1`

The sheet module SHALL offer `mount`, `ready`, `unmount` and `lean`, SHALL ignore the lean it is passed, and SHALL import nothing from `src/shell` or from another sheet's folder.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### The sheet is ready with its art in place

`req~drawing-room-ready~1`

WHEN the sheet is mounted, it SHALL report `ready` once its layers are in the page, and SHALL NOT wait for the pop, the first river event, or the résumé file.

Covers:

- `feat~drawing-room~2`

Needs: itest

#### The sheet has one subscription of its own

`req~drawing-room-one-subscription~1`

The sheet SHALL hold exactly one subscription to the shared ticker besides the scene's, SHALL step the clock, the river and the curtain's sway in it, and SHALL hold none once it is unmounted.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### Unmounting gives everything back

`req~drawing-room-unmount~1`

WHEN the sheet is unmounted, a lifted sheet and its veil SHALL be removed, a river event under way SHALL be cut off, and every listener, timeout and loop that the sheet started SHALL be gone.

Covers:

- `feat~drawing-room~2`

Needs: itest

#### The sheet has no form and no server

`req~drawing-room-no-form~1`

The sheet SHALL hold no form, text field or button that sends anything, and WHILE it is shown it SHALL make no request except for the site's own art, shadows and fonts and, when the visitor presses to take it, the résumé file.

Covers:

- `feat~drawing-room~2`

Needs: itest

#### The sheet's controls are the envelope, the pile and what is lifted

`req~drawing-room-controls~1`

WHILE no sheet is lifted, the focusable elements of the sheet SHALL be the top envelope and the pile; the lifted letter SHALL hide the envelope and add its links; the lifted record SHALL leave both in place and add its one link; and the sheet SHALL hold no other focusable element.

Covers:

- `feat~drawing-room~2`

Needs: itest

#### The sheet matches the sealed stills

`req~drawing-room-still-parity~1`

Each of the sheet's three proof stills SHALL differ from its sealed still of version 8 in no more than 0.5 per cent of its pixels, in Chromium, Firefox and WebKit.

Covers:

- `feat~drawing-room~2`

Needs: vtest

### Open questions

1. **Reference ids.** The five references in the front matter (the pen drawing of the room, the house from the river, the painting of the far bank, the woollen cloth, and the longcase clock after which the sheet's is drawn) join the catalog when the catalog is made (the open item of the shell spec). Draft position: the ids above, each with a link and a licence line; the clock has no image file in `references/commons` and is cited by its museum number. Undecided: nothing but the catalog's own shape.

## Scene Port

### Purpose

Carry the sealed Drawing Room onto the real machinery without changing what it looks like: the same stack of layers, drawn from source at build, shown by the scene runtime, with the prototype's own scaffolding and its dead code left behind.

### Scope

In: the layers and their fields, what the room holds, the art source, colour, lettering, the code that is dropped, the shadows, the test hooks that replace the prototype's switches, and the budget. Out: the live motions (the three sections after this one), the papers (the two sections after those), and how the pipeline and runtime work (their specs).

### Behaviour

**The layers.** The sealed room draws twenty-one layers and one canvas, and the port keeps them in this stacking order with these fields. Every layer's hinge is `base` except `frame`, which is `top`. A layer of kind `live` appears in place (scene spec), and carries a `box` where it holds only a small moving part.

| Layer id     | Kind  | Depth | Amplitude | Order | Box                | Holds                                                                                      |
| ------------ | ----- | ----- | --------- | ----- | ------------------ | ------------------------------------------------------------------------------------------ |
| `far`        | far   |       | −9        | 0     | stage              | the sky, the far bank with its trees and houses, a bridge with its chains, the river water |
| `river`      | live  |       | −9        | 0.4   | stage              | the river's four events (The Clock and the River)                                          |
| `back`       | depth | 0     | 5         | 1     | stage              | ceiling, cornice, the wall hung with Bird, skirting, floor, the doorway's architrave       |
| `waterlight` | live  |       | 5         | 1     | stage              | ten wavering patches of river light on the ceiling                                         |
| `wall`       | depth | 1     | 11        | 2     | stage              | the two sash windows, the fireplace with its tiles and grate, two bracket lamps            |
| `fire`       | live  |       | 11        | 2     | 700, 520, 200, 120 | the coal fire                                                                              |
| `dishes`     | depth | 1     | 11        | 2.2   | stage              | five lustre dishes on the shelf                                                            |
| `dishshine`  | live  |       | 11        | 2.2   | 600, 200, 400, 210 | the glint on the dishes                                                                    |
| `vases`      | depth | 1     | 12        | 2.5   | stage              | two lustre vases on the shelf                                                              |
| `vaseshine`  | live  |       | 12        | 2.5   | 710, 316, 180, 100 | the glint on the vases                                                                     |
| `clock`      | depth | 2     | 19        | 3     | stage              | the longcase clock                                                                         |
| `hands`      | live  |       | 19        | 3     | 305, 190, 100, 140 | the moon disc, the date, the three hands                                                   |
| `settle`     | depth | 2     | 25        | 3.6   | stage              | the settle, cropped by the left edge                                                       |
| `shade`      | shade |       | 0         | 0     | stage              | four patches of shade                                                                      |
| `carpet`     | depth | 3     | 30        | 4.4   | stage              | the carpet                                                                                 |
| `table`      | depth | 3     | 30        | 4.6   | stage              | the table with its cloth                                                                   |
| `desk`       | live  |       | 30        | 5.2   | 586, 598, 428, 66  | the envelopes and the pile (Letters and Envelopes, Record of Work)                         |
| `standish`   | depth | 3     | 30        | 5.4   | stage              | the inkstand on the table                                                                  |
| `portiere`   | depth | 3     | 34        | 5.8   | stage              | the curtain over the doorway, its rod and rings                                            |
| `glow`       | glow  |       | 8         | 5.6   | stage              | the window beams, the sash patterns on the floor, the glow of the fire                     |
| `frame`      | depth | 4     | 40        | 6.2   | stage              | the dark band along the foot                                                               |

The mote field is the scene's fixed canvas, drawn between `glow` and `frame`, and is not a layer of this list. `far` is the sheet's only layer of kind `far`. The `river` layer takes the same negative amplitude, so that the traffic drifts with the far view and stays on its water.

**What the room holds.** The sealed room, in scene units:

- Two sash windows, six panes over six, at x 436 to 628 and 972 to 1164, from y 146 to 640. The cornice's lower edge is at y 124, the skirting at 752, the floor at 800.
- The fireplace between them at x 652 to 948, its shelf at y 404, with two tiled slips, a cast-iron grate, and a bracket lamp high on the wall at each side (x 606 and 994).
- On the shelf, five dishes, in these places: a ship dish of radius 92 at x 800, a bird dish of radius 54 at x 690, a fish dish of radius 54 at x 910, a fish dish of radius 26 at x 640, and a bird dish of radius 26 at x 960, each resting on the shelf; and two vases of 86 high and 48 wide, standing on the shelf's top at x 744 and 856.
- The clock on the centre line x 355, its dial centred at (355, 278) with radius 41, and the moon's aperture in its arch centred at (355, 236) with radius 37.
- The settle on the left, cropped by the edge, its great post at x 246 at the right of it.
- The table with its top from y 612 to 664, its cloth falling to y 772 with a border of embroidered stems, and four turned legs, the front two standing at y 850 and the back two at 836; the carpet below it; the inkstand on its top.
- The doorway on the right from x 1176, hung with the curtain from x 1184, a rod above it at y 104, and a ring at every 29 units.
- The far view: a bank of elms and willows with low houses, a church tower, and a bridge with a pavilion-capped tower and chains downstream to the left, with the bank laid upside down in the water.

**The art source.** The sheet's art is written in `src/sheets/drawing-room/art/` as a Scene of Layers made of Parts, as the pipeline defines them. The sealed demo's generators (the view, the wall, the sash, the dish, the vase, the fireplace, the clock, the settle, the table, the carpet, the inkstand, the curtain, the shade, the glow, and the river's figures) are rewritten as typed Parts and run at build. A part that repeats is made once: the two windows are one sash drawn twice. A part that mirrors is made by reflecting: the two bracket lamps, the halves of the clock's swan-neck pediment, its four dial corners, the pairs of birds in the Bird pattern. The Bird pattern is one tile, 168 by 196 units, scaled by 0.74 and repeated over the wall. Nothing of the art source reaches the browser.

**Seeds.** The sealed art draws its scatter (the far bank's trees, the streaks on the water, the stars on the moon disc) from two fixed sequences, one started at 5 and one at 3. The port keeps both, so the drawing is the sealed drawing.

**Colour.** The sheet takes its colours from its mode in the sheet tokens: the sky, the five depth steps of Bird indigo, the cut, the accent, the paper and the tint, as plain values resolved at build. The sealed classes make colour by mixing a ramp step with the sky, the paper, black or a second step; the port writes each mix out as a named blend in the sheet's own tokens, with its recipe. The 75 colours the sealed demo writes out that its palette does not hold (measured 20 Dec) are sheet-local tokens, and so are the colours of the papers, their inks and the stamp's madder. Near-duplicates are kept as sealed and not merged. A see-through colour is one token with its alpha inside it. Every figure on the river is a blend that mixes the sky, so that it sits in the far view's haze. The one hull detail the sealed demo darkens with a brightness filter (the barge's hull) becomes a plain colour at 0.92 of its channels.

**Lettering.** The words drawn into art, which are the clock's twelve numerals and the two lines of its maker's signature on the dial, are outlined at build and written as paths; so are the digits of the date window, as ten glyphs from which the day is composed. No layer holds a text element.

**What is dropped.** The port leaves behind the prototype's own scaffolding and every piece of code the sealed sheet defines and never uses:

- the caption bar under the sheet (the W, T, O, M, B and R buttons, the caption of what was kept) and the compare view (the reference drawing and its photograph file, the B key, the compare layout);
- the replay key (R), the moon key (M, its list of phases and the `#moon` switch), the river keys (O and 1 to 4, and the button's countdown label), and the `#still`, `#write`, `#take`, `#race`, `#beside` and `#slow` address switches with the slowing factor they set;
- the page's own layout (the wrapper, the figure and the box sizing), the two edge labels written into the page, and the font link to a font service;
- the page's own pointer reading, layer drift, glint update and mote canvas (the scene and the shared pieces do them), and the sealed page's baking of its layers into images in the browser (the pipeline bakes them), the embedded copy of the résumé as text inside the page, and the hand-off to a hosting viewer's save dialog;
- the spring that stirs the curtain (`stir`), which nothing ever pushes, so it stays at zero; the list of animations that is only appended to; the skiff's handle `b`, which names an element that nothing reads (the body keeps its drawing); the unused gradient `wg` in the glow layer; and the unused classes `dk`, `f1`, `inkl`, `wat` and `hv`, and the record's footer line style `ft`, whose footer the sealed sheet no longer prints.

A build check lists every function, class, gradient and layer-source item the sheet defines and does not use, and fails on any.

**Shadows.** Each depth layer's cast shadow is baked by the pipeline. The sealed layers carry two stacked shadows, a hard one and a soft one, each a black at a share of opacity, offset in units and blurred by a sigma:

| Layers                                              | Hard (across, down, blur, opacity) | Soft (across, down, blur, opacity) |
| --------------------------------------------------- | ---------------------------------- | ---------------------------------- |
| `back` (depth 0, counted as 1.5)                    | 1.5, 2.5, 0, 30%                   | 6.5, 11, 7.5, 38%                  |
| `wall` (depth 1)                                    | 1.5, 2.5, 0, 30%                   | 5, 10, 7, 38%                      |
| `clock`, `settle` (depth 2)                         | 1.5, 2.5, 0, 30%                   | 8, 12, 8, 38%                      |
| `carpet`, `table`, `standish`, `portiere` (depth 3) | 1.5, 2.5, 0, 30%                   | 11, 14, 9, 38%                     |
| `frame` (depth 4)                                   | 1.5, 2.5, 0, 30%                   | 14, 16, 10, 38%                    |
| `dishes`, `vases` (depth 1, on the shelf)           | 1, 2, 0, 28%                       | 2, 3, 2.5, 30%                     |

The soft shadow is (2 + 3d) across, (8 + 2d) down and blurred by (6 + d) for depth d. The layers `far`, `river`, `waterlight`, `fire`, `dishshine`, `vaseshine`, `hands`, `shade`, `desk` and `glow` have none. The curtain's shadow swings with it (Fire, Light and Dust); the papers on the desk and the lifted sheets carry shadows of their own, as set out in their sections.

**Test hooks.** The prototype's address switches become start values, set before the page loads, that the site never sets. IF `globalThis.__drawingRoomTest` is set when the sheet mounts, it may give `now`, an instant that the clock, its date window, the moon and the letter's date follow in place of the real time, and the sheet offers `globalThis.__drawingRoom` with these calls: `lift(kind)` lifts the letter or the record at once, without starting the download; `down()` puts the lifted sheet down; `at(event, seconds)` shows a river event (0 to 3) frozen at a time into it; `events` lists the four events' names. A `vtest` uses them to take stills of the lifted sheets and of each event, and no other code reads them.

**The budget.** The sheet's art, its shadows and its script come within the size limit that the size gates of epic 1 hold for a sheet, measured with brotli on the built site. The résumé file is not part of it (Record of Work).

### Criteria

#### The layers are the sealed ones

`req~drawing-room-layers~1`

The sheet's description SHALL hold exactly the twenty-one layers of the table above, in that order, each with its kind, depth, amplitude, order, hinge and box as given.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### The room holds what the sealed room holds

`req~drawing-room-holds~1`

The built art SHALL put the windows, the fireplace and its shelf, the five dishes and two vases, the clock's centre line and dial, the settle, the table, the doorway and its curtain at the positions and sizes the Behaviour gives.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### No generator reaches the browser

`req~drawing-room-build-only~1`

IF any script served for the sheet contains its art source, THEN the build check SHALL fail.

Covers:

- `feat~drawing-room~2`

Needs: itest

#### The scatter is the sealed scatter

`req~drawing-room-seeds~1`

The far bank's trees, the water's streaks and the moon's stars SHALL be drawn from the two sealed sequences, so that the built art of `far` and `hands` differs from the sealed drawing in no more than 0.1 per cent of its pixels, counting a pixel when any channel differs by more than 32 of 255.

Covers:

- `feat~drawing-room~2`

Needs: vtest

#### Mixed colours are named

`req~drawing-room-blends-named~1`

Every colour in the sheet's built art and markup SHALL be a value that the Drawing Room mode holds as a role, a primitive, a named blend or a sheet-local token, and IF any is not, THEN the build SHALL fail and name the layer and the value.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### Every river figure sits in the haze

`req~drawing-room-river-haze~1`

Every colour in the `river` layer SHALL be a named blend whose recipe includes the sky, and no colour in it SHALL be a plain ramp step.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### Words in art are shapes

`req~drawing-room-lettering~1`

No layer SHALL hold a text element, the clock's numerals and signature SHALL be paths, and the date window SHALL compose its day from outlined digits.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### Dead code is not ported

`req~drawing-room-no-dead-code~1`

IF the sheet's source defines a function, class, gradient or art item that nothing uses, or holds any of the scaffolding the list above names, THEN the build check SHALL fail.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### The shadows keep the sealed recipes

`req~drawing-room-shadows~1`

The sheet's shadows SHALL be the sealed ones of the table above, for each layer named there, and the layers named as having none SHALL have none.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### The test hooks are off by default

`req~drawing-room-test-hooks~1`

WHEN `globalThis.__drawingRoomTest` is not set, the page SHALL offer no `globalThis.__drawingRoom` and the clock SHALL follow the real time; WHEN it is set, the page SHALL offer the calls the Behaviour names and SHALL follow the instant it gives; and no file of the site SHALL set it.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### The sheet comes within its budget

`req~drawing-room-budget~1`

The sheet's art, shadows and script, with brotli, SHALL come within the size limit held for a sheet by the size gates.

Covers:

- `feat~drawing-room~2`

Needs: itest

#### The room reads as the sealed room

By eye: at the stage's own size, the room, its light and its far view read as the sealed room, with nothing drifting off its place, in all three engines.

### Open questions

1. **Live parts and the pop.** In the sealed demo the live parts (the fire, the hands and moon, the glints, the water light, the desk) fold up with their layers on arrival. Under the scene spec a layer of kind `live` appears in place. Draft position: the scene spec's rule stands, so the live parts stand upright on the first frame while the layers around them fold up for 0.85 s. Undecided: whether that shows, which is judged by eye when the sheet is ported; if it does, the scene spec lets a live layer carry a hinge and fold like a depth layer.
2. **The face of the clock's lettering.** The sealed demo sets the numerals and signature in `Georgia`, which is a system face, so the sealed stills differ by platform; the Figma record outlined them from Liberation Serif Regular. Draft position: the lettering is outlined at build from Liberation Serif Regular, which ships no file, only paths. Undecided: its licence line, which is checked when the build step is written.

## The Clock and the River

### Purpose

Give the room two slow lives that nobody has to wait for: a longcase clock that keeps London time and the moon's phase, and a river that brings a barge, a sculler, another barge and now and then a race past the windows, one at a time.

### Scope

In: the clock's three hands, its date window and its moon disc, and the river's four events with their order, timing and routes. Out: the drawing of the clock and of the figures (Scene Port), the fire and the light (the next section).

### Behaviour

**The hands.** The clock keeps London time as it was kept in the room's year, Greenwich Mean Time all year with no summer shift, read from the UTC time. The three hands turn about the dial's centre (355, 278). With the hour h (0 to 11), the minutes m (the whole minutes plus the seconds as a fraction) and the whole seconds s:

- the hour hand stands at (h + m ÷ 60) × 30 degrees,
- the minute hand at m × 6 degrees,
- the second hand at s × 6 degrees plus a tick.

At 15:45:30 UTC the hands stand at 112.75, 273 and 180 degrees. **The tick.** At every new second the second hand kicks forward and settles over 120 ms: with k the share of those 120 ms gone, it adds sin(kπ) × (1 − k) × 1.4 degrees, which peaks near 0.8 (`clock.tickMs`, 120 ms). The hands are written only when their angles change, so between ticks a frame writes nothing for the clock.

**The date and the moon.** The date window shows the day of the month in UTC. The moon disc sits in the arch with two painted moons and a landscape between, and turns about the aperture's centre (355, 236) by the moon's age ÷ 29.530588853 × 180 degrees, where the age is the days since the new moon of 6 January 2000 at 18:14 UTC, taken modulo 29.530588853. It is set when the sheet mounts and does not move while the sheet is shown.

**Reduced.** WHILE the motion mode is Reduced the hands still keep the time, since the time is what the clock says, and the second hand steps without the tick.

**The river.** The river holds four events and shows one at a time, in this fixed order, round and round: a barge going up, a sculler, a barge coming down, and the Boat Race. The first to show is chosen at random from the four on each visit, and the order goes on from it. The first event begins 10 000 to 15 000 ms after the sheet is mounted. Each later one begins 60 000 to 120 000 ms after the one before it has left the windows. Time is measured by the ticker's time passed, never by the wall clock. Upstream is to the right.

| Event             | Figure                                | Height | Starts at | Leaves at | Speed       | Size  |
| ----------------- | ------------------------------------- | ------ | --------- | --------- | ----------- | ----- |
| barge going up    | a sailing barge under tan sails       | y 486  | x 330     | x 1270    | 15 a second | 1     |
| sculler           | a skiff and one oarsman               | y 586  | x 380     | x 1230    | 16 a second | 1.35  |
| barge coming down | a smaller barge, facing the other way | y 438  | x 1230    | x 370     | 13 a second | 0.62  |
| Boat Race         | two eights and a launch               | below  | x 340     | x 1750    | 43 a second | below |

A barge or the sculler bobs by 1.2 × sin(1.3 × t + p) units, with p of 0, 2 and 4 for the barge going up, the sculler and the barge coming down, and t the seconds since the event began. The sculler takes 0.42 of a stroke a second: the blade is in the water for the first 42 per cent of a stroke, drawn from the bow end toward the stern, and is carried back above the water through the rest, with the oarsman leaning as the stroke goes.

**The race.** The eight in dark blue (Oxford) is at y 572 at a size of 1.7, starting at x 380 and moving at 44 a second; the eight in light blue (Cambridge) is at y 604 at a size of 1.8, starting at x 340 and moving at 43 a second; the umpire's steam launch follows at y 536 at a size of 1.4, starting at x 110 and moving at 43 a second, with its party seated aft under an awning, a tall thin funnel, and seven puffs of smoke that drift back and up and thin as they go. Each eight holds a cox in the stern and eight oarsmen facing him, at x −60, −43, −26, −9, 8, 25, 42 and 59 along the boat; the Oxford crew rows 0.62 strokes a second and the Cambridge crew 0.58, the second a further 0.37 of a stroke out of step. The race ends when the Cambridge eight passes x 1750, after about 33 s. The barge going up takes about 63 s, the sculler about 53 s, and the barge coming down about 66 s.

**Reduced.** WHILE the motion mode is Reduced no event begins and the water is empty; WHEN the mode becomes Reduced, an event under way is taken off the water.

**Hidden tab and unmount.** A hidden tab holds the river, since the ticker never passes more than 100 ms, and it does not hurry on return. The clock reads the real time and so shows it truly at once. WHEN the sheet is unmounted, the river is cut off and its figures are removed.

### Criteria

#### The hands keep London time

`req~drawing-room-clock-time~1`

The hands SHALL stand at (h + m ÷ 60) × 30, m × 6 and s × 6 degrees from the UTC time, so that at 15:45:30 UTC they stand at 112.75, 273 and 180 degrees, and at 12:00:00 UTC on any day of the year the hour and minute hands both point at twelve.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### The second hand ticks

`req~drawing-room-clock-tick~1`

WHEN a new second begins, the second hand SHALL add sin(kπ) × (1 − k) × 1.4 degrees for k from 0 to 1 over 120 ms, and WHILE the motion mode is Reduced it SHALL add nothing.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### The date and the moon follow their rules

`req~drawing-room-clock-moon~1`

The date window SHALL show the day of the month in UTC, and the moon disc SHALL be turned by the moon's age ÷ 29.530588853 × 180 degrees, where the age is the days since 18:14 UTC on 6 January 2000 modulo 29.530588853, so that half a month after that instant it is turned by 90 degrees.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### A still clock writes nothing

`req~drawing-room-clock-quiet~1`

WHILE the second, minute and hour values have not changed and no tick is running, a frame SHALL write nothing to the page for the clock.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### The river shows one event at a time in order

`req~drawing-room-river-order~1`

The river SHALL show at most one event at a time, in the order barge going up, sculler, barge coming down, Boat Race and round again, with the first chosen at random from the four by the one random function given to the sheet.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### The river's waits are the sealed waits

`req~drawing-room-river-timing~1`

The first event SHALL begin 10 000 to 15 000 ms after the sheet is mounted, and each later event SHALL begin 60 000 to 120 000 ms after the one before it has left the windows.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### Each event keeps its route

`req~drawing-room-river-routes~1`

Each event SHALL run the height, start, end, speed and size of the table above, the hull of a barge or the sculler SHALL bob by 1.2 × sin(1.3 × t + p) units, and an event SHALL end when its figure passes its end.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### The race holds its crews and its launch

`req~drawing-room-race~1`

The Boat Race SHALL hold two eights of eight oarsmen and a cox each, rowing 0.62 and 0.58 strokes a second with the second 0.37 of a stroke out of step, and a launch with seven puffs of smoke, and SHALL end after about 33 s.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### An event looks as sealed at a given moment

`req~drawing-room-river-stills~1`

WHEN a test shows an event frozen at a time into it, the sheet's still SHALL differ from the sealed still of that event, at the time into it that the sealed still shows, in no more than 0.5 per cent of its pixels, in Chromium, Firefox and WebKit.

Covers:

- `feat~drawing-room~2`

Needs: vtest

#### Reduced motion empties the water

`req~drawing-room-river-reduced~1`

WHILE the motion mode is Reduced, no event SHALL begin and none SHALL be shown, and WHEN the mode becomes Reduced an event under way SHALL be removed.

Covers:

- `feat~drawing-room~2`

Needs: itest

#### A hidden tab holds the river

`req~drawing-room-hidden-tab~1`

WHILE the tab is hidden, the river SHALL stand still, and WHEN it is shown again an event SHALL go on from where it stood, without a jump, and the clock SHALL show the real time.

Covers:

- `feat~drawing-room~2`

Needs: itest

#### The clock and the river read well

By eye: the clock's hands, its tick and its moon read as a real clock keeping time, and each river event moves slowly and smoothly, with the oars biting and the barges bobbing, and nothing that looks to be inside the room rather than beyond the glass, in all three engines. A `vtest` fixes a still of each event once the look is sealed (above).

### Open questions

None.

## Fire, Light and Dust

### Purpose

Make the room feel lived in when the visitor is doing nothing: a coal fire that flickers, river light that wavers on the ceiling, a curtain that sways in a draught, a shine that slides across the lustre as the pointer moves, light falling through the windows, and dust in the beams.

### Scope

In: the fire, the water light, the curtain's sway, the two glints, the glow and shade cards, the motes' recipe for this sheet, and the Reduced and Lite forms of all of them. Out: what a glint, a card or a mote is (`src/shared`), the drift's formula (`src/scene`).

### Behaviour

**The fire.** A coal fire burns in the grate's basket. A soft orange glow (an ellipse of radius 70 across and 40 high at (800, 600)) and the coal bed beneath the flames breathe between 65 and 100 per cent of their opacity over 2.2 s, back and forth, easing at both ends. Five flames stand along the bed at x 766, 786, 806, 824 and 840, of heights 30, 46, 52, 40 and 26, and widths 11, 15, 11, 15 and 11 on either side of their centres. Each is an orange flame with a paler, brighter flame inside it at 75 per cent opacity. Each flame flickers about its foot: its opacity runs 80, 100, 86 and 100 per cent and its shape squeezes and stretches through (1, 1), (0.9, 1.12), (1.06, 0.92) and (0.96, 1.06) at 0, 30, 55 and 100 per cent of its cycle, back and forth. The five flames' cycles are 1.1 s, 0.83 s (started 0.3 s in), 1.37 s (started 0.7 s in), 0.67 s (started 0.2 s in) and 0.83 s (started 0.3 s in), so that none keep step.

**The water light.** Ten soft patches of pale light waver on the ceiling and cornice where the river throws the sun up. Each is a radial gradient from pale at 55 per cent opacity at its middle to 18 per cent at 55 per cent of its radius to nothing at its edge. Each runs through the same four-step cycle, back and forth: at 0 per cent it is at rest at opacity 0.35; at 35 per cent it has drifted by its drift across and is scaled to (1.25, 0.8) at opacity 0.9; at 70 per cent it has drifted by −0.6 of its drift and is scaled to (0.85, 1.15) at 0.55; and at 100 per cent it has drifted by 0.4 of its drift and is scaled to (1.1, 0.9) at 0.8. The patches, by centre, size, cycle, start and drift:

| Centre    | Size     | Cycle | Started | Drift |
| --------- | -------- | ----- | ------- | ----- |
| 470, 40   | 120 × 26 | 3.1 s | 0       | 10    |
| 560, 70   | 90 × 18  | 2.6 s | −0.8 s  | −8    |
| 520, 104  | 70 × 12  | 3.7 s | −1.6 s  | 6     |
| 1000, 46  | 130 × 26 | 3.3 s | −0.4 s  | −10   |
| 1100, 76  | 90 × 18  | 2.4 s | −1.2 s  | 8     |
| 1040, 106 | 70 × 12  | 3.9 s | −2 s    | −6    |
| 740, 30   | 160 × 22 | 4.4 s | −0.6 s  | 12    |
| 880, 60   | 120 × 18 | 3.6 s | −2.2 s  | −10   |
| 300, 60   | 90 × 16  | 4 s   | −1 s    | 8     |
| 1180, 30  | 100 × 16 | 3.2 s | −1.5 s  | −8    |

**The curtain's sway.** The curtain over the doorway, with its shadow, is one picture that the sheet swings as a whole about a point 86 per cent across and 11 per cent down it. With t the seconds since the sheet arrived, it turns by a = 0.16 × sin(2πt ÷ 9.5) + 0.05 × sin(2πt ÷ 4.1 + 1) degrees and leans by 0.6 × a degrees of skew across. The shadow swings with it, so that the two never part.

**The glints.** Two glints, from `src/shared`, slide over the lustre: one clipped to the five dishes and one clipped to the two vases, each offset across by the smoothed pointer's horizontal position times 360, as the Shine table sets for this sheet.

**The light.** One glow card holds the two beams that fall from the windows' sills to the foot, the two sash patterns laid on the floor in light, and the fire's glow (a radial ellipse of 210 across and 120 high at (800, 600)); it drifts by 8. One shade card holds a patch of shade beneath the table, a patch beside the clock's foot, a band above the skirting and a band beneath the cornice; it does not drift. Both are the shared cards in the sheet's colours.

**The motes.** The field has the recipe of the shared motes table for this sheet: 160 pale grey-white motes. Sixty start in each window's area, from 30 units left of the opening to 90 right of it and from the opening's top (146) down to the foot, and forty start anywhere across the stage between 60 and 880 down. The sheet's light mask is 0.7 within each opening (widened by 40 units each side, from 146 to 640 down); within each window's beam, which runs from the sill (y 644, 20 units in from the opening's sides) to the foot (y 900, 10 units in on the left and 70 out on the right), it is the smaller of 1 and 2.2 times the mote's distance from the beam's nearer side as a share of the beam's half-width, times (1 − 0.4 × the share of the way down the beam); elsewhere it is 0. Along a beam's middle it is 1 at the sill and 0.6 at the foot.

**Reduced motion.** WHILE the motion mode is Reduced, every registered loop is paused at the pose of the sealed still: the flames and the coal bed stand at full opacity and upright, the water light's patches stand at full opacity at rest, the curtain hangs unswung, the glints rest, and the motes stand at their seeded positions. No traffic is on the river. The clock keeps time (The Clock and the River).

**Lite.** The glow and shade cards are plain gradients (the scene's rule) and the motes draw every other mote. Nothing else changes: the sway, the fire, the water light and the glints are the same.

### Criteria

#### The fire has five flames

`req~drawing-room-fire-flames~1`

The grate SHALL hold five flames at x 766, 786, 806, 824 and 840, of the heights and widths given, each with a paler flame inside it, flickering on the cycles and starts given.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### The fire and its bed breathe

`req~drawing-room-fire-breath~1`

The fire's glow and its coal bed SHALL breathe between 65 and 100 per cent of their opacity over 2.2 s, back and forth.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### The ceiling holds ten patches of water light

`req~drawing-room-waterlight~1`

The `waterlight` layer SHALL hold the ten patches of the table above, each running the four-step cycle with its own size, cycle, start and drift.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### The curtain sways in the draught

`req~drawing-room-curtain-sway~1`

WHILE the motion mode is Normal, the curtain SHALL turn about its pivot by 0.16 × sin(2πt ÷ 9.5) + 0.05 × sin(2πt ÷ 4.1 + 1) degrees with 0.6 times that as skew, so that at t of 0 it turns by about 0.042 degree, and its shadow SHALL swing with it.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### Two glints slide over the lustre

`req~drawing-room-glints~1`

The sheet SHALL carry two glints, one clipped to the five dishes and one clipped to the two vases, each offset by the smoothed pointer's horizontal position times 360, and at rest while the motion mode is Reduced or there is no pointer.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### The light is one glow and one shade

`req~drawing-room-light-cards~1`

The sheet SHALL have one glow card with a drift of 8 and one shade card with a drift of 0, holding the shapes the Behaviour names.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### The motes are the sheet's recipe

`req~drawing-room-motes~1`

The sheet's mote field SHALL be 160 motes of the shared table's recipe for this sheet, 60 starting in each window's area and 40 across the stage.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### The motes brighten in the beams

`req~drawing-room-mote-mask~1`

The sheet's light mask SHALL give 0.7 at (532, 400), 1 at (532, 644), 0.6 at (572, 900) and 0 at (532, 100) for the first window, and 0.7 at (1068, 400), 1 at (1068, 644) and 0.6 at (1108, 900) for the second.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### Every loop is registered

`req~drawing-room-loops-registered~1`

Every repeating motion of the sheet (the flames and the bed, the water light, the curtain's sway and the river) SHALL be registered with the scene runtime as an ambient loop, and WHILE the motion mode is Reduced none of them SHALL be running; the clock SHALL NOT be registered and SHALL keep time.

Covers:

- `feat~drawing-room~2`

Needs: itest

#### Reduced motion stills the room

`req~drawing-room-reduced-still~1`

WHILE the motion mode is Reduced, the flames and the coal bed SHALL be at full opacity and upright, the water light's patches at full opacity at rest, the curtain unswung, the glints at rest and the motes at their seeded positions, and the proof still SHALL be the sheet's rest pose.

Covers:

- `feat~drawing-room~2`

Needs: itest

#### Lite changes only what the scene's Lite changes

`req~drawing-room-lite~1`

WHILE the quality tier is Lite, the glow and shade SHALL be plain gradients and the field SHALL draw every other mote, and the fire, the water light, the sway, the glints and the clock SHALL be unchanged.

Covers:

- `feat~drawing-room~2`

Needs: itest

#### The fire and the light read well

By eye: the fire flickers without keeping step, the river light wavers softly on the ceiling, the curtain moves so little it reads as a draught, and the dust brightens in the beams and nowhere else, in all three engines.

### Open questions

None.

## Letters and Envelopes

### Purpose

Make writing to Anthony a small, physical act: an addressed envelope lifts off the table and becomes a letter, and the letter is a plain link to a new mail, so that the sheet needs no form and no server.

### Scope

In: the envelopes and their rise, the lifted pose and its veil, the letter and its letterhead, the mail's address and subject, the profile links, closing, and the sheet's keyboard and focus. Out: the pile and the record (the next section).

### Behaviour

**The envelopes.** Three envelopes lie in a stack on the cloth at the left of the desk, which is laid out on a plane tilted 60 degrees back under a perspective of 1300 units seen from 120 per cent above its top. Each is 120 by 76: two lie beneath with their flaps showing, turned −9 and 4 degrees; the top one, turned −2 degrees, is addressed, with a madder stamp bearing a small head, a postmark struck across it, and wavy lines of address. WHEN the pointer is over the top envelope or it has focus, it rises 7 units over 250 ms (`hover.riseMs`).

**Lifting the letter.** WHEN the visitor presses the top envelope, it lifts from the table and comes upright on the quiet right over the curtain, in the box (1212, 118, 296, 380), over a veil that darkens toward the right (6, 20 and 42 per cent at 0, 45 and 100 per cent across, fading in over 700 ms, `lift.veilMs`), with a cast shadow beneath it. It flies from the envelope's own place and size, tipped back 56 degrees and turned −2, to upright in 780 ms (`lift.letterMs`) on the curve (0.25, 0.8, 0.3, 1), passing, at 72 per cent of the flight, a place 1.2 per cent of its height above its rest and 1.2 per cent larger. The small envelope is hidden while the letter is up. While the flight runs, and for 20 ms after, further presses do nothing. The lifted sheet and its veil do not drift with the pointer and lie below the shell's edge labels, which stay pressable.

**Putting it down.** WHEN the visitor presses the veil outside the sheet, or presses Escape, the sheet flies back to its envelope in 560 ms (`lift.closeMs`) on the curve (0.55, 0, 0.75, 0.25), the veil fades, and the envelope returns. A press on the sheet itself does not close it. Asking for a sheet while another is lifted puts the first down and then lifts the second.

**The letter.** The paper is printed matter in a letterhead, all of it real text in the sheet's faces (Goudy Bookletter 1911 for the print, IM Fell English italic for the hand). The positions are in units from the sheet's edges.

| Element                                                                               | Place                        | Face and size                                   |
| ------------------------------------------------------------------------------------- | ---------------------------- | ----------------------------------------------- |
| name `Anthony Safford`                                                                | right 28, top 26             | Goudy 15, capitals, spaced 0.16 em              |
| title `Software Engineer`                                                             | beneath the name             | Goudy 11.5, capitals, spaced 0.14 em            |
| email address, LinkedIn address, GitHub address (three lines, right-aligned, 3 apart) | right 28, top 68             | Fell italic 13.5, each underlined by a hairline |
| date, as `21st December, 2026`                                                        | right 28, top 120            | Fell italic 14                                  |
| `Dear Anthony,`                                                                       | left 30, top 176             | Fell italic 22                                  |
| caret                                                                                 | left 150, top 192, 1.6 by 18 | blinking, 1.1 s                                 |
| `Begin your letter here · it opens a mail`                                            | centred, 24 above the foot   | Goudy 8.5, capitals, spaced 0.22 em, faint      |

The date is the visitor's own date.

**The mail.** A press anywhere on the paper, apart from the two profile links, opens the visitor's own mail program with a new message to the address and the subject `Working together`. The address line is a link to the same message. The sheet sends nothing itself.

**The profile links.** The LinkedIn and GitHub lines open in a new tab and carry `noopener`. On pointer or focus they turn madder with a madder hairline.

**The address.** The sheet holds one address, `anthony@safford.dev`, in `data/contact.ts` as two parts, the name and the domain. The prerendered page holds no whole address and no `mailto:`; the sheet joins the parts when the letter is lifted and writes the link and its text then. The sealed demo's address, which is Anthony's personal one, is swapped for this address in the letter and the PDF as a build task of this epic, and appears in no file of the site afterwards. The letterhead's other fields (the name, the title, the two profile addresses) are in the same file. No telephone number is held anywhere.

**Keyboard and focus.** What the sealed demo does, and nothing added:

- The top envelope and the pile are in the page's tab order, in that order (envelope, pile), as buttons named `Lift the letter and write to Anthony` and `Take Anthony's record of work`.
- Enter or Space on either lifts its sheet (and stops the key doing anything else).
- Focus on the envelope raises it as the pointer does, and focus on the pile raises its top sheet as the pointer does (Record of Work); neither draws an outline.
- Escape puts a lifted sheet down.
- On the lifted letter, a link covering the paper is named `Write to Anthony: opens a new mail to` and the address, and the three lines are links; focus on the covering link draws a 2-pixel outline in the accent colour 6 pixels inside the paper's edge. On the lifted record, one link covers the sheet, named `Download Anthony's record of work`, and focus on it draws a 2-pixel outline in the accent colour 4 pixels outside the paper's edge.
- The sheet moves no focus itself and traps none: lifting and putting down leave focus where the page leaves it.

**Reduced motion.** WHILE the motion mode is Reduced, the flights and the veil's fade take no time, the caret stays on without blinking, and the envelope's small rise on hover and focus stays, since it is a change in place.

**Lite.** Unchanged. The desk uses no blend.

**Shadows.** The envelopes and sheets of the desk carry a soft shadow of their own (2 across and 5 down, blurred by 6, at 32 per cent) and the lifted letter a cast shadow of its own (the sheet's box, offset a little, blurred by 10); both belong to moving parts and are not layer shadows.

### Criteria

#### Three envelopes lie on the table

`req~drawing-room-envelopes~1`

The desk SHALL hold three envelopes of 120 by 76, turned −9, 4 and −2 degrees, the top one addressed with a stamp, a postmark and lines of address.

Covers:

- `feat~drawing-room~2`

Needs: vtest

#### The top envelope rises under the pointer

`req~drawing-room-envelope-rise~1`

WHEN the pointer is over the top envelope or it has focus, it SHALL rise by 7 units over 250 ms, and WHEN either ends it SHALL settle back over the same time.

Covers:

- `feat~drawing-room~2`

Needs: itest

#### Pressing the envelope lifts the letter

`req~drawing-room-letter-lift~1`

WHEN the visitor presses the top envelope, the letter SHALL fly from the envelope to the box (1212, 118, 296, 380) in 780 ms on the curve given, over a veil that fades in over 700 ms, and SHALL NOT drift with the pointer.

Covers:

- `feat~drawing-room~2`

Needs: itest

#### A lifted sheet lies below the edge labels

`req~drawing-room-lift-labels~1`

WHILE a sheet is lifted, the shell's edge labels SHALL stay above it and SHALL stay pressable.

Covers:

- `feat~drawing-room~2`

Needs: itest

#### The letter carries its letterhead

`req~drawing-room-letterhead~1`

The lifted letter SHALL carry, as real text, the name `Anthony Safford`, the title `Software Engineer`, the address, the LinkedIn address and the GitHub address, the visitor's date, `Dear Anthony,`, a blinking caret and the line `Begin your letter here · it opens a mail`, at the places in the table above, and no telephone number.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### The date is the visitor's date

`req~drawing-room-letter-date~1`

The letter's date SHALL read as the day with its ordinal, the month in full and the year, as in `21st December, 2026`, from the visitor's date, or from the instant a test gives.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### The letter opens a mail

`req~drawing-room-mailto~1`

A press on the letter's paper or its address line SHALL open a new message to the sheet's address with the subject `Working together`, and SHALL send nothing.

Covers:

- `feat~drawing-room~2`

Needs: itest

#### The profile links open apart

`req~drawing-room-profile-links~1`

The LinkedIn and GitHub lines SHALL open in a new tab with `noopener`, and WHILE the pointer or focus is on one it SHALL turn madder with a madder hairline.

Covers:

- `feat~drawing-room~2`

Needs: itest

#### The address is shown only when the letter is lifted

`req~drawing-room-address-hidden~1`

The prerendered page and every file the site serves apart from the résumé PDF SHALL NOT hold the sheet's address as one string or as a `mailto:` link, and the address SHALL appear in the page only once the letter is lifted.

Covers:

- `feat~drawing-room~2`
- `feat~explored-not-processed~1`

Needs: itest

#### One address in every place

`req~drawing-room-address-one~1`

The letter, its mail link and the résumé PDF SHALL take their address from `data/contact.ts`, and no file of the site SHALL hold the address that the sealed demo and the sealed PDF carry.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### The sheet goes back as it came

`req~drawing-room-lift-close~1`

WHEN the visitor presses the veil outside the lifted sheet or presses Escape, the sheet SHALL fly back to its place in 560 ms and the envelope SHALL return, and a press on the lifted sheet itself SHALL NOT close it.

Covers:

- `feat~drawing-room~2`

Needs: itest

#### A moving sheet takes no press

`req~drawing-room-lift-lock~1`

WHILE a sheet is flying up or down, and for 20 ms after a lift, a press on the pile, the envelope or the veil SHALL do nothing.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### The keyboard lifts and puts down

`req~drawing-room-keyboard~1`

WHEN the visitor tabs through the sheet, focus SHALL reach the envelope and then the pile, named as given; WHEN Enter or Space is pressed on one, its sheet SHALL lift; WHEN Escape is pressed, the lifted sheet SHALL go down; and the sheet SHALL NOT move focus or hold it.

Covers:

- `feat~drawing-room~2`

Needs: itest

#### Focus shows as hover does

`req~drawing-room-focus-look~1`

WHEN the envelope or the pile has focus, it SHALL rise as under the pointer with no outline; WHEN the covering link of the lifted letter has focus, it SHALL show a 2-pixel outline in the accent colour 6 pixels inside the paper's edge; and WHEN the lifted record's link has focus, it SHALL show the same outline 4 pixels outside the paper's edge.

Covers:

- `feat~drawing-room~2`

Needs: itest

#### Reduced motion makes the flights instant

`req~drawing-room-lift-reduced~1`

WHILE the motion mode is Reduced, the lift, the putting down and the veil SHALL take no time, the caret SHALL stay on, and the envelope's rise under the pointer or focus SHALL remain.

Covers:

- `feat~drawing-room~2`

Needs: itest

#### The lifts read well

By eye: the envelope lifts like a real one coming off a table, the letter settles upright without a pop or a jump, and the veil makes the quiet right a place to read, in all three engines. A `vtest` fixes a still of the letter lifted (Proof stills).

### Open questions

1. **The shortcut keys W and T.** The sealed demo lifts and puts down the letter on W and the record on T, as the shortcuts of its caption bar's buttons. Draft position: both go with the bar, and the keyboard is as listed above. Undecided: whether the two stay as hidden shortcuts.

## Record of Work

### Purpose

Give the visitor a whole record of his work to read and to keep: a pile of printed sheets on the table whose top sheet lifts to show the résumé, and starts the download of the same record as a PDF.

### Scope

In: the pile and its rise, the lifted record and its rows, the data file that is the one source of the rows and the PDF, the PDF and its download. Out: the letter (the section before), the dated career copy for other sheets (Workshop, Guild Hall, Exhibition).

### Behaviour

**The pile.** Fourteen sheets lie in a pile at the right of the desk (left 296, top 14, 100 by 104), each a little off the one below by a fixed jitter, over a soft blurred shadow, with a fifteenth sheet on top headed `Record of Work` in Goudy 7.7, capitals, spaced 0.13 em, and under it faint filler lines. WHEN the pointer is over the pile or it has focus, its top sheet rises 17 units, slides 10 across and turns 4 degrees over 250 ms (`hover.riseMs`).

**Lifting the record.** WHEN the visitor presses the pile, its top sheet lifts to upright in the box (1204, 78, 312, 504) over the same veil, flying from its own place and size in 980 ms (`lift.recordMs`) on the same curve, swinging out a little on the way, and a lock of 20 ms after it. WHEN the visitor lifts it by pressing or by the keyboard, the sheet starts the download of the PDF at once, as the sheet slides off. A press on the lifted record offers the download again. A lift made by a test hook starts none.

**The record.** The lifted record is real text in Goudy Bookletter 1911 and IM Fell English italic. It carries `Record of Work` as its title (Goudy 18, capitals, spaced 0.18 em), `résumé of Anthony Safford` beneath it (Fell italic 15), and a double rule, then four sections in this order, each with a heading (Goudy 11.5, capitals, spaced 0.2 em) over its rows (Goudy 11.5 on a line of 1.3, with the years in a column of 64 units in slanted type). The rows are the sealed ones:

| Section            | Years     | Row                                                                              |
| ------------------ | --------- | -------------------------------------------------------------------------------- |
| Education          | 2018 – 24 | Michigan Technological University · B.S. Computer Science                        |
| Experience         | 2026 –    | U.S. Bank · Software Engineer                                                    |
|                    | 2025 – 26 | Turnberry Solutions · Front End Infra. Engineer                                  |
|                    | 2023      | 24G · Backend Developer                                                          |
|                    | 2021 – 22 | Superior Technologies · Fullstack Dev.                                           |
|                    | 2021      | Extreme Engineering Solutions · App. Developer                                   |
| Projects           | 2023 – 24 | AI Miller for Miller Electric · lead                                             |
|                    | 2020 – 21 | Emojis in Context · lead                                                         |
| Tools of the trade |           | JavaScript, TypeScript, React, SQL, C#, Python, Go, Rust, PHP, Docker, Azure, Nx |

**One source.** `data/resume.ts` holds the record: for each entry its place, its full wording as the PDF prints it, its start and end months, its tools and its bullets, and, where the page's line is shorter than the PDF's, the page's short wording. The page's years come from the start and end by one rule: the same year is written once, an end in another year is `YYYY – YY`, and an entry still running is `YYYY –`. The Tools row is the list of tools, in which the three that only the PDF prints (REST APIs, Module Federation and AI) are marked as such. The letterhead's fields are in `data/contact.ts` beside it. The page and the PDF are written from these two files and from nothing else.

**The PDF.** A build step writes `Anthony-Safford-Resume.pdf` from the two files: one page, US Letter, selectable text, with the name, the address, the LinkedIn and GitHub links in its heading, then Summary, Experience, Education and Projects, the tools in one line, no telephone number, and links as links. The approved PDF (`resume/Anthony-Safford-Resume.pdf`, version 1) is the reference for its text. The sheet serves it as a file of its own at `/Anthony-Safford-Resume.pdf`; it is fetched only when the visitor presses the pile or the lifted record, and is not part of the sheet's script.

**Reduced motion and Lite.** As for the letter: the lift is instant in Reduced, the pile's rise stays, and Lite changes nothing.

**Shadows.** The pile's base shadow (a blurred patch offset 3 across and 6 down) and the lifted record's cast shadow belong to moving parts and are not layer shadows.

### Criteria

#### The pile holds a record of sheets

`req~drawing-room-pile~1`

The desk SHALL hold a pile of fourteen sheets with a top sheet headed `Record of Work` and filler lines beneath it, at the place given.

Covers:

- `feat~drawing-room~2`

Needs: vtest

#### The pile's top sheet rises

`req~drawing-room-pile-rise~1`

WHEN the pointer is over the pile or it has focus, its top sheet SHALL rise 17 units, slide 10 across and turn 4 degrees over 250 ms, and settle back over the same time when either ends.

Covers:

- `feat~drawing-room~2`

Needs: itest

#### Pressing the pile lifts the record

`req~drawing-room-record-lift~1`

WHEN the visitor presses the pile, the top sheet SHALL fly to the box (1204, 78, 312, 504) in 980 ms on the curve given, and SHALL NOT drift with the pointer.

Covers:

- `feat~drawing-room~2`

Needs: itest

#### The record carries the sealed rows

`req~drawing-room-record-rows~1`

The lifted record SHALL carry its title, its name line, and the four sections Education, Experience, Projects and Tools of the trade in that order, with the rows of the table above, as real text.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### The page and the PDF share one source

`req~drawing-room-resume-one-source~1`

The record's rows and the PDF SHALL be written from `data/resume.ts` and `data/contact.ts` only, and IF any row's text is written in any other file of the sheet, THEN the build check SHALL fail.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### The page's years follow one rule

`req~drawing-room-record-years~1`

The page's years SHALL be written from each entry's start and end by the rule above, so that the sealed rows' years result from the sealed entries.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### The PDF is the approved one with the new address

`req~drawing-room-pdf~1`

The built PDF SHALL be one US Letter page with selectable text and working links, and its text SHALL equal the text of the approved PDF except for the address.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### No telephone number is held

`req~drawing-room-no-phone~1`

No telephone number SHALL appear in the data files, the page, the lifted sheets or the PDF.

Covers:

- `feat~drawing-room~2`

Needs: utest

#### Taking the record starts the download

`req~drawing-room-pdf-download~1`

WHEN the visitor lifts the record by pressing the pile or by the keyboard, the browser SHALL be offered `Anthony-Safford-Resume.pdf` at once, and WHEN the visitor presses the lifted record it SHALL be offered again; a lift made by a test hook SHALL offer none.

Covers:

- `feat~drawing-room~2`

Needs: itest

#### The PDF is fetched only when pressed

`req~drawing-room-pdf-on-press~1`

WHEN the sheet is shown, the browser SHALL NOT request the PDF until the pile or the lifted record is pressed, and no script of the sheet SHALL hold a copy of it.

Covers:

- `feat~drawing-room~2`

Needs: itest

#### The record reads well

By eye: the pile reads as printed sheets a visitor may take, the lifted record is clear and quiet to read, and its rows sit in clean columns, in all three engines. A `vtest` fixes a still of the record lifted (Proof stills).

### Open questions

1. **How the PDF is built.** The approved PDF was made with a Python library and the font Carlito, outside the repo's stack. Draft position: a Node build step in `tools/` writes it from the two data files in the approved layout (Carlito, one page, US Letter), and the file is served unhashed at `/Anthony-Safford-Resume.pdf` so that the visitor's saved name is stable. Undecided: the library, and Carlito's licence line, which are settled when the build step is written.
