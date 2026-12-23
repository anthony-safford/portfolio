---
parent: docs/INTENTION.md#workshop
refs:
  [
    frohnauer-hammer-three-hammers-1925,
    frohnauer-hammer-tilt-hammers-2010,
    frohnauer-hammer-water-wheel,
    wanderbuch-bachmann-1846,
    wanderbuch-wobrausky-1827,
  ]
---

# Workshop

The sheet east of the Crossroads on the map (1,0), at `/workshop`. It is a hammer mill after the Frohnauer Hammer in Saxony, in the 1840s, cut in card and in warm brown: three iron tilt hammers beating on their anvils, an overshot water wheel turning outside its opening, a hearth and bellows set back in the dark, an open door onto a lane and a spruce hill, and on the bench by the door a journeyman's knapsack with a small book on it, the Wanderbuch. Lifting the book brings it forward and open, and each of its entries sets down one shop: where, when, what was asked, what was made, and the tools carried on to the next bench.

The sheet holds six features, proposed for epic 6 (the board has not decided them yet): the Workshop Spec (this file), the Scene Port, Hammer Mill in Motion, Forge Light, Glints and Particles, the Wanderbuch, and Page Turn and Certificate. All of them cover the Workshop item of the Intention.

The boundary with its neighbours:

- `src/shell` mounts and unmounts the sheet, draws its two edge labels, (CROSSROADS) on the west and (GUILD HALL) on the east, and turns the leaf between sheets. The sheet reads the motion mode from `src/core`. North and south are dead ends, and the shell draws their notes. The sheet draws no label, no note and no turn between sheets.
- `src/scene` stacks the layers, drifts them, folds them up on arrival, runs the fixed light and the motes, draws particles on the graphics card, and steps quality down. This sheet hands it a description and takes what it gives. The page turns of the sheet's own book use the scene's leaf.
- `tools/pipeline` builds the sheet's layers, shadows and description from the art source in this folder.
- `src/shared` holds the glint, the light cards and the mote field that the sheet uses. It does not hold the hammers, the book, the seals or the certificate: this sheet draws those itself. Anth0x does not appear here.
- `src/tokens` holds the sheet's colour mode, its motion tokens and the self-hosted faces IM Fell English and IM Fell English SC.

The sheet imports `src/core`, `src/tokens`, `src/shared` and `src/scene`, and nothing from the shell or from another sheet. Its values are the sealed Workshop's, version 33 (`prototypes/workshop-final/index.html`); the stills and measurements below come from it.

Proof types: `utest` (a unit test, no browser), `itest` (a test in a real browser or on the built site), `vtest` (a screenshot test against a sealed still). Lines marked **by eye** are judged when the sheet is sealed and carry no id.

## The Workshop Spec

### Purpose

Hold the sheet's own promises in one place, and trace them to the Intention: each shop is set down in its own words (what was asked, what was made, what was carried on), and a visitor reads them by taking the book off the bench and turning its pages one at a time.

### Scope

In: the promises above, the sheet's contract with the shell, and the proof stills. Out: everything the other five sections specify.

### Behaviour

**The promises.** At a glance the sheet shows a mill at work and a small book on the bench. Lifting the book (a click, Enter, or the L key) brings it forward, open at the newest entry, with its pages readable. Each entry sets down one shop: its seal, the years, what was asked, what was made and the tools carried on. Entries run from the oldest shop to the newest, one spread each, and are reached by turning, one spread at a time. The sheet holds no link and no form; it offers no contents, no index and no jump to a page.

**The contract.** The sheet module offers `mount`, `ready` and `unmount`, as the shell defines them, and draws nothing for a lean. It reports `ready` when its art is in place. It holds one subscription to the shared ticker of its own, which steps the hammers, the cam, the bellows, the tongs, the shake, the glints, the particles and the book's page turn, and gives it back on unmount.

**Proof stills.** Every `vtest` of this sheet takes its still in Reduced motion, in the Full tier, with no pointer, after `ready`, at 1600 by 900, and compares it with the sealed still of version 33 taken the same way. A pixel counts as different when any channel differs by more than 32 of 255. The sealed sheet's recorded parity (the Figma record, in pixels over that tolerance after a blur) is 0.186 per cent for the sheet at rest, 0.074 per cent for a lifted spread, 0.019 to 0.30 per cent in the book's region for a mid-turn or mid-unfold pose, and up to 1.04 per cent for the last closing pose of the certificate. The limits below are set from them: 0.5 per cent for the rest still and each lifted spread, and 1.5 per cent for a pose. The stills are: the sheet at rest; the lifted book at each of its five spreads; the turn from the third spread back to the second at 800, 1200 and 1600 ms; the certificate unfolding at 300, 600, 900 and 1220 ms and folding at 300, 650, 1000 and 1200 ms. Poses are taken with the test hooks (Scene Port), since Reduced motion runs none.

### Criteria

#### The sheet offers no way to skip the reading

`req~workshop-controls~1`

The sheet SHALL hold no link and no form field, and apart from the shell's edge labels its only controls SHALL be the small book on the bench and, once the book is lifted, its two dog-ears and the certificate packet; no control SHALL lead to a spread by its number or its name.

Covers:

- `feat~workshop~1`
- `feat~explored-not-processed~1`

Needs: itest

#### Nothing explains the book

`req~workshop-no-explanations~1`

The sheet SHALL show no caption, note, tooltip or label that explains the Wanderbuch, its seals and stamps, its stuck leaves or its certificate, and the only words on the sheet SHALL be the book's own pages.

Covers:

- `feat~workshop~1`
- `feat~explored-not-processed~1`

Needs: itest

#### The sheet speaks the shell's contract

`req~workshop-contract~1`

The sheet module SHALL offer `mount`, `ready` and `unmount`, and SHALL import nothing from `src/shell` or from another sheet's folder.

Covers:

- `feat~workshop~1`

Needs: utest

#### The sheet is ready with its art in place

`req~workshop-ready~1`

WHEN the sheet is mounted, it SHALL report `ready` once its layers are in the page, and SHALL NOT wait for the pop, the first blow of a hammer, the particle canvases, or any picture of a page of the book.

Covers:

- `feat~workshop~1`

Needs: itest

#### The sheet has one subscription of its own

`req~workshop-one-subscription~1`

The sheet SHALL hold exactly one subscription to the shared ticker besides the scene's, SHALL step the hammers, cam, bellows, tongs, shake, glints, particles and the book's page turn in it, and SHALL hold none once it is unmounted.

Covers:

- `feat~workshop~1`

Needs: utest

#### The sheet at rest matches the sealed still

`req~workshop-still-parity~1`

The sheet's proof still at rest SHALL differ from the sealed still of version 33 in no more than 0.5 per cent of its pixels, in Chromium, Firefox and WebKit.

Covers:

- `feat~workshop~1`

Needs: vtest

#### Each lifted spread matches its sealed still

`req~workshop-lifted-parity~1`

The proof still of the lifted book at each of its five spreads SHALL differ from the sealed still of the same spread in no more than 0.5 per cent of its pixels, in Chromium, Firefox and WebKit.

Covers:

- `feat~workshop~1`

Needs: vtest

### Open questions

1. **Reference ids.** The five references in the front matter (the three hammers in 1925, the tilt hammers in 2010, the water wheel, and the two Wanderbuecher of 1846 and 1827) join the catalog when it is made (the open item of the shell spec). The U.S. Bank shield on the book's last seal is a public-domain icon from Wikimedia Commons and needs an entry too. Draft position: the ids above, each with a link and a licence line. Undecided: nothing but the catalog's own shape.

## Scene Port

### Purpose

Carry the sealed Workshop onto the real machinery without changing what it looks like: the same stack of layers, drawn from source at build, shown by the scene runtime, with every shadow baked as an image, every motion kept, and the prototype's own scaffolding and dead code left behind.

### Scope

In: the layers and their fields, the art source, colour, shadows, the moving parts, the code that is dropped, the test hooks and bench keys, and the budget. Out: what the art is drawn of and how it moves (the sections below), and how the pipeline and runtime work (their specs).

### Behaviour

**The layers.** The sealed Workshop draws twelve layers, and the port keeps them in this order with these fields. Orders are the sealed `--p` values; a layer of kind `live` appears in place, so its order is its neighbour's. The sealed demo hinges every layer at its base except the front frame.

