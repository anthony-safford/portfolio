# Glossary

The words this repo uses on purpose, each with one meaning. The specs and the code use these words and no others for these things. Where a spec defines a term in full, the entry names it. Entries run in alphabetical order.

## The map and the visitor's journey

**Arrive.** To go to a sheet with no turn: the sheet showing stays until the destination is ready, and the visitor then rests on it. A link or the browser's Back arrives; it never turns through the sheets between. (`src/core`)

**Dead end.** An edge with no sheet beyond it: north of the Exhibition, south of the Pumping Station, and both north and south of the Workshop and the Guild Hall. It cannot be leaned toward. A press on it is refused with a note. (`src/core`, `src/shell`)

**Edge.** One of a sheet's four sides (north, east, south, west). Each edge has exactly one outcome: a turn to a neighbour, a spin, or a dead end. The visitor's only way anywhere is through an edge. (`src/core`)

**Edge label.** The parenthesised word the shell draws at an edge, such as `(WORK)`, saying what lies beyond it. Sheets draw no labels of their own. (`src/shell`)

**Lean.** The visitor hovering or dragging toward an edge. A lean has an edge and a progress from 0 to 1, lifts the sheet's corner, and lets that road's colour seep into the Crossroads. Releasing a lean ends it with no move unless it passed halfway on a touch drag. (`src/core`, `src/shell`)

**Leaf.** The page-turn picture the shell draws between two sheets while a turn plays. (`src/shell`, `src/scene`)

**Map.** The six sheets and their places on a grid. The Crossroads is at (0,0), the Workshop east, the Guild Hall west, the Exhibition north, the Drawing Room south and the Pumping Station two turns south. The map is plain data. (`src/core`)

**Navigator.** The small state machine that is fed events and reports its state: resting, leaning, turning, refusing or arriving. It never measures time. (`src/core`)

**Refusal.** The failed attempt at a dead end. It carries a count of tries on that edge of that sheet, which starts again whenever the visitor has left the sheet and come back. The shell escalates its notes with the count. (`src/core`, `src/shell`)

**Sheet.** One page of the portfolio: a self-contained cut-paper scene with its own folder, colours and copy. There are six. The word replaces the earlier "tile" and "section". (`docs/INTENTION.md`)

**Spin.** The outcome of an east or west edge when a sheet is alone in its row: the sheet turns all the way round and lands on itself. (`src/core`)

**Stage.** The 16:9 area in which one sheet is drawn, with its overscan. Everything the visitor sees of a sheet lies inside it. (`src/shell`, `src/scene`)

**Surround.** The washed-out old-map picture around the stage. (`src/shell`)

**Turn.** A move from one sheet to the next, played as a page turning. While a turn, a spin, a refusal or an arrival is under way, input is locked. (`src/core`, `src/shell`)

## The shell, the scene and the sheets

**Ambient loop.** A repeating motion of a sheet's art (a sway, a drift, a breath of light) registered with the scene runtime, so that Reduced motion can pause all of them together. (`src/scene`)

**Contract.** What a sheet module offers the shell: `mount`, `ready` and `unmount`, which every sheet has, and `lean`, presses on its claimed edges and the words for their labels, which it may leave out. Its types are in `src/core`, and the shell knows sheets only through it. (`src/core`, `src/shell`)

**Full and Lite.** The two quality tiers. Full draws everything. Lite draws the same scene with three costs removed: plain gradients in place of blends, every other mote, and no particle haze. The runtime steps down to Lite when a sheet's frames run slow, and never steps back up. (`src/scene`)

**Mount, ready, unmount.** A sheet is mounted into an element the shell gives it, reports `ready` once its art is in place, and is unmounted when no longer needed, giving back everything it took. (`src/shell`)

**Pop.** The arrival effect: a sheet's layers fold up one after another from their hinges. (`src/scene`)

**Reduced motion.** The motion mode that follows the visitor's system setting. It removes travel and lift, and keeps colour and opacity changes that nothing travels through, such as the seep. (`src/core`, `src/shell`)

**Registry.** The file that holds each sheet's lazy import. The page's startup script passes it to the shell. (`src/sheets`)

