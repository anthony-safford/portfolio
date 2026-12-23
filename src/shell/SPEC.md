---
parent: docs/INTENTION.md#navigation
refs:
  [
    linnett-kineograph-1868,
    wellcome-flap-sheet-1683,
    usgs-adjoining-quadrangles,
    behaim-erdapfel-1492,
  ]
---

# Shell

The persistent frame that holds one sheet at a time and moves the visitor between them. It owns everything the visitor touches while travelling: input, the page turn, dead-end refusals, edge labels, the address bar, and the screen's shape. It asks `src/core` where each edge leads and hears back what state the navigator is in.

Self-Hosted Fonts is not specified here: the board lists it under Shell and Navigation, but it is specified in `src/tokens/SPEC.md` beside the type tokens.

The shell never knows what a sheet draws. Sheets plug into it through one small contract, and a Scene is only ever something a sheet does inside its own box.

Proof types used below: `utest` (a unit test, no browser), `itest` (a test in a real browser or on the built site that checks behaviour), `vtest` (a screenshot test against a sealed still). Lines marked **by eye** are judged when a sheet is sealed and carry no id.

## Shell and Sheet Contract

### Purpose

One place that mounts, shows and unmounts sheets, so each sheet can be built and sealed on its own, and the map can grow without the shell changing.

### Scope

In: the contract a sheet implements, the registry that loads sheets, and what the shell does with both. Out: what a sheet draws (the sheets and `src/scene`), the map and the navigator's rules (`src/core`).

### Behaviour

**The contract.** A sheet is a module that keeps one contract with the shell. The contract is types only and lives in `src/core`, so a sheet can offer it without importing the shell. Every sheet offers three things. The shell hands it an element to draw into and calls `mount`. The sheet reports `ready` once it can be seen at its best, with its art in place. The shell calls `unmount` when the sheet is no longer needed, and the sheet must give back everything it took: timers, frame loops, listeners, memory. The shell may call `unmount` before `ready`, since a move can be cut short while its destination loads.

**Optional members.** A sheet may leave these out. Through `lean` the shell passes it the edge and progress of a lean, so a sheet like Crossroads can seep colour, and tells it whenever the leaning stops: on a release, a press or an arrival. A sheet that claims its east and west edges (the map data marks them) takes their presses and gives the words for their labels, which it may change while mounted. The shell hands presses on a claimed edge to the sheet, begins no turn or spin, and does not lean toward it. Drawing the labels belongs to Edge Labels.

The shell does not pass the visitor's reduced-motion setting. A sheet reads the motion mode from `src/core`, as everything that moves does.

**The registry.** `src/sheets/registry.ts` holds the sheets' lazy imports and nothing else. The page's startup script passes it to the shell, so the shell loads sheets without importing anything under `src/sheets`.

**Mounting.** At rest one sheet is mounted. During a turn to another sheet two are: the one leaving and the one arriving. The arriving sheet is mounted and ready before the leaf starts to move, so a visitor never sees a half-drawn sheet appear. A press made before the destination is ready still counts as the turn: the leaf waits for `ready`, and input stays locked meanwhile. An arrival, by Back, Forward or a link, has no leaf: the current sheet stays showing until the destination is ready, and is then released. Input is locked while an arrival waits, which is the navigator's rule. A turn or arrival that is cut short releases its destination, ready or not, and the sheet being returned to is not mounted again. The shell cancels the completion of whatever it cuts short, so a late report cannot finish the move that replaced it. A spin lands on the sheet it left, so that sheet stays mounted and no second copy is made.

**A sheet that fails.** A sheet fails when its module does not load, or `mount` or `ready` fails. If it is the destination of a turn or an arrival, the shell loads that sheet's own prerendered page in place of the current history entry, so input is not left locked and no entry is added. After a turn, Back still returns to the sheet being left. The shell never does this for the first sheet of a visit, which could reload the same page without end.

### Criteria

#### The shell knows no sheet's insides

`req~shell-no-scene-imports~2`

IF any file in `src/shell` imports from `src/scene` or from anything under `src/sheets`, THEN the lint check SHALL fail.