| Layer id | Kind  | Depth | Amplitude | Order | Hinge | Holds                                                                                                                                                         |
| -------- | ----- | ----- | --------- | ----- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `far`    | far   |       | −9        | 0     | base  | the valley seen through the door and the wheel opening: sky, ridges, spruce, the lane that bends over the brow, the cart track across the valley, cloud       |
| `wheel`  | depth | 0     | 3         | 0.6   | base  | the overshot wheel, its flume on a trestle, the water                                                                                                         |
| `back`   | depth | 0     | 6         | 1.6   | base  | the back wall (planks above, rubble stone below), the door and the wheel opening cut through it, the floor                                                    |
| `wall`   | depth | 1     | 12        | 2.6   | base  | the door frame and its open leaf, the journeyman's staff, the big post, the tongs rail with four tongs, the head beam, the hearth, hood and bellows held dark |
| `embers` | live  |       | 0         | 2.6   |       | the hearth's embers and the wheel's spray (a canvas)                                                                                                          |
| `hero`   | depth | 2     | 20        | 3.6   | base  | the three tilt hammers with their anvils in oak stumps, and the cam ring at the right edge                                                                    |
| `props`  | depth | 3     | 30        | 4.6   | base  | the bench, the knapsack with its bedroll, the quench tub                                                                                                      |
| `book`   | depth | 3     | 30        | 5.2   | base  | the small book on the bench                                                                                                                                   |
| `shade`  | shade |       | 0         | 0     | base  | the dark of the mill away from its openings                                                                                                                   |
| `glow`   | glow  |       | 6         | 5.6   | base  | the door and window light, the hearth glow, the glow of the hot iron                                                                                          |
| `sparks` | live  |       | 0         | 5.6   |       | sparks, chips, dust and floor puffs (a canvas)                                                                                                                |
| `frame`  | depth | 4     | 44        | 6.4   | top   | the tie beam across the top, the post at the left edge, the lip of the floor                                                                                  |

The mote field is the scene's fixed canvas, above `glow` and below `sparks`, as in the sealed demo, where the motes were drawn first in the same canvas. It is not a layer of this list. The sheet has no second layer of kind `far`. The `book` layer holds page markup that the sheet writes itself, so it has no art file and no shadow image (Open questions). The `wheel` layer is of kind `depth` at depth 0 and carries a shadow recipe of its own.

**The art source.** The sheet's art is written in `src/sheets/workshop/art/` as a Scene of Layers made of Parts, as the pipeline defines them. The sealed demo's generators (the valley, the wheel, the rubble walling, the back wall, the wall pieces, the hammers on their helves, the knapsack, the frame and the cards of light) are rewritten as typed Parts and run at build. Nothing of them reaches the browser. The art keeps the sealed view box of 1696 by 954 units, which is the stage with its overscan.

**Seeds.** To draw the sealed stone, spruce and leaf shapes again exactly, the art keeps the fixed seeds that the sealed generators already use: 3, 5, 7 and 13 for the ridges, 7 and 23 for the rubble, 42 for the planks and the floor marks, 91 for the patches of the hair-on calfskin, and 41 for the shapes of the book's leaves (Open questions). None of them is `Math.random`.

**Colour.** The sheet takes its colours from its mode in the sheet tokens, as plain values resolved at build. The mode holds the five-step ramp from `#a07b5a` (depth 0) to `#3d2c21` (depth 4), the sky `#f1dfba` (seen only in openings), the cut `#1c140e`, the accent `#e8954a`, the paper `#f0e6d3` and the tint `#221811`. The sealed classes make colour by mixing a ramp step with the sky, black or paper; the port writes each mix out as a named blend in the sheet's own tokens, with its recipe, as the Pumping Station's blends are. The sealed demo writes out 79 further colours that the palette does not hold (measured on 20 Dec); each becomes a sheet-local token, near-duplicates kept as sealed. The book's colours are sheet-local tokens named `workshop/book/*`: the Figma record of version 33 holds 24 of them (the glue band, the pencil, the packet, the wax and the stamp inks) and 9 more added when it was tidied, and the port's own extraction gives the count that counts.

**Shadows.** Each layer's cast shadow is baked by the pipeline from the sheet's card-shadow tokens, with the sealed recipe, and moves with its layer. The recipe is two shadows in black, a hard one with no blur and a soft one cast by the art together with the hard one, as the sealed filter chain did:

| Depth | Hard (x, y, blur, alpha) | Soft (x, y, blur, alpha) |
| ----- | ------------------------ | ------------------------ |
| 0     | 1.5, 2.5, 0, 0.32        | 4, 10, 14, 0.42          |
| 1     | 1.5, 2.5, 0, 0.32        | 8, 12, 16, 0.42          |
| 2     | 1.5, 2.5, 0, 0.32        | 12, 14, 18, 0.42         |
| 3     | 1.5, 2.5, 0, 0.32        | 16, 16, 20, 0.42         |
| 4     | 1.5, 2.5, 0, 0.32        | 20, 18, 22, 0.42         |

The `wheel` layer has one shadow of 3 and 4 units, blurred by 6, at 30 per cent black. The `far`, `shade`, `glow`, `embers`, `sparks` and `book` layers have none: the book carries the shadow of its own cover. The blur is the sealed Gaussian sigma, not half of it.

**The moving parts.** Each part that moves on its own is marked `moving` in its layer and states the point it turns on, so the pipeline cuts it out of the still art and its shadow.

| Layer   | Part                                                       | Moves by                | Point it turns on                              |
| ------- | ---------------------------------------------------------- | ----------------------- | ---------------------------------------------- |
| `far`   | the whole valley                                           | slides across           | none                                           |
| `wheel` | the wheel disc                                             | turns                   | (1400, 540)                                    |
| `wheel` | the two water streams                                      | live: the dashes slide  | none                                           |
| `wall`  | the four tongs `tg0` to `tg3`                              | sway                    | (520, 236), (552, 236), (582, 236), (612, 236) |
| `wall`  | the rocker                                                 | turns                   | (900, 236)                                     |
| `wall`  | the bellows' top board                                     | turns                   | (896, 418)                                     |
| `wall`  | the near rod, the far rod, the leather and the pleats      | live: they change shape | none                                           |
| `wall`  | the hearth fire                                            | fades                   | none                                           |
| `hero`  | the cam ring                                               | turns                   | (1690, 500)                                    |
| `hero`  | the hammers `hm0` to `hm2`                                 | turn                    | (1300, 584), (1330, 600), (1580, 606)          |
| `hero`  | the three glints inside the hammer heads                   | live                    | none                                           |
| `glow`  | the hearth glow, three iron glows and three strike flashes | fade                    | none                                           |

A rigid part is a small element of its own turned by the page. A part that changes shape stays live drawing. A moving part carries a live shadow of its own, cast by the part and masked so that, with the still art's baked shadow, the union is never darker than the sealed layer's own: the mask passes `a(1 − S) ÷ (1 − aS)` of the part's shadow, where `a` is the shadow's alpha and `S` the still art's coverage. This is the sealed way (version 27 of the demo).

**What is dropped.** The port leaves behind the prototype's own scaffolding and every piece of code the sealed sheet defines and never uses:

- the beside-the-photograph view (the B key, the 1925 photograph, the caption and its buttons), the replay key (R), the keys bar and the note under the picture, and the `#still`, `#beside`, `#lift`, `#page`, `#nogl` and `#nobake` address switches;
- the two edge labels written into the page (the shell draws them), the sealed page's own pointer listener and its own frame loop (the ticker and the scene supply both), and the in-browser bake of the layers (the pipeline supplies the images at build, in place of the baking the sealed page did at load);
- the mote circles in the particle list (the shared field draws the motes);
- the constant `BEAM` and the postmark maker `postSVG`, which the sealed sheet defines and never calls; the call of `puffBook`, which cannot be reached because pages turn only in the lifted book; the five tool symbols `js`, `contract`, `ask`, `safe` and `takeover`, which no entry uses; and the classes `.cert`, `.ent`, `.sign`, `.words`, `.clamp`, `.clamp3`, `.t1`, `.t2`, `.dk`, `.f5`, `.stamp.b` and `.stamp.pm`, which no markup uses;
- the strip leaf, the sealed page's own fallback for a page turn (Open questions);
- the jolt on the `shade` layer: the sealed demo shifts it by at most 0.9 units, and the scene spec holds the light fixed.

A build check lists every function, class, symbol and layer-source item the sheet defines and does not use, and fails on any.

**Test hooks.** The prototype's address switches become start values, set before the page loads, that the site never sets. IF `globalThis.__workshopTest` is set when the sheet mounts, the sheet offers `globalThis.__workshop` with these calls: `lift(on)` lifts or sets down the book at once; `page(n)` shows spread `n`, from 0 to 4; `packet(on)` opens or folds the certificate at once; `at(seconds)` freezes the hammers, cam, bellows, wheel and tongs at the pose they hold that many seconds after the arrival began; `turnAt(dir, ms)` freezes a page turn `ms` milliseconds into its run; `packetAt(ms, dir)` freezes the certificate that far into unfolding or folding; `state` names whether the book is lifted, its spread, whether the certificate is open and whether a turn is running. A `vtest` uses them for its poses, and no other code reads them.

