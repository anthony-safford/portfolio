---
parent: docs/INTENTION.md#pumping-station
refs:
  [
    crossness-octagon-cadman-2007,
    crossness-octagon-looking-up-farrow-2023,
    crossness-beam-floor-allen-1999,
    crossness-mbw-cypher-k7hpn-2025,
    crossness-original-paint-doylewhite-2015,
    crossness-arcade-acabashi-2026,
  ]
---

# Pumping Station

The sheet two turns south of the centre of the map (0,-2), at `/pumping-station`. It is the Octagon of the Beam Engine House at Crossness in 1865, drawn in cut card from the floor to the roof, standing inside and looking straight across: near columns with crowns of cast-iron leaves frame the view, the far faces carry the gallery rail, the frieze and the round-ended pierced panels, three arches stand on slender columns, a pierced lunette closes the central passage, and a door beyond it lets in the daylight. Two great beams rock overhead and the flywheels turn beyond the side bays. Its objects lead to the works beneath the site: the code that runs it, the research behind every choice, and the drawings of every sheet. Every few minutes a steam joint bursts, the room floods ankle-deep, and the site's robot, Anth0x, comes in through the far doors to mend it.

The sheet is a dead end on the south line. Beyond it the map ends, and the shell answers a press on the south edge with the failed turn and the pinned notes. The sheet draws none of that.

