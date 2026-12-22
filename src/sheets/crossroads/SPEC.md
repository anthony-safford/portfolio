---
parent: docs/INTENTION.md#crossroads
refs:
  [
    blaneys-corner-fingerpost,
    hardys-cottage-he-1119859,
    us-patent-office-f-street-portico,
    shillingstone-market-cross,
    rose-and-crown-lytchett-matravers,
  ]
---

# Crossroads

The sheet at the centre of the map (0,0) and the first one most visitors see, at `/`. It is a cut-card fingerpost standing at the meeting of four dirt lanes, with a village along the north lane, a market green, a pond, and a few small lives going about their business. Its four arms name the four sheets that lie beyond its four edges. It is the only sheet in black and white, and it takes on the colour of a road as the visitor leans toward it.

The sheet is the hub of the map, and it holds the six board features of epic 5: the Crossroads Spec (this file), the Scene Port, Signpost Edges, Monochrome Centre and Colour Seep, Ambient Life, and Market and Village Actors. All of them cover the Crossroads item of the Intention.

The boundary with its neighbours:

- `src/shell` mounts and unmounts the sheet, draws the four edge labels in parentheses, lifts the sheet's edge as the visitor leans, turns the leaf, and passes the sheet its lean (an edge and a progress). The sheet draws no label and no turn.
- `src/scene` stacks the layers, drifts them, folds them up on arrival, runs the fixed light and the motes, and steps quality down. This sheet hands it a description and takes what it gives.
- `tools/pipeline` builds the sheet's layers, shadows and description from the art source in this folder.
- `src/shared` holds the glint, the glow card and the mote field that the sheet uses. It does not hold the pig, the robins, the loons or Anth0x as he appears here: this sheet draws those itself.
- `src/tokens` holds the sheet's colour mode, its seep colours and its motion tokens.

The sheet imports `src/core`, `src/tokens`, `src/shared` and `src/scene`, and nothing from the shell or from another sheet. Its values are the sealed Landing's, version 16c (`prototypes/landing-final/index.html`); the stills and measurements below come from it.

Proof types: `utest` (a unit test, no browser), `itest` (a test in a real browser or on the built site), `vtest` (a screenshot test against a sealed still). Lines marked **by eye** are judged when the sheet is sealed and carry no id.

## The Crossroads Spec

### Purpose

Hold the sheet's own promises in one place, and trace them to the Intention: a visitor learns at a glance whose corner this is and which edge leads to what they came for; anyone willing to look around finds their way easily; anyone hunting for a contact button finds none.

### Scope

In: the three promises above, the sheet's contract with the shell, and the proof stills. Out: everything the other five sections specify.

### Behaviour

**The three promises.** At a glance the sheet shows its name on the roundel, `SAFFORDS CORNER`, and the four arms of the fingerpost, each naming the sheet its edge leads to. Anyone who leans toward an arm sees that road's colour seep in, and a press on that edge turns to the sheet. The sheet holds no link, button or form: its only controls are the shell's four edge labels. The robot stall's eyes answer a click, and nothing else on the sheet does.

**The contract.** The sheet module offers `mount`, `ready`, `unmount` and `lean`, as the shell defines them. It reports `ready` when its art is in place. It holds one subscription to the shared ticker of its own, which steps the seep and the actors, and gives it back on unmount.

**Proof stills.** Every `vtest` of this sheet takes its still in Reduced motion, in the Full tier, with no pointer, after `ready`, at 1600 by 900, and compares it with the sealed still of version 16c taken the same way. A pixel counts as different when any channel differs by more than 32 of 255.

### Criteria

#### The sheet shows no contact control

`req~crossroads-no-controls~1`

The sheet SHALL hold no link, button, form field or other focusable element of its own, and the only controls on the page while it is mounted SHALL be the shell's edge labels.

Covers:

- `feat~crossroads~1`
- `feat~explored-not-processed~1`

Needs: itest

#### The sheet speaks the shell's contract

`req~crossroads-contract~1`

The sheet module SHALL offer `mount`, `ready`, `unmount` and `lean`, and SHALL import nothing from `src/shell` or from another sheet's folder.

Covers:

- `feat~crossroads~1`

Needs: utest

#### The sheet is ready with its art in place

`req~crossroads-ready~1`

WHEN the sheet is mounted, it SHALL report `ready` once its layers are in the page, and SHALL NOT wait for the pop, the first routine of the actors, or any image of another sheet.

Covers:

- `feat~crossroads~1`

Needs: itest

#### The sheet has one subscription of its own

`req~crossroads-one-subscription~1`

The sheet SHALL hold exactly one subscription to the shared ticker besides the scene's, SHALL step the seep and the actors in it, and SHALL hold none once it is unmounted.

Covers:

- `feat~crossroads~1`

Needs: utest

#### The sheet matches the sealed still

`req~crossroads-still-parity~1`

The sheet's proof still SHALL differ from the sealed still of version 16c in no more than 0.5 per cent of its pixels, in Chromium, Firefox and WebKit.

Covers:

- `feat~crossroads~1`

Needs: vtest

### Open questions

1. **Reference ids.** The five references in the front matter (the fingerpost, the cottage, the portico, the market cross and the inn) join the catalog when the catalog is made (the open item of the shell spec). Draft position: the ids above, each with a link and a licence line. Undecided: nothing but the catalog's own shape.

## Scene Port

### Purpose

Carry the sealed Landing onto the real machinery without changing what it looks like: the same stack of layers, drawn from source at build, shown by the scene runtime, with the prototype's own scaffolding and its dead code left behind.

### Scope

In: the layers and their fields, the art source, colour, the code that is dropped, the test hooks that replace the prototype's switches, and the budget. Out: what the art is drawn of (the sections below), and how the pipeline and runtime work (their specs).