**Runtime.** Short for the scene runtime: the code in `src/scene` that stacks a sheet's layers, drifts them with the pointer, pops them up on arrival, runs the fixed light and the motes, and steps quality down. (`src/scene`)

**Shell.** The persistent frame that holds one sheet at a time and moves the visitor between sheets: input, the turn, dead-end notes, edge labels, the address bar and the screen's shape. (`src/shell`)

**Ticker.** The one shared frame loop that drives every per-frame update on the site. It gives each subscriber the time passed since the last frame, never more than 100 ms, so a hidden tab holds everything and resumes where it stood. (`src/core`)

## Scenes and art

**Amplitude.** How far a layer drifts with the pointer, in scene units. Deeper layers have larger amplitudes. (`src/scene`)

**Anth0x.** The site's robot mascot, He appears on three sheets only (the Crossroads in his own ink-and-paper drawing, the Exhibition and the Pumping Station from the shared drawing); a further appearance is a change to the shared spec first. (`src/shared`)

**Baked.** Made at build and shipped as a finished file. Shadows are baked into images; art is built into SVG; neither is computed in the visitor's browser. (`tools/pipeline`)

**Blend.** A colour made by mixing two primitives, recorded with its recipe, or the way a layer's colour combines with what lies beneath it (multiply, screen). The context says which; the specs write "named blend" for the first and "blend mode" for the second. (`src/tokens`, `src/scene`)

**Box.** An optional field of a layer's description that gives a rectangle wider or taller than the stage, for layers that reach past it (the Exhibition's hall). (`src/scene`, `tools/pipeline`)

**Cut card.** The site's drawing style: flat pieces of card with a cut edge and a cast shadow, stacked in depth, as a paper theatre is. (`style-guide/STYLE.md`)

**Depth.** A layer's distance from the back, from 0 (the ground) to 4 (the frame). It decides the layer's shadow recipe. (`src/scene`, `tools/pipeline`)

**Description.** The record a sheet hands the runtime: its layers, each with a kind, depth, amplitude, order, hinge and optional box. Built from the art source and written as `scene.json`. (`tools/pipeline`, `src/scene`)

**Diorama.** A sheet viewed as a scene of layered cut-card pieces standing in front of one another. (`style-guide/STYLE.md`)

**Frame.** The nearest layer of a sheet: the near oak, bank or arch that lies in front of everything (the layer with id `frame`). One picture of an animation is a "frame of animation" or, in tests, a tick. (`src/scene`)

**Glint.** A band of light that crosses a shiny object as the pointer moves, drawn from the shared Shine piece and clipped to the object. At rest, and in Reduced motion, it sits still. (`src/shared`)

**Glow.** The kind of layer that holds a light card of soft light, such as the low sun's two bands. (`src/scene`, `src/shared`)

**Hinge.** The edge of a layer, base or top, on which it folds up during the pop. (`src/scene`)

**Kind.** A layer's type: `far`, `depth`, `shade`, `glow` or `live`. (`src/scene`)

**Layer.** One picture in a sheet's stack, drawn from one or more parts and moving as one with the pointer. (`src/scene`)

**Light card.** A soft sheet of light or shade laid over a scene: a glow card for sun, a shade card for shadow. Light never moves with the pointer, except where a sheet's sealed drift says so. (`src/shared`)

**Live.** The kind of layer whose contents are drawn or moved in the browser (the fire, the thistledown, the book) and are not only a still picture. (`src/scene`)

**Mote.** One drifting speck of dust in the shared mote field, which gives each sheet its air. (`src/shared`)

**Order.** A layer's place in the pop: layers with a lower order fold up first. (`src/scene`)

**Part.** One drawn thing in a layer: an id, its shapes and the colour roles it asks for. A part that moves on its own is marked as one. (`tools/pipeline`)

**Pipeline.** The build-time tooling that turns a sheet's art source into SVG layers, baked shadows and a description. (`tools/pipeline`)

**Plaque.** The shared brass case plaque, real text markup that takes its colours from the sheet it sits in. (`src/shared`)

**Seep.** The Crossroads' colour soaking in from an edge as the visitor leans toward it. (`src/sheets/crossroads`)

**Shade.** The kind of layer that holds a light card of shadow. (`src/scene`)

**Shine.** The shared piece that draws a glint. (`src/shared`)

## Colour and tokens

