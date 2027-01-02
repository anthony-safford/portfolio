---
parent: docs/INTENTION.md#guild-hall
refs: [artus-court-gdansk-interior-c1860, artus-court-interior-2009, artus-court-ship-model-2010]
---

# Guild Hall

The sheet west of the centre (-1,0), at `/guild-hall`. It is the great hall of the Artus Court in Gdańsk as it stood in the early 1700s, cut in card in guild green: slender granite columns with a palm vault springing from them, two tall leaded windows with the Long Market beyond the glass, a carved portal under three leather shields, two ship models hung from the vault, and a bench's table under a knotted carpet. On the table lies the deed of the one commission, an indenture between InRow Ag and Anthony, open, with a stack of blank sheets beside it for work still to be written. A press on the deed lifts it into the quiet right. Its corner turns it over, and on its back a proof slip, sewn on with a silk ribbon, unfolds into a small working copy of the client's app. Now and then a ship fires a salute.

The sheet is the west end of the map's centre row (Guild Hall, Crossroads, Workshop). Its east edge leads to Crossroads and its west edge, by the wrap round the row, to Workshop, and its north and south edges are dead ends, all of which the shell handles.

The sheet's board features belong to epic 7, whose features are decided when the epic starts. Six are proposed here, one section each: the Guild Hall Spec (this file's promises), the Scene Port, the Hall and Its Shields, Ambient Life and the Salute, the Indented Deed, and the Proof Slip. All of them cover the Guild Hall item of the Intention.

The boundary with its neighbours:

- `src/shell` mounts and unmounts the sheet, draws the edge labels, turns the leaf, and keeps the dead-end notes. The sheet draws no label, no turn and no note, and takes no part in the lean.
- `src/scene` stacks the layers, drifts them, folds them up on arrival, runs the fixed light and the motes, and steps quality down. This sheet hands it a description and takes what it gives.
- `tools/pipeline` builds the sheet's layers, shadows and description from the art source in this folder.
- `src/shared` holds the glint, the glow and shade cards and the mote field that the sheet uses. It does not hold the ships, the flags, the shields, the seals, the deed, the proof slip or the salute smoke: this sheet draws those itself. Anth0x does not appear on this sheet.
- `src/tokens` holds the sheet's colour mode and its motion tokens.

The sheet imports `src/core`, `src/tokens`, `src/shared` and `src/scene`, and nothing from the shell or from another sheet. Its values are the sealed Guild Hall's, version 16 (`prototypes/guild-final/index.html`, artifact version 1797434556-634c); the stills and measurements below come from it.

Proof types: `utest` (a unit test, no browser), `itest` (a test in a real browser or on the built site), `vtest` (a screenshot test against a sealed still). Lines marked **by eye** are judged when the sheet is sealed and carry no id.

## The Guild Hall Spec

### Purpose

Hold the sheet's own promises in one place, and trace them to the Intention: each commission is set down as it was agreed and as it was delivered, what the client needed, what Anthony made for it, and how it serves the client now.

### Scope

In: the promises above, the sheet's contract with the shell, and the proof stills. Out: everything the other five sections specify.

### Behaviour

**The promises.** At rest the sheet shows an open deed on a table in a hall, with blank sheets stacked beside it. Lifted and read, the deed's front gives the two parties and the month, what the client needed, and the work agreed; its back gives what was delivered and how it serves the client now. There is one deed, for the one commission, InRow Ag. The sheet holds no praise of Anthony in anyone's voice, no rating, no figure of money, no link and no address. Nothing on the sheet says how the deed is lifted, turned over or unfolded: a visitor who looks around finds out.