### Behaviour

**The layers.** The sealed Landing draws six layers, and the port keeps them in this order with these fields. Each layer's cast shadow is baked by the pipeline from the sheet's colour tokens.

| Layer id  | Kind  | Depth | Amplitude | Order | Hinge | Holds                                                                         |
| --------- | ----- | ----- | --------- | ----- | ----- | ----------------------------------------------------------------------------- |
| `ground`  | depth | 0     | 2         | 0     | base  | sky, far country, the lanes and the ground                                    |
| `village` | depth | 1     | 6         | 1.2   | base  | cottages, inn, smithy, pond, market green, the actors                         |
| `light`   | glow  |       | 8         | 2     | top   | the two soft bands of low sun                                                 |
| `hero`    | depth | 2     | 14        | 2.8   | base  | the fingerpost on its island, with its roundel                                |
| `near`    | depth | 3     | 22        | 3.8   | base  | tussocks on the viewer's side                                                 |
| `frame`   | depth | 4     | 34        | 4.8   | top   | the near oak at the right edge, its branch over the top, the bank at the foot |

A seventh layer, `seeds`, of kind `live`, holds the thistledown, with an amplitude of 8 and an order of 2, drawn directly above `light`. The mote field is the scene's fixed canvas and is not a layer of this list. The sheet has no layer of kind `far` and none of kind `shade`.

**The art source.** The sheet's art is written in `src/sheets/crossroads/art/` as a Scene of Layers made of Parts, as the pipeline defines them. The sealed demo's generators (its camera, the perspective of the arms and of every cottage, the ground, the village, the fingerpost, the tussocks, the frame) are rewritten as typed Parts and run at build. The camera is the sealed one: a yaw of 26°, a pitch of 28°, a distance of 4.4 and a focal length of 800, with the view centred at (1000, 540) in layer units. Nothing of the camera or of the art source reaches the browser.

**Colour.** The sheet takes its colours from its mode in the sheet tokens, as plain values resolved at build. The sealed classes make colour by mixing a ramp step with ink or paper; the port writes each mix out as a named blend in the sheet's own tokens, with its recipe, as the Pumping Station's blends are. The red of the loons' eyes on hover is the one colour of the sheet outside the grey ramp (Ambient Life).

**What is dropped.** The port leaves behind the prototype's own scaffolding and every piece of code the sealed sheet defines and never uses:

- the beside-the-photograph view (the B key, the reference photograph, the caption and its buttons), the replay key (R), and the `#still`, `#lean` and `#beside` address switches;
- the sign board (`board`), the hedge maker (`hedge`), the two puddle makers (`pud` and `pud2`), the unused pivot function `wOf`, and the flying pose of the robin maker with its `rook` and `flap` classes, all of which the sealed sheet defines and never calls;
- the four edge labels written into the page (the shell draws them) and the sealed page's own pointer listener for edges (the shell and the navigator own it);
- the mote circles in the light layer (the shared field draws the motes), and the seep's own pointer reading (the shell passes the lean).

A build check lists every function, class and layer-source item the sheet defines and does not use, and fails on any.

**Test hooks.** The prototype's `#still` and `#lean` switches become start values, set before the page loads, that the site never sets. IF `globalThis.__crossroadsTest` is set when the sheet mounts, the sheet offers `globalThis.__crossroads` with these calls: `startPig()` and `startBot()` begin a routine at once; `at(actor, phase, seconds)` freezes an actor at a named phase of its routine and a time into it; `setWait(seconds)` sets the wait to the next routine; `items` lists the five desserts and whether each is on the table; `mode` names the state (`wait`, `pig` or `bot`). A `vtest` uses them to take stills of the actors, and no other code reads them.

**The budget.** The sheet's art, its shadows and its script come within the size limit that the size gates of epic 1 hold for a sheet, measured with brotli on the built site.

### Criteria

#### The layers are the sealed ones

`req~crossroads-layers~1`

The sheet's description SHALL hold exactly the seven layers of the table above, in that order, each with its kind, depth, amplitude, order and hinge as given, and SHALL hold no layer of kind `far` or `shade`.

Covers:

- `feat~crossroads~1`

Needs: utest

#### The camera is the sealed camera

`req~crossroads-camera~1`

The art source SHALL project every perspective object through one camera with a yaw of 26°, a pitch of 28°, a distance of 4.4 and a focal length of 800, centred at (1000, 540).

Covers:

- `feat~crossroads~1`

Needs: utest

#### No generator reaches the browser

`req~crossroads-build-only~1`

IF any script served for the sheet contains its art source or its camera, THEN the build check SHALL fail.

Covers:

- `feat~crossroads~1`

Needs: itest

#### Mixed colours are named

`req~crossroads-blends-named~1`

Every colour in the sheet's built art SHALL be a value that the Crossroads mode holds as a role, a primitive or a named blend of the sheet's own tokens, and IF any is not, THEN the build SHALL fail and name the layer and the value.

Covers:

- `feat~crossroads~1`

Needs: utest

#### Dead code is not ported

`req~crossroads-no-dead-code~1`

IF the sheet's source defines a function, class or art item that nothing uses, or holds any of the scaffolding the list above names, THEN the build check SHALL fail.

Covers:

- `feat~crossroads~1`

Needs: utest

#### The test hooks are off by default

`req~crossroads-test-hooks~1`

WHEN `globalThis.__crossroadsTest` is not set, the page SHALL offer no `globalThis.__crossroads`; WHEN it is set, the page SHALL offer the calls the Behaviour names; and no file of the site SHALL set it.

Covers:

- `feat~crossroads~1`

Needs: utest

#### The sheet comes within its budget

`req~crossroads-budget~1`

The sheet's art, shadows and script, with brotli, SHALL come within the size limit held for a sheet by the size gates.