**The bench.** The frame bench presses the sheet's keys on a fixed timeline of 20 seconds, with the pointer moving as the scene spec sets: L at 5.2 s, then `[` at 6.6, `]` at 8, `[` at 9.4, `]` at 10.8, `[` at 12.4, `]` at 13.8, `[` at 15.2, `]` at 16.6, and L at 19. Its phases are the sheet at rest (0 to 5 s) and the lifted book (6.5 to 18.5 s). Both are from the sealed kit.

**The budget.** The sheet's art, its shadows and its script come within the size limit that the size gates of epic 1 hold for a sheet, measured with brotli on the built site. No font is held in the sheet's script or page: the leaf's pictures take their faces from the self-hosted files.

### Criteria

#### The layers are the sealed ones

`req~workshop-layers~1`

The sheet's description SHALL hold exactly the twelve layers of the table above, in that order, each with its kind, depth, amplitude, order and hinge as given.

Covers:

- `feat~workshop~1`

Needs: utest

#### The drift and the shake stay inside the overscan

`req~workshop-overscan~1`

At a pointer of 0.6 on each axis, the shift of every layer plus its shake SHALL NOT pass 3 per cent of the stage's width across or of its height down; for the frame, 44 × 0.6 × 1.4 = 36.96 units across against 48, and 44 × 0.6 × 0.7 = 18.48 units down plus a shake of at most 3.9 against 27.

Covers:

- `feat~workshop~1`

Needs: utest

#### No generator reaches the browser

`req~workshop-build-only~1`

IF any script served for the sheet contains its art source or any of its generators, THEN the build check SHALL fail.

Covers:

- `feat~workshop~1`

Needs: itest

#### The sealed seeds draw the sealed shapes

`req~workshop-seeds~1`

The art source SHALL draw the ridges, rubble, planks, floor marks, calfskin patches and book leaves from the fixed seeds the sealed demo uses, and SHALL NOT call `Math.random`; the built art SHALL be identical in every build.

Covers:

- `feat~workshop~1`

Needs: utest

#### Mixed colours are named

`req~workshop-blends-named~1`

Every colour in the sheet's built art and in its book SHALL be a value that the Workshop mode holds as a role, a primitive, a named blend or a sheet-local token, and IF any is not, THEN the build SHALL fail and name the layer and the value.

Covers:

- `feat~workshop~1`

Needs: utest

#### Dead code is not ported

`req~workshop-no-dead-code~1`

IF the sheet's source defines a function, class, symbol or art item that nothing uses, or holds any of the scaffolding the list above names, THEN the build check SHALL fail.

Covers:

- `feat~workshop~1`

Needs: utest

#### The test hooks are off by default

`req~workshop-test-hooks~1`

WHEN `globalThis.__workshopTest` is not set, the page SHALL offer no `globalThis.__workshop`; WHEN it is set, the page SHALL offer the calls the Behaviour names; and no file of the site SHALL set it.

Covers:

- `feat~workshop~1`

Needs: utest

#### The bench presses the listed keys

`req~workshop-bench-keys~1`

WHEN the frame bench runs on the sheet, it SHALL press L at 5.2 s, `[` and `]` alternately at 6.6, 8, 9.4, 10.8, 12.4, 13.8, 15.2 and 16.6 s, and L at 19 s, and SHALL report the phases of 0 to 5 s and 6.5 to 18.5 s.

Covers:

- `feat~workshop~1`

Needs: itest

#### The sheet comes within its budget

`req~workshop-budget~1`

The sheet's art, shadows and script, with brotli, SHALL come within the size limit held for a sheet by the size gates, and the script SHALL hold no font.

Covers:

- `feat~workshop~1`

Needs: itest

#### The shadows keep the sealed recipes

`req~workshop-shadows~1`

The sheet's shadows SHALL be the sealed ones of the table above: a hard shadow of 1.5 and 2.5 units with no blur at 32 per cent black and a soft shadow of (4 + 4d) and (10 + 2d) units blurred by (14 + 2d) at 42 per cent black for each depth d from 0 to 4, one shadow of 3 and 4 units blurred by 6 at 30 per cent black for `wheel`, and none for the other layers.

Covers:

- `feat~workshop~1`

Needs: utest

#### Every moving part is listed

`req~workshop-moving-parts~1`

The description SHALL list each moving part of the table above with its id and the point it turns on, in the layer given, and the built layer SHALL hold an element with that id.

Covers:

- `feat~workshop~1`

Needs: utest

#### A moving part's shadow does not double

`req~workshop-part-shadows~1`

With the hammers, cam, bellows, tongs and wheel at their rest poses, each layer drawn with its baked still shadow and its parts' live shadows SHALL differ from the same layer drawn with the sealed CSS shadow chain by a mean of less than 1 of 255 per channel, in Chromium and in Firefox, and no joint SHALL show a darker band where a part's shadow overlaps the still art's.

Covers:

- `feat~workshop~1`

Needs: vtest

### Open questions

1. **The book layer.** The `book` layer holds page markup, not drawn art, and the sealed demo folds it up with the other layers. Draft position: it is of kind `depth` at depth 3 with no art file and no shadow image, and the pipeline spec's `art` field is absent for it as for a layer of kind `live` (edit listed). Undecided: the pipeline spec's wording for a layer with no art.
2. **Seeds of the sealed art.** The pipeline spec has every random-looking choice come from one generator with the seed 20261208. The Workshop's sealed shapes come from fixed seeds of their own, and the parity stills hold only if those are kept. Draft position: the Workshop keeps the sealed seeds (above), and the pipeline's one seed serves anything new (edit listed). Undecided: nothing but the pipeline spec's wording.
3. **Shadows of the moving parts.** The sealed Workshop is the case that the pipeline spec's first open question points to. Draft position: a moving part carries a live shadow masked as the sealed version 27 did, exactly, as written above. Undecided: whether the mask shows at the joint of a hammer and its helve, which is judged by eye when the hammers are ported.
4. **The page turn's fallback.** The sealed book keeps a strip leaf for a browser that refuses the snapshot or WebGL. Draft position: the port drops it, since its strips showed seams on real graphics cards, and where the leaf cannot be drawn the page changes at once, as in Reduced motion. Undecided: whether a plain fade over the swap is wanted, which is judged on a browser that refuses.

## Hammer Mill in Motion

### Purpose

Keep the mill alive in the way the real one was: three iron hammers lifted by the cam and let fall, a wheel that turns, a pair of bellows worked off its shaft, and a rattle through the whole shop at every blow.

### Scope

In: the three hammers, the cam, the wheel, the flume, the bellows, the tongs, the shake and their rest poses. Out: what a blow throws and lights (Forge Light, Glints and Particles), and the book on the bench (the Wanderbuch).

### Behaviour

**The hammers.** Three tilt hammers, each a head on a long oak helve that pivots in a timber frame and is pressed by a cam on the wheel shaft at its tail, are cropped by the right edge. Each beats on its own period, offset so that no two fall together:

| Hammer | Head at x | Scale | Pivot       | Anvil floor | Period (s) | Offset | Lift (°) | Heat | Blow weight |
| ------ | --------- | ----- | ----------- | ----------- | ---------- | ------ | -------- | ---- | ----------- |
| `hm0`  | 1000      | 0.62  | (1300, 584) | 774         | 2.85       | 0.42   | 7.5      | 0.25 | 0.35        |
| `hm1`  | 1124      | 0.8   | (1330, 600) | 818         | 2.2        | 0.71   | 7        | 0.55 | 0.6         |
| `hm2`  | 1338      | 1.3   | (1580, 606) | 894         | 1.6        | 0      | 6.5      | 1    | 1           |

The cycle of a hammer is its phase `p`, which is `(t ÷ period + offset)` taken modulo 1, with `t` the seconds since the arrival began. The head's rise in degrees about the pivot is the lift times a smooth rise over `p` from 0 to 0.7 (`3u² − 2u³` with `u = p ÷ 0.7`), held at the lift to 0.8, then dropping by `1 − u²` over 0.8 to 0.86 (`u` from 0 to 1), then a small rebound of 0.07 times the lift times `sin(π × (p − 0.86) ÷ 0.1)` to 0.96, then at rest to 1. The head is lifted by a positive turn, the head being left of the pivot. WHEN `p` crosses 0.86, the hammer lands a blow; the first frame after the hammers start cannot land one.

**Start.** The hammers and the cam begin 1.5 seconds after the arrival begins, which is when the sealed layers have finished folding up (the last begins 0.636 s in and takes 0.85 s). The bellows and the wheel run from the arrival's start.

**The cam.** The cam ring on the shaft at the right edge, with four lobes and its centre at (1690, 500), turns at 90° for each beat of the front hammer, which is `((t ÷ 1.6) × 90 + 40) mod 360` degrees.