**The contract.** The sheet module offers `mount`, `ready` and `unmount`, as the shell defines them. It reports `ready` when its layers are in the page and its four seal images have loaded, after its resting faces (not the proof slip's on-demand ones) have loaded or 3 s have passed (`src/tokens/fonts/SPEC.md`). It holds one subscription to the shared ticker of its own, which steps the ships, the flags, the seals, the smoke and the salute's timer, and gives it back on unmount. Every random choice (the seals' phases and kicks, the salute's gun, its smoke and its waits) comes from one function that the sheet is given: the site gives it `Math.random`, and a test gives it a fixed sequence.

**Proof stills.** Every `vtest` of this sheet takes its still in Reduced motion, in the Full tier, with no pointer, after `ready`, at 1600 by 900, and compares it with the sealed still of version 16 taken the same way. A pixel counts as different when any channel differs by more than 32 of 255. There are four sealed stills: at rest; with the deed lifted, front; with it turned over, back; and with the proof slip unfolded. The sealed page makes them with its `#still`, `#still&lift`, `#still&lift&back` and `#still&lift&back&unf` switches, which the port replaces with test hooks (Scene Port). The thresholds come from the sheet's own recorded parity in the Figma record (rest 0.43 per cent, lifted front 1.20, back 0.70): 0.5 per cent of pixels for the rest still and 1.5 per cent for the other three.

### Criteria

#### The sheet holds no contact control

`req~guild-no-contact~1`

The sheet SHALL hold no link, no mail address and no control that sends anything, and the only controls on the page while it is mounted SHALL be the shell's edge labels, the deed, the deed's turn-over corners, the proof slip's own controls and the pages and parts inside the slip.

Covers:

- `feat~guild-hall~1`
- `feat~explored-not-processed~1`

Needs: itest

#### No word tells how to use the deed

`req~guild-no-instructions~1`

The page SHALL show no word, caption, label or arrow that tells a visitor to lift the deed, turn it over or unfold the slip.

Covers:

- `feat~guild-hall~1`
- `feat~explored-not-processed~1`

Needs: itest

#### The sheet speaks the shell's contract

`req~guild-contract~1`

The sheet module SHALL offer `mount`, `ready` and `unmount`, and SHALL import nothing from `src/shell` or from another sheet's folder, and nothing from `src/data`.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### The sheet is ready with its art in place

`req~guild-ready~2`

WHEN the sheet is mounted, it SHALL report `ready` once its layers are in the page, its four seal images have loaded, and its resting faces have loaded or 3 s have passed, and SHALL NOT wait for the pop, for the first salute, for the lifted deed's markup, or for any image of another sheet.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### The sheet has one subscription of its own

`req~guild-one-subscription~1`

The sheet SHALL hold exactly one subscription to the shared ticker besides the scene's, SHALL step its ships, flags, seals, smoke and salute timer in it, and SHALL hold none once it is unmounted.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### Chance comes from one function

`req~guild-one-random~1`

Every random choice of the sheet SHALL come from one function given to it, and WHEN a test gives it a fixed sequence, the same salutes, smoke and seal movements SHALL result.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### The sheet at rest matches the sealed still

`req~guild-still-parity~1`

The sheet's proof still at rest SHALL differ from the sealed still of version 16 in no more than 0.5 per cent of its pixels, in Chromium, Firefox and WebKit.

Covers:

- `feat~guild-hall~1`

Needs: vtest

#### The deed's three states match the sealed stills

`req~guild-lifted-parity~1`

The sheet's proof stills with the deed lifted, with it turned over, and with the proof slip unfolded SHALL each differ from the sealed still of version 16 in no more than 1.5 per cent of their pixels, in Chromium, Firefox and WebKit.

Covers:

- `feat~guild-hall~1`

Needs: vtest

### Open questions

1. **Reference ids.** The three references in the front matter (the painting of c.1860, the photograph of the interior and the photograph of a ship model) join the catalog when the catalog is made (the open item of the shell spec). Draft position: the ids above, each with a link and a licence line; the catalog also takes the Catterick contract of 18 April 1412 (the form of the indenture) as a source, and records the choice of the three arms as inferred and not attested. Undecided: nothing but the catalog's own shape.

## Scene Port

### Purpose

Carry the sealed Guild Hall onto the real machinery without changing what it looks like: the same stack of layers, drawn from source at build, shown by the scene runtime, with the prototype's own scaffolding and its dead code left behind.

### Scope

In: the layers and their fields, the art source, colour, the code that is dropped, the test hooks that replace the prototype's switches, the shadows and the budget. Out: what the art is drawn of (the sections below), and how the pipeline and runtime work (their specs).

### Behaviour

**The layers.** The sealed Guild Hall draws fourteen layers, and the port keeps them in this order with these fields. Depth is the layer's ramp step for colour. The shadow column names the row of the sheet's card-shadow numbers that the pipeline bakes the layer's shadow from (see The shadows, below).

| Layer id   | Kind  | Depth | Amplitude | Order | Hinge | Shadow row      | Holds                                                                                             |
| ---------- | ----- | ----- | --------- | ----- | ----- | --------------- | ------------------------------------------------------------------------------------------------- |
| `far`      | far   |       | −9        | 0     | base  | none            | sky, two clouds, the Long Market's house fronts, Neptune on his fountain                          |
| `back`     | depth | 0     | 5         | 1     | base  | 1.5             | the back vault, the wall with its windows cut through, the corbels, the floor                     |
| `shields`  | depth | 1     | 6.5       | 1.3   | base  | 1               | the three leather shields over the portal                                                         |
| `shine`    | live  |       | 6.5       | 1.3   | base  | none            | the three glints                                                                                  |
| `sloop`    | depth | 0     | 8         | 1.6   | base  | the sloop's own | the small ship model, and its flags                                                               |
| `wall`     | depth | 1     | 11        | 2.2   | base  | 1               | the glazing, the portal, the bench panelling                                                      |
| `ship`     | depth | 2     | 15        | 3     | base  | 1.5             | the large ship model, and its flags                                                               |
| `hero`     | depth | 2     | 22        | 3.8   | base  | 2               | the near arcade: two granite columns and the palm vault                                           |
| `shade`    | shade |       | 0         | 0     | base  | none            | the contact shadows under the table and the two columns, and a band of shadow above the panelling |
| `table`    | depth | 3     | 30        | 4.6   | base  | 3               | the table, its legs and stretcher, the knotted carpet                                             |
| `desk`     | live  |       | 30        | 5.2   | base  | none            | the open deed, the stack of blank sheets                                                          |
| `tabletop` | depth | 3     | 30        | 5.4   | base  | 3               | the inkwell and quill, the signet, the wax impression and the stick                               |
| `glow`     | glow  |       | 8         | 5.6   | base  | none            | the light from the windows                                                                        |
| `frame`    | depth | 4     | 40        | 6.2   | top   | 4               | the dark strip across the foot                                                                    |

The large ship's depth is the step its tint takes, and the sloop keeps the sealed depth 0 with a blend of its own for its tint. The mote field and the salute smoke are drawn on the scene's fixed canvas and are not layers of this list. The sheet has no layer of kind `shade` other than the one above, and no `far` layer other than `far`.

**The art source.** The sheet's art is written in `src/sheets/guild-hall/art/` as a Scene of Layers made of Parts, as the pipeline defines them. The sealed demo's generators (the vault ribs and their crossings, the columns, the house fronts, the lattice, the portal, the shields and their arms, the panelling, the table and carpet, the props, the two ship models, the light and the shade) are rewritten as typed Parts and run at build. Every shape is drawn face-on, with no camera, as the style guide has it. Nothing of the art source reaches the browser.

**Colour.** The sheet takes its colours from its mode in the sheet tokens, as plain values resolved at build. The Guild Hall mode holds ten palette values: the sky, five depth steps, the cut, the accent, the paper and the tint. The sealed page makes the rest by mixing: 75 distinct recipes of one palette value with another, with black, with paper or with a literal colour. The port writes each recipe out as a named blend in the sheet's own tokens, as the Pumping Station's blends are, and turns the 128 literal colours that the palette does not hold into sheet-local tokens named by role (the tokens spec counts them as about 130), the deed's paper, ink and wax among them. Near-duplicates are kept as sealed and not merged. A see-through colour is one token with its alpha inside it.

**What is dropped.** The port leaves behind the prototype's own scaffolding and every piece of code the sealed sheet defines and never uses:

- the beside-the-painting view (the B key, the reference painting `artus-c1860.jpg`, the caption and its buttons), the page chrome around the stage (the keys bar with its L, T, S, B and R buttons, the long caption), the letter keys L, T, S, B, R and U, and the `#still`, `#lift`, `#lift-N`, `#back`, `#unf`, `#beside`, `#salute` and `#slow` address switches;
- the two edge labels written into the page (the shell draws them), the sealed page's own pointer listener, its own frame loop and its own resize observer (the scene and the shell own them);
- the constant `LEAF`, the variable `sealCache`, the function `step` and the constant `D` in the lift; the draw order of a second deed (`PKS`, the second-deed branches of the lift, the put-back and the flight-start function, the `pk` hover style), which cannot run while the sheet holds one deed; the `job` field of the deed record, which nothing reads;
- the unused gradient `cg` in the glow, the discarded `soffit` result in the back vault, and the empty string appended in the glow;
- the unused styles `breathe`, `flick` (with its keyframes), `carp`, `carpl`, `carpt`, `f1`, `f2`, `horn`, `tnl`, `tie`, the v13 plate's styles (`plate`, `pl-tabs`, `pl-tab`, `pl-cap`, `pl-pane`, `p0`, `p1`) and the archive note's `arch`;
- the sealed page's own canvas for the motes and the smoke (the scene's fixed canvas and particle drawer take them over), and the pointer smoothing and layer shift it does by hand (the scene does them);
- the sloop's spring (`swayB`), which is stepped every frame and which nothing ever pushes.

One sealed fault is mended and not carried: the inkwell's foot, which a typo in the sealed code kept from drawing, is drawn as the code meant (the path the Figma record already holds).

A build check lists every function, class, style and art item the sheet defines and does not use, and fails on any.