**Mode.** A sheet's whole set of colour role values. A sheet's root carries its mode, so shared pieces change colour with the sheet they sit in. Not to be confused with the motion mode (Normal or Reduced). (`src/tokens`)

**Primitive.** A named colour in the colour tokens, such as a step of a ramp. Fixed pieces such as Anth0x read primitives directly. (`src/tokens`)

**Role.** What a sheet asks for by name (sky, far, depth 0 to 4, cut, accent, paper, tint, glow, shine and the card shadow numbers). A sheet's mode gives each role a value. (`src/tokens`)

**Sheet-local token.** A colour that a sheet's port needs and the shared palette does not hold, named for the sheet and kept in the sheet's own set. Near-duplicates between sheets are kept as sealed and not merged. (`src/tokens`)

**Token.** A named value for a colour, a type style, a space or a motion time, held in committed data files that the code and the build read. (`src/tokens`)

## Proof, trace and records

**Area spec.** The one `SPEC.md` of an area of the repo, holding a section for each board feature. Living documents: changing a criterion raises its revision, and whatever covers it is checked again. (`docs/`)

**By eye.** A line in a spec that is judged by a person when a sheet is sealed, and carries no id.

**Criterion.** One testable sentence in a spec, in the form WHEN or WHILE or IF, then SHALL, with an id, the item it covers and the kind of proof it needs.

**Covers, Needs.** The two trace lines of a spec item. `Covers:` names the item above it that this one serves. `Needs:` names the kind of item or proof that must in turn cover or prove it. (OpenFastTrace)

**Intention.** The apex document, `docs/INTENTION.md`: the site's purpose, how the visitor moves, and one paragraph for each sheet. Every spec traces to it.

**itest.** A test in a real browser or on the built site that checks behaviour.

**OpenFastTrace.** The tool that reads the trace ids and fails the build when something is uncovered or out of date. Written OFT.

**Parity.** How closely two renderings of the same sheet match, as the share of pixels that differ by more than a tolerance. A port's parity with its sealed still is its main proof. (`src/sheets`)

**Proof still.** A screenshot of a sheet taken the same fixed way each time (Reduced motion, Full tier, no pointer, after `ready`, at 1600 by 900) and compared with the sealed still. (`src/sheets`)

**Prototype, demo.** A sealed HTML page in `prototypes/` that the sheet's look was agreed on. A port reproduces it; it is not shipped. (`prototypes/`)

**Revision.** The number after a trace id's `~`. It rises when the item's wording changes, and the trace check then fails until whatever covers it has been looked at again.

**Sealed.** Agreed as final by Anthony. A sealed demo's values are the values the spec records, and a sealed still is what a proof still is compared with.

**Trace id.** A name such as `req~crossroads-roundel-text~1` or `feat~workshop~1`, written in backticks on its own line, that OpenFastTrace follows. `feat` marks an Intention item and `req` a criterion.

**utest.** A unit test that needs no browser.

**vtest.** A screenshot test against a sealed still.

## The sheets' own words

**Bench.** A fixed measurement run that reports frame times for a sheet and fails nothing. (`tools/bench`)

**Case.** A glass-fronted display unit in the Exhibition, with a door, holding one finished working project. (`src/sheets/exhibition`)

**Deed.** The Guild Hall's contract of a commission, laid out as an indenture of two halves, with a seal. (`src/sheets/guild-hall`)

**Proof slip.** A slip sewn to the back of the Guild Hall's deed that unfolds into a small working copy of the client's app, with demonstration data, as proof the work was made. (`src/sheets/guild-hall`)

**Envelope.** The Drawing Room's way to write to Anthony: pressing the top envelope lifts a letter that opens a new mail to him. There is no form and no server. (`src/sheets/drawing-room`)

**Octagon.** The central space of the Crossness pumping station, which the Pumping Station sheet draws. (`src/sheets/pumping-station`)

**Record of Work.** The résumé page on the Drawing Room's resting stack, from the same data as the downloadable PDF. (`src/sheets/drawing-room`)

**Wanderbuch.** The Workshop's small book on the journeyman's knapsack. Each entry sets down one shop: where, when, what was asked, what was made, and the tools carried on to the next bench. Lifted forward and open to read. (`src/sheets/workshop`)