**The wheel.** The overshot wheel stands just outside the wall, centred at (1400, 540), 250 units in radius, with 36 buckets and 8 spokes, under its flume. It turns once in 16 seconds, against the clock. The flume is a trough on a trestle with an end board and two straps, and two water streams fall from it into the buckets: a main one whose dashes slide every 0.55 s and a thin one every 0.7 s. A little water slops over the lips of the buckets on the falling side.

**The bellows.** The bellows are worked off the shaft: a cam pulls the far rod of a rocker down, the near rod lifts the weighted top board, and the weight drives the board down again and blows the fire. A stroke takes 3.4 seconds. The board rises over the first 0.58 of the stroke by the same smooth rise as the hammers' (`3u² − 2u³`) and falls over the rest by `(1 − u)²`. The board turns up to 15° and the rocker 0.72 of that. Over the fall the blast follows `sin(π × (p − 0.58) ÷ 0.42)`: the hearth fire's opacity is 0.7 plus 0.45 times the blast, and the hearth glow's 0.75 plus 0.4 times it.

**The tongs.** Four pairs of tongs hang on the rail by the door, each on a spring of its own that a blow sets swinging: it is pulled back with a stiffness of 40 and damped by 2.2, limited to 12° either way.

**The shake.** Every blow shakes the shop. A vertical spring, with a stiffness of 900 and a damping of 26, is struck by the blow weight times 26, and limited to 3 units. Each layer takes the shake times `0.3 + 0.25 × its depth` (so the wheel and the back wall take 0.3, the wall 0.55, the hammers 0.8, the props and the book 1.05, the frame 1.3); the `far`, `shade` and `glow` layers and the canvases take none of it. A blow also kicks every tong by `(r − 0.3) × 9` times its weight, with `r` a random number from 0 to 1. The shake is separate from the scene runtime's shift, and does not alter the layer's transform from the runtime.

**The other loops.** The valley slides across 32 units in 60 seconds and back (from −14 to 18). The fire's two flames flicker, one over 1.7 s and the hotter one over 1.1 s, and the hearth glow flickers over 1.7 s. The three iron glows breathe between 0.6 and 0.95 of their opacity over 5.2 s, back and forth. All of them are registered with the scene runtime as ambient loops, so Reduced motion pauses them together.

**Reduced motion.** WHILE the motion mode is Reduced, every registered loop is paused at the pose of the sealed still, the hammers, cam and tongs rest at 0°, the bellows rest at the start of their stroke (the fire at 0.7 and the hearth glow at 0.75), the wheel rests as drawn, the three iron glows rest at their set opacities of 0.35, 0.6 and 1, and no blow, shake or flash is made.

**Hidden tab and unmount.** The sheet measures time by the shared ticker's time passed, which is never more than 100 ms, so a hidden tab holds the mill, and it does not hurry on return. WHEN the sheet is unmounted, the mill's loops, springs and timeouts are removed.

### Criteria

#### Three hammers beat on their own periods

`req~workshop-hammers~1`

The sheet SHALL show three tilt hammers with the head positions, scales, pivots, periods, offsets and lifts of the table above, and no two SHALL fall together on the same cycle.

Covers:

- `feat~workshop~1`

Needs: utest

#### A hammer's cycle is the sealed curve

`req~workshop-hammer-curve~1`

A hammer's lift SHALL be the lift times `3u² − 2u³` over the phase 0 to 0.7, the lift to 0.8, the lift times `1 − u²` over 0.8 to 0.86, 0.07 times the lift times `sin(π × (p − 0.86) ÷ 0.1)` to 0.96, and zero from there to 1.

Covers:

- `feat~workshop~1`

Needs: utest

#### The blow lands as the head falls

`req~workshop-blow-moment~1`

WHEN a hammer's phase passes 0.86 within the same cycle, the hammer SHALL land a blow once, and the first frame after the hammers start SHALL land none.

Covers:

- `feat~workshop~1`

Needs: utest

#### The hammers start after the pop

`req~workshop-hammers-start~1`

The hammers and the cam SHALL begin 1.5 seconds after the arrival begins, and the bellows and the wheel SHALL run from the arrival's start.

Covers:

- `feat~workshop~1`

Needs: utest

#### The cam turns a lobe a beat

`req~workshop-cam~1`

The cam ring SHALL turn about (1690, 500) by `((t ÷ 1.6) × 90 + 40) mod 360` degrees, so that one lobe passes for each beat of the front hammer.

Covers:

- `feat~workshop~1`

Needs: utest

#### The wheel turns against the clock

`req~workshop-wheel~1`

The water wheel SHALL turn once in 16 seconds, against the clock, about (1400, 540), and the two water streams SHALL slide their dashes every 0.55 s and 0.7 s.

Covers:

- `feat~workshop~1`

Needs: itest

#### The bellows follow the sealed stroke

`req~workshop-bellows~1`

The bellows SHALL stroke in 3.4 seconds, the top board rising to 15° over 0.58 of the stroke by `3u² − 2u³` and falling by `(1 − u)²`, the rocker turning 0.72 of the board's angle, the fire at 0.7 plus 0.45 times the blast and the hearth glow at 0.75 plus 0.4 times it.

Covers:

- `feat~workshop~1`

Needs: utest

#### A blow sets the tongs swinging

`req~workshop-tongs~1`

WHEN a hammer lands a blow, each of the four tongs SHALL be kicked by `(r − 0.3) × 9` times the blow weight, and SHALL swing on a spring of stiffness 40 and damping 2.2, limited to 12° either way.

Covers:

- `feat~workshop~1`

Needs: utest

#### A blow shakes the shop

`req~workshop-shake~1`

WHEN a hammer lands a blow, the shake SHALL be struck by 26 times the blow weight, SHALL run on a spring of stiffness 900 and damping 26, SHALL be limited to 3 units, and SHALL move each layer by the shake times `0.3 + 0.25 × depth`; the `far`, `shade` and `glow` layers and the canvases SHALL NOT move by it, and the shake SHALL NOT change the layer's transform from the scene runtime.

Covers:

- `feat~workshop~1`

Needs: utest

#### Every loop is registered

`req~workshop-loops-registered~1`

The valley's slide, the wheel's turn, the water streams, the fire's and hearth glow's flicker and the three iron glows' breathing SHALL be registered with the scene runtime as ambient loops, and WHILE the motion mode is Reduced none of them SHALL be running.

Covers:

- `feat~workshop~1`

Needs: itest

#### Nothing moves in Reduced

`req~workshop-reduced-still~1`

WHILE the motion mode is Reduced, the hammers, cam and tongs SHALL rest at 0°, the bellows SHALL rest at the start of their stroke, no blow, shake or flash SHALL be made, no animation of the mill SHALL be running, and the proof still SHALL be the sheet's rest pose.

Covers:

- `feat~workshop~1`

Needs: itest

#### A hidden tab holds the mill

`req~workshop-hidden-tab~1`

WHILE the tab is hidden, the hammers, cam, bellows, tongs and shake SHALL stand still, and WHEN it is shown again they SHALL go on from where they stood, without a jump.

Covers:

- `feat~workshop~1`

Needs: itest

#### The mill moves as a real one would

By eye: the hammers lift slowly, hang, and fall with a small rebound; the bellows heave and sigh; the wheel turns steadily; the shake is felt in the tongs and the near layers and dies at once, with no pop, no jump and nothing floating, in all three engines. A `vtest` fixes a still of the hammers half lifted and lifted, the bellows rising, up and blowing, the wheel at three angles and the tongs at 6° each way once the look is sealed, taken with `at`.

### Open questions

None.

## Forge Light, Glints and Particles

### Purpose

Give the mill its light and its small weather: the daylight in the door and the wheel opening, the glow of the hearth and of hot iron, the one glint that follows the pointer across the hammer heads, the dust drifting in the door light, and what each blow throws.

### Scope

In: the light cards, the glints and their formula, the mote field's recipe for this sheet, the particles the blows and the hearth make, the haze of the lifted book, and what Reduced and Lite change. Out: what a card, a glint and a mote are (`src/shared`), and when and how the scene steps them (`src/scene`).

### Behaviour

**The glints.** Each of the three hammer heads carries one glint, drawn by the shared piece as two slanted white bands clipped to the head: a wide band at 0.3 opacity and a narrow one at 0.22. The three glints share one place along the stage: `1250 − 540 × x` scene units, with `x` the smoothed pointer's horizontal position, so that one shine travels across all three heads as the pointer moves, and each head shows it only where it crosses that head. WHILE the motion mode is Reduced or there is no pointer, the glints rest at 1250.

**The glow.** The `glow` layer holds the sheet's light, drawn as the shared glow card with the sheet's drift of 6: two overlapping shafts of pale daylight from the door's opening down to the floor, with a faint wash on the floor; a fainter shaft from the wheel opening; the hearth glow, an ellipse of warm orange centred at (1022, 600) of 240 by 170 units; one glow of hot iron at each hammer head, of 160 by 90 units times the hammer's scale, centred 30 times the scale left of the head; and one flash ellipse of 300 by 200 units times the scale, hidden at rest, at each head. WHEN a blow lands, the head's flash opens to 0.9 times the blow weight and fades in 0.35 s, easing out. The `shade` layer, with a drift of 0, darkens the mill away from its openings, from the door side outward, with a band along the top.