**Test hooks.** The prototype's address switches become start values, set before the page loads, that the site never sets. IF `globalThis.__guildHallTest` is set when the sheet mounts, the sheet takes its random function from the property `random` when there is one, and offers `globalThis.__guildHall` with these calls: `lift()` and `putBack()` for the deed; `turnOver()` for the sheet's corner; `unfold()` and `foldUp()` for the proof slip; `salute(gun, seconds)` fires the salute from one of its seven guns (0 to 6) and holds its smoke at that age in seconds (it works in Reduced motion, for stills); and `state`, which names `rest`, `lifted`, `back` or `open`. A `vtest` uses them to take its stills, and no other code reads them. The frame bench (`src/scene`) presses the sheet's own controls in this order, each once the one before has settled (the lift 0.8 s, the turn 0.9 s, the unfold 1.75 s): Enter on the deed, the corner, the slip's fold control, and Escape.

**The shadows.** Each layer's cast shadow is baked by the pipeline from the sheet's card-shadow numbers, which are the sealed ones. A shadow row r gives a hard shadow offset (1.5, 2.5) units with no blur at 30 per cent black, and a soft shadow offset (4 + 4r, 10 + 2r) units, blurred with a standard deviation of 7 + r, at 36 per cent black. The sheet's rows are 1, 1.5, 2, 3 and 4; row 1.5 is the sealed default for a layer whose depth gives none (the back vault and the large ship). The sloop has one shadow of its own: offset (2, 3) units, standard deviation 1.5, at 20 per cent black. The far, light and shade layers, the shine and the desk have none. The flags, the only moving parts, carry a live shadow of their own, masked to the still art (Ambient Life and the Salute).

**The budget.** The sheet's art, its shadows, its seal images and its script come within the size limit that the size gates of epic 1 hold for a sheet, measured with brotli on the built site. The lifted deed's markup and the proof slip's app are built when the deed is lifted, and are not in the sheet's first load.

### Criteria

#### The layers are the sealed ones

`req~guild-layers~1`

The sheet's description SHALL hold exactly the fourteen layers of the table above, in that order, each with its kind, depth, amplitude, order, hinge and shadow row as given.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### No generator reaches the browser

`req~guild-build-only~1`

IF any script served for the sheet contains its art source, THEN the build check SHALL fail.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### The first paint holds the art

`req~guild-page-markup~1`

The sheet's prerendered page SHALL hold a wrapper for each of the fourteen layers, in order, and the resting deed and blank sheets inside the `desk` layer, so that the hall, with the deed on its table, is on screen before any script runs.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### Mixed colours are named

`req~guild-blends-named~1`

Every colour in the sheet's built art and markup SHALL be a value that the Guild Hall mode holds as a role, a primitive, a named blend or a sheet-local token, and IF any is not, THEN the build SHALL fail and name the layer and the value.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### Dead code is not ported

`req~guild-no-dead-code~1`

IF the sheet's source defines a function, class, style or art item that nothing uses, or holds any of the scaffolding the list above names, THEN the build check SHALL fail.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### The test hooks are off by default

`req~guild-test-hooks~1`

WHEN `globalThis.__guildHallTest` is not set, the page SHALL offer no `globalThis.__guildHall`; WHEN it is set, the page SHALL offer the calls the Behaviour names; and no file of the site SHALL set it.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### The shadows keep the sealed recipes

`req~guild-shadows~1`

The sheet's shadows SHALL be the sealed ones: for a layer of shadow row r, a hard shadow of 1.5 and 2.5 units with no blur at 30 per cent black and a soft shadow of (4 + 4r) and (10 + 2r) units, blurred with a standard deviation of 7 + r, at 36 per cent black; for the sloop, one shadow of 2 and 3 units with a standard deviation of 1.5 at 20 per cent black; and none for `far`, `shine`, `shade`, `desk` and `glow`.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### The sheet comes within its budget

`req~guild-budget~1`

The sheet's art, shadows, seal images and script, with brotli, SHALL come within the size limit held for a sheet by the size gates, and the request for the lifted deed's markup and the slip's app SHALL NOT be made before the deed is first lifted.

Covers:

- `feat~guild-hall~1`

Needs: itest

### Open questions

1. **Layers that fold up and are not art.** The `shine` and `desk` layers are kind `live`, and the scene spec has live layers appear in place, while the sealed page folds both up with the rest (the glints would otherwise show before their shields have risen). Draft position: a live layer whose description gives a hinge folds up on it like the others; the scene spec takes one clause (listed with this draft). Undecided: nothing but the wording.
2. **The shadow row.** The pipeline gives the shadow recipe by depth, and this sheet names a row that is not the depth for three layers (the back vault, the large ship and the sloop). Draft position: each layer's description carries a `shadowRow` field (a number, or `none`), which is its depth unless the sheet states another; the pipeline spec takes one row and one clause (listed with this draft). Undecided: nothing but the wording.

## The Hall and Its Shields

### Purpose

Make the hall recognisable to anyone who knows the Artus Court from its signature features, and give the deed a place that belongs to it: a bench's table under the palm vault, in the weight of a hall that keeps its right side quiet.

### Scope

In: the architecture, the view through the glass, the portal, the bench panelling, the shields and their shine, the table and its props, and the fixed light and shade. Out: the ships, the flags, the smoke and everything that moves on its own (Ambient Life and the Salute), the deed (the Indented Deed).

### Behaviour

**The signature features.** All five appear. (1) Slender granite columns with the palm vault springing straight off them, the ribs crossing in a net with a gilt star where they meet. (2) Tall pointed windows of iron-framed leaded panes. (3) The carved portal with its fan of glass above. (4) Ship models hung from the vault. (5) Bench panelling the length of the wall, arcaded above, with chests under the seats. Anything else in the hall is drawn from the same sources and sits behind these.

**The vault and the columns.** The `hero` layer draws the near arcade: two granite columns, at x 96 and 1006, each with a capital of abacus, bell and necking, a long reflection on the shaft facing the window, a torus and a plinth. From each capital the palm vault springs: six ribs to each side, fanning up and out, the outer ones bending over most, meeting the ribs of the next column in pointed arches. A gilt star lies where ribs cross. A column cropped by the left edge and another by the right belong to the same arcade and lie off the stage. The `back` layer draws the far vault the same way, in paler card, with five ribs to each side from six flat wall shafts (corbels) at x −359, 96, 551, 1006, 1461 and 1916, which carry the ribs down to the panelling.

**The windows and the view.** Two pointed windows are cut right through the back wall, at x 206 to 450 and x 1112 to 1356, springing at y 330, topped at y 206, with their sills at y 592. Each is glazed in leaded panes five across, 54 units high, with iron bars, a splayed reveal on the inside and a sill. Through the glass the `far` layer shows the sky, two clouds, and across the Long Market eleven gabled house fronts of three kinds (stepped, volute and a flat-topped one with figures along a balustrade), with Neptune on his fountain standing just over the left window's sill. The far layer drifts against the pointer (amplitude −9) while the glazing stays with the wall.

**The portal.** A pilastered door frame under a cornice, centred at x 778: a door of two leaves with raised and fielded panels and ring pulls, a pilaster either side, a half-round arch above the cornice glazed in a fan of seven rounded petals round a carved hub, a small round-headed window either side, and a small gilt crown resting on the arch.