The sheet holds the six features proposed for epic 10 (the board names them when the epic's features are decided): the Pumping Station Spec (this file), the Scene Port, the Octagon, Engines and Ambient Life, Link Plates, and the Burst Pipe and Anth0x. All of them cover the Pumping Station item of the Intention.

The boundary with its neighbours:

- `src/shell` mounts and unmounts the sheet, draws the north edge's label in parentheses (the south edge is a dead end and carries none), turns the leaf, and passes the sheet its lean. The sheet draws no label, no turn and no dead-end note, and it ignores the lean.
- `src/scene` stacks the layers, drifts them, folds them up on arrival, runs the fixed light and the motes, draws the steam on its particle drawer, and steps quality down. This sheet hands it a description and takes what it gives.
- `tools/pipeline` builds the sheet's layers, shadows and description from the art source in this folder.
- `src/shared` holds the glint, the glow and shade cards, the mote field and Anth0x with his plate and his kit. The pig, the pipes, the plates and the engines are this sheet's own.
- `src/tokens` holds the sheet's colour mode, its named blends and its motion tokens.

The sheet imports `src/core`, `src/tokens`, `src/shared` and `src/scene`, and nothing from the shell or from another sheet. Its values are the sealed Pumping Station's, version 11 (`prototypes/pumping-final/index.html`, sealed 18 Dec 2026); the stills and measurements below come from it.

Proof types: `utest` (a unit test, no browser), `itest` (a test in a real browser or on the built site), `vtest` (a screenshot test against a sealed still). Lines marked **by eye** are judged when the sheet is sealed and carry no id.

## The Pumping Station Spec

### Purpose

Hold the sheet's own promises in one place, and trace them to the Intention: a visitor who wants to see how the site was made can go straight to its working records, and finds them by exploring the room, not by reading an explanation.

### Scope

In: the promises above, the sheet's contract with the shell, and the proof stills. Out: everything the other five sections specify.

### Behaviour

**The three promises.** At a glance the sheet shows the Octagon, a room made of real parts of a real building. The sheet leads to three places, and each is an object in the room: the centre roundel of each gate leads to the code (GitHub), the far door leads to the research (the Context FigJam), and the five leaves in the crown of the lunette stand for the drawings (Figma, not yet open). A visitor who points at one of them sees pierced panels above it swing round like trap doors and show, on their enamelled backs, what the object leads to. The sheet explains nothing else. The research, held on the Context FigJam, is where a visitor explores at their own pace, and the sheet carries no pop-up, caption, tour or label that explains how the site was made.

**The contract.** The sheet module offers `mount`, `ready`, `unmount` and `lean`, as the shell defines them. It reports `ready` when its art is in place. `lean` changes nothing on the sheet: the Pumping Station has no seep and no edge of its own to lean toward but the north. It holds one subscription to the shared ticker of its own, which steps the engines, the steam, the plates' timing, the event and Anth0x, and gives it back on unmount.

**Proof stills.** Every `vtest` of this sheet takes its still in Reduced motion, in the Full tier, with no pointer, after `ready`, at 1600 by 900, and compares it with the sealed still of version 11 taken the same way. A pixel counts as different when any channel differs by more than 32 of 255. The sealed still shows the beams at 6.876° and the flywheels at 79.2°, the pose of the engines 1.2 seconds into their stroke.

### Criteria

#### The sheet explains nothing

`req~pumping-no-explanations~1`

The sheet SHALL hold no caption, label, tooltip, pop-up or other text that explains how the site was made, and its only words SHALL be the lettering drawn into its art, the words on the backs of the three objects' plates, and the plate on Anth0x's back.

Covers:

- `feat~pumping-station~1`
- `feat~explored-not-processed~1`

Needs: itest

#### The sheet speaks the shell's contract

`req~pumping-contract~1`

The sheet module SHALL offer `mount`, `ready`, `unmount` and `lean`, SHALL change nothing on the page when `lean` is called, and SHALL import nothing from `src/shell` or from another sheet's folder.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### The sheet is ready with its art in place

`req~pumping-ready~1`

WHEN the sheet is mounted, it SHALL report `ready` once its layers are in the page and its faces have loaded or 3 seconds have passed, and SHALL NOT wait for the pop, the first burst pipe, or any image of another sheet.

Covers:

- `feat~pumping-station~1`

Needs: itest

#### The sheet has one subscription of its own

`req~pumping-one-subscription~1`

The sheet SHALL hold exactly one subscription to the shared ticker besides the scene's, SHALL step the engines, the steam, the plates and the event in it, and SHALL hold none once it is unmounted.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### The sheet matches the sealed still

`req~pumping-still-parity~1`

The sheet's proof still SHALL differ from the sealed still of version 11 in no more than 1.2 per cent of its pixels, in Chromium, Firefox and WebKit.

Covers:

- `feat~pumping-station~1`

Needs: vtest

### Open questions

1. **The parity threshold.** The sealed Pumping Station's own records give two measures: the Figma recording of version 11 differs from the demo in 1.15 per cent of the stage (0.10 per cent outside the corner columns), and the build spike's Node render differed in 3.0 per cent at a tolerance of 24 of 255, all of it edge smoothing and three lines of text whose font was missing. Draft position: 1.2 per cent, the first of those, since the port is drawn by the browser from the same paths and the lettering is now outlined. Undecided: whether it can be lowered, which is known when the first port is measured.
2. **Reference ids.** The six references in the front matter (the Octagon, the view up into the roof, the beam floor, the MBW cypher, the original paint and the arcade) join the catalog when the catalog is made (the open item of the shell spec). Draft position: the ids above, each with a link and a licence line. Undecided: nothing but the catalog's own shape.

## Scene Port

### Purpose

Carry the sealed Pumping Station onto the real machinery without changing what it looks like: the same stack of layers, drawn from source at build, shown by the scene runtime, with the prototype's own scaffolding and its dead code left behind.

### Scope

In: the layers and their fields, the art source, colour, the code that is dropped, the test hooks that replace the prototype's switches, the shadows and the budget. Out: what the art is drawn of (the Octagon), what moves (Engines and Ambient Life, the Burst Pipe and Anth0x), and how the pipeline and runtime work (their specs).

### Behaviour

**The layers.** The sealed sheet draws fifteen layers, and the port keeps them in this stacking order with these fields. A layer of kind `depth` has its cast shadow baked by the pipeline from the sheet's colour tokens. The mote field is the scene's fixed canvas and lies between `glow` and `near`; it is not a layer of this list.

| Layer id | Kind  | Depth | Amplitude | Order | Hinge | Holds                                                                                                                                                                          |
| -------- | ----- | ----- | --------- | ----- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `far`    | far   |       | −8        | 0     | base  | the skylight's sky, the wall and the door across the narrow way, the door's leaves and its fanlight glow                                                                       |
| `back`   | depth | 0     | 4         | 1     | base  | the engine-house wall and its windows, the roof girder, the skylight frame, the stair bays with their gallery and steam pipes, the passage under the central arch, the lunette |
| `wheels` | depth | 0     | 5         | 1.4   | base  | the two flywheels (moving)                                                                                                                                                     |
| `beams`  | depth | 0     | 3         | 1.2   | base  | the two beams and the four rods (moving)                                                                                                                                       |
| `arches` | depth | 0     | 8         | 1.8   | base  | the stairs and the soffits of the arches                                                                                                                                       |
| `event`  | live  |       | 6         | 1.8   | base  | the steam, and Anth0x                                                                                                                                                          |
| `face`   | depth | 1     | 12        | 2.4   | base  | the rail, frieze, panels, spandrels, arches and slender columns, and the floor                                                                                                 |
| `glint`  | live  |       | 12        | 2.4   | base  | the one glint; its box is `[300, 10, 1000, 110]`                                                                                                                               |
| `mesh`   | depth | 2     | 16        | 3     | base  | the fine diagonal lattice set back in each gate                                                                                                                                |
| `gates`  | depth | 2     | 19        | 3.2   | base  | the front of each gate: scrolls, bars, roundels and cresting                                                                                                                   |
| `water`  | live  |       | 22        | 3.2   | base  | the flood and its swirl; its box is `[-60, 834, 1720, 120]`                                                                                                                    |
| `shade`  | shade |       | 0         | 0     | base  | the vignette, the top fade and a soft pool in each gate bay                                                                                                                    |
| `glow`   | glow  |       | 6         | 3.6   | base  | the skylight's shaft, the door's light, the bays' lamps and windows' light                                                                                                     |
| `near`   | depth | 3     | 30        | 4.4   | base  | the lily screens and the two great columns, with their roundels                                                                                                                |
| `fore`   | depth | 4     | 40        | 5.2   | top   | the tubular rail round the well of the spiral stair, along the foot                                                                                                            |

Layers of kind `live` appear in place. The sealed sheet folds up its glint layer with the others; the port does not, since a layer of kind `live` appears in place and the glint is a band of light. The sheet has one layer of kind `far`, with an amplitude of −8, and the furthest drift of any layer, 40 at a pointer of 0.6, is 2.1 per cent of the stage's width, inside the 3 per cent of overscan.

**The art source.** The sheet's art is written in `src/sheets/pumping-station/art/` as a Scene of Layers made of Parts, as the pipeline defines them. The sealed demo's generators (the far view, the back wall and passage, the lunette, the pipes, the wheel, beam and rod, the stairs and arch soffits, the faces, the gates and their mesh, the near face, the foreground, and the glow, the shade and the glint) are rewritten as typed Parts and run at build. The room is exactly mirrored about x = 800: the left half of each layer is drawn, and the right half is its reflection, as the pipeline's mirror Parts make it. The centre items (the centre panel, the three frieze roundels, the door, the lunette, the seam closers) are drawn once. In the `face` layer the right half laps the left by 0.6 units so no hairline shows at x = 800. Nothing of the generators reaches the browser.

**Lettering.** The three letters `MBW` (the Metropolitan Board of Works) are drawn in nine places: the three blue roundels of the frieze (13 units), the four gilt roundels of the gates (15 units) and the two gilt roundels at the foot of the near face (34 units). The sealed sheet sets them as text in Georgia, which no free font file matches, so each is outlined at build from Gelasio Bold Italic, Google's open twin of Georgia, with a letter spacing of −0.14 of its size. The words on the three objects' plates and on Anth0x's plate are not part of a layer (Link Plates; `src/shared`, Anth0x).

**Colour.** The sheet takes its colours from the Pumping Station mode in the sheet tokens, as plain values resolved at build. The mode gives the roles `sky`, `depth` 0 to 4, `cut`, `accent` and `paper` the values below. Every other colour is a primitive of the sheet's palette table or a named blend. The roles `far` and `tint` have no value in the sealed sheet (Open questions).

| Role      | Primitive             | Hex     | Where the value comes from                                           |
| --------- | --------------------- | ------- | -------------------------------------------------------------------- |
| `sky`     | `pumping-station/sk`  | #f6f4ee | the Crossroads sky                                                   |
| `depth` 0 | `pumping-station/r0`  | #9c5a4b | 60 per cent madder and 40 per cent Exhibition c0                     |
| `depth` 1 | `pumping-station/r1`  | #8a3a2c | the madder of the Guild Hall's shields and the Drawing Room's lustre |
| `depth` 2 | `pumping-station/r2`  | #79382d | 72 per cent madder and 28 per cent Exhibition c4                     |
| `depth` 3 | `pumping-station/r3`  | #6a372d | 45 per cent madder and 55 per cent Exhibition c4                     |
| `depth` 4 | `pumping-station/r4`  | #3d2620 | 55 per cent Exhibition c4 and 45 per cent Exhibition cut             |
| `cut`     | `pumping-station/irk` | #161513 | the Crossroads cut                                                   |
| `accent`  | `pumping-station/au`  | #c9a85a | the Guild Hall's gilt                                                |
| `paper`   | `pumping-station/cr`  | #eee9da | the Guild Hall's paper                                               |

The palette table holds 38 primitives: 30 of them aliases of colours that other sheets already show (the Guild Hall's green ramp and gilt, the Exhibition's terracotta and daylight, the Workshop's browns and forge orange, the Drawing Room's indigo, the Crossroads greys and paper) and 8 named blends, each with its recipe. The sheet makes no base colour of its own. The eight blends are:

| Blend  | Recipe                                                    | Hex     |
| ------ | --------------------------------------------------------- | ------- |
| `r0`   | 60 per cent madder, 40 per cent Exhibition c0             | #9c5a4b |
| `r2`   | 72 per cent madder, 28 per cent Exhibition c4             | #79382d |
| `r3`   | 45 per cent madder, 55 per cent Exhibition c4             | #6a372d |
| `r4`   | 55 per cent Exhibition c4, 45 per cent Exhibition cut     | #3d2620 |
| `aup`  | 45 per cent Guild Hall gilt, 55 per cent Guild Hall paper | #ddcca0 |
| `aud`  | 50 per cent Guild Hall gilt, 50 per cent Workshop c3      | #907445 |
| `crd`  | 55 per cent Guild Hall paper, 45 per cent Crossroads c1   | #d4cfc2 |
| `dark` | 50 per cent Guild Hall cut, 50 per cent Workshop cut      | #181813 |

Beyond these the sealed code mixes 22 further pairs inline (for the wall across the way, the copper of the pipes, the stair treads, the passage and the like), and writes out a handful of colours that no primitive holds: the shade's three warm greys, the spray's blue-white, the glow's cream, the motes' cream, the gilt of the code roundels' ring, and the translucent blacks, creams and browns of the shadows, rings and plates. Each is written in the port as a named blend or a sheet-local token with its recipe or value, as the Crossroads port does, with near-duplicates kept as sealed and not merged. A see-through colour is its own token with the alpha inside it. The name of a blend is `pumping-station/mix/<a>-<b>-<t%>` and of a see-through variant `<token>-<alpha%>`, as the Figma Library records them.

**What is dropped.** The port leaves behind the prototype's own scaffolding and every piece of code the sealed sheet defines and never uses:

- the beside-the-photograph view (the B key, the reference photograph by Steve Cadman, its caption and its buttons), the replay key (R) and its button, the keys G, F and D with their buttons that pin a plate (the test hooks take their place), the key O that opens the door, the key P and its button with the countdown it writes, and the `#still`, `#beside`, `#code`, `#rec`, `#draw`, `#open` and `#ev-L-n` address switches;
- the north edge label `(DRAWING ROOM)` written into the page (the shell draws it), the figure, caption and notes around the stage, and the page's own pointer reading and parallax loop (the scene owns them);
- the demo's shortened timing for the burst pipe (a first wait of 12 to 18 s and a gap of 60 to 90 s, set by its `DEMO` flag): the site's values, 120 to 180 s for both, are the ones kept;
- the generators run in the page and the function that bakes each layer to a picture at load (the pipeline does both at build);
- the constants `TOP` and `endY`, the local `fx0`, the `.spill` rule, and the identity transform on the glint's band, which the sealed sheet defines and never uses;
- the live `MBW` text elements (outlined) and the fallback face names of the page.

The sealed glint clip also holds a spear tip at x = 325 and its mirror at x = 1275 that the rail does not draw; the port clips the glint to the 24 tips and the 4 candle finials the rail does draw.

A build check lists every function, class, constant and layer-source item the sheet defines and does not use, and fails on any.

**Test hooks.** The prototype's address switches become start values, set before the page loads, that the site never sets. IF `globalThis.__pumpingTest` is set when the sheet mounts, the sheet offers `globalThis.__pumping` with these calls: `pin(name)` shows the plate of one object (`code`, `research` or `drawings`) as a hover does, and `pin(null)` clears it; `openDoor()` swings the far door open; `startEvent(side, seconds)` begins the burst pipe at once, on the left or right bay, at a time into it; `at(side, seconds)` freezes the event at a time into it; `setWait(seconds)` sets the wait to the next burst; `mode` names the state (`wait` or `event`). A `vtest` uses them to take stills of the plates and of the event, and no other code reads them.

**One source of chance.** Every random choice the sheet makes (the wait between bursts, the bay, the steam's puffs, the spray's drops, a mote leaving the foot) comes from one function that the sheet is given: the site gives it `Math.random`, and a test gives it a fixed sequence.

**The shadows.** Each layer of kind `depth` has its shadow baked by the pipeline from the sealed recipe, which the card-shadow numbers of the Pumping Station mode hold. In the sealed sheet every depth layer carries a hard shadow of 1.2 and 2 units with no blur at 30 per cent black, and a soft shadow whose offset and blur grow with a depth factor d: an offset of (2 + 2d) and (6 + 2d) units, blurred by (8 + 2d) with a standard deviation of half of that, at 36 per cent black for a factor up to 2 and 26 per cent above it. The factor is 1.2 for depth 0 (the sealed code takes 1.2 where a layer states 0), and 1, 2, 3 and 4 for depths 1 to 4. The layers `wheels` and `beams` hold only moving parts and so have no still shadow; each moving part carries one of its own (Open questions). Layers of kind `far`, `live`, `shade` and `glow` have none.

**The budget.** The sheet's art, its shadows and its script come within the size limit that the size gates of epic 1 hold for a sheet, measured with brotli on the built site. The spike on the sealed sheet (18 Dec 2026) is the evidence the limit can be held: 23 layer files of 1,031 KB raw came to 28 KB after SVGO and brotli (44 KB with the strokes folded for the shadow bake); a whole scene baked with its shadows was 240 KB in AVIF at 1600 pixels and 526 KB at 3200, so the shadows alone are well under that; the page's script fell from 59 KB to 13.5 KB once the generators were built ahead; and the scene was ready in 125 ms against 423 ms on a desktop, and in 217 ms against 1,375 ms on a cheap laptop under a 4× slowdown. On the Lighthouse mobile profile the static build scored 100, with a largest paint of 1.4 s, no blocking time and no layout shift. In software drawing the sheet ran at 8.9 frames a second at 1080p (18.6 at 1366 by 768 with a 4× slowdown), and the two blend layers cost about 10 of the 16 frames a second on the cheap profile, which is why Lite drops them; on a real card in Firefox the sealed Pumping Station ran at 99 to 106 frames a second.

### Criteria

#### The layers are the sealed ones

`req~pumping-layers~1`

The sheet's description SHALL hold exactly the fifteen layers of the table above, in that order, each with its kind, depth, amplitude, order, hinge and box as given, and the mote field SHALL be the scene's fixed canvas between `glow` and `near`.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### The room is a reflection

`req~pumping-mirror~1`

The right half of the `back`, `arches`, `face`, `mesh`, `gates` and `near` layers SHALL be the reflection of the left about x = 800, so that a change to a left-half Part changes its mirror in the same build, and the centre items SHALL be drawn once.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### No generator reaches the browser

`req~pumping-build-only~1`

IF any script served for the sheet contains its art source or its generators, THEN the build check SHALL fail.

Covers:

- `feat~pumping-station~1`

Needs: itest

#### Every blend is named

`req~pumping-blends-named~1`

Every colour in the sheet's built art SHALL be a value that the Pumping Station mode holds as a role, a primitive, a named blend or a sheet-local token, and IF any is not, THEN the build SHALL fail and name the layer and the value.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### The mode holds the sealed roles

`req~pumping-roles~1`

The Pumping Station mode SHALL give `sky`, `depth` 0 to 4, `cut`, `accent` and `paper` the primitives and values of the table above.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### The sheet borrows every base colour

`req~pumping-palette-borrowed~1`

Every primitive in the Pumping Station's palette table SHALL be an alias of a primitive of another sheet or a named blend of two of them, and the table SHALL hold 38 primitives, 30 aliases and 8 blends.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### The lettering is outlined

`req~pumping-lettering~1`

The sheet's built art SHALL hold the letters `MBW` as outlined paths in nine places and no text element.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### Dead code is not ported

`req~pumping-no-dead-code~1`

IF the sheet's source defines a function, class, constant or art item that nothing uses, or holds any of the scaffolding the list above names, THEN the build check SHALL fail.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### The test hooks are off by default

`req~pumping-test-hooks~1`

WHEN `globalThis.__pumpingTest` is not set, the page SHALL offer no `globalThis.__pumping`; WHEN it is set, the page SHALL offer the calls the Behaviour names; and no file of the site SHALL set it.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### Chance comes from one function

`req~pumping-one-random~1`

Every random choice of the sheet SHALL come from one function given to the sheet, and WHEN a test gives it a fixed sequence, the same bursts, steam and spray SHALL result.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### The shadows keep the sealed recipe

`req~pumping-shadows~1`

The shadows of the layers of kind `depth` SHALL be the sealed ones: a hard shadow of 1.2 and 2 units with no blur at 30 per cent black, and a soft shadow offset (2 + 2d) and (6 + 2d) units, blurred by (8 + 2d), at 36 per cent black for a factor d up to 2 and 26 per cent above it, with d of 1.2, 1, 2, 3 and 4 for depths 0 to 4, and the layers `far`, `event`, `glint`, `water`, `shade`, `glow`, `wheels` and `beams` SHALL have no still shadow.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### Every moving part is listed

`req~pumping-moving-parts~1`

The description SHALL list as moving parts the two wheels and their pivots (508, 742) and (1092, 742), the two beams and their pivots (470, 66) and (1130, 66), the four rods, and in the `back` layer the two gauge needles with their pivots (576, 480) and (1024, 480) and the two flanges with their pivots (600, 500) and (1000, 500), each with an element of its id in the built layer.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### The only blends are the light's

`req~pumping-blends~1`

WHILE the quality tier is Full, the only blend modes the sheet SHALL use are the screen blend on the `glow` layer and the fanlight, and the multiply blend on the `shade` layer; WHILE it is Lite, the sheet SHALL use none.

Covers:

- `feat~pumping-station~1`

Needs: itest

#### The sheet comes within its budget

`req~pumping-budget~1`

The sheet's art, shadows and script, with brotli, SHALL come within the size limit held for a sheet by the size gates.

Covers:

- `feat~pumping-station~1`

Needs: itest

### Open questions

1. **Shadows of the moving parts.** The sealed sheet bakes each wheel, beam and rod into a small picture of its own with its shadow inside, so a turning wheel carries its shadow round with it. Draft position: as the pipeline spec's first open question: each moving part is cut out of its layer, drawn as its own small element, and carries its own live shadow by the recipe of its layer, so the sealed look is kept. Undecided: whether a wheel's shadow should stay on one side of it instead of turning, which is judged by eye when the engines are ported.
2. **The gauge needle's rest.** The sealed markup sets each needle at −135° and the burst pipe starts from and returns to −120°, so the first burst moves the needle 15° at once. Draft position: the needle rests at −135°, the angle of the sealed still, and the burst starts from and returns to it, a change of 15° that no one will see. Undecided: nothing but whether the sealed −120° is preferred.
3. **Roles without a value.** The sealed sheet draws nothing in the roles `far` and `tint`: the far view is drawn from sheet-local colours. The tokens spec requires every role to have a value on every sheet, and Crossroads has the same gap. Draft position: a mode may leave a role that its sheet never asks for unset, and the token check lists the unset roles and fails only on a role that a built layer asks for. Undecided: the tokens spec's wording, which is a change to that spec.
4. **The capitals' own seeds.** The sealed capitals draw their leaves' lengths and leans from fixed seeds (11 for the great capitals, a number from the position for the slender ones), so every build and every browser draws the same leaves, as the pipeline's rule intends. Draft position: the port keeps those seeds, named in the art source, so the capitals stay as sealed. Undecided: whether the pipeline spec words this as an exception or the capitals move to the one seed and are re-sealed by eye.

## The Octagon

### Purpose

Show the room whole and accurately: the Octagon of the Beam Engine House at Crossness as it stood in 1865, so that every object in the sheet is a real thing of a real building and the first look is awe, not explanation.

### Scope

In: what the room holds, its colours, and how it is drawn in layers. Out: what moves (Engines and Ambient Life, the Burst Pipe and Anth0x), and what the three objects do (Link Plates).

### Behaviour

**The room.** The view is a standing one, looking straight across the Octagon, after Steve Cadman's 2007 photograph, and the room is exactly mirrored. It is drawn from the floor to the roof, and each layer of it is a sheet of cut card, set one behind the next:

- _The far view._ The skylight's sky lies overhead. Through the passage under the central arch the wall of the next building closes the narrow way: stock brick with a stone string course, daylight falling down it from above, and in it a round-headed door with a rubbed-brick arch and a fanlight. There is no sky in the opening.
- _The back._ The engine house's end wall high up in brick, with two tall round-headed windows with rubbed heads on each side; the roof's lattice girder along the wall head; the skylight's lantern frame; the iron entablature that carries the beams, on columns, with the A-frame bearing under each beam's centre; in each side bay the stair bay's brick wall with a lit window, a grated gallery across at mid-height, and the steam pipes; and under the central arch a deep barrel of brick, ring within ring, back to the pierced lunette, where a tree of scrolling iron boughs grows on a pale ground, with a pierced border and a crown of five rounded leaves set out like the Figma mark.
- _The stairs and arches._ In each side bay a near flight of 15 iron treads climbs from behind the gate to the gallery with twisted balusters and a scrolled newel, and a smaller, paler flight of 9 turns back up toward the beam floor beyond; the arches' soffits are madder dotted with cream.
- _The faces._ The rail of scrolled iron between red standards, with gilt spear tips, a madder base and candle finials on the twisted posts at the faces' corners; the frieze, cream with a red rule over a green, long cartouches, and a blue roundel with the letters `MBW` at the centre of each of the three faces; the row of thirteen round-ended pierced panels, gilt on dark red with the three at the faces' centres green on dark green; a dotted band; the cream spandrels set with rosettes, the three arches cut through them, each moulded in cream dots, green, red and a gilt rule; the slender red columns, with a bell-shaped capital at three heights each; and below the springing the piers in madder, each with a sunk panel of four cream lilies on green, down to a skirting and the York stone floor.
- _The gilt corners._ In each of the eight corners where a slender column's side meets the dotted band, a fan of four gilt acanthus leaves with a small boss grows from the angle, one edge along the column and the other along the band.
- _The gates._ Two low gates of green scrolls and silver star flowers, each of six bays: a cresting of fourteen green leaves with gilt ribs, a madder band of cream stars, three medallions in each bay, a fine diagonal lattice set back, and three roundels across, the centre one carrying a gilt `</>` cypher in the manner of the MBW monograms beside it.
- _The near face._ Two great cast-iron columns at the picture's edges, each with a solid green bell rising from its necking and flaring to a banded red drum, a crown of 24 acanthus leaves in three tiers of 9, 8 and 7 standing in front of the drum, and an abacus; beside each, a lily screen of cream lilies on dark green with a large gilt `MBW` roundel low down; and above, the piers rising to the roof in cream panels with red quatrefoils.
- _The foreground._ The tubular rail round the well of the spiral stair, along the foot.

No leaf, capital or ornament carries a face or an eye.

**The light.** The room is lit from the skylight and the far door. The `glow` layer holds a shaft of cream light from the skylight to the floor, the door's light spilling over the floor and the passage, and in each bay a lamp and the windows' light. The `shade` layer holds the vignette, a fade under the roof, and in each gate bay a soft pool of shadow; it holds no hard-edged box. Both are fixed (Shared, Light Cards).

**The colour.** The room's colours are the Octagon's own madder, green, cream, gilt and blue, every one taken from a sheet already made: madder from the Guild Hall's shields and the Drawing Room's lustre, stepped with the Exhibition's terracotta; the Guild Hall's green ramp and gilt; cream from the Guild Hall and Crossroads papers; the Drawing Room's indigo for the `MBW` roundels; the Workshop's browns for brick and doors; and the Crossroads' stone and paper for the floor and the far room. The palette table and its eight blends are in the Scene Port.

### Criteria

#### The room is the sealed one

`req~pumping-room-parts~1`

The room SHALL hold two great columns, each with a bell, a banded drum, 24 leaves in tiers of 9, 8 and 7, and an abacus; thirteen round-ended panels, five of them the swinging plates; three arches; eight gilt corner fans of four leaves and a boss; two gates of six bays; and a lunette with a crown of five leaves.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### The leaves stand in front of the band

`req~pumping-capital-order~1`

In each great capital the parts SHALL be drawn in the order bell, drum, leaves, abacus, so that the leaves stand in front of the banded drum, and each great capital SHALL have a solid bell from the necking to the drum.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### The gilt corners sit in the corners

`req~pumping-corner-fans~1`

Each gilt fan SHALL grow from the angle where a slender column's side meets the dotted band, with one edge along the column and the other along the band, and no part of it SHALL hang below the band.

Covers:

- `feat~pumping-station~1`

Needs: vtest

#### The gates carry the cypher

`req~pumping-gate-cypher~1`

Each gate SHALL carry three roundels across, and the centre roundel of each SHALL carry the gilt `</>` cypher; the other two SHALL carry the `MBW` letters.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### A panel's front fills its opening

`req~pumping-panel-fronts~1`

The front of each of the five swinging panels SHALL fill its round-ended opening with an equal margin at its head and at its foot, with a soft shade under the head cut to the opening and no hard strip crossing the cream ring.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### The lilies stay inside their border

`req~pumping-lily-panels~1`

In each sunk panel of four lilies, every lily SHALL lie wholly inside the gilt border, at equal margins of 6 units at the head and the foot.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### The far view has no sky in the opening

`req~pumping-far-view~1`

The opening under the central arch SHALL show the brick wall of the next building with its door, and no sky; the sky SHALL show only through the skylight above.

Covers:

- `feat~pumping-station~1`

Needs: vtest

#### The shade has no box

`req~pumping-shade-soft~1`

The `shade` layer SHALL hold the vignette, the fade under the roof and one soft elliptical pool in each gate bay, and no rectangle other than the two that fill the layer.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### No hairline shows at the seam

`req~pumping-seam~1`

In the proof still, no hairline SHALL show at x = 800 in the frieze, the panel row, the beam floor or the door.

Covers:

- `feat~pumping-station~1`

Needs: vtest

#### The room reads as the Octagon

By eye: at the stage's own size the room reads as Cadman's view: the great crowned columns at the edges, the rail, the frieze, the pierced panels, three arches, the gates, the lunette and the bright door beyond; the capitals read as iron leaves holding up nothing but the abacus, and nothing floats, in all three engines. A `vtest` fixes a still of each layer group, cropped, once the look is sealed.

### Open questions

None.

## Engines and Ambient Life

### Purpose

Make the room feel in use when nobody is doing anything: the great beams rock in opposition overhead, the flywheels turn beyond the side bays, a breath of steam leaves a valve, dust turns in the skylight's shaft, and one glint runs along the gilt finials as the pointer moves.

### Scope

In: the beams, rods and wheels, the glint, the glow's and shade's behaviour, the motes' recipe, the breaths of steam and the sheet's other loops. Out: the burst pipe (the next section), what a mote is (`src/shared`).

### Behaviour

**The engines.** Eleven strokes a minute, the speed of the real engines, so one stroke takes 60 ÷ 11 seconds. The crank angle φ runs through a whole turn in one stroke. Each beam rocks about its centre by 7° × sin φ, the left and the right beam turned by the same angle, so that, mirror images of one another, they rock in opposition. Each beam carries two rods: the two outer piston rods rise by 236 × sin(7° × sin φ) units where the beam's end rises, and the two inner connecting rods fall by the same where it falls, so each rod follows its end. The left flywheel turns by φ and the right by −φ, each about its hub, at (508, 742) and (1092, 742) with a radius of 176 and twelve spokes. The wheels lie beyond the side bays and are seen through them.

**The glint.** One glint, a single upright band of cream, 80 units wide and 140 tall, fading to nothing at both its sides, clipped to the gilt of the rail: the 24 spear tips on its standards and the 4 flames and drip-pans of the candle finials. It is offset across the room by the smoothed pointer's horizontal position times 1100, as the Shine table sets for this sheet, which carries it from edge to edge of the rail; WHILE the motion mode is Reduced or there is no pointer it rests at zero.

**The light.** The glow and the shade are fixed, as the shared light cards define them. The glow card's shapes are: a shaft from the skylight, a trapezoid from the roof's opening (630 to 970 across at the top) to the floor (540 to 1060 across), fading from 20 per cent cream at the top to 7 per cent at mid-height and 4 per cent at the foot; the door's light spilling to the floor and across the passage; and in each bay a lamp on the stair and a window's light.

**The motes.** The field has the recipe of the shared motes table for this sheet: 190 cream motes of radius 0.7 to 2.8 and alpha 0.02 to 0.68. 150 of them start between 520 and 1080 units across and between 40 and 860 down, in and about the skylight's shaft, and 40 across the whole width between 40 and 880 down. The sheet's light mask is the skylight's shaft and the door's light. The shaft is a trapezoid from y = 20 (610 to 990 across) to the floor (500 to 1100 across), at three quarters of its strength; the door's light is a trapezoid from y = 700 (740 to 860) to y = 900 (620 to 980) at its full strength. Within either the mask rises from 0 at its side to 1 a quarter of its width inward, and the larger of the two is taken.

**Breaths of steam.** Every 1.2 to 3.8 seconds a breath of 4 to 8 puffs leaves one of four sources, chosen at random: the safety valve of each bay's main, at (470, 433) and (1130, 433), blowing upward, and the flanged joint of each bay's riser, at (591, 500) and (1009, 500), blowing outward and a little up. A puff has a radius of 3 to 6 units, lives 1.4 to 2.4 seconds, grows to 4.2 times its size and fades out, and drifts up and away on a slow start. The first breath comes as soon as the sheet is shown.

**Other loops.** The two flywheels, the two beams and four rods, the breaths of steam, the flood's ripples and the swirl at the plug-hole are the sheet's repeating motions. All of them are registered with the scene runtime as ambient loops, so Reduced motion pauses them together.

**Reduced motion.** WHILE the motion mode is Reduced, every registered loop is paused at the pose of the sealed still, the beams at 6.876° and the flywheels at 79.2° (and −79.2°), no breath of steam is made, the motes rest at their seeded positions, and the glint rests. The room is lit as ever.

**Lite.** The glow and the shade are plain gradients (the scene's rule), the motes draw every other mote (95), and the steam's puffs are not drawn, since they are the particle haze that Lite drops. Nothing else changes.

### Criteria

#### The beams rock in opposition

`req~pumping-beams~1`

The beams SHALL rock about their centres, at (470, 66) and (1130, 66), by 7° × sin φ with φ making one turn in 60 ÷ 11 seconds, the two turned by the same angle, so that the inner end of one rises while the inner end of the other falls.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### The rods follow the beams' ends

`req~pumping-rods~1`

Each rod SHALL move up or down by 236 × sin of its beam's angle in units, the two outer rods rising while their beam's end rises and the two inner rods falling, so that no rod parts from its beam.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### The wheels turn with the crank

`req~pumping-wheels~1`

The left flywheel SHALL turn by φ and the right by −φ about hubs at (508, 742) and (1092, 742), so that each makes one turn in the time of one stroke.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### The engines stop in the sealed pose

`req~pumping-engines-reduced~1`

WHILE the motion mode is Reduced, the beams SHALL rest at 6.876°, the left flywheel at 79.2° and the right at −79.2°.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### The glint runs along the gilt

`req~pumping-glint~1`

The sheet SHALL carry one glint, clipped to the 24 spear tips and the 4 candle finials of the rail, offset by the smoothed pointer's horizontal position times 1100, and at rest while the motion mode is Reduced or there is no pointer.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### The motes are the sheet's recipe

`req~pumping-motes~1`

The sheet's mote field SHALL be 190 cream motes of radius 0.7 to 2.8 and alpha 0.02 to 0.68, 150 starting between 520 and 1080 across and 40 and 860 down and 40 starting across the whole width between 40 and 880 down, with its light mask the larger of the skylight's shaft at three quarters of its strength and the door's light at its full strength, each 0 at its sides and 1 a quarter of its width inward.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### The steam breathes

`req~pumping-steam-breath~1`

WHILE the motion mode is Normal and the quality tier is Full, the sheet SHALL make a breath of 4 to 8 puffs from a randomly chosen one of its four sources every 1.2 to 3.8 seconds, each puff of 3 to 6 units, living 1.4 to 2.4 seconds.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### Every loop is registered

`req~pumping-loops-registered~1`

Every repeating motion of the sheet's art (the wheels, the beams and rods, the breaths of steam, the flood's ripples and the swirl) SHALL be registered with the scene runtime as an ambient loop, and WHILE the motion mode is Reduced none of them SHALL be running.

Covers:

- `feat~pumping-station~1`

Needs: itest

#### Nothing moves in Reduced

`req~pumping-reduced-still~1`

WHILE the motion mode is Reduced, no animation of the engines SHALL be running, no breath of steam SHALL be made, no burst pipe SHALL begin, and the proof still SHALL be the sheet's rest pose.

Covers:

- `feat~pumping-station~1`

Needs: itest

#### Lite keeps the room and drops the haze

`req~pumping-lite~1`

WHILE the quality tier is Lite, the sheet SHALL draw the glow and the shade as plain gradients, every other mote, and no steam puff, and SHALL change nothing else of its art or motion.

Covers:

- `feat~pumping-station~1`

Needs: itest

#### The engines read well

By eye: the beams rock slowly in opposition with their rods following, the wheels turn beyond the bays, and the glint slides along the gilt as the pointer moves, with no jump, no pop and nothing floating, in all three engines.

### Open questions

None.

## Link Plates

### Purpose

Give the visitor three ways down into the works, each carried by an object in the room and none labelled until it is pointed at: the code, the research and the drawings. They are the only controls on the sheet. A visitor who finds one sees its plate, and a visitor who does not has lost nothing.

### Scope

In: the three objects, their plates, what hover, focus and click do, and where each leads. Out: the explanations of how the site was made, which live on the Context FigJam and are not repeated on the sheet; the shell's edge labels.

### Behaviour

**The three objects.**

| Object                                                 | Where it lies                                                                                  | Leads to                                      |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------- | --------------------------------------------- |
| _The code._ The centre roundel of each gate            | a 54-unit circle at (530, 752) and (1070, 752), in the `gates` layer                           | the site's repository on GitHub, in a new tab |
| _The research._ The far door                           | a rounded rectangle 100 units wide from y = 660 to the doorstep at y = 826, in the `far` layer | the Context FigJam, in a new tab              |
| _The drawings._ The five leaves in the lunette's crown | a 44 by 40 unit area at (772, 474), in the `back` layer                                        | Figma, not yet open                           |

The two code roundels lead to the same place, and either one shows the same plates.

**The plates.** A plate is the back of a round-ended pierced panel in the row above the arches. Each panel is hung on pivots at its head and its foot, and when its object is pointed at or focused it swings round through 180° like a trap door, in 0.85 seconds on the curve `cubic-bezier(.3, 1.3, .45, 1)`, and shows an enamelled back: cream, with a madder ring, a thin cream ring and a gilt ring inside it, a soft inset shadow beneath the head, and a gilt stud at its head and its foot. The words on a back are in two vertical lines in Goudy Bookletter 1911, in capitals, set at 8.45 units, tracked at 0.12 em, the first in madder and the second in indigo. They are real text in the page, set by the sheet's own face. Which panels turn for which object:

| Object       | Panels that turn                     | Words on the backs                                                                                       |
| ------------ | ------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| The code     | the green panels at x = 530 and 1070 | `THE CODE` over `GITHUB`, on both                                                                        |
| The research | the green panel at x = 800           | `THE RESEARCH` over `FIGJAM`                                                                             |
| The drawings | the panels at x = 745 and 855        | `THE DRAWINGS` over `FIGMA` at 745, and `NOT YET` over `OPEN` at 855, which turns 110 ms after the first |

WHEN the pointer leaves the object, or its focus is lost, the panels turn back.

**The code.** WHILE the pointer is over a gate's centre roundel, or it has focus, a gilt ring appears round it: a ring of 2.4 units and a glow of 21.1 units, in the gilt of the Octagon at 95 and 55 per cent, fading in and out over 0.35 seconds. A click opens the repository in a new tab.

**The research.** WHILE the pointer is over the far door, or it has focus, the door's fanlight glows in the cream of the light over 0.45 seconds, and the research plate shows. A click opens the Context FigJam in a new tab, and the door swings open as it does: its two leaves turn outward 74° in 0.9 seconds on the curve `cubic-bezier(.3, .7, .3, 1)`, and it closes again 4.2 seconds after the click.

**The drawings.** WHILE the pointer is over the lunette's crown, or it has focus, the five leaves show in gilt (they fade in over 0.4 seconds), and the two plates show. A click leads nowhere: the two plates rattle on their pivots, turning 2.5° then −2° and back in 0.36 seconds, after a pause of 0.5 seconds. The object is a link in name only, not yet open (Open questions).

**Keyboard.** The objects are reached by Tab in this order: the far door, the lunette's crown, then the two gate roundels from left to right. Focus shows the same as a pointer does. Enter or Space on the far door or a gate roundel follows its link, as for any link; on the lunette's crown they do nothing.

**Where the addresses come from.** The repository's address and the Context FigJam's are written once, in one place in the site's settings, and the sheet reads them there. The sealed sheet's repository address is a placeholder for a repository that did not yet exist, and its FigJam address is the board's private one; neither ships (Open questions).

**Reduced motion.** WHILE the motion mode is Reduced, a plate and the door change at once, without travelling, the ring, the fanlight and the leaves still fade (they are opacity), and the rattle on a click of the drawings stays, since it is a small movement in place.

**Lite.** The fanlight's glow is a plain gradient and not a screen blend. Nothing else changes.

### Criteria

#### Three objects lead down

`req~pumping-three-objects~1`

The sheet SHALL hold exactly three objects that lead anywhere: the two gate roundels (the code), the far door (the research) and the lunette's crown (the drawings), and no other focusable element or link.

Covers:

- `feat~pumping-station~1`

Needs: itest

#### The plates are real text

`req~pumping-plate-words~1`

The backs of the plates SHALL carry `THE CODE` over `GITHUB`, `THE RESEARCH` over `FIGJAM`, `THE DRAWINGS` over `FIGMA`, and `NOT YET` over `OPEN`, as real text in Goudy Bookletter 1911, in capitals, tracked at 0.12 em.

Covers:

- `feat~pumping-station~1`

Needs: itest

#### Pointing at an object turns its plates

`req~pumping-plate-turn~1`

WHILE the pointer is over an object or it has focus, its plates SHALL turn through 180° in 0.85 seconds, the second of the drawings' plates 110 ms after the first, and WHEN it leaves they SHALL turn back.

Covers:

- `feat~pumping-station~1`
- `feat~explored-not-processed~1`

Needs: itest

#### Each object turns its own plates

`req~pumping-plate-map~1`

The code SHALL turn the panels at x = 530 and 1070, the research the panel at x = 800, and the drawings the panels at x = 745 and 855, and no object SHALL turn another's.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### No plate shows at rest

`req~pumping-plates-hidden~1`

WHEN no object is pointed at or focused, every panel SHALL show its front, and no word of a plate SHALL be visible.

Covers:

- `feat~pumping-station~1`
- `feat~explored-not-processed~1`

Needs: vtest

#### The code roundels open the repository

`req~pumping-code-link~1`

A click on either gate's centre roundel SHALL open the repository's address from the site's settings in a new tab with no opener, and WHILE the pointer is over it or it has focus, a gilt ring SHALL show round it, fading in over 0.35 seconds.

Covers:

- `feat~pumping-station~1`

Needs: itest

#### The far door opens the research

`req~pumping-research-link~1`

A click on the far door SHALL open the Context FigJam's address from the site's settings in a new tab with no opener, SHALL swing the door's leaves open by 74° in 0.9 seconds, and SHALL close them 4.2 seconds after the click; and WHILE the pointer is over the door or it has focus, the fanlight SHALL glow, fading in over 0.45 seconds and out when the pointer leaves.

Covers:

- `feat~pumping-station~1`
- `feat~explored-not-processed~1`

Needs: itest

#### The drawings are not yet open

`req~pumping-drawings-closed~1`

The lunette's crown SHALL carry no address, a click on it SHALL open nothing, and SHALL rattle its two plates by 2.5° and −2° in 0.36 seconds after a pause of 0.5 seconds; and WHILE the pointer is over it or it has focus, its five leaves SHALL show in gilt, fading in over 0.4 seconds.

Covers:

- `feat~pumping-station~1`

Needs: itest

#### The keyboard reaches each object once

`req~pumping-tab-order~1`

Tab SHALL reach the far door, then the lunette's crown, then the left and the right gate roundel, and focus SHALL show what the pointer does; Enter or Space SHALL follow the link of the door and of each roundel.

Covers:

- `feat~pumping-station~1`

Needs: itest

#### The addresses are written once

`req~pumping-links-one-place~1`

The repository's address and the Context FigJam's SHALL each be written in one place in the site's settings, the sheet SHALL read them there, and IF either holds the sealed placeholder or the board's private address, THEN the build check SHALL fail.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### Reduced motion keeps the meaning

`req~pumping-links-reduced~1`

WHILE the motion mode is Reduced, the plates and the door SHALL change at once with no turn, the ring, the fanlight and the leaves SHALL still fade, and the drawings' rattle SHALL still run.

Covers:

- `feat~pumping-station~1`

Needs: itest

#### The plates match the sealed look

`req~pumping-plate-parity~1`

Each object's plates, shown with `pin`, SHALL differ from the sealed demo's pinned still by no more than 0.5 per cent of the stage's pixels, counting a pixel when any channel differs by more than 32 of 255.

Covers:

- `feat~pumping-station~1`

Needs: vtest

#### The plates read as trap doors

By eye: a panel swings round with a slight overshoot and its back reads as an enamelled brass plate set into the row, the words read at once, and the three objects can be told apart, in all three engines.

### Open questions

1. **The public addresses.** The repository, and the Context FigJam made public (a board task), do not yet have addresses the sheet can ship. Draft position: the two are written once in the site's settings, as above, and the sheet's links stay in the build, checked, until they are set; a build that still holds a placeholder fails. No address is invented in this spec. Undecided: the addresses themselves, which are set when the repository and the public FigJam exist.
2. **The drawings.** The sealed sheet shows the drawings object closed, with `NOT YET OPEN`. Draft position: it stays closed in version 1, as sealed. Undecided: whether Figma, which the site does not depend on, will have a public address for the drawings; if it does, the object becomes a link like the others and the second plate's words are changed.

## The Burst Pipe and Anth0x

### Purpose

Give the room one event that anyone may wait for and nobody must: the steam builds in a pipe in one side bay, a joint goes, the room floods ankle-deep, and Anth0x, the site's robot, comes in through the far doors, climbs the stair, mends the joint, pulls the plug, waves, and goes.

### Scope

In: the timing of the event, the gauge, the joint, the steam and spray, the flood, Anth0x's route and what he does, and the draw order. Out: how Anth0x is drawn (`src/shared`, Anth0x, with his plate and his kit), what a puff or a drop is in the particle drawer (`src/scene`).

### Behaviour

**The waits.** After the sheet is shown, a first wait of 120 to 180 seconds begins. WHEN a wait ends, an event begins, on the left or the right bay, chosen at random. After the event ends, the next wait is 120 to 180 seconds, and the events repeat for ever. The right bay's path is the mirror of the left's. WHILE an event is running, no other begins.

**The event.** One event takes 36.6 seconds from its start. The times below are seconds from its start, for the left bay.

| Seconds      | What happens                                                                                                                                                                                                                                                            |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0 to 5       | The pressure builds. The gauge needle climbs from −120° to −8°, shaking from 2 s; the riser's flange shakes, up to 1.3 units; puffs leave the joint, from 2 a second at the start to 12 a second at 5 s                                                                 |
| 5            | The joint goes. The needle falls to −200° in half a second; a jet of steam leaves the joint, 120 puffs a second for the first 0.4 s and then 34 a second, up and away; the flange tilts by 9° and drops 1.4 units; and drops of spray, 16 a second, fall to the gallery |
| 5.5 to 12    | The water rises, to a depth of 18 units, below the gate roundels                                                                                                                                                                                                        |
| 6.4          | The far doors swing open                                                                                                                                                                                                                                                |
| 7.2          | Anth0x appears at the far doors                                                                                                                                                                                                                                         |
| 19.0         | The joint is mended: the jet and the spray stop, the flange is set straight, and the needle comes back from −200° to −120° over 2.4 s                                                                                                                                   |
| 27.2 to 31.6 | The water drains                                                                                                                                                                                                                                                        |
| 34.8 to 35.4 | Anth0x fades out in the far doorway                                                                                                                                                                                                                                     |
| 35.8         | The far doors close                                                                                                                                                                                                                                                     |
| 36.6         | The event ends, the needle rests, and the next wait begins                                                                                                                                                                                                              |

**Anth0x's way.** He is the shared drawing, placed by his foot and scaled by one number at a time, in the front, side or back view. His waypoints, for the left bay (the right is the mirror, x becoming 1600 − x) are:

| Seconds      | Foot (x, y)          | Scale | Tilt | View, facing |
| ------------ | -------------------- | ----- | ---- | ------------ |
| 7.2          | 800, 826             | 0.55  | 0°   | front        |
| 9.4 to 10.2  | 800, 842             | 0.78  | 0°   | front        |
| 10.25        | 800, 842             | 0.78  | 0°   | side, left   |
| 11.6         | 642, 840             | 0.76  | 0°   | side, left   |
| 12.8         | 628, 690             | 0.64  | 25°  | side, left   |
| 15.2         | 480, 533             | 0.55  | 25°  | side, left   |
| 15.6         | 470, 529             | 0.55  | 0°   | side, left   |
| 15.9 to 17.0 | 470, 529 to 574, 529 | 0.55  | 0°   | side, right  |
| 17.0 to 20.4 | 574, 529             | 0.55  | 0°   | side, right  |
| 20.6 to 21.5 | 574, 529 to 470, 529 | 0.55  | 0°   | side, left   |
| 21.8         | 480, 533             | 0.55  | 25°  | side, right  |
| 23.5         | 628, 690             | 0.64  | 25°  | side, right  |
| 24.3         | 642, 840             | 0.76  | 0°   | side, right  |
| 25.6         | 800, 842             | 0.78  | 0°   | side, right  |
| 25.8 to 31.8 | 800, 842             | 0.78  | 0°   | front        |
| 32.1 to 33.4 | 800, 842             | 0.78  | 0°   | back         |
| 35.4         | 800, 826             | 0.55  | 0°   | back         |

Between two waypoints he moves with an ease in and out, and his tracks roll while he does. He rolls out of the far doors and forward, looks toward the trouble (9.2 to 10.2 s) and toots (9.6 s), turns, rolls to the foot of the left stair, climbs it tilted 25° to the gallery, turns, and goes along it to the joint. He mends it with the spanner from 17.0 to 20.3 s: the arm swings to the joint and the spanner works, with a whiff of steam at the clank, at 8 a second, from 18.2 to 19.0 s. He turns back, climbs down the stair, rolls to the middle of the room and faces the front.

**The plug.** From 26.0 s his left arm reaches out, and by 27.2 s it has lifted, on a chain, a big bath plug (brass rim, black stopper), which shows from 26.6 s to 31.7 s. He holds it up until 31.2 s and lowers it by 31.7 s. A swirl shows at the plug-hole in the middle of the floor, at (800, 838), from 27.0 to 27.6 s and is gone by 31.6 s while the water drains.

**The eye, the wave and the toots.** His eye is _looking_ from 9.2 to 10.2 s, _rest_ otherwise with a slow sway, and _blinks_ for 0.12 s every 3.1 s. It is _happy_ from 27.4 to 32 s. He waves with his right arm from 29.2 to 31.6 s. At 32.1 s he turns his back to the room and the plate on it shows: `ANTH0X` and `v.2`. He toots at 9.6 s, 32.4 s and 33.0 s, each time a funnel's puff of seven. He then rolls back out of the far doors.

**Draw order.** The steam, the spray and Anth0x lie in the `event` layer, behind the faces, the gates and the near face, so the arches frame the steam and he is seen through the gates' lattice; the flood lies in front of the gates. He keeps one size from waypoint to waypoint.

**Reduced motion.** WHILE the motion mode is Reduced, no wait runs, no event begins, no steam is made, the water and the robot are not shown, and the needles and flanges rest.

**Lite.** The event runs as in Full except that no steam puff is drawn (the particle haze); the spray, the flood, the gauge, the flange and Anth0x are drawn.

**Hidden tab and unmount.** The event measures time by the shared ticker's time passed, which is never more than 100 ms, so a hidden tab holds it and it does not hurry on return. WHEN the sheet is unmounted, the event is cut off and Anth0x, the steam, the spray and the water are removed.

### Criteria

#### Bursts come two to three minutes apart

`req~pumping-event-waits~1`

WHEN the sheet is shown, the first wait SHALL be a random time of 120 to 180 s, and WHEN an event ends the next wait SHALL be a random time of 120 to 180 s, and no event SHALL begin while another runs.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### An event picks a bay

`req~pumping-event-bay~1`

WHEN an event begins it SHALL be in the left or the right bay, chosen from the sheet's one random function, and the right bay's way SHALL be the left's reflected about x = 800.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### The pressure builds before the joint goes

`req~pumping-pressure~1`

From 0 to 5 s of an event the gauge needle SHALL climb from −120° to −8°, shaking from 2 s, the flange SHALL shake by up to 1.3 units, and the puffs at the joint SHALL thicken from 2 a second to 12 a second.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### The joint goes at five seconds

`req~pumping-burst~1`

At 5 s the needle SHALL fall to −200° in 0.5 s, the flange SHALL tilt by 9° and drop 1.4 units, a jet SHALL leave the joint at 120 puffs a second for 0.4 s and then 34, and drops of spray SHALL fall at 16 a second to the gallery, until the joint is mended at 19.0 s.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### The mending restores the gauge

`req~pumping-mended~1`

At 19.0 s the jet and the spray SHALL stop, the flange SHALL be set straight, and the needle SHALL come back to its rest over 2.4 s, and at the end of the event the needle SHALL rest.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### The room floods ankle-deep

`req~pumping-flood~1`

From 5.5 to 12 s the water SHALL rise by 18 units, and from 27.2 to 31.6 s it SHALL drain away, and WHILE it is at its highest it SHALL lie below the gate roundels.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### The far doors open for him

`req~pumping-doors-event~1`

The far doors SHALL open at 6.4 s of an event and close at 35.8 s.

Covers:

- `feat~pumping-station~1`

Needs: itest

#### Anth0x comes in by the far doors

`req~pumping-bot-entry~1`

Anth0x SHALL appear at the far doors at 7.2 s at a scale of 0.55, roll forward to the middle of the room at a scale of 0.78, look toward the trouble from 9.2 to 10.2 s, and toot at 9.6 s.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### His way is the sealed way

`req~pumping-bot-route~1`

Anth0x's foot, scale, tilt, view and facing SHALL follow the waypoints of the table above, easing in and out between them, and in the right bay the same reflected about x = 800.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### He mends the joint with the spanner

`req~pumping-bot-mend~1`

From 17.0 to 20.3 s Anth0x SHALL stand at (574, 529) with his arm at the joint and the spanner working, SHALL make a whiff of steam at 8 a second from 18.2 to 19.0 s, and SHALL be the one who stops the jet.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### He pulls the plug and the water drains

`req~pumping-bot-plug~1`

From 26.0 s his left arm SHALL reach out and by 27.2 s lift the bath plug on its chain, SHALL hold it up until 31.2 s and lower it by 31.7 s, and the swirl at (800, 838) SHALL show from 27.0 to 27.6 s and be gone by 31.6 s.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### His eye follows the job

`req~pumping-bot-eye~1`

His eye SHALL be _looking_ from 9.2 to 10.2 s, _happy_ from 27.4 to 32 s, _blink_ for 0.12 s every 3.1 s, and _rest_ otherwise, and exactly one of the states SHALL show at a time.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### He waves and toots

`req~pumping-bot-wave~1`

Anth0x SHALL wave with his right arm from 29.2 to 31.6 s, and toot at 9.6 s, 32.4 s and 33.0 s, each toot a puff of seven from his funnel.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### His plate shows as he leaves

`req~pumping-bot-plate~1`

From 32.1 s Anth0x SHALL show his back, with the plate that reads `ANTH0X` and `v.2`, until he fades out at 34.8 to 35.4 s.

Covers:

- `feat~pumping-station~1`

Needs: vtest

#### He is the shared drawing

`req~pumping-bot-shared~1`

The sheet SHALL draw Anth0x with the drawing, plate and kit of `src/shared` and SHALL hold no drawing of him of its own, and his colours SHALL be those of any other sheet.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### The event is drawn behind the faces

`req~pumping-event-order~1`

The `event` layer SHALL lie above the `arches` layer and below the `face`, `gates` and `near` layers, and the flood SHALL lie above the gates.

Covers:

- `feat~pumping-station~1`

Needs: vtest

#### Reduced motion has no event

`req~pumping-event-reduced~1`

WHILE the motion mode is Reduced, no wait SHALL run and no event SHALL begin, no steam, spray, water or robot SHALL be shown, and the needles and flanges SHALL rest.

Covers:

- `feat~pumping-station~1`

Needs: itest

#### An event drops its steam in Lite

`req~pumping-event-lite~1`

WHILE the quality tier is Lite, an event SHALL run as in Full with no steam puff drawn, and the spray, the flood, the gauge, the flange and Anth0x SHALL be drawn.

Covers:

- `feat~pumping-station~1`

Needs: itest

#### A waiting room writes nothing for the event

`req~pumping-wait-quiet~1`

WHILE the state is waiting and no steam is living, a frame SHALL write nothing to the page for the event.

Covers:

- `feat~pumping-station~1`

Needs: utest

#### A hidden tab holds the event

`req~pumping-hidden-tab~1`

WHILE the tab is hidden, the event SHALL stand still, and WHEN it is shown again the event SHALL go on from where it stood, without a jump.

Covers:

- `feat~pumping-station~1`

Needs: itest

#### Unmounting removes the event

`req~pumping-unmount-event~1`

WHEN the sheet is unmounted, any event SHALL be cut off and Anth0x, the steam, the spray, the water and every timer SHALL be removed.

Covers:

- `feat~pumping-station~1`

Needs: itest

#### The event reads well

By eye: the pressure building, the joint going, Anth0x's roll in, his climb, his mending, his pull on the plug, his wave and his going read as small, slow, charming and smooth, with no pop, no jump and nothing floating, in all three engines. A `vtest` fixes a still of the event at 5.5, 15.2, 18.5, 26.8, 30.5 and 33 seconds in each bay once the look is sealed, taken with `at`.

### Open questions

1. **The event without steam in Lite.** The scene spec's Lite tier drops the particle haze, which is all of the sealed steam. Draft position: as the scene spec, so a Lite visitor sees the gauge, the flange, the spray, the flood and Anth0x without the steam. Undecided: whether the burst still reads without it, which is judged on an old laptop when the sheet is ported.