**The motes.** The mote field has the recipe of the shared motes table for this sheet: 120 motes, warm beige and cream, of radius 0.85 to 3.4 and alpha 0.05 to 0.80. Ninety start in the door's light, 120 to 1020 units across and 196 to 876 down, and thirty across the whole stage, 0 to 1600 across and 60 to 880 down. The sheet's light mask is the door's beam: 0 above 196 down; below it, with `t = (y − 196) ÷ 704`, the beam is a trapezoid from 120 to 392 across at the top to 560 to 1060 at the foot (`l = 120 + 440t`, `r = 392 + 668t`), and the mask is `min(1, 2.2 × min(x − l, r − x) ÷ ((r − l) ÷ 2)) × (1 − 0.55t)` inside it and 0 outside. WHEN a hammer lands a blow at `(x₀, y₀)`, which is 20 times its scale left of the head and at the head's lower edge, each mote is kicked: with `d` its distance from `(x₀, y₀)` and `g = weight × 60 ÷ (1 + d ÷ 260)`, its velocity gains `(r − 0.5) × g` across and `(r − 0.6) × g` down.

**What a blow throws.** WHEN a hammer lands a blow, with weight `S` and heat `h`, it throws from the head's lower edge:

| Hammer | Sparks | Chips | Dust off the beams | Floor puffs |
| ------ | ------ | ----- | ------------------ | ----------- |
| `hm0`  | 9      | 5     | 9                  | 5           |
| `hm1`  | 20     | 6     | 13                 | 7           |
| `hm2`  | 46     | 8     | 18                 | 10          |

Sparks number `46 × S × (0.4 + 0.6 × h)`, rounded; they are additive streaks that live from 0.35 s to 0.35 s plus 0.75 s times `S`, fall under a gravity of 1300 units a second squared, are slowed by 1.2 a second, and bounce on the anvil floor at 0.32 of their speed. Chips are small dark boxes that tumble, live 2.4 s, and lie where they fall. The dust is shaken off the tie beam and the beam under the wheel opening, sifts down, lives 7 to 12 s, and lights up when it falls into the door's light. The puffs rise from the floor at the stump and fade in 1.6 to 2.6 s.

**Embers and spray.** The hearth lets off an ember every 0.16 s, quickened by `1 + 2.5 × blast`, which rises from (940 to 1110, 600) for 2 to 4.5 s as an additive glow shading from orange to red, and the wheel's flume throws a spray every 0.035 s from (1374, 284) that is white, lives 0.45 to 0.75 s, and is shown only within the wheel opening. Both are drawn on the `embers` canvas, behind the hammers.

**The canvases.** Embers, spray, sparks, chips, dust and puffs are drawn through the scene's particle drawer: the `embers` layer's canvas and the `sparks` layer's. Each particle has a depth, and its drawn place shifts against the smoothed pointer by that depth times 1.4 across and 0.7 down, and by half the shake down. At most 900 particles live at once, and the oldest of them go first; the motes are never dropped. Every random choice comes from one function that the sheet is given: the site gives it `Math.random`, and a test gives it a fixed sequence.

**The haze.** WHEN the book is lifted, steam bursts off the quench tub (26 puffs from 930 to 1010 across, at 800 down) and smoke off the hood (10 puffs at about 960 to 1080 across, at 470 down), and 22 slow puffs fill the room; while it stays lifted a new puff drifts in every 0.3 s, and the haze lives 5 to 11 s a puff. WHEN the book is set down, the haze clears at 2.2 times its pace. It is drawn on a canvas of its own, under the veil.

**Reduced motion.** WHILE the motion mode is Reduced, no blow, spark, chip, dust, puff, ember or spray is made, the motes rest at their seeded positions, the glints rest, and the glow's flickers and breathing are paused; a lifted book shows 26 still puffs of haze across the room instead of a moving one.