**The panelling.** Bench panelling runs the length of the wall from y 588 to the floor at y 790, with an arcaded frieze on a pitch of 62 units, the bench back, the seat, and a chest under every seat on a pitch of 104. It stops at the portal's frame, between x 612 and 944. The floor is stone slabs, lit from the windows.

**The shields.** Three leather tilting shields hang on the wall above the portal, each with a gilt rim, a strap and iron peg, its thickness showing on the shadow side, and a curve to its face: the Crown of Poland at the left (a white crowned eagle on a muted madder field), Gdańsk in the middle (a crown over two crosses on the same field), Royal Prussia at the right (a black eagle with a crown about its neck and an armoured arm with a sword, on silver). They stand at x 586, 727 and 866, in the `shields` layer, behind the sloop, which covers a little of the middle shield's top. Which three arms they carry (the city's sovereigns of the day, c.1700 to 1740) and the pennants on the ship models are the sheet's own choices and are not attested in the hall; the sheet carries no caption that says so.

**The shine.** One band of light, the same for all three shields, crosses them as the pointer moves: it slides off one shield and onto the next. It is drawn as three glints, one clipped to each shield, in the `shine` layer, and moves by the smoothed pointer's horizontal position times 420 (`src/shared`, Shine).

**The table.** A bench's table under a knotted carpet of the Lotto kind: a madder field with a gilt lattice of diamonds, a border of cartouches, a front drape that falls in soft folds, the corners lower, and a knotted fringe along the hem. It stands on three turned cup-and-cover legs, no two exactly alike, on a stretcher near the floor. On it, above the papers: a pewter inkwell with a goose quill standing in it, a brass signet on a turned handle, and beside it a fresh impression in green wax on a scrap of paper, with the stick of wax. The table lies in the `table` layer and its props in the `tabletop` layer, above the deed.

**The light and the shade.** The `glow` layer draws three soft beams slanting down from the windows (two for the left window and one for the right), the window's lattice laid on the floor in light, and a soft glow before the portal. Its drift is 8, and it follows the pointer no further than that. The `shade` layer draws the contact shadows under the table and the two columns and a band of shadow above the panelling, with a drift of 0.

**The quiet right.** The hall keeps its weight at the left and its right bay quiet: a window, a pier and plain wall, with no big flourish. The lifted deed lands in this bay.

### Criteria

#### The vault springs from the columns

`req~guild-vault~1`

The `hero` layer SHALL hold two granite columns at x 96 and 1006, and from each capital six ribs to each side, with a gilt star at every crossing of ribs from neighbouring columns; and the `back` layer SHALL hold six corbels at x −359, 96, 551, 1006, 1461 and 1916, with five ribs to each side of each.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### Two windows are cut through the wall

`req~guild-windows~1`

The `back` layer SHALL have two pointed openings at x 206 to 450 and x 1112 to 1356 (sills at y 592), the `wall` layer SHALL glaze each with panes five across and 54 units high behind iron bars, and the `far` layer SHALL be seen through them.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### The far view is the Long Market

`req~guild-far-view~1`

The `far` layer SHALL hold the sky, two clouds, eleven house fronts and one fountain with a figure, and nothing else, and SHALL have an amplitude of −9.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### The portal has its fanlight and its crown

`req~guild-portal~1`

The portal at x 778 SHALL have a door of two leaves, a pilaster either side, a half-round fanlight glazed in seven petals round a hub, a small round-headed window either side, and a small gilt crown on the arch.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### The panelling runs the wall except at the door

`req~guild-panelling~1`

The panelling SHALL run from y 588 to the floor at y 790 across the whole width of the layer except between x 612 and 944, with its arcaded frieze, its seat and a chest under every seat.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### Three shields hang over the portal

`req~guild-shields~1`

The `shields` layer SHALL hold three shields at x 586, 727 and 866 bearing, from left to right, a crowned eagle on a madder field, a crown over two crosses on a madder field, and a black eagle with a neck crown and a sword arm on silver, each with a gilt rim.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### One band of light crosses the shields

`req~guild-shine-band~1`

The `shine` layer SHALL hold exactly three glints, one clipped to each shield, of one and the same band, and SHALL offset them together by the smoothed pointer's horizontal position times 420.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### The table is dressed as sealed

`req~guild-table~1`

The `table` layer SHALL hold a table under a carpet, with a front drape in folds and a fringe, on three turned legs that differ from one another and a stretcher; and the `tabletop` layer SHALL hold an inkwell with a quill, a signet, a green wax impression bearing an A, and a stick of wax, with the inkwell standing on its foot.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### The sheet has one glow card and one shade card

`req~guild-light-cards~1`

The sheet SHALL have one glow card with a drift of 8 and one shade card with a drift of 0, in the Guild Hall mode's glow and shade colours.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### The hall reads as the Artus Court

By eye: set beside the painting and the photographs of the hall, the five signature features are all there and a visitor who knows the hall can name it; nothing is swapped in from another place. The right bay stays quiet.

### Open questions

None.

## Ambient Life and the Salute

### Purpose

Make the hall feel lived in when nobody is touching anything: two ship models swaying in the warm air with their flags streaming, clouds crossing the glass, dust turning in the beams, and now and then a salute from a ship's gun.

### Scope

In: the two ship models, their sway and flags, the clouds, the motes' recipe for this sheet, the salute and its smoke, Reduced motion, Lite, and the sheet's hidden-tab and unmount rules. Out: what a mote is (`src/shared`), the seals' swaying (the Indented Deed).

### Behaviour

**The ships.** Two models hang on cords from the vault. The large one is a three-masted ship with its bow to the right, hung before the left window at (340, 404) at 0.94 of its drawn size, with a high carved stern, gilt carving, a beakhead, and two rows of gun ports (eight below, seven above). The small one is an early-1700s sloop, one mast, a gaff mainsail on a long boom, a square topsail, a jib and a staysail out to a long bowsprit, four ports, its bow to the left, hung lower in the portal bay at (748, 252) at half its drawn size.

**The sway.** The models swing as one piece about the point where their cords meet, in the rising warm air off a stove that stands out of sight: the large ship about (340, −103.6) by 0.9° at a period of 7.4 s plus 0.18° at 3.1 s, the sloop about (746, −18) by 1.1° at 6.1 s, turning the other way because it hangs mirrored. The large ship also has a spring that a salute's recoil sets going (stiffness 1.1, damping 0.25 per second); nothing pushes the sloop's. The still picture of a model, hull, sails and rigging, with its baked shadow, swings together as one image, so its shadow can never part from it.

**The flags.** The large ship carries three pennants (at the main, fore and mizzen mastheads, 96, 78 and 62 units long), the city's ensign at the stern (46 by 32) and a jack at the bowsprit (18 by 13); the sloop carries a pennant (92 long) and an ensign (40 by 28). Every one streams to the left, with a wave that runs along it, and carries the city's two crosses and crown on the ensigns. They are redrawn every frame on a thin sheet of their own that swings with the model, and carry a live shadow of the sealed recipe, masked to the clear area of the still art: a hard shadow of 1.5 and 2.5 units with no blur at 30 per cent, and a soft one of 4 and 8 units, standard deviation 3, at 22 per cent.