Covers:

- `feat~crossroads~1`

Needs: itest

#### The shadows keep the sealed recipes

`req~crossroads-shadows~1`

The sheet's shadows SHALL be the sealed ones: none for `ground`; for `village`, a hard shadow of 1 and 1.5 units with no blur and a soft one of 3 and 4 units blurred by 6, each at 20 per cent black; and for `hero`, `near` and `frame` (depths 2, 3 and 4), a hard shadow of 1.5 and 2.5 units with no blur and a soft shadow of (4 + 3d) and (7 + 2d) units blurred by (10 + 2d), each at 30 per cent black.

Covers:

- `feat~crossroads~1`

Needs: utest

### Open questions

1. **Shadows of the actors.** The sealed actors sit inside the village layer's drop shadow and so cast one. Draft position: as the pipeline spec's first open question: each actor carries a live shadow of its own by the village recipe, masked to the clear area of the still art. Undecided: whether the mask shows at an actor's edge, judged by eye when the actors are ported.

## Signpost Edges

### Purpose

Make the first glance work: the fingerpost names whose corner this is and carries four legible arms, each aimed at the edge that leads to the sheet it names.

### Scope

In: the fingerpost, its four arms and their lettering, the roundel and its glint, and the lane that runs behind the arms. Out: the edge labels in parentheses and the lean's lift (the shell), the colour of the seep (the next section).

### Behaviour

**The fingerpost.** One post on a raised turf island with a stone kerb, at the meeting of four lanes, with four arms of white card with pointed ends, a roundel on a neck above them, and the shadows of all three thrown up the lane. It is the `hero` layer. Its arms are real boards in perspective: each is a flat plane standing square to its lane, never turned to face the viewer.

**The four arms.** Each arm points down the lane it names, and its lettering names the sheet at the end of that lane's edge:

| Edge  | Arm points                 | Lettering                             |
| ----- | -------------------------- | ------------------------------------- |
| North | up the lane to the north   | `EXHIBITION`                          |
| East  | along the lane to the east | `WORKSHOP`                            |
| South | down the lane to the south | `DRAWING ROOM` over `PUMPING STATION` |
| West  | along the lane to the west | `GUILD HALL`                          |

The south edge leads to the Drawing Room and the Pumping Station lies one turn beyond it, so its arm carries two lines. Each letter is a glyph of Archivo 800 outlined at build and set on the board's plane in its own perspective frame, with each line fitted to the board's face (a width fill of 0.88, a single line's capitals 10.5 units tall at the board, and the south arm's two lines 8 units tall, 11.6 apart). Each arm's lettering is drawn in the arm's own group, whose id is the sheet's name in lowercase with a hyphen.

**The roundel.** A broad ring, `DORSET` arched over its top and the map coordinate `0,0` arched under it, two open cut-outs, and a name band that runs out past the ring either side and reads `SAFFORDS CORNER`. The ring and band are cut card with a shadowed edge, and a small boss sits on the ring's top. Its words are outlined, like every word drawn into art.

**The glint.** The ring carries one glint, from `src/shared`, clipped to the ring and offset across it by the smoothed pointer's horizontal position times 150, as the Shine table sets for this sheet.

**The lane behind.** Anth0x's lane (Market and Village Actors) runs along the east lane behind the arms, so the fingerpost is drawn in front of him whenever he passes.

### Criteria

#### The roundel names the corner

`req~crossroads-roundel-text~1`

The roundel SHALL carry the words `SAFFORDS CORNER` on its band, `DORSET` arched over its top and `0,0` arched under it, each as outlined glyphs and none as text.

Covers:

- `feat~crossroads~1`

Needs: utest

#### Each arm names its sheet

`req~crossroads-arm-words~1`

The north arm SHALL read `EXHIBITION`, the east arm `WORKSHOP`, the west arm `GUILD HALL` and the south arm `DRAWING ROOM` over `PUMPING STATION`, each as outlined glyphs in a group of its own, with one glyph for each letter.

Covers:

- `feat~crossroads~1`

Needs: utest

#### Each arm points down its own lane

`req~crossroads-arm-direction~1`

The north arm SHALL be drawn pointing up the north lane, the east arm along the east lane, the south arm down the south lane and the west arm along the west lane, each leading toward the edge that the shell labels with the same sheet.

Covers:

- `feat~crossroads~1`

Needs: vtest

#### An arm is a board in perspective

`req~crossroads-arm-plane~1`

Each arm's glyphs SHALL lie on its board's plane, each glyph in its own perspective frame, and no arm SHALL be turned to face the viewer.

Covers:

- `feat~crossroads~1`

Needs: utest

#### The lettering is the sealed fit

`req~crossroads-arm-fit~1`

Each arm's lines SHALL fill 0.88 of the board's face, with a single line's capitals 10.5 units tall and the south arm's two lines 8 units tall at a pitch of 11.6.

Covers:

- `feat~crossroads~1`

Needs: utest

#### The arms and roundel are legible at a glance

By eye: at the stage's own size, the roundel's name and each arm's words can be read without leaning in, in all three engines. A `vtest` fixes a still of each arm and of the roundel, cropped, once the look is sealed.

#### The glint sits on the ring

`req~crossroads-glint~1`

The sheet SHALL carry one glint, clipped to the roundel's ring, offset by the smoothed pointer's horizontal position times 150, and at rest while the motion mode is Reduced or there is no pointer.

Covers:

- `feat~crossroads~1`

Needs: utest

#### The fingerpost stands in front of the lane

`req~crossroads-lane-behind~1`

WHILE Anth0x is on the east lane, the fingerpost SHALL be drawn in front of him.

Covers:

- `feat~crossroads~1`

Needs: vtest

### Open questions

None.

## Monochrome Centre and Colour Seep