Covers:

- `feat~navigation~1`

Needs: utest

#### The registry loads lazily

`req~shell-registry-lazy~1`

IF `src/sheets/registry.ts` statically imports anything but types, THEN the lint check SHALL fail.

Covers:

- `feat~navigation~1`

Needs: utest

#### A sheet is mounted before it is shown

`req~shell-mount-before-turn~2`

WHEN a turn to another sheet begins, the shell SHALL NOT start the leaf until the destination sheet is mounted and has reported `ready`, and SHALL keep input locked while it waits. WHEN an arrival at another sheet is asked for, the shell SHALL keep the current sheet showing until the destination is mounted and has reported `ready`.

Covers:

- `feat~navigation~1`

Needs: utest

#### A sheet is released when it leaves

`req~shell-unmount-after-turn~2`

WHEN a turn to another sheet has finished, or an arrival has shown another sheet, the shell SHALL unmount the sheet that left, so that at rest exactly one sheet is mounted.

Covers:

- `feat~navigation~1`

Needs: utest

#### A spin keeps its sheet

`req~shell-spin-stays-mounted~1`

WHEN a spin is played, the shell SHALL keep the sheet mounted, and SHALL NOT mount a second copy or unmount it.

Covers:

- `feat~navigation~1`

Needs: utest

#### A leaning sheet hears the lean

`req~shell-passes-lean~2`

WHILE a visitor leans toward an edge, the shell SHALL pass a mounted sheet that takes a lean the edge and the progress that the navigator reports, and WHEN the leaning stops, by a release, a press or an arrival, SHALL tell it that there is no lean.

Covers:

- `feat~navigation~1`

Needs: utest

#### A claimed edge belongs to its sheet

`req~shell-claimed-edge-press~1`

WHEN a visitor presses a claimed edge and no turn, refusal or arrival is under way, the shell SHALL hand the press to the mounted sheet and SHALL begin no turn.

Covers:

- `feat~navigation~1`

Needs: utest

#### A move cut short releases its destination

`req~shell-abandoned-sheet-released~1`

IF a turn or an arrival is cut short, THEN the shell SHALL unmount its destination, if that is another sheet, whether or not it had reported `ready`, and SHALL NOT mount again the sheet being returned to.

Covers:

- `feat~navigation~1`

Needs: utest

#### A cut-short move never finishes another

`req~shell-cut-move-never-finishes~1`

IF a turn, a refusal or an arrival is cut short, THEN the shell SHALL cancel its completion, so that a late report cannot finish the move that replaced it.

Covers:

- `feat~navigation~1`

Needs: utest

#### A failed turn or arrival loads the page

`req~shell-failed-turn-loads-page~1`

IF the destination of a turn or an arrival fails and is not the first sheet of a visit, THEN the shell SHALL load that sheet's own page in place of the current history entry, and SHALL add no history entry.

Covers:

- `feat~navigation~1`

Needs: utest

#### A first load never falls back

`req~shell-first-load-no-fallback~1`

IF the first sheet of a visit fails, THEN the shell SHALL NOT load any page in its place.

Covers:

- `feat~navigation~1`

Needs: utest

## Input

### Purpose

Let visitors lean and press in whatever way they have: pointer, touch or keyboard, without any of it being a menu.

### Scope

In: turning device input into the navigator's events. Out: what the navigator does with them (`src/core`), how the lean looks (The Turn).

### Behaviour

- **Mouse.** Hovering an edge leans toward it, and clicking turns.
- **Touch.** Dragging from an edge leans, and releasing past halfway turns.
- **Keyboard.** The edge labels take focus in order. Enter on a focused label turns.
- **Arrows and swipes.** Arrow keys and swipes also move, but only when they would not otherwise scroll.

Input is locked while a move plays. That is the navigator's rule, and the shell does nothing special beyond passing on what the navigator accepts.

### Criteria

#### Hover leans and click turns

`req~input-mouse~1`

WHEN a visitor hovers over an edge, the shell SHALL lean the navigator toward it; WHEN they click it, the shell SHALL press it.

Covers:

- `feat~navigation~1`

Needs: itest

#### A drag leans in proportion

`req~input-touch-drag~1`

WHILE a visitor drags from an edge, the shell SHALL report the drag's distance as a lean progress between 0 and 1, and WHEN they release it, SHALL release the lean.

Covers:

- `feat~navigation~1`

Needs: utest

#### The keyboard reaches every edge

`req~input-keyboard~1`

WHEN a visitor tabs through the page, the shell SHALL give focus to each edge label that leads somewhere, and WHEN they press Enter on one, SHALL press that edge.

Covers:

- `feat~navigation~1`

Needs: itest

#### Arrow keys and swipes never fight a scroll

`req~input-arrows-not-scroll~1`

IF an arrow key or a swipe would scroll the page, THEN the shell SHALL let it scroll and SHALL NOT turn.

Covers:

- `feat~navigation~1`

Needs: itest

## The Turn

### Purpose

Travel between sheets is a page turn, as if handling a real map and its pages. This feature builds the leaf that carries it, and the lean that lifts a sheet's edge before it.

### Scope

In: the leaf, the lean's lift, the ink-style colour seep handed to the sheet, and reduced motion. Out: timings and easing, which come from the motion tokens in both modes (Motion Core and Motion Tokens), WebGL effects on the leaf (epic 4 adopts the leaf later).

### Behaviour

**Lean.** Leaning toward an edge lifts that edge of the sheet, like lifting the flap of a real map sheet. Releasing lets it fall back.

**Turn.** A turn turns the sheet like a page, in the direction pressed, and the destination lies underneath. East and west wraps are ordinary turns. A spin turns the sheet all the way round, like a globe, and lands on itself.

**Reduced motion.** WHERE the visitor's system asks for reduced motion, the rule is to keep the meaning and remove the travel. The sheet's edge does not lift, and travel becomes a short fade with the sheet changing at once beneath it. A refusal becomes a brief flash of the edge, with the note still pinned. The colour seep, which is ink soaking in rather than movement, stays as the lean's cue.

### Criteria

#### A turn goes the way it was pressed

`req~turn-direction~1`

WHEN a turn begins, the leaf SHALL turn in the direction of the edge that was pressed.

Covers:

- `feat~navigation~1`

Needs: itest

#### The shell says when the turn is over

`req~turn-reports-finished~1`

WHEN the leaf has come to rest, the shell SHALL tell the navigator once that the turn has finished, and SHALL NOT tell it earlier or twice.

Covers:

- `feat~navigation~1`

Needs: utest

#### Reduced motion keeps the seep and drops the lift

`req~turn-reduced-motion~1`

WHERE the visitor has asked for reduced motion, the shell SHALL NOT lift a leaning sheet's edge, and SHALL still pass the lean on so the colour seep follows it.

Covers:

- `feat~navigation~1`

Needs: itest

#### Reduced motion fades instead of turning

`req~turn-reduced-fade~1`

WHERE the visitor has asked for reduced motion, the shell SHALL replace a turn with a fade, SHALL change the sheet at once beneath it, and SHALL still tell the navigator when the fade is over.

Covers:

- `feat~navigation~1`

Needs: itest

#### The turn looks like a turned page

By eye: a turn reads as a real page being turned, in all four directions, with the leaf's underside and shade believable and no seam showing as it lands. A `vtest` fixes a still of the leaf at mid-turn per browser once the look is sealed.

## Dead Ends

### Purpose

Every dead end keeps its full routine, because the failed attempt and its notes are part of what the site is. A visitor who runs into the edge of the map is rewarded for it.

### Scope

In: the failed-attempt routine, the pinned notes and the one-sheet row's spin note. Out: the wording of the notes, which is copy held in `src/data/dead-end-notes.ts`.

### Behaviour