**The clouds.** The two clouds in the far layer drift across 32 units, from −14 to 18, and back, over 60 s each way.

**The motes.** The field has the recipe of the shared motes table for this sheet: 190 motes in pale green-grey and pale green-white, of radius 0.83 to 3.3 and alpha 0.04 to 0.85. They start in three groups: 110 in the left window's beam, at a height t between 200 and 890 (across from 260 + 350 × t, spread by up to 240 + 300 × t); 30 across the whole width, between y 60 and 880; and 50 in the right window's beam, between y 260 and 880 (across from 1130 + 390 × t, spread by up to 220 + 150 × t). The sheet's light mask is the two beams. The left beam is the quadrilateral (220, 262), (440, 232), (980, 900), (610, 900) and the right (1126, 262), (1346, 232), (1886, 900), (1516, 900), and the mask is the larger of the left beam's value and 0.8 times the right's. A beam's value is 0 above y 180 and outside the beam's sides; elsewhere, with t = (y − 180) ÷ 720, it is the smaller of 1 and 2.2 times the distance from the nearer side over half the beam's width at that height, times (1 − t ÷ 2). A mote in the light is the paler colour.

**The salute.** The first salute comes 9 s after the sheet is ready, and then every 60 to 100 s. A gun on the large ship's side is fired, one of seven, the first seven of the lower row of ports (x = 302 + 26 × k + 4 on the model, k from 0 to 6, at y 432). A flash of warm light 26 units across, bright at its centre and gone in 0.22 s, and 26 puffs of pale smoke rise from the gun: each puff starts 2 to 6 units across, grows by 10 to 24 units a second, lives 4 to 7.5 s, begins at an alpha of 0.22 to 0.38, and fades with the square of its remaining life, drifting off to the left and up in the warm air. The ship recoils (its spring is pushed by 1.4), the seals on their tags are shaken a little, and motes within 300 units of the gun are pushed to the right, the nearer the harder. The smoke shifts against the pointer by the ship layer's amplitude of 15, times 1.4, times 0.7. The salute is kept by decision. The flash and smoke are soft radial puffs, drawn through the scene's particle drawer.

**Reduced motion.** WHILE the motion mode is Reduced, every registered loop is paused at the pose of the sealed still: the models hang straight, the flags stand at their first pose, the clouds rest at their first position, the seals hang still, and the motes rest at their seeded positions. No salute fires. The glints rest, and every layer rests at the centre.