### Purpose

Make the centre of the map the only sheet in black and white, and let each road's colour soak into it as the visitor leans toward that road, so the map's four sections are felt before they are reached.

### Scope

In: the sheet's grey ramp, the seep overlay, its four colours, its fill and drain, and its rest and Reduced behaviour. Out: the lean itself and the edge's lift (the shell and the navigator), the destination sheets' own colours (their specs).

### Behaviour

**Monochrome.** Every colour the sheet's art, markup and light carry is a step of the Crossroads mode's warm-grey ramp, and no one of them has a chroma over 16 of 255. The one exception is the red of the loons' eyes on hover, which is not drawn at rest.

**The seep.** One overlay lies over the scene, below the shell's labels, drawn with the multiply blend, and does not drift with the pointer. It holds four amounts, one for each edge, each from 0 to 1. While the visitor leans toward an edge with a progress p, that edge's amount aims at 0.35 + 0.65 × p, and the other three aim at 0. Each amount closes half of its gap to its aim every `seep.fillHalfLifeMs` while rising and every `seep.drainHalfLifeMs` while falling, whatever the frame rate.

**The four colours.** North is the Exhibition's terracotta, east the Workshop's brown, south the Drawing Room's slate-blue and west the Guild Hall's green: the primitives `crossroads/seep-n`, `crossroads/seep-e`, `crossroads/seep-s` and `crossroads/seep-w`.

**The blots.** Each edge soaks in through six blots, fixed from the sealed table (position along the edge as a fraction, depth, size and phase). For an amount a above 0.004, the blot is a radial gradient centred on the edge, with the colour at 0.9a alpha at its centre, 0.6a at 0.45 of its radius and 0 at its radius. The radius is the reach × 0.5 × a × size × (1 + 0.08 × sin(t ÷ 900 ms + phase)), at least 1, where the reach is the stage's height for the north and south edges and 0.6 of its width for the east and west. A blot's centre lies along the edge at its position × the edge's length (the stage's width for north and south, its height for east and west), and inward from the edge by reach × 0.02 × depth.

**Rest.** WHEN every amount is below 0.004, the overlay is cleared and written to no further, so a sheet at rest costs nothing.

**Reduced motion.** The seep stays, as the shell's reduced-motion rule keeps it as the lean's cue, with the same colours and the same fill and drain, because both are colour and opacity and nothing travels. Its blots do not breathe: the factor of 0.08 × sin(…) is 0.

**Lite.** The overlay is drawn as in Full (Open questions).

**On leaving.** The seep ends with the sheet. It does not carry onto the sheet the visitor turns to.

### Criteria

#### Only a grey ramp is drawn

`req~crossroads-monochrome~1`

Every colour in the sheet's built art, its markup and its light card SHALL have a chroma of 16 of 255 or less, except the hover red of the loons' eyes.

Covers:

- `feat~crossroads~1`

Needs: utest

#### The sheet has no shade card

`req~crossroads-no-shade~1`

The sheet SHALL have one glow card and no shade card.

Covers:

- `feat~crossroads~1`

Needs: utest

#### A lean aims the edge's amount

`req~crossroads-seep-aim~1`

WHILE the shell reports a lean toward an edge with a progress p, the aim of that edge's amount SHALL be 0.35 + 0.65 × p and the aim of the other three SHALL be 0; and WHEN there is no lean, all four aims SHALL be 0.

Covers:

- `feat~crossroads~1`

Needs: utest

#### Fill and drain follow their tokens

`req~crossroads-seep-halflife~1`

An amount SHALL close half of its gap to its aim every `seep.fillHalfLifeMs` while it rises and every `seep.drainHalfLifeMs` while it falls, so that after one half-life of the matching token its gap SHALL have halved within 0.005, at 60 Hz and at 165 Hz alike.

Covers:

- `feat~crossroads~1`

Needs: utest

#### The blots are the sealed blots

`req~crossroads-seep-blots~1`

For an amount a, the overlay SHALL hold six radial blots for the edge, each with the radius, the centre, the alpha stops and the colour that the Behaviour gives, and for a of 1 on the north edge at a stage of 1600 by 900 the first blot's centre SHALL lie at the sealed table's position along the top edge and its radius SHALL be 450 × its size × (1 + 0.08 × sin(t ÷ 900 + its phase)).

Covers:

- `feat~crossroads~1`

Needs: utest

#### Each edge has its colour

`req~crossroads-seep-colours~1`

The north blots SHALL be `crossroads/seep-n`, the east `crossroads/seep-e`, the south `crossroads/seep-s` and the west `crossroads/seep-w`.

Covers:

- `feat~crossroads~1`

Needs: utest

#### The overlay multiplies and stays still

`req~crossroads-seep-overlay~1`

The overlay SHALL lie above every layer and below the shell's labels, SHALL be drawn with the multiply blend, and SHALL NOT move with the pointer.

Covers:

- `feat~crossroads~1`

Needs: itest

#### A sheet at rest writes nothing for the seep

`req~crossroads-seep-quiet~1`

WHEN every amount is below 0.004, the overlay SHALL be cleared once and SHALL be written to no further until a lean begins.

Covers:

- `feat~crossroads~1`

Needs: utest

#### Reduced motion keeps the seep and stills its breathing

`req~crossroads-seep-reduced~1`

WHILE the motion mode is Reduced, the seep SHALL still follow the lean with the same colours and the same fill and drain, and its blots' radii SHALL NOT vary with time.

Covers:

- `feat~crossroads~1`

Needs: utest

#### The seep ends with the sheet

`req~crossroads-seep-unmount~1`

WHEN the sheet is unmounted, the overlay SHALL be removed with it, and the sheet turned to SHALL show no trace of it.

Covers:

- `feat~crossroads~1`