**Lite.** The glow and shade are plain gradients (the scene's rule), the motes draw every other mote (60 of 120), and the haze is not drawn. The sparks, chips, dust, puffs, embers and spray stay.

### Criteria

#### Three glints, one shine

`req~workshop-glints~1`

The sheet SHALL carry exactly three glints, one clipped to each hammer head, each of a wide band at 0.3 opacity and a narrow band at 0.22, and all three SHALL be at the same place along the stage.

Covers:

- `feat~workshop~1`

Needs: utest

#### The shine follows the pointer

`req~workshop-glint-formula~1`

WHEN the smoothed pointer is at horizontal position x, each glint SHALL be at `1250 − 540 × x` scene units, and WHILE the motion mode is Reduced or there is no pointer it SHALL be at 1250.

Covers:

- `feat~workshop~1`

Needs: utest

#### The light is the sealed light

`req~workshop-glow-parts~1`

The `glow` layer SHALL hold the door's two shafts and floor wash, the wheel opening's shaft, the hearth glow, the three iron glows and the three strike flashes, with a drift of 6, and the `shade` layer SHALL have a drift of 0.

Covers:

- `feat~workshop~1`

Needs: utest

#### A blow flashes its head

`req~workshop-strike-flash~1`

WHEN a hammer lands a blow, its flash ellipse SHALL open to 0.9 times the blow weight and SHALL fade to nothing in 0.35 s, easing out.

Covers:

- `feat~workshop~1`

Needs: utest

#### The motes are the sheet's recipe

`req~workshop-motes~1`

The sheet's mote field SHALL be 120 motes of the shared recipe for this sheet, 90 of them starting between 120 and 1020 units across and 196 and 876 down and 30 between 0 and 1600 across and 60 and 880 down.

Covers:

- `feat~workshop~1`

Needs: utest

#### The door's beam is the light mask

`req~workshop-mote-mask~1`

The sheet's light mask SHALL be 0 above 196 units down and, below it, `min(1, 2.2 × min(x − l, r − x) ÷ ((r − l) ÷ 2)) × (1 − 0.55t)` inside the door's beam, with `t = (y − 196) ÷ 704`, `l = 120 + 440t` and `r = 392 + 668t`, and 0 outside it.

Covers:

- `feat~workshop~1`

Needs: utest

#### A blow jolts the motes

`req~workshop-mote-kick~1`

WHEN a hammer lands a blow, each mote SHALL gain a velocity of `(r − 0.5) × g` across and `(r − 0.6) × g` down, with `g = weight × 60 ÷ (1 + d ÷ 260)` and `d` its distance from the blow.

Covers:

- `feat~workshop~1`

Needs: utest

#### A blow throws the sealed amounts

`req~workshop-blow-particles~1`

WHEN a hammer lands a blow, it SHALL throw the sparks, chips, dust and floor puffs of the table above, and the sparks SHALL number `46 × S × (0.4 + 0.6 × h)`, rounded.

Covers:

- `feat~workshop~1`

Needs: utest

#### The hearth and the flume make their own weather

`req~workshop-embers-spray~1`

The hearth SHALL let off an ember every 0.16 s divided by `1 + 2.5 × blast`, and the flume SHALL throw a spray every 0.035 s that is shown only within the wheel opening, both on the `embers` canvas behind the hammers.

Covers:

- `feat~workshop~1`

Needs: utest

#### Particles take their depth and a cap

`req~workshop-particle-depth~1`

Each particle's drawn place SHALL shift against the smoothed pointer by its depth times 1.4 across and 0.7 down, SHALL shift by half the shake down, and no more than 900 particles SHALL live at once, with the motes never dropped.

Covers:

- `feat~workshop~1`

Needs: utest

#### Reduced motion makes no weather

`req~workshop-particles-reduced~1`

WHILE the motion mode is Reduced, no spark, chip, dust, puff, ember or spray SHALL be made, the motes SHALL rest at their seeded positions, and a lifted book SHALL show 26 still puffs of haze.

Covers:

- `feat~workshop~1`

Needs: itest

#### Lite keeps the sparks and drops three costs

`req~workshop-lite~1`

WHILE the quality tier is Lite, the glow and shade SHALL be plain gradients, the mote field SHALL draw every other mote, and no haze SHALL be drawn, and the sparks, chips, dust, puffs, embers and spray SHALL be drawn as in Full.

Covers:

- `feat~workshop~1`

Needs: itest

#### The light looks lit by its openings

By eye: the mill is dark away from the door and the wheel opening, the daylight falls in two shafts, the hot iron and the hearth glow warm what is near them, and one shine slides across the hammer heads as the pointer moves, in all three engines. A `vtest` fixes a still of the pointer at the left, the centre and the right of the stage once the look is sealed, taken with the pointer hook, and of a blow caught 0.1 s after the front hammer lands.

### Open questions

1. **The sealed glint's drawing.** The shared spec describes a glint as a wide band with a gradient fill and a narrow one at 30 per cent opacity; the sealed Workshop draws its two bands white at 0.3 and 0.22 with no gradient. Draft position: the shared glint takes the two bands' fills and opacities as inputs, and the Workshop gives it the sealed ones (edit listed). Undecided: nothing but the shared spec's wording.
2. **The motes' kick.** The shared mote field has no way to jolt its motes from outside, and the sealed Workshop jolts every mote at every blow. Draft position: the shared field takes a kick, a place and a strength, that adds to every mote's velocity as above (edit listed). Undecided: nothing but the shared spec's wording.

## The Wanderbuch

### Purpose

Set each shop down in its own words, as a journeyman's book does: a small book on the bench that a visitor lifts, reads one spread at a time, and sets down again.

### Scope

In: the small book on the bench, its lifting and setting down, the five spreads, what each page holds and how its copy is kept and fitted, the seals and tool symbols, the resting preview, and the book's colours. Out: the turning of a page and the certificate (Page Turn and Certificate), the haze behind the lifted book (Forge Light, Glints and Particles), and the wording of the entries, which is copy held in this sheet's folder.

### Behaviour

**The small book.** The book lies open on the bench in the `book` layer, a small book tipped back 24° from its near edge and seen with a perspective of 1500 px from the top edge of the book. It stands 580 by 318 units at (304, 424) on the stage, its type scaled to 1 unit of the stage's container width (1 cqw, 16 units at 1600 wide). It is a cover of dark card with a dashed inner line, five under-leaves on each side fanned unevenly toward the near edge and the fore-edge, a page on top with worn rounded corners, and a spine crease; the shapes of the leaves come from the seed 41. The cover casts its own shadow, a hard one and a soft one. At rest it shows the spread last read, which is the newest at the first visit. The small book does not turn pages and shows no dog-ears.

**The resting preview.** WHILE the book rests, the right page of an entry is a preview. Each word is a cursive squiggle of the length of the word it stands for, 0.36 em a letter, drawn in a smooth open wave; the row labels (Shop, Worked, Asked, Made and Tools) stay as words; each tool is one of the four face buttons X, Y, A and B of a handheld game console, drawn in a seeded order that shuffles each round of four, and the number of tools shown is the entry's real number. The page is laid out at the size of the lifted page, 16.4 by 22.7 type units, scaled to 0.72 and centred. The left page's seals are shown as they are. The title spread shows its true words.

**Lifting.** The book is lifted by a click, by Enter or Space while it is focused, or by the L key, and set down by a click outside it, by Esc, or by L. It rises from the bench toward the visitor in 760 ms on `cubic-bezier(.25, .8, .3, 1)`, passing 1.5 per cent up and 1.2 per cent larger at 0.7 of its way, and settles in 520 ms back to the bench on `cubic-bezier(.55, 0, .75, .25)`. The lifted book stands at 15.5 per cent from the left, 7 per cent from the top, 69 per cent wide and 81 per cent high of the stage, flat, seen with a perspective of 4200 px, its type scaled to 1.7 cqw (27.2 units at 1600 wide), over a veil of dark brown that fades in over 0.6 s. The mill goes on behind it, and the haze rises (Forge Light, Glints and Particles). Its cursor is the arrow; outside it the cursor shows that a click sets it down. In Reduced motion the book lifts and sets down at once.

**The five spreads.** The book holds five spreads, numbered 0 to 4: a title spread, then one entry for each of four shops, in the order worked, oldest first, numbered Entry No. 1 to 4. Entry 4 is the newest, carries two seals, and is where the resting book opens at the first visit. Left pages carry the folio numbers 2, 4, 6 and 10 and right pages 3, 5, 7 and 11; the title spread's right page is folio 1.

**The title spread.** The left page is a title in a double rule: a top line, the word Wanderbuch in small capitals, a line that says what the book is, the owner's name in a hand, and a trade line. The right page holds the folio and the folded certificate (Page Turn and Certificate).

**An entry.** An entry's left page holds its folio and its seal, large. Its right page holds a header (`Entry No.` and the folio), then rows: Shop (the employer and place), Worked (the dates and the position), Asked (what the shop asked of the maker), then Made, a numbered list of what was made, and Tools, a legend of the tools carried. Each Made line ends with the small drawn symbols of the tools it used, at the right; the Tools legend names each symbol beside it. Entry 4 has no Shop row, because its seals carry the shops' names.

| Entry | Left page                                                                                       | Special                                                                                             |
| ----- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| 1     | one seal                                                                                        | a pencilled note in the margin under the Made list                                                  |
| 2     | one seal                                                                                        | none                                                                                                |
| 3     | one seal with no arc lettering                                                                  | a dried paste band along the outer edge of its right page, and a faint ghost of ink pressed through |
| 4     | two seals, each with its dates round the foot, and a pencilled arrow between them with one word | a dried paste band along the outer edge of its left page; a tighter layout                          |

**Seals.** A seal is a double ring of dark red-brown ink in the shape of an oval stamp, with a shop's mark at its centre remade as one colour of ink, and the shop's name round the top only where the mark does not already say it. Each mark is a path traced from the shop's logo and then redrawn as one-colour ink, committed as path data; the U.S. Bank shield is a public-domain icon; the Turnberry stripes are redrawn by hand. Dates appear once on an entry, in its Worked row; the one exception is the two seals of entry 4, each of which carries the dates at that employer.

**The tool symbols.** Each tool of an entry has one hand-drawn symbol in a pen line, in a 24-unit box: PHP, SQL, MySQL, MSSQL, TypeScript, Go, C#, React, React Router, Nx, Module Federation, Azure, Docker, REST and Redmine, fifteen in all. Only tools the maker really used are listed.

**The pencil note.** The one pencilled note, on entry 1, is graphite grey in an italic hand, tilted −2.2°, with a rule down its left side, shown in the lifted book only.

**The copy.** The entries are plain data in one typed file in this sheet's folder, `src/sheets/workshop/wanderbuch.ts`: for each entry its shop, its dates, its position, what was asked, what was made (each item naming the tools it used), the tools carried, its seal or seals, and its pencil note if it has one. The pages are laid out from it by the sheet's own code, so changing a line of copy changes no code. The copy keeps to these rules, from the wording pass of 12 December: Asked is written as an order given to the maker; Made is a list of noun phrases; no line holds an aside; dates read "to date" and never "to now"; each fact stands once on a page; the book holds no quotation from an employer; and it holds no telephone number, address or other way to make contact.

**The fit.** The copy fits its page: no line is cut short with an ellipsis or a clamp. The sealed lifted pages leave this much room at the stage's 1600 by 900, in units: between the last Made line and the Tools row, 133 for entry 1, 82 for entry 2, 18 (17.7) for entry 3 and 72 for entry 4; and between the end of the Tools row and the page's lower edge, 33.6 for entries 1 and 2, 29.3 for entry 3 and 21.5 for entry 4 (whose layout is tighter). A page is 523.3 by 672.2 units. An entry that outgrows its room is made shorter, not smaller.

**Real text.** Every word on a page is a text element of the page, in IM Fell English (regular and italic) and IM Fell English SC, so that it can be selected and found in the lifted book; the seals' arcs are text on a path, in the page's markup. The marks, the symbols, the squiggles of the preview and the wax are shapes.

**The book's colours.** Every colour of the book, its cover, its leaves, its seals, its pencil, its glue and its wax is a sheet-local token `workshop/book/*` of the Workshop mode, resolved at build or read from the mode.

### Criteria

#### The book lies on the bench as sealed

`req~workshop-book-rest~1`

The small book SHALL lie in the `book` layer at 580 by 318 units at (304, 424), tipped back 24° from its near edge and seen with a perspective of 1500 px, show the spread last read, and show no dog-ear and no turn.

Covers:

- `feat~workshop~1`

Needs: vtest

#### A lifted book is read, a resting book is not

`req~workshop-book-preview~1`

WHILE the book rests, every word of an entry's right page SHALL be a squiggle of the word's length and no tool SHALL be named, and WHILE the book is lifted every word SHALL be real text.

Covers:

- `feat~workshop~1`
- `feat~explored-not-processed~1`

Needs: itest

#### The book lifts and sets down as sealed

`req~workshop-lift~1`

WHEN a visitor clicks the resting book, presses Enter or Space on it, or presses L, the book SHALL rise to the lifted place in 760 ms on `cubic-bezier(.25, .8, .3, 1)`, and WHEN they click outside it or press Esc or L, it SHALL settle back in 520 ms on `cubic-bezier(.55, 0, .75, .25)`; WHILE the motion mode is Reduced, it SHALL do both at once.

Covers:

- `feat~workshop~1`

Needs: itest

#### The lifted book stands where it should

`req~workshop-lifted-place~1`

The lifted book SHALL stand 15.5 per cent from the left of the stage and 7 per cent from the top, 69 per cent wide and 81 per cent high, flat, seen with a perspective of 4200 px, over a veil that fades in over 0.6 s.

Covers:

- `feat~workshop~1`

Needs: itest

#### There are five spreads, oldest first

`req~workshop-spreads~1`

The book SHALL hold five spreads, a title and four entries numbered 1 to 4 in the order worked, oldest first, with left folios 2, 4, 6 and 10 and right folios 3, 5, 7 and 11, and the resting book SHALL open on the newest at the first visit.

Covers:

- `feat~workshop~1`

Needs: utest

#### An entry sets down one shop in five rows

`req~workshop-entry-fields~1`

Each entry's right page SHALL hold a header, the rows Shop (except entry 4, whose seals name the shops), Worked and Asked, a numbered Made list, and a Tools legend, and each Made line SHALL end with the symbols of the tools it used.

Covers:

- `feat~workshop~1`

Needs: utest

#### Seals are one colour of ink

`req~workshop-seals~1`

Each entry's left page SHALL hold its seal or seals, large, each a double ring with the shop's mark remade as one colour of ink at its centre, with the shop's name round the top only where the mark does not say it, and entry 3's seal SHALL carry no arc lettering.

Covers:

- `feat~workshop~1`

Needs: vtest

#### Dates appear once

`req~workshop-dates-once~1`

An entry's dates SHALL appear in its Worked row and nowhere else on its pages, except on the two seals of entry 4, each of which SHALL carry the dates at its employer.

Covers:

- `feat~workshop~1`

Needs: utest

#### Tools are fifteen hand-drawn symbols

`req~workshop-tool-symbols~1`

The book SHALL draw exactly fifteen tool symbols, each a hand-drawn pen line in a 24-unit box, and SHALL list in an entry's Tools only a tool that one of its Made lines uses.

Covers:

- `feat~workshop~1`

Needs: utest

#### One pencil note, one pencilled arrow

`req~workshop-pencil~1`

The book SHALL hold one pencil note, on entry 1's page under its Made list, and one pencilled arrow with one word between entry 4's two seals, and neither SHALL show in the resting book.

Covers:

- `feat~workshop~1`

Needs: itest

#### The copy lives in one file

`req~workshop-copy-file~1`

The words of every entry SHALL be held in `src/sheets/workshop/wanderbuch.ts` as data, and WHEN a line of it changes, no other file of the sheet SHALL need to change.

Covers:

- `feat~workshop~1`

Needs: utest

#### The copy keeps its register

`req~workshop-copy-register~1`

The copy SHALL give each Asked as an order given to the maker, each Made as a noun phrase, dates as "to date" and never "to now", no quotation from an employer, and no telephone number, address or other contact detail.

Covers:

- `feat~workshop~1`

Needs: utest

#### The copy fits its page

`req~workshop-page-fit~1`

At the lifted book's size at 1600 by 900, no page's text SHALL be clipped or cut with an ellipsis, each entry's last Made line SHALL end at least 17.7 units above its Tools row, and each entry's Tools row SHALL end at least 21.5 units above the page's lower edge.

Covers:

- `feat~workshop~1`

Needs: itest

#### Pages are real text

`req~workshop-pages-text~1`

Every word on a page of the lifted book, the seal arcs included, SHALL be text in the page's markup in IM Fell English or IM Fell English SC, and SHALL be selectable.

Covers:

- `feat~workshop~1`

Needs: itest

#### The book's colours are tokens

`req~workshop-book-tokens~1`

Every colour of the book SHALL be a sheet-local token `workshop/book/*` or a colour the Workshop mode holds, and IF any is typed out in the book's source, THEN the lint check SHALL fail.

Covers:

- `feat~workshop~1`

Needs: utest

#### The book's leaves keep their shapes

`req~workshop-book-leaves~1`

The book's leaf outlines SHALL be written at build from the seed 41 and the sealed leaf rules, with five under-leaves on each side, and no script of the sheet SHALL hold the leaf generator.

Covers:

- `feat~workshop~1`

Needs: itest

#### The haze rises behind the lifted book

`req~workshop-haze~1`

WHEN the book is lifted, steam of 26 puffs SHALL burst off the quench tub, 10 puffs of smoke off the hood and 22 slow puffs across the room, one more puff SHALL come every 0.3 s while it stays lifted, and WHEN it is set down the haze SHALL clear at 2.2 times its pace; WHILE the quality tier is Lite no haze SHALL be drawn.

Covers:

- `feat~workshop~1`

Needs: itest

#### The book reads well at both sizes

By eye: the small book reads as a worn book lying open on a leather pack by the door, and the lifted book reads as the same book brought close, with the print legible and the hand in the entries clear, in all three engines. A `vtest` fixes a still of each of the five lifted spreads once the look is sealed.

### Open questions

1. **Where the copy lives.** The sheet-size rule bars a sheet from importing `src/data`. Draft position: the copy is held in the sheet's own folder (`src/sheets/workshop/wanderbuch.ts`), and the Drawing Room's résumé data keeps its own file, the two kept consistent by review, because the placement rule against duplicates concerns wording and not facts. Undecided: whether a test should compare the dates and positions of the two files, which would need an import across sheets and is not allowed.

## Page Turn and Certificate

### Purpose

Give the book its turns: a leaf that lifts off the gutter, curls and lies over, a stuck pair that comes up together, and a folded certificate that opens in three over the book.

### Scope

In: the keys and corners that turn, the leaf's motion and look, the hand-over from leaf to page, the stuck pair, the certificate packet and its unfolding, and Reduced motion. Out: the leaf renderer and its textures (`src/scene`), and the book's pages (the Wanderbuch).

### Behaviour

**Turning.** Pages turn only in the lifted book, one spread at a time, by the `]` key or the full stop for the next, the `[` key or the comma for the one before, and the two dog-ears at the foot of the pages (the left one turns back, the right one turns on). A dog-ear is the corner of the page, which folds over along a diagonal as the pointer rests on it or it takes focus, growing to 2.2 type units square in 0.38 s, with the leaf beneath showing where it was; at the first and last spread the dog-ear is absent. None of these keys is an arrow key. A click or key during a turn is kept, to at most two spreads either way, and played when it ends.

**The leaf.** The turning page is one sheet drawn on the graphics card by the scene's leaf renderer as one mesh bent along 16 hinges (4 columns to each hinge, two rows), with the two faces of the leaf as pictures of the sheet's own pages, laid out at the screen's pixel scale with their fonts. The renderer takes, for each frame, the 16 hinges' places and a shade for each face, and the sheet gives it the book's own camera: a perspective of 4200 px at the top of the book. The pictures of the next and the last spread are made 400 ms after a spread shows, when the browser is idle (and at the latest after 1.5 s), so that a turn starts at once; at most 8 pictures are kept.

**The turn's motion.** A turn takes 2300 ms. With `t` from 0 to 1 over the turn and `e` the cubic ease in and out of `t` (`4t³` below 0.5, `1 − (−2t + 2)³ ÷ 2` above), the first hinge stands at `a₀ = 180° × e^1.35`. The 15 hinges after it each add a curl, so that the fore-edge leads, curls and lies down: the curl is `(180° − a₀) × 0.82 × sin(π × m)^0.6` with `m = min(1, 1.15 t)`, eased in and out over the first and last 0.14 of `m`, shared among the hinges by weights `(k ÷ 15)^1.6`. The bound edge follows: the leaf rises `30 × sin(π × a₀ ÷ 180)` units off the page and is skewed by `1.4° × sin(π × a₀ ÷ 180)`. A soft shadow under the leaf follows the leaf itself and is `sin(π × a₀ ÷ 180)^0.8` times 0.85; each hinge's face is shaded by `0.4 s²` on its front and `0.28 s` on its back, with `s = sin` of its angle. While the leaf lies in the gutter (the first and last 16° of `a₀`) the spine's crease is drawn on the leaf, so that it does not pop in.

**The hand-over.** WHEN a turn begins, the flat leaf is drawn over the unchanged page for 6 frames, then the page beneath changes to the one revealed, and only then does the leaf start to move, because a graphics card shows a canvas a few frames after the page changes. WHEN the leaf lands, the still page is put under it, and 2 frames later it fades out over 180 ms. A turn that has not ended 2.5 seconds after its own length ends at once, with the destination spread shown.

**The stuck pair.** The turn between the third and fourth spreads lifts two leaves that are stuck together. It takes 3200 ms, curls 0.22 instead of 0.82, rises 46 units and skews 0.4° instead of 30 units and 1.4°, and its shadow is full. A second plain leaf, of paper colour, grows out from behind the first as the pair rises and slides back as it lands; its size, offset and depth go with `sin(π × a₀ ÷ 180)` eased, so that it never shows past the page while the pair lies flat. The pair is not explained.

**The certificate.** On the right page of the title spread, a folded packet lies tipped −1.6°: a pale cover with a rim line, a letterhead of the school in small capitals, a rule, a place line, and a wax seal of an irregular blob with three drips, with the school's old emblem pressed into it. It is inert in the resting book. In the lifted book it rises by 3 per cent when the pointer rests on it or it takes focus, and a click, Enter, Space or the C key opens it. It opens over the book as a letter folded in three: a sheet of 26 by 48 type units, in three panels of 16, seen with a perspective of 2600 px over a dark veil. The upper panel holds the degree, the middle one a sponsored student project, and the lower one a second. The sheet moves from the packet's place to the centre in 900 ms on `cubic-bezier(.3, .75, .3, 1)`, the upper panel unfolds from −180° to 0° after 260 ms in 700 ms, the lower from 180° to 0° after 520 ms in 700 ms, both on `cubic-bezier(.45, .05, .3, 1)`, and the veil fades in over 600 ms; the whole takes 1220 ms. A click outside the sheet, Esc or C folds it: the lower panel folds after 0 ms, the upper after 300 ms, each in 700 ms, the sheet returns after 560 ms in 800 ms on `cubic-bezier(.55, 0, .75, .25)`, and the veil fades after 500 ms in 700 ms. The packet works in the lifted book only, and while it is open no page turns.

**Reduced motion.** WHILE the motion mode is Reduced, a page turn changes the spread at once with no leaf, and the certificate opens and folds at once.

**Hidden tab and unmount.** WHILE the tab is hidden a turn stands still, and WHEN it is shown again goes on from where it stood; a turn left running past its length plus 2.5 s ends at once. WHEN the sheet is unmounted, a turn, the lifted book and the certificate are cut off, and the leaf's graphics context, its pictures, the key listeners and the timeouts are given back.

### Criteria

#### Pages turn in the lifted book only

`req~workshop-turn-lifted-only~1`

WHILE the book rests, no key or click SHALL turn a page; WHILE it is lifted, `]` or the full stop SHALL turn to the next spread, `[` or the comma to the one before, and the dog-ears SHALL do the same, and none SHALL turn past the first or last spread.

Covers:

- `feat~workshop~1`
- `feat~explored-not-processed~1`

Needs: itest

#### A turn takes its time and keeps its place

`req~workshop-turn-motion~1`

A turn SHALL take 2300 ms, the first hinge SHALL stand at `180° × e^1.35` with `e` the cubic ease of the time, and the curl SHALL be `(180° − a₀) × 0.82 × sin(π × m)^0.6` shared among the 15 hinges after it by the weights `(k ÷ 15)^1.6`.

Covers:

- `feat~workshop~1`

Needs: utest

#### The leaf is the scene's, one mesh

`req~workshop-turn-mesh~1`

The turning leaf SHALL be drawn by the scene's leaf renderer as one mesh bent along 16 hinges, with each face a picture of the sheet's own page laid out at the screen's pixel scale with its fonts embedded from the self-hosted files, and SHALL NOT be made of separate strips.

Covers:

- `feat~workshop~1`

Needs: itest

#### The leaf's shading and lift follow its angle

`req~workshop-leaf-shading~1`

The leaf SHALL rise `30 × sin(π × a₀ ÷ 180)` units, skew `1.4° × sin(π × a₀ ÷ 180)`, cast a shadow of `sin(π × a₀ ÷ 180)^0.8` times 0.85, shade each hinge's front by `0.4 s²` and its back by `0.28 s`, and draw the spine's crease while `a₀` is within 16° of flat.

Covers:

- `feat~workshop~1`

Needs: utest

#### The leaf is held before and after

`req~workshop-turn-handover~1`

WHEN a turn begins, the flat leaf SHALL be drawn over the unchanged page for 6 frames before the page beneath changes and the leaf moves; WHEN it lands, the still page SHALL be put under it and the leaf SHALL fade out over 180 ms two frames later.

Covers:

- `feat~workshop~1`

Needs: utest

#### Clicks during a turn are kept

`req~workshop-turn-queue~1`

WHEN a turn is running and a click or key asks for another, the request SHALL be kept, to at most two spreads either way, and played when the turn ends.

Covers:

- `feat~workshop~1`

Needs: utest

#### A turn that hangs is ended

`req~workshop-turn-watchdog~1`

IF a turn has not ended 2.5 seconds after its own length, THEN it SHALL end at once with the destination spread shown and the book ready for another turn.

Covers:

- `feat~workshop~1`

Needs: utest

#### The stuck pair rises together

`req~workshop-stuck-pair~1`

The turn between the third and fourth spreads SHALL take 3200 ms, curl 0.22, rise 46 units, skew 0.4° and cast a full shadow, and a second plain leaf SHALL grow from behind the first and slide back as it lands, and SHALL NOT show past the page while the pair lies flat.

Covers:

- `feat~workshop~1`

Needs: vtest

#### A refused leaf falls back to a plain change

`req~workshop-turn-fallback~1`

IF a face's picture is refused or WebGL is missing, THEN the page SHALL change at once and the book SHALL answer the next turn as normal.

Covers:

- `feat~workshop~1`

Needs: itest

#### The dog-ear folds over on hover

`req~workshop-dog-ear~1`

WHEN the pointer rests on a dog-ear or it takes focus in the lifted book, it SHALL fold over along a diagonal, growing to 2.2 type units square in 0.38 s, and it SHALL be absent on the first and last spreads.

Covers:

- `feat~workshop~1`

Needs: itest

#### The turn reads as a real leaf

By eye: the leaf lifts off the gutter, the fore-edge leads and curls, and the leaf lies over with a soft shadow and no hairline at any hinge, in Chromium, Firefox and WebKit; the stuck pair comes up heavy and together; and the page beneath is never seen to flash at lift-off or to shift on landing. A `vtest` fixes a still of the turn from the third spread back to the second at 800, 1200 and 1600 ms once the look is sealed, taken with `turnAt`.

#### The packet opens in three

`req~workshop-packet-open~1`

WHEN the packet is opened in the lifted book, the sheet of 26 by 48 type units SHALL move to the centre in 900 ms, the upper panel SHALL unfold from −180° to 0° after 260 ms in 700 ms, the lower from 180° to 0° after 520 ms in 700 ms, the veil SHALL fade in over 600 ms, and the whole SHALL take 1220 ms, seen with a perspective of 2600 px.

Covers:

- `feat~workshop~1`
- `feat~explored-not-processed~1`

Needs: utest

#### The packet folds back

`req~workshop-packet-close~1`

WHEN a visitor clicks outside the open sheet or presses Esc or C, the lower panel SHALL fold after 0 ms and the upper after 300 ms, each in 700 ms, the sheet SHALL return to the packet after 560 ms in 800 ms, and the veil SHALL fade after 500 ms in 700 ms.

Covers:

- `feat~workshop~1`

Needs: utest

#### The packet is for the lifted book

`req~workshop-packet-lifted-only~1`

WHILE the book rests, the packet SHALL answer no click or key; WHILE the packet is open, no page SHALL turn; and WHILE the motion mode is Reduced, the packet SHALL open and fold at once.

Covers:

- `feat~workshop~1`

Needs: itest

#### Reduced motion turns at once

`req~workshop-turn-reduced~1`

WHILE the motion mode is Reduced, a page turn SHALL change the spread at once with no leaf drawn.

Covers:

- `feat~workshop~1`

Needs: itest

#### A hidden tab holds a turn

`req~workshop-turn-hidden~1`

WHILE the tab is hidden, a turn in progress SHALL stand still, and WHEN it is shown again it SHALL go on from where it stood, without a jump.

Covers:

- `feat~workshop~1`

Needs: itest

#### Unmounting gives the book back

`req~workshop-unmount~1`

WHEN the sheet is unmounted with the book lifted, a turn running or the packet open, all three SHALL be cut off, and the leaf's graphics context, its pictures, the key listeners, the particle canvases and the timeouts SHALL be given back.

Covers:

- `feat~workshop~1`

Needs: itest

### Open questions

1. **The leaf renderer's extras.** The sealed book's leaf draws a second plain leaf under a stuck pair, a crease along the gutter, and a shade for each hinge, and the scene spec's leaf takes none of them. Draft position: the renderer takes for each frame the hinges' places, a shade for each face of each hinge, a gutter value from 0 to 1, and an optional second ply, all as inputs (edit listed). Undecided: nothing but the scene spec's wording.
2. **The packet's unfold on the adapter.** The unfold is four movements with delays of their own. Draft position: each is one animation through the adapter with its delay, so the sheet fetches no full timeline build. Undecided: whether the adapter's interface takes a delay, which the core spec's interface will settle.