At a dead end the sheet makes a cheeky failed attempt to turn, shakes, and settles back. A pinned note, aged paper in a period voice, appears. Each further refusal at that dead end brings a new note, escalating, using the count from the navigator. The notes are global content held in one data file in `src/data`, not in the sheets: three sets of five, escalating, each in the voice of an imagined person (a scholar, a clerk, the sheet's keeper). A note names the direction of the dead end where it says so. The first refusal of a run picks a set at random, and each further refusal brings the next note of that set. After the fifth, the final note shows every time, as a hint that this is not working. A one-sheet row's east and west edges spin the sheet and pin a row note. The row notes are two lines held beside the dead-end notes, outside the fifteen.

### Criteria

#### Refusing plays the routine and stays put

`req~deadend-routine~1`

WHEN the navigator enters its refusing state, the shell SHALL play the failed attempt on the current sheet and SHALL show that sheet resting afterwards.

Covers:

- `feat~navigation~1`
- `feat~explored-not-processed~1`

Needs: itest

#### Notes escalate

`req~deadend-notes-escalate~1`

WHEN the navigator reports a refusal count, the shell SHALL show the note at that position in the set chosen for this run of refusals.

Covers:

- `feat~navigation~1`
- `feat~explored-not-processed~1`

Needs: utest

#### Reduced motion flashes instead of shaking

`req~deadend-reduced-flash~1`

WHERE the visitor has asked for reduced motion, the shell SHALL replace the failed attempt with a brief flash of the edge and SHALL still pin the note.

Covers:

- `feat~navigation~1`

Needs: itest

#### The last note stays

`req~deadend-last-note-repeats~1`

IF the navigator reports a refusal count higher than the number of notes in the chosen set, THEN the shell SHALL show the set's final note.

Covers:

- `feat~navigation~1`
- `feat~explored-not-processed~1`

Needs: utest

#### A run of refusals keeps one set

`req~deadend-set-chosen-once~1`

WHEN the navigator reports a refusal count of one, the shell SHALL choose one of the three sets at random, and SHALL keep that set until the count next returns to one.

Covers:

- `feat~navigation~1`
- `feat~explored-not-processed~1`

Needs: utest

#### A note names its direction

`req~deadend-note-direction~1`

WHEN a note contains the direction marker, the shell SHALL replace it with "north" or "south", according to the dead end that was pressed.

Covers:

- `feat~navigation~1`

Needs: utest

#### A spin pins its row note

`req~deadend-spin-note~1`

WHEN a spin finishes, the shell SHALL show one of the row notes.

Covers:

- `feat~navigation~1`

Needs: itest

## Edge Labels

### Purpose

Tell a visitor which edges lead somewhere without turning the sheet into a menu. Labels are small, in parentheses, as on a USGS quadrangle's neighbours.

### Scope

In: showing, placing and focusing the labels, and the words they carry.

### Behaviour

Each edge that leads to a sheet shows a short label in parentheses. The label is a descriptive word for the sheet the edge leads to, the same wherever that sheet is reached from:

| Sheet           | Label        |
| --------------- | ------------ |
| Workshop        | (WORK)       |
| Guild Hall      | (CONSULT)    |
| Exhibition      | (PROJECTS)   |
| Drawing Room    | (CONTACT)    |
| Pumping Station | (SITE)       |
| Crossroads      | (CROSSROADS) |

A label is also the keyboard's way to an edge. A dead end shows no label. An edge a sheet has claimed shows the words the sheet gives it, and none when the sheet gives none.

### Criteria

#### A label per edge that leads somewhere

`req~label-per-edge~1`

For each edge of the mounted sheet that leads to a sheet, the shell SHALL show exactly one label, and SHALL show none on a dead end.

Covers:

- `feat~navigation~1`

Needs: utest

#### A label names its destination

`req~label-words~1`

The shell SHALL label an edge with the word set for the sheet it leads to: (WORK) for Workshop, (CONSULT) for Guild Hall, (PROJECTS) for Exhibition, (CONTACT) for Drawing Room, (SITE) for Pumping Station and (CROSSROADS) for Crossroads, whichever sheet the edge is on.

Covers:

- `feat~navigation~1`

Needs: utest

#### A label is written in parentheses

`req~label-parentheses~1`

The shell SHALL write every label inside parentheses.

Covers:

- `feat~navigation~1`

Needs: utest

#### A label is a real control

`req~label-focusable~1`

The shell SHALL make each label reachable by keyboard focus and SHALL name the edge it controls.

Covers:

- `feat~navigation~1`

Needs: itest

## Routing, URLs and Per-Sheet Prerender

### Purpose

Every sheet has an address that can be shared, bookmarked and refreshed, and the browser's Back button works. Each sheet is also a real page in the built site, so it can load fast and be found.

### Scope

In: the History API router built on the navigator, one prerendered page per sheet, lazy loading of sheet modules. Out: how a Back or link looks (version 1 simply arrives; a richer approach is version 2).

### Behaviour

Each sheet has its own address and its own prerendered page: `/` for Crossroads, then `/workshop`, `/guild-hall`, `/exhibition`, `/drawing-room` and `/pumping-station`. A visitor who opens an address starts resting on that sheet with no turn. When a turn begins the address changes to the destination, so Back in the middle of a turn returns to the sheet being left. Back and Forward arrive, with no turn, on the sheet they name, as soon as it is ready. A sheet's module is loaded on demand, and leaning toward an edge starts loading the sheet beyond it, so a press is usually ready when it comes. An address that names no sheet gets the site's not-found page.

### Criteria

#### Each sheet has its address

`req~route-addresses~1`

The router SHALL map `/` to Crossroads, `/workshop` to Workshop, `/guild-hall` to Guild Hall, `/exhibition` to Exhibition, `/drawing-room` to Drawing Room and `/pumping-station` to Pumping Station, and SHALL map no other address to a sheet.

Covers:

- `feat~navigation~1`

Needs: utest

#### One page per sheet

`req~route-prerendered-page~1`

The built site SHALL hold one prerendered page for each of the six sheets.

Covers:

- `feat~navigation~1`

Needs: itest

#### A link opens at rest

`req~route-deep-link-rests~1`

WHEN a visitor opens a sheet's address, the shell SHALL start the navigator resting on that sheet and SHALL NOT play a turn.

Covers:

- `feat~navigation~1`

Needs: itest

#### The address follows the turn

`req~route-address-follows~1`

WHEN a turn begins, the router SHALL push the destination sheet's address onto the browser's history.

Covers:

- `feat~navigation~1`

Needs: itest

#### Back arrives

`req~route-back-arrives~1`

WHEN the visitor uses the browser's Back or Forward, the shell SHALL ask the navigator to arrive at the sheet that the address now names.

Covers:

- `feat~navigation~1`

Needs: itest

#### Back in mid-turn returns to the sheet being left

`req~route-back-mid-turn~1`

WHEN the visitor uses the browser's Back while a turn is playing, the shell SHALL cut the turn short and SHALL arrive at the sheet the turn was leaving.

Covers:

- `feat~navigation~1`

Needs: itest

#### Leaning warms the next sheet

`req~route-lean-prefetch~1`

WHEN a visitor begins to lean toward an edge that leads to a sheet, the shell SHALL start loading that sheet's module if it is not loaded already.

Covers:

- `feat~navigation~1`

Needs: utest

#### An unknown address is not found

`req~route-not-found~1`

IF an address names no sheet, THEN the site SHALL answer with its not-found page.

Covers:

- `feat~navigation~1`

Needs: itest

## Viewport and Portrait Sheet

### Purpose

Version 1 is for desktop and landscape screens. Anyone holding a device upright is asked to turn it, and is not shown a broken layout.

### Scope

In: scaling a sheet to the screen, the turn-your-device sheet. Out: a true portrait layout (version 2). Browsers older than Safari 16.4 are not supported.

### Behaviour

A sheet is drawn on a fixed 16:9 stage (the scene is 1600 by 900 units) and the whole stage is scaled to fit the window, as the sealed demos already do. Zooming the browser changes the window's size in pixels and the stage simply rescales. When the window's shape is not 16:9, the leftover strip shows the surround: a washed-out, weathered old county map, one baked image behind the stage that covers the window and is centred, with the stage keeping a soft drop shadow. The map is light cream-grey paper with cooler ink, not yellowed or grimy, and it must not command focus. The sealed look is the surround demo (`stage-surround.md` in project memory records its details). Browser zoom does not change the window's shape, so the surround looks the same at any zoom. WHILE the window is taller than it is wide, the shell shows a single sheet that asks the visitor to turn their device, and loads no sheet art. This sheet is a pinned aged-paper note on a walnut desk, with a ledger and inkwell at the foot, a light card and drifting motes. It reads "Please turn your device. This sheet is drawn lengthways. Hold your device on its side, and it will open." A small ink sketch of a device turns on its side beneath the words. It is one inline drawing of about 10 KB shipped inside the shell, on a tall 900 by 1940 stage centred and scaled to fit, with the wall continuing at the sides. Under reduced motion its layers fade in over 200 ms, nothing loops, and the sketch rests turned with a ghost of the upright pose. The sealed look is the keeper's note demo (`prototypes/turn-sheet/index.html`). This sheet is not on the map, and the navigator is unaware of it. When the window becomes landscape, the shell shows the sheet the address names.

### Criteria

#### A landscape window is filled

`req~viewport-scales~1`

WHILE the window is landscape, the shell SHALL scale the stage to fit the window without cropping any of it.

Covers:

- `feat~navigation~1`

Needs: itest

#### The stage keeps its shape

`req~viewport-ratio~1`

WHILE the window is landscape, the shell SHALL keep the stage at a ratio of 16 to 9 and centre it in the window.

Covers:

- `feat~navigation~1`

Needs: itest

#### The surround is the map

`req~viewport-surround~1`

WHILE the window is landscape, the shell SHALL show the surround image behind the stage, covering the whole window and centred, and SHALL draw a soft shadow around the stage.

Covers:

- `feat~navigation~1`

Needs: itest

#### Portrait asks for a turn

`req~viewport-portrait-sheet~1`

WHILE the window is taller than it is wide, the shell SHALL show the turn-your-device sheet and SHALL NOT load any sheet's art.

Covers:

- `feat~navigation~1`

Needs: itest

#### The portrait sheet says what to do

`req~viewport-portrait-message~1`

WHILE the turn-your-device sheet is showing, it SHALL read "Please turn your device. This sheet is drawn lengthways. Hold your device on its side, and it will open."

Covers:

- `feat~navigation~1`

Needs: itest

#### The portrait sheet rests under reduced motion

`req~viewport-portrait-reduced~1`

WHERE the visitor has asked for reduced motion, the turn-your-device sheet SHALL fade its layers in over 200 ms and SHALL NOT loop any movement.

Covers:

- `feat~navigation~1`

Needs: itest

#### Turning the device returns to the sheet

`req~viewport-portrait-returns~1`

WHEN the window changes from portrait to landscape, the shell SHALL show the sheet that the address names, resting.

Covers:

- `feat~navigation~1`

Needs: itest

## Placeholders and Traversal Tests

### Purpose

Prove the shell end to end, before any art exists: all six sheets stand in as plain placeholders at their real places, and a test walks the whole map.

### Scope

In: the placeholder sheets (they implement the contract and draw nothing but their name), and the traversal tests. Out: the real sheets, which replace the placeholders one by one.

### Criteria

#### Every edge of the map is walked

`req~traversal-every-edge~2`

For every edge of every sheet, a test in a real browser SHALL press it and SHALL end resting where the map says that edge leads, or on the same sheet after a refusal, a spin or a press on a claimed edge. It SHALL check that a destination had reported `ready` before it was shown, and that exactly one sheet is mounted at rest.

Covers:

- `feat~navigation~1`
- `feat~explored-not-processed~1`

Needs: itest

#### Each placeholder honours the contract

`req~placeholder-contract~1`

Each placeholder sheet SHALL mount, report ready and unmount through the contract, and SHALL give back everything it took.

Covers:

- `feat~navigation~1`

Needs: utest

### Open questions

1. **Reference catalog.** `linnett-kineograph-1868`, `wellcome-flap-sheet-1683` and `usgs-adjoining-quadrangles` need entries in `docs/references.yml`, as does `behaim-erdapfel-1492` from the core spec.