Needs: itest

#### The seep looks like soaking ink

By eye: a lean toward each edge soaks that road's colour in from the edge in soft uneven blots, and releasing lets it drain away, in all three engines. A `vtest` fixes a still of the lean toward the north and toward the east once the look is sealed.

### Open questions

1. **The overlay in Lite.** The multiply blend is the one blend the sheet keeps in the Lite tier, since Lite removes only the three costs the scene spec names. Draft position: it stays as drawn, because it exists only while a lean lasts. Undecided: whether a slow device feels it, which is judged on an old laptop when the sheet is ported.

## Ambient Life

### Purpose

Make the sheet feel lived in when nobody is doing anything: robins on roofs and rails, two loons on the pond, thistledown crossing the sky, smoke from chimneys, a sway in the trees, and a low sun that breathes.

### Scope

In: the robins and their motions, the loons and their eyes, the thistledown, the sheet's other loops, the glow card and the mote field's recipe for this sheet. Out: the robins' flights during the market's routines (Market and Village Actors), what a mote is (`src/shared`).

### Behaviour

**Robins.** Robins perch across the village on ridges, eaves, awnings, rails, branches, the island's kerb, a tree and the guild hall arm. Each sits in one of four poses (sit, look, peck, fluff). A perched robin dips its head in a small loop of 2.8 s, still for the first 70 per cent and then tipping 14° with a hop of 1 unit; those that peck do so in a loop of 3.6 s. Each loop starts at its own offset so that no two robins move together. No robin flies on its own: the three on the stalls fly when the market's routines make them (Market and Village Actors). Robins do not react to the pointer.

**Loons.** Two loons float on the pond facing opposite ways, with a black head and neck, a white necklace of bars, a checkered back, a white belly and a dagger bill, drawn faceted from one silhouette. WHILE the pointer is over a loon, its eye turns red: the fill changes to a bright red, the eye grows to 1.7 times its size, and it takes a red glow, all in 250 ms, and it returns when the pointer leaves. The loons' hover is the only colour the sheet draws outside its grey ramp.

**Thistledown.** Thirteen seeds, each a small seed with seven fine filaments in a fan, cross the sky from left to right. A seed starts between −80 and 520 units across and 140 and 700 down, takes 16 to 28 s to drift 1300 to 1800 units to the right and 60 units either way up or down, rises 26 units at midway, fades in over the first 8 per cent of its drift to 0.95 and out over the last 8 per cent, and repeats. Their starting offsets are spread over the 26 s before the first frame, so the sky holds seeds from the moment the sheet is shown. They lie in the `seeds` layer.

**The glow.** The `light` layer holds two soft bands of low sun running across the sheet from left to right and sloping down, white at 24 per cent at their brightest, drawn as the shared glow card with the sheet's drift of 8. The pair breathes between 55 and 90 per cent of its opacity over 8 s, back and forth.

**The motes.** The field has the recipe of the shared motes table for this sheet: 22 white motes of radius 1.2 to 2.5, with an alpha of 0.9. They start across the whole width of the stage and between 380 and 720 units down, and the sheet's light mask is the two bands of the glow: 1 within a band and 0 outside it.

**Other loops.** The sealed sheet's other small motions are kept: the clouds drift across 64 units over 70 s and back, the trees and the grass tufts sway, the twigs of the near oak sway, and every chimney lets a plume of smoke rise and thin out in 7 s. All of them are registered with the scene runtime as ambient loops, so Reduced motion pauses them together.

**Reduced motion.** WHILE the motion mode is Reduced, every registered loop is paused at the pose of the sealed still, the thistledown is not shown, the motes rest at their seeded positions, and the glow's bands stay at their brighter opacity. The loons' eye hover stays, since it is a colour change in place.