**Lite.** The glow and the shade are plain gradients (the scene's rule), the motes draw every other mote (95), and the salute's flash and smoke are not drawn, since the scene draws no haze in Lite; the ship still recoils. Nothing else changes.

**Hidden tab and unmount.** The sheet's own motion measures time by the shared ticker's time passed, which is never more than 100 ms, so a hidden tab holds it, and the salute's timer does not run down meanwhile. WHEN the sheet is unmounted, every loop, the smoke, the flags and the timers are removed.

### Criteria

#### Two ship models hang before the windows

`req~guild-ships~1`

The `ship` layer SHALL hold a three-masted ship with its bow to the right at (340, 404), and the `sloop` layer a one-masted sloop with its bow to the left at (748, 252), each with its flags.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### The models sway on their pivots

`req~guild-sway~1`

Each model SHALL swing as one image about its pivot, the large ship about (340, −103.6) and the sloop about (746, −18), the large ship by 0.9° at 7.4 s plus 0.18° at 3.1 s and the sloop, turning the other way, by 1.1° at 6.1 s, and the shadow SHALL swing with the model.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### The flags stream to the left

`req~guild-flags~1`

The large ship SHALL carry three pennants of 96, 78 and 62 units, an ensign of 46 by 32 and a jack of 18 by 13, and the sloop a pennant of 92 and an ensign of 40 by 28, every one streaming to the left and redrawn in every frame while the motion mode is Normal.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### The flags carry the sealed live shadow

`req~guild-flag-shadow~1`

The flags' sheet on each model SHALL carry a hard shadow of 1.5 and 2.5 units with no blur at 30 per cent and a soft one of 4 and 8 units, standard deviation 3, at 22 per cent, masked to the still art, and no other layer's art or wrapper SHALL carry a filter.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### The clouds drift

`req~guild-clouds~1`

The two clouds SHALL drift from −14 to 18 units across and back, over 60 s each way.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### The motes are the sheet's recipe

`req~guild-motes~1`

The sheet's mote field SHALL be 190 motes of radius 0.83 to 3.3 and alpha 0.04 to 0.85, started 110, 30 and 50 in the three areas the Behaviour gives, with the two beams as its light mask.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### The beams are the light mask

`req~guild-light-mask~1`

The light mask SHALL be 0 above y 180 and outside both beams, and WHERE a point lies in the left beam it SHALL be the beam's value as the Behaviour gives it, and WHERE it lies in the right beam, 0.8 times that value, taking the larger.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### The first salute and the next

`req~guild-salute-timing~1`

The first salute SHALL come 9 s after the sheet is ready, and each later one 60 to 100 s after the one before, measured in the shared ticker's time passed.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### A salute is a flash, smoke and a recoil

`req~guild-salute~1`

WHEN a salute fires, it SHALL come from one of seven guns at x = 302 + 26 × k + 4 (k from 0 to 6) at y 432 on the large ship, as a flash of 0.22 s and 26 puffs of smoke of the sizes, lives and alphas the Behaviour gives, and the ship SHALL recoil, the seals SHALL be shaken and the motes within 300 units SHALL be pushed.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### The smoke is drawn as soft puffs

`req~guild-smoke-drawing~1`

The flash and the smoke SHALL be drawn through the scene's particle drawer as soft radial puffs, and WHILE the quality tier is Lite they SHALL NOT be drawn, while the ship still recoils.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### Reduced motion brings no salute

`req~guild-salute-reduced~1`

WHILE the motion mode is Reduced, no salute SHALL fire and no smoke SHALL be shown.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### Every loop is registered

`req~guild-loops-registered~1`

Every repeating motion of the sheet (the ships' sway, the flags, the seals' sway and the clouds) SHALL be registered with the scene runtime as an ambient loop, and WHILE the motion mode is Reduced none of them SHALL be running.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### The sheet rests in Reduced

`req~guild-reduced-rest~1`

WHILE the motion mode is Reduced, the models SHALL hang straight, the flags SHALL stand at their first pose, the clouds SHALL rest at their first position, the motes SHALL rest at their seeded positions, and the proof still SHALL be the sheet's rest pose.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### A hidden tab holds the sheet

`req~guild-hidden-tab~1`

WHILE the tab is hidden, the sway, the flags, the seals and the salute's timer SHALL stand still, and WHEN it is shown again they SHALL go on from where they stood, without a jump.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### Unmounting removes everything the sheet took

`req~guild-unmount~1`

WHEN the sheet is unmounted, its ticker subscription, loops, smoke, flags, timers, listeners and the lifted deed with its veil SHALL be removed.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### The ships sway and the smoke drifts

By eye: the two models swing slowly and out of step, the flags stream and ripple in the warm air, the dust turns in the beams, and a salute reads as a small gun fired from a model, with smoke that thins and drifts off, in all three engines. A `vtest` fixes a still of the salute at 0.10, 0.52 and 1.63 s once the look is sealed, taken with `salute`.

### Open questions

1. **The flags' shadow.** The flags are small moving parts with a live shadow, as pipeline open question 1 describes. Draft position: as there, the sealed live shadow above, masked to the clear area of the still art (the sealed page draws it unmasked). Undecided: whether the mask shows at a flag's root, which is judged by eye when the ships are ported.

## The Indented Deed

### Purpose

Set the commission down as it was agreed and as it was delivered, on a paper a visitor can pick up: the deed of the one commission, lifted from a bench's table, read, and turned over.

### Scope

In: the deed on the table, the blank sheets, the lift and the put-back, its front and back, its folded form, its seals, its ribbon, its corner and its turn, the copy and how it is held and fitted. Out: the proof slip on its back (the Proof Slip), and the table it lies on (the Hall and Its Shields).

### Behaviour

**On the table.** One deed lies open on the carpet and hangs a little over the table's front edge, with the two seals hanging at its foot. It is 170 units wide and 178 tall, with 89.5 more hanging over the edge, laid at (338, 7) in the plane of the table, which is turned back by 40°. A stack of four blank sheets lies beside it, each a little turned (by −3°, 2°, −1° and 4°), blank, and not a control. The deed is the one control on the table: it takes a press, or Enter or Space when focused, and shows a zoom-in cursor and no word.

**The lift.** WHEN the deed is pressed, it rises from the table and flies into the quiet right, to stand open at 450 by 708 units at (1046, 40), in 780 ms on the curve `cubic-bezier(.25, .8, .3, 1)`, passing a little high and large (up 1 per cent, at 1.01 times) at 70 per cent of the way. As it goes, a veil darkens the hall from the left (from 42 per cent to 5 per cent of near-black green across the stage, fading in over 0.7 s), and a soft shadow of the sheet fades in over 0.5 s behind it. The deed has left the table while it is lifted, and the blank sheets stay. Presses are ignored until 800 ms have passed.

**The put-back.** WHEN Escape is pressed, or the veil is pressed, the deed returns to the table in 560 ms on the curve `cubic-bezier(.55, 0, .75, .25)`. A press on the sheet itself does nothing. WHEN the deed has been turned over, it first turns back, 800 ms, and then returns.

**The folded form.** The lifted sheet is three panels of 236 units, folded in thirds along creases at 236 and 472 of its 708. It stands in perspective (2600 units, seen from the middle of its width and 40 per cent down). Its top edge is cut in a wave of nine crests. The panels read as one sheet, with a soft shade along each edge, and a lit edge on the left.

**The front.** From the top: the header `CHIROGRAPHUM`, in small capitals at 34 units, widely spaced (0.32 em); three stitches of ribbon beside it (the Proof Slip); the title `This Indenture` in small capitals at 40; the parties and the month; then, in the middle panel, the client's need and the start of the work agreed, with the work in numbered items; then, in the lower panel, the rest of the work, the line `Witness our hands and seals.` and two signatures, the client's and Anthony's, each in italic at 26 over a rule; and at the foot a strip of 40 units with two tie marks, where the sheet folds over. The need and the work carry a small-capitals label each. The two seals hang at the foot from tags.

**The back.** In the bottom panel, two blocks of italic text under small-capitals labels: what was delivered, with its month, and how it serves the client now. In the middle panel, the docket, turned upside down: the word `Counterpart`, the span of months, the client's name large, a rule and a one-line account of the job. The top panel carries the proof slip. The sheet's back is a shade darker than its front.

**The seals.** Two seals in green wax hang from the foot on strips cut from the sheet's own parchment, each 18 units wide and 166 long with a swallow-tail cut, at 27 and 73 per cent of the sheet's width. The client's seal is the IR mark of InRow Ag (the letters I and R cut into five rows, the middle row offset) under a star between two wheat ears; Anthony's is an A in a laurel. The back of each seal is plain wax with a faint thumbprint. The wax is a height map lit with soft light from the upper left (azimuth 228°, elevation 48°): a pooled spill with a drip, a domed body, a raised rim, a sunk round face with a beaded border and an engraved ring. The front faces are softened to 54 per cent of the relief so that they sit in the cut-paper scene; the backs are as first made. Each seal is baked at build into an image with alpha; nothing is lit in the browser.

**The seals sway.** Each tag is a pendulum on a spring (stiffness 22, damping 0.9), turned by six times its angle and by a small ambient sway (1.4° at a period of 4.8 s and 0.9° at 13.4 s). A lift shakes the seals (a push of 1.2), a turn shakes them (1.1, and 0.5 a little later), and an unfold nudges them (0.5, and 0.3 when done). Four pendulums serve the four tags, two on the table and two on the lifted sheet.

**The ribbon.** A silk ribbon, rose with a pale woven edge, small pearl figures down its middle and a thread of light along its top, seven units wide, is threaded through eight short slits along the head of the sheet in a running stitch: four stitches show on the back, between slits 0 and 1, 2 and 3, 4 and 5, 6 and 7, and three on the front, between 1 and 2, 3 and 4, 5 and 6, with a curved, swallow-tailed end from the first and last slits. The slits are hand-spaced and the stitches have a little slack.

**The corner and the turn.** A corner of the sheet is turned down at the foot, at the right on the front and at the left on the back, 19 units across at rest. WHEN the pointer is over it or it has focus, the corner opens to 50 units over 0.35 s, and the hall shows through the cut. A press on it turns the sheet over about its vertical middle in 0.9 s on the curve `cubic-bezier(.45, .05, .3, 1)`, and a press on the same corner of the back turns it back. The corner's hit area is 58 by 58 units, outside the cut face, so it never runs from the pointer. It bears no word.

**The copy.** The deed's wording is public site copy held in one file, `src/sheets/guild-hall/commissions.ts`, as a list of records, one for each commission; the sheet draws the newest. A record holds: the client's name, the span of months for the docket, the month the deed is made, the need, the work (a list of items), the delivery with its month, and how it serves the client now. It has no field for a quotation, a rating or a figure of money. The words named in this section as fixed (`CHIROGRAPHUM`, `This Indenture`, `Witness our hands and seals.` and `Counterpart`) belong to the design and not to the record. The sheet explains none of its own historical forms.

**How the copy is fitted.** The text is page markup set in the Guild Hall's text styles: the body in IM Fell English italic at 18.4 units (line height 1.36), the labels in IM Fell English SC at 17.6, the witness line at 16.5, the signatures at 26 and the title at 40. Each block has its place: the title and the parties in the top panel; the need and the first of the work in the middle panel, from y 252 to 460; the rest of the work, the witness line and the signatures in the lower panel, from y 484 to 46 units above the foot; the endorsement on the back from y 494. No line crosses a crease. A test measures every block with the real fonts, at the stage's size.

**What stays out.** The copy holds the client's name and Anthony's. It holds no staff name, no rate, no funding or investor detail, no repository or review detail, no unreleased feature, no mention of unpaid follow-on work, no quotation, no rating, no adjective about Anthony, and no claim of who uses the work: it says what exists.

**Reduced motion.** WHILE the motion mode is Reduced, the lift, the put-back and the turn-over each take place at once: the deed is at its place the moment it is pressed, with no flight, no turn and no shaking of the seals, and the veil comes at once. The corner still opens, a change in place.

**Not remembered.** WHEN the deed is put back, whatever was done to it is forgotten: it is at the front, and its slip is folded. A new visit, and a return to the sheet, begin at rest.

### Criteria

#### One deed and four blank sheets lie on the table

`req~guild-table-deed~1`

The `desk` layer SHALL hold one open deed and a stack of four blank sheets turned by −3°, 2°, −1° and 4°, and the blank sheets SHALL take no pointer or keyboard input.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### The deed lifts on a press

`req~guild-lift~1`

WHEN the deed is pressed, or Enter or Space is pressed on it, it SHALL fly to 450 by 708 units at (1046, 40) in 780 ms, the veil and the sheet's shadow SHALL fade in, the deed SHALL be gone from the table, and presses SHALL be ignored until 800 ms have passed.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### The deed goes back

`req~guild-put-back~1`

WHEN Escape is pressed or the veil is pressed while the deed is lifted, the deed SHALL return to the table in 560 ms, first turning back for 800 ms if it is turned over, and a press on the sheet itself SHALL NOT return it.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### The veil lies below the shell's labels

`req~guild-veil~1`

The veil SHALL lie above the sheet's layers and below the shell's edge labels, and WHILE the deed is lifted a press on an edge label SHALL turn to the next sheet as at any other time.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### The deed is folded in thirds

`req~guild-thirds~1`

The lifted sheet SHALL be 450 by 708 units in three panels of 236 units with creases at 236 and 472, with its top edge cut in a wave of nine crests.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### The front has its parts

`req~guild-front~1`

The front SHALL show, from the top, the header `CHIROGRAPHUM`, the title `This Indenture`, the parties and the month, the need, the work in numbered items, the line `Witness our hands and seals.`, two signatures, the foot strip with two tie marks, and the ribbon's stitches.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### The back has its parts

`req~guild-back~1`

The back SHALL show, in the bottom panel, what was delivered with its month and how it serves the client now, and in the middle panel, turned upside down, the docket with the word `Counterpart`, the span of months, the client's name, a rule and a one-line account of the job.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### The copy lives in one file

`req~guild-copy-file~1`

The deed's wording SHALL be held in `src/sheets/guild-hall/commissions.ts` as a list of records, each with the client's name, the docket's span of months, the month made, the need, the work items, the delivery with its month and how it serves the client now, and no field for a quotation, a rating, a figure of money or a note on the deed's own form.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### The copy fits its panels

`req~guild-copy-fit~1`

WHEN the sheet is measured with its fonts at the stage's size, no line of the deed SHALL cross a crease at 236 or 472, and no block SHALL pass its place: the need and the first of the work from y 252 to 460, the rest of the work, the witness line and the signatures from y 484 to 46 units above the foot, and the endorsement on the back from y 494; and IF any does, THEN the test SHALL fail.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### The seals are baked images

`req~guild-seals-baked~1`

Each of the four seal faces (the client's front and back, Anthony's front and back) SHALL be an image baked at build, and IF the page applies a lighting or other filter to any seal at run time, THEN the build check SHALL fail.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### The seals bear their devices

`req~guild-seal-devices~1`

The client's seal front SHALL bear the IR mark under a star between two wheat ears, Anthony's front an A in a laurel, and each back SHALL be plain wax; and the fronts SHALL be drawn at 54 per cent of the relief of the backs.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### The seals swing on their tags

`req~guild-seals-sway~1`

Each tag SHALL hang from the foot at 27 or 73 per cent of the sheet's width and SHALL swing as a pendulum with a stiffness of 22 and a damping of 0.9, turned by six times its angle plus the ambient sway of 1.4° at 4.8 s and 0.9° at 13.4 s, and a lift, a turn, an unfold and a salute SHALL each shake it.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### The ribbon is stitched through eight slits

`req~guild-ribbon~1`

The ribbon SHALL be seven units wide and run through eight slits in a running stitch, with four stitches on the back and three on the front, and a curved, swallow-tailed end from the first and the last slit on the front.

Covers:

- `feat~guild-hall~1`

Needs: utest

#### A corner turns the deed over

`req~guild-turn-over~1`

WHEN the corner at the foot of the sheet is pressed, the sheet SHALL turn over about its vertical middle in 0.9 s, the corner SHALL be 19 units at rest and 50 while hovered or focused, its hit area SHALL be 58 by 58 units outside the cut face, and it SHALL bear no word.

Covers:

- `feat~guild-hall~1`
- `feat~explored-not-processed~1`

Needs: itest

#### Reduced motion brings the deed at once

`req~guild-deed-reduced~1`

WHILE the motion mode is Reduced, the lift, the put-back and the turn-over SHALL each be complete the moment they are asked for, with no flight, no turn and no movement of the seals.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### The deed is not remembered

`req~guild-not-remembered~1`

WHEN the deed is put back, it SHALL be at its front with its slip folded, and the sheet SHALL write nothing to the cookies, local storage, session storage or any database.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### The deed explains nothing of itself

By eye: no sentence on the sheet explains the deed's cut edge, its header, its upside-down docket or its two copies; they are left for a visitor to notice.

#### The deed reads as paper

By eye: the lift, the turn and the corner read as a real sheet of paper being handled, with no jump, no pop and nothing floating, in all three engines. A `vtest` fixes the four stills of the sealed page once the look is sealed.

### Open questions

1. **The deed's shadows.** The sealed deed's shadows (under the deed on the table and behind the lifted sheet) are blurred elements. Draft position: each is drawn once as a baked soft image beneath the deed, as the layers' shadows are, so that nothing blurs while the deed moves. Undecided: whether the result matches the sealed look by eye on the turn.
2. **The seals' renderer.** The seal faces are lit with the browser's own lighting filter on the sealed page. Draft position: the build bakes them with the same recipe in the pipeline's renderer and checks the result against the sealed images. Undecided: whether that renderer draws the lighting like the browser; if it does not, they are baked once in a headless browser at build.
3. **A turn begun with the deed lifted.** The leaf's faces are snapshots of the sheet's markup, and the lifted deed stands in 3D. Draft position: the snapshot shows the sheet as it stands, the lifted deed included. Undecided: whether all three engines flatten the 3D correctly, which the leaf's own `vtest` shows when the sheet is ported.
4. **More than one commission.** The copy file is a list, and the sheet draws the newest record. Draft position: that holds until a second commission exists. Undecided: where an earlier deed lies then.

## The Proof Slip

### Purpose

Show, on the back of the deed, that the work was made: a slip sewn to the paper that unfolds into a small working copy of the client's app, with its own demonstration data.

### Scope

In: the slip folded and unfolded, its cue, its four pages and what each does. Out: the ribbon's stitches (the Indented Deed), and the client's real app, of which the slip holds only what the sheet may show.

### Behaviour

**The slip folded.** On the top panel of the deed's back lies a slip of cream paper, 354 units wide, at (48, 30), folded to 178 units tall, with the ribbon's four stitches over its head. Under its foot three paper edges peek out, one beneath another and each a little narrower. WHEN the pointer is over the slip's foot or the foot has focus, the three edges lift apart with a small spring; and WHEN the deed has been turned over, they give a small nudge. There is no word and no arrow.

**The unfold.** WHEN the foot or the edges are pressed, the slip unfolds: it lifts off at its sewn head and four hinged leaves of 178, 141, 141 and 140 units swing out one from under another, each overlapping the last, with unequal timing, a small rebound as each lands on the one below and a little flex of the paper, in 1750 ms, until the slip lies flat, 354 by 600 units. Light creases lie at 178, 319 and 460 units. A press on the lip at its foot folds it up again over the same time, in reverse. WHEN the deed is turned back or put back, the slip folds up at once. While it opens or closes, presses on it are ignored.

**The pages.** The open slip holds a small copy of InRow Ag's app, in the client's own colours and type (Archivo and Source Sans 3): a bar with the IR mark and `InRow Ag`, and four pages named `Fields`, `Smart Plots`, `Help` and `Design system`, the last set apart in gold. A footer begins `© 2026 InRow Ag`. The data is demonstration data, and the pages send nothing.

**Fields.** A map of two demonstration fields on a ground with a road, with three layers to choose, `Soil zones`, `N rate` and `Trial plots`, and a line under the map that changes with the layer. Two cards, one for each field, show the field's size and the state of its four tools in small pills; a press on a card brings that field's outline forward on the map. Below, an "up next" list of two lines, each with a button that goes to the Help page.

**Smart Plots.** The second field on its own, with a table of its three soil zones and an empty state. A button generates the plots (three small strips pop onto the map, one for each zone), the same button then reads as the step that saves them, and once saved the page shows the plots saved, the field's card on the Fields page changes its pills to match, and a second button starts over.

**Help.** A heading, a short paragraph and six questions, each opening to its answer, one open at a time, the third open at first.

**Design system.** Thirteen swatches in three scales (five of the client's field green, four of its grain gold and four of its soil), and a sample button. A press on a swatch recolours the button, with the swatch's name and value under it and a hint on whether the text on it is light or dark. Below, the components: three buttons (one disabled), a text field with a placeholder and a limit of 18 characters, and two two-way toggles (acres or hectares, and two rate units).

**Built when lifted.** The slip's markup and its app are made when the deed is lifted, afresh each time, and are not in the sheet's first load.

**Reduced motion.** WHILE the motion mode is Reduced, the slip opens and closes at once, with no leaves swung and no nudge of the edges. The pages and their parts work as in Normal.

### Criteria

#### The slip lies folded on the back

`req~guild-slip-folded~1`

On the top panel of the deed's back the slip SHALL be 354 units wide at (48, 30) and 178 tall, with three paper edges under its foot and the ribbon's four stitches over its head, and SHALL bear no word and no arrow.

Covers:

- `feat~guild-hall~1`
- `feat~explored-not-processed~1`

Needs: utest

#### The edges answer the pointer

`req~guild-slip-cue~1`

WHILE the pointer is over the slip's foot or the foot has focus, the three paper edges SHALL lift apart, and WHEN the deed has been turned over they SHALL give a small nudge.

Covers:

- `feat~guild-hall~1`
- `feat~explored-not-processed~1`

Needs: itest

#### The slip unfolds in four leaves

`req~guild-slip-unfold~1`

WHEN the foot is pressed, the slip SHALL unfold in 1750 ms on four leaves of 178, 141, 141 and 140 units, and SHALL end flat at 354 by 600 units with creases at 178, 319 and 460.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### The slip folds up again

`req~guild-slip-fold~1`

WHEN the lip of the open slip is pressed, the slip SHALL fold up in 1750 ms, and WHEN the deed is turned back or put back it SHALL fold up at once; and WHILE it opens or closes presses on it SHALL be ignored.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### The slip has four pages

`req~guild-slip-pages~1`

The open slip SHALL hold the pages `Fields`, `Smart Plots`, `Help` and `Design system`, one shown at a time, chosen from the bar, and a footer that begins `© 2026 InRow Ag`.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### The Fields page shows two fields

`req~guild-slip-fields~1`

The Fields page SHALL show a map of two fields with the layers `Soil zones`, `N rate` and `Trial plots`, one shown at a time with its own line of note, and two cards whose press SHALL bring that field's outline forward.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### Smart plots can be made and saved

`req~guild-slip-plots~1`

On the Smart Plots page the generating button SHALL place three plots, one for each soil zone, then read as the step that saves them, then show the plots saved; and WHEN they are saved, the field's card on the Fields page SHALL show its plots as saved, and a second button SHALL start over.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### The Help page opens one answer at a time

`req~guild-slip-help~1`

The Help page SHALL hold six questions, each opening to its answer, with one open at a time and the third open at first.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### A swatch recolours the sample

`req~guild-slip-tokens~1`

The Design system page SHALL hold thirteen swatches (five, four and four) and a sample button, and WHEN a swatch is pressed, the button SHALL take its colour, with the swatch's name and value shown and a hint of whether the text on it is light or dark.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### The components work

`req~guild-slip-components~1`

The Design system page SHALL show three buttons, one disabled, a text field with a placeholder that takes 18 characters at most, and two two-way toggles, each of which SHALL switch when pressed.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### The slip sends nothing and keeps nothing

`req~guild-slip-sends-nothing~1`

WHILE the slip is used, the page SHALL make no network request, and WHEN the deed is put back, the slip's state SHALL be forgotten.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### The slip is not in the first load

`req~guild-slip-lazy~1`

The slip's markup and its app SHALL be made when the deed is lifted, and not before the first lift.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### Reduced motion opens the slip at once

`req~guild-slip-reduced~1`

WHILE the motion mode is Reduced, the slip SHALL open and close at once, with no leaf swung and no nudge of the edges, and its pages and parts SHALL work as in Normal.

Covers:

- `feat~guild-hall~1`

Needs: itest

#### The slip's app belongs to the client

By eye: the slip reads as the client's own app in miniature, in its own colours and type, set on cream paper; its fold reads as paper opening, smooth and a little loose, with nothing stiff, in all three engines. A `vtest` fixes a still of each page once the look is sealed.

### Open questions

None.