**Lite.** The glow is a plain gradient (the scene's rule) and the motes draw every other mote. Nothing else changes.

### Criteria

#### Robins perch and dip

`req~crossroads-robins-perch~1`

The sheet SHALL show every perched robin of the sealed sheet, each in one of the poses sit, look, peck or fluff, with its head-dip loop of 2.8 s (and the peck loop of 3.6 s for those that peck) started at an offset of its own.

Covers:

- `feat~crossroads~1`

Needs: vtest

#### Robins ignore the pointer

`req~crossroads-robins-no-hover~1`

WHILE the pointer is over a robin, the robin SHALL show no change.

Covers:

- `feat~crossroads~1`

Needs: itest

#### There are two loons

`req~crossroads-loons~1`

The pond SHALL hold exactly two loons, facing opposite ways.

Covers:

- `feat~crossroads~1`

Needs: utest

#### A loon's eye turns red under the pointer

`req~crossroads-loon-eye~1`

WHILE the pointer is over a loon, its eye SHALL be red, 1.7 times its size and glowing, reached in 250 ms, and WHEN the pointer leaves it SHALL return to its resting look in 250 ms; no other part of the sheet SHALL respond to the pointer in this way.

Covers:

- `feat~crossroads~1`

Needs: itest

#### The hover red is the one exception

`req~crossroads-hover-red-only~1`

The red of the loons' eyes SHALL be drawn only while the pointer is over a loon, and the sheet SHALL draw no other colour outside its grey ramp at any time.

Covers:

- `feat~crossroads~1`

Needs: itest

#### Thirteen seeds cross the sky

`req~crossroads-thistledown~1`

The `seeds` layer SHALL hold thirteen seeds, each with seven filaments, each repeating a drift of 16 to 28 s from the left of the stage to the right, fading in and out as described, and offset so that the sky holds seeds from the first frame.

Covers:

- `feat~crossroads~1`

Needs: utest

#### Reduced motion hides the thistledown

`req~crossroads-thistledown-reduced~1`

WHILE the motion mode is Reduced, no seed SHALL be shown.

Covers:

- `feat~crossroads~1`

Needs: itest

#### The sun's bands breathe

`req~crossroads-glow-breathes~1`

The glow's two bands SHALL breathe between 55 and 90 per cent of their opacity over 8 s, back and forth, and WHILE the motion mode is Reduced they SHALL rest at 90 per cent.

Covers:

- `feat~crossroads~1`

Needs: utest

#### The motes are the sheet's recipe

`req~crossroads-motes~1`

The sheet's mote field SHALL be 22 white motes of radius 1.2 to 2.5 and alpha 0.9, starting between 380 and 720 units down, with the two glow bands as its light mask.

Covers:

- `feat~crossroads~1`

Needs: utest

#### Every loop is registered

`req~crossroads-loops-registered~1`

Every repeating motion of the sheet's art (the robins' dips and pecks, the sway of trees, tufts and twigs, the clouds, the smoke and the glow's breathing) SHALL be registered with the scene runtime as an ambient loop, and WHILE the motion mode is Reduced none of them SHALL be running.

Covers:

- `feat~crossroads~1`

Needs: itest

#### Nothing moves in Reduced

`req~crossroads-reduced-still~1`

WHILE the motion mode is Reduced, no animation of the sheet SHALL be running, no actor SHALL be shown on the move, and the proof still SHALL be the sheet's rest pose.

Covers:

- `feat~crossroads~1`

Needs: itest

### Open questions

None.

## Market and Village Actors

### Purpose

Give the village a small life that anyone may wait for and nobody must: a pig who tries to steal a pastry from the bakery, a robot who restocks it, three robins who scatter and settle, and a stall whose spare eyes open when clicked.

### Scope

In: the market green and its three stalls, the cross, the pig's routine, Anth0x's routine, the robins' flights, the stall's eyes, the dust, the shake, the timing between routines and the draw order. Out: how Anth0x is drawn elsewhere (`src/shared`, Anth0x), and what moves the ticker (`src/core`).

### Behaviour

**The market.** A worn circle of ground at the near left of the village, with a stone market cross at its centre on stepped base blocks, and three stalls on its far arc, left to right: vegetables, parts and oil, and the bakery. Every stall faces between the cross and the viewer. The vegetable stall holds four baskets in a row (cabbages, turnips, carrots, leeks), onion ropes hung from its awning, and sacks. The parts-and-oil stall holds three spare eyes of Anth0x laid in a row, a basket of cogs, an oil can, springs and winding keys, and every one of its goods can be seen without another hiding it. The bakery holds five desserts: three in the front row and two behind. A robin sits on the parts-and-oil awning's top edge, and two on the bakery's awning.

**The routines.** One of three states holds at a time: waiting, the pig, or Anth0x. After the sheet has popped, a wait of 12 to 20 s begins. WHEN a wait ends, the pig begins if any dessert is on the table, and Anth0x begins if none is. After the pig has left, the next wait is 30 to 60 s if any dessert remains and 2.2 s if none does, so that the table is restocked soon after the last pastry goes. After Anth0x has left, the next wait is 30 to 60 s. The routines repeat for ever. Every random choice (the waits, the dessert the pig takes, the robins' flights) comes from one function that the sheet is given: the site gives it `Math.random`, and a test gives it a fixed sequence.

**The pig.** A small, round, slow, potbellied pig with several dark patches, who keeps one size for the whole routine. He takes a dessert from the front row, from the back row only if the front is empty, and goes through these phases, in this order and for these times:

| Phase    | Seconds                 | What he does                                                                                                                  |
| -------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `walk`   | by distance at 1.25 m/s | comes in from the left edge over the north of the cross, always moving right, to the bakery's front                           |
| `settle` | 0.8                     | stands                                                                                                                        |
| `rear`   | 2.3                     | rears to −54°, front trotters on the table                                                                                    |
| `bal`    | 1.4                     | balances with a small sway                                                                                                    |
| `bite`   | 0.7                     | takes the dessert in his mouth                                                                                                |
| `wob`    | 1.5                     | wobbles                                                                                                                       |
| `fall`   | 1.05                    | falls backwards, dropping the dessert, which is thrown to the ground in front of him                                          |
| `thump`  | 0.75                    | lands on his rump, with dust and a shake                                                                                      |
| `topple` | 0.95                    | topples onto his side, squashing, legs up                                                                                     |
| `daze`   | 1.9                     | lies dazed, legs kicking                                                                                                      |
| `push`   | 1.7                     | pushes himself up from his side, with a squash and a small overshoot                                                          |
| `gw`     | at least 0.9            | waddles to the dessert                                                                                                        |
| `bow`    | 1.1                     | puts his nose down to it                                                                                                      |
| `hold`   | 0.5                     | takes it                                                                                                                      |
| `lift`   | 1.1                     | lifts his head                                                                                                                |
| `turn`   | 0.95                    | swings round on the spot                                                                                                      |
| `out`    | by distance             | waddles off to the left by the short way, along the stalls' fronts and over the north of the cross, until he is off the frame |

The dessert keeps the size it had on the table in his mouth, in the air and on the ground. He is never faded in or out, and walks the whole way in and out of the frame. He carries the dessert off, and the dessert is gone from the table. His size, his stride and the swing of his turn are the sealed ones.

**Anth0x.** The robot comes when no dessert is left. His drawing here is ink and paper, from this sheet's own source, in the sheet's grey ramp, and keeps one size for the whole routine. He enters from the right edge along the east lane, at 105 units a second and with a short dwell at each right angle, where he looks about; he turns up the north lane to the market's level and goes straight across to the foot of a ramp, and climbs it onto the duckboards behind the bakery's table, which hide his hands and the stock. For each missing dessert, rightmost slot first, he goes through six steps of 1.3, 0.7, 1.1, 0.5, 1.0 and 0.7 s: he rolls to a standing place behind the counter, reaches down to the stock stored behind it, lifts a dessert from behind the table, holds it a moment, sets it into its slot over the front, and returns his arms to rest. WHEN every slot is full he toots, and his funnel puffs for 1.3 s. He then rolls left along the boards, steps off, and goes by an arc behind the three stalls at 95 units a second, passing out of the frame at the left, drawn behind the stalls from the step-off on. His tracks kick small dust. He never fades in or out.

**The robins.** The three stall robins are controllable. WHEN the pig's fall passes −62°, they fly up and off the frame by the top, each starting a moment after the last, in flights of 2.6 to 3.4 s. 13 s after the fall they fly back one after another, each in 3.0 to 3.8 s, and land where they were. WHEN Anth0x finishes his toot, any that are perched hop up and settle again in flights of 1.9 to 2.4 s.

**Dust and shake.** Small white puffs of dust rise at the pig's footfalls and at each of his three impacts, and at Anth0x's tracks; the dust fades over 0.55 to 0.95 s. The pig's thump shakes the village layer, and his topple shakes it less. The shake is a short vertical shiver of 2.2 units at most, dying away in about 0.3 s. Neither actor has a ground shadow or a ring beneath him.

**The eyes.** The three spare eyes lie closed. WHEN any is clicked, all three open one after another, 180 ms apart (every second eye a further 140 ms later), look about in eight glances 520 ms apart, then close again one after another, 120 ms apart; a click during this does nothing. An eye shows one of Anth0x's eye states at a time. In Reduced motion, a click opens them once and closes them without the glances.

**The draw order.** The village layer holds named slots in its draw order, and an actor is moved from one slot to another where its route passes in front of or behind a still part. The pig is drawn before the cross from the moment he starts, so that the cross covers him as he passes over its north, and goes back to his place after he is gone. Anth0x is drawn in front of the stalls until he climbs the ramp, behind the table's counter from there, and behind every stall once he steps off. The fingerpost is in a different layer and is always in front of him.

**Reduced motion.** WHILE the motion mode is Reduced, no routine begins: the table is fully stocked, no robin flies, and no dust or shake is made. The eyes still answer a click, as above.

**Lite.** Unchanged. The actors use no blend.

**Hidden tab and unmount.** The routines measure time by the shared ticker's time passed, which is never more than 100 ms, so a hidden tab holds them, and they do not hurry on return. WHEN the sheet is unmounted, every routine is cut off and the actors, dust, flights and timeouts are removed.

### Criteria

#### The market holds its goods

`req~crossroads-market-goods~1`

The market SHALL hold a cross at its centre, three stalls on its far arc in the order vegetables, parts and oil, and bakery, and five desserts on the bakery's table, three in front and two behind.

Covers:

- `feat~crossroads~1`

Needs: utest

#### Every good can be seen

`req~crossroads-goods-visible~1`

On the vegetable stall and the parts-and-oil stall, no good SHALL hide another, and every one of the three spare eyes SHALL be fully visible.

Covers:

- `feat~crossroads~1`

Needs: vtest

#### Routines begin after the pop

`req~crossroads-first-wait~1`

WHEN the sheet has popped, the first wait SHALL be a random time of 12 to 20 s, and no routine SHALL begin before it ends.

Covers:

- `feat~crossroads~1`

Needs: utest

#### A wait ends with the pig or the robot

`req~crossroads-wait-ends~1`

WHEN a wait ends, the pig SHALL begin if any dessert is on the table, and Anth0x SHALL begin if none is.

Covers:

- `feat~crossroads~1`

Needs: utest

#### The next wait follows the routine

`req~crossroads-next-wait~1`

WHEN the pig has left, the next wait SHALL be 30 to 60 s if any dessert remains on the table and 2.2 s if none does, and WHEN Anth0x has left it SHALL be 30 to 60 s.

Covers:

- `feat~crossroads~1`

Needs: utest

#### Chance comes from one function

`req~crossroads-one-random~1`

Every random choice of the actors SHALL come from one function given to the sheet, and WHEN a test gives it a fixed sequence, the same sequence of routines SHALL result.

Covers:

- `feat~crossroads~1`

Needs: utest

#### The pig takes a front dessert

`req~crossroads-pig-choice~1`

The pig SHALL take a dessert from the front row, and from the back row only when the front row is empty.

Covers:

- `feat~crossroads~1`

Needs: utest

#### The pig's routine is the sealed one

`req~crossroads-pig-phases~1`

The pig's routine SHALL run the phases of the table above in order, each for its time, and SHALL end with the dessert gone from the table and the pig off the frame.

Covers:

- `feat~crossroads~1`

Needs: utest

#### The pig rears high enough to fall

`req~crossroads-pig-rear~1`

In the `rear` phase the pig SHALL reach −54° with his front trotters on the table, and in the `fall` phase he SHALL go on past −86° onto his rump before he topples to his side.

Covers:

- `feat~crossroads~1`

Needs: utest

#### The pig stays one size, and so does his treat

`req~crossroads-pig-size~1`

The pig SHALL keep one size for the whole routine, and the dessert SHALL keep the size it had on the table in his mouth, in the air and on the ground.

Covers:

- `feat~crossroads~1`

Needs: utest

#### The pig comes and goes on foot

`req~crossroads-pig-on-foot~1`

The pig SHALL walk in from the left edge of the frame and out through it, over the north of the cross both ways, SHALL never be faded, and SHALL move only rightward on the way in and only leftward on the way out.

Covers:

- `feat~crossroads~1`

Needs: itest

#### The pig gets up from his side

`req~crossroads-pig-getup~1`

WHEN the pig gets up, he SHALL rise from lying on his side with a squash and an overshoot, and SHALL NOT turn through 180° to do it.

Covers:

- `feat~crossroads~1`

Needs: utest

#### The cross covers the pig

`req~crossroads-pig-behind-cross~1`

WHILE the pig is on the north of the cross, the cross SHALL be drawn in front of him, and WHEN the routine ends he SHALL be back in his own place in the draw order.

Covers:

- `feat~crossroads~1`

Needs: vtest

#### The treat is in front of the pig's face on the ground

`req~crossroads-pig-treat-front~1`

WHILE the pig picks the dessert up from the ground, the dessert SHALL be drawn in front of his face.

Covers:

- `feat~crossroads~1`

Needs: vtest

#### The robot comes along the lanes

`req~crossroads-bot-route~1`

Anth0x SHALL enter from the right edge of the frame along the east lane at 105 units a second, turn up the north lane to the market's level, cross to the foot of the ramp, and dwell at each right angle for a look about.

Covers:

- `feat~crossroads~1`

Needs: utest

#### The robot restocks from behind the counter

`req~crossroads-bot-restock~1`

For each missing dessert, rightmost slot first, Anth0x SHALL run the six steps of 1.3, 0.7, 1.1, 0.5, 1.0 and 0.7 s, standing where the table hides his hands, and SHALL lift the dessert from behind the counter and never from below it; WHEN every slot is full he SHALL toot for 1.3 s.

Covers:

- `feat~crossroads~1`

Needs: utest

#### The robot leaves behind the stalls

`req~crossroads-bot-exit~1`

WHEN Anth0x has tooted, he SHALL roll left along the boards, step off, and go by an arc behind the three stalls at 95 units a second until he is off the frame, drawn behind every stall from the step-off on, and SHALL never be faded.

Covers:

- `feat~crossroads~1`

Needs: vtest

#### The robot keeps his size

`req~crossroads-bot-size~1`

Anth0x SHALL keep one size for the whole routine, and the dessert SHALL keep the size it had on the table while he carries it.

Covers:

- `feat~crossroads~1`

Needs: utest

#### The robot is drawn in the sheet's colours

`req~crossroads-bot-grey~1`

Anth0x's drawing on this sheet SHALL use only the sheet's grey ramp, and SHALL have the silhouette of the sealed model sheet's front view.

Covers:

- `feat~crossroads~1`

Needs: vtest

#### Neither actor has a ground ring

`req~crossroads-no-base~1`

The pig and Anth0x SHALL have no ground shadow ellipse or ring beneath them, and SHALL have dust puffs at their footfalls and impacts instead.

Covers:

- `feat~crossroads~1`

Needs: vtest

#### The impacts shake the village

`req~crossroads-shake~1`

WHEN the pig thumps, the village layer SHALL shiver vertically by up to 2.2 units and settle within 0.35 s, and WHEN he topples it SHALL shiver less; and the shake SHALL NOT change the layer's transform from the scene runtime.

Covers:

- `feat~crossroads~1`

Needs: utest

#### The robins fly when the pig falls

`req~crossroads-robins-flee~1`

WHEN the pig's fall passes −62°, the three stall robins SHALL fly off the top of the frame, each starting after the last, in flights of 2.6 to 3.4 s.

Covers:

- `feat~crossroads~1`

Needs: utest

#### The robins come back

`req~crossroads-robins-return~1`

The robins SHALL fly back 13 s after the pig's fall, one after another in flights of 3.0 to 3.8 s, and land where they were, and WHEN Anth0x finishes his toot any robin that is perched SHALL hop and settle again in a flight of 1.9 to 2.4 s.

Covers:

- `feat~crossroads~1`

Needs: utest

#### A click opens the eyes

`req~crossroads-eyes-click~1`

The three spare eyes SHALL lie closed, and WHEN any one is clicked, all three SHALL open one after another 180 ms apart (every second eye a further 140 ms later), look about in eight glances 520 ms apart, and close one after another 120 ms apart, and a click while this runs SHALL do nothing.

Covers:

- `feat~crossroads~1`

Needs: itest

#### The eyes answer no hover

`req~crossroads-eyes-no-hover~1`

WHILE the pointer is over a spare eye and has not clicked it, the eye SHALL stay closed.

Covers:

- `feat~crossroads~1`

Needs: itest

#### Reduced motion stocks the table and stills the market

`req~crossroads-actors-reduced~1`

WHILE the motion mode is Reduced, no routine SHALL begin, the table SHALL be stocked with all five desserts, no robin SHALL fly, and a click on an eye SHALL open all three once and close them without glances.

Covers:

- `feat~crossroads~1`

Needs: itest

#### A waiting market writes nothing

`req~crossroads-wait-quiet~1`

WHILE the state is waiting and no flight, shake or dust is running, a frame SHALL write nothing to the page for the actors.

Covers:

- `feat~crossroads~1`

Needs: utest

#### A hidden tab holds the routines

`req~crossroads-hidden-tab~1`

WHILE the tab is hidden, every routine SHALL stand still, and WHEN it is shown again the routine SHALL go on from where it stood, without a jump.

Covers:

- `feat~crossroads~1`

Needs: itest

#### Unmounting removes the actors

`req~crossroads-unmount-actors~1`

WHEN the sheet is unmounted, every routine SHALL be cut off and the actors, their dust, their flights and their timeouts SHALL be removed.

Covers:

- `feat~crossroads~1`

Needs: itest

#### The routines read well

By eye: the pig's rear, fall, daze and rise, his walk in and out, Anth0x's route, his reach from behind the counter and his exit behind the stalls read as small, slow, charming and smooth, with no pop, no jump and nothing floating, in all three engines. A `vtest` fixes a still of each named phase of both routines once the look is sealed, taken with `at`.

### Open questions

None.
