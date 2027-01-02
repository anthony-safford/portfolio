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

Self-Hosted Fonts is not specified here: the board lists it under Shell and Navigation, but it is specified in `src/tokens/fonts/SPEC.md`.

The shell never knows what a sheet draws. Sheets plug into it through one small contract, and a Scene is only ever something a sheet does inside its own box.

Proof types used below: `utest` (a unit test, no browser), `itest` (a test in a real browser or on the built site that checks behaviour), `vtest` (a screenshot test against a sealed still). Lines marked **by eye** are judged when a sheet is sealed and carry no id.

## Shell and Sheet Contract

### Purpose

One place that mounts, shows and unmounts sheets, so each sheet can be built and sealed on its own, and the map can grow without the shell changing.

### Scope

In: the contract a sheet implements, the registry that loads sheets, and what the shell does with both. Out: what a sheet draws (the sheets and `src/scene`), the map and the navigator's rules (`src/core`).

### Behaviour

**The contract.** A sheet is a module that keeps one contract with the shell. The contract is types only and lives in `src/core`, so a sheet can offer it without importing the shell. Every sheet offers three things. The shell hands it an element to draw into and the motion object, and calls `mount`. The sheet reports `ready` once it can be seen at its best, with its art in place. The shell calls `unmount` when the sheet is no longer needed, and the sheet must give back everything it took: timers, frame loops, listeners, memory. The shell may call `unmount` before `ready`, since a move can be cut short while its destination loads.

**Optional members.** A sheet may leave these out. Through `lean` the shell passes it the edge and progress of a lean, so a sheet like Crossroads can seep colour, and tells it whenever the leaning stops: on a release, a press or an arrival. A sheet that claims its east and west edges (the map data marks them) takes their presses and gives the words for their labels, which it may change while mounted. The shell hands presses on a claimed edge to the sheet, begins no turn or spin, and does not lean toward it. Drawing the labels belongs to Edge Labels.

A sheet never reads the visitor's reduced-motion setting itself. The motion mode and values arrive through `mount`, in the motion object that everything that moves is handed (`src/core`).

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

In: turning device input into the shell's lean, release and press. Out: what the navigator does with them (`src/core`), how the lean looks (The Turn).

### Behaviour

- **The press strip.** Along each edge of the stage lies a strip 8% of the stage's height deep. A click or tap in it presses that edge, as does one on the edge's label. The corners where two strips meet are inactive. Every edge has its strip, whether it turns, spins, refuses or is claimed, and on a dead end or a spin, which have no label, it is all there is to press.
- **Mouse.** With a mouse the lean follows closeness, as on the sealed Crossroads. It starts at 20% of the stage's width from the nearest edge and rises from 0 to 1 at the edge itself, so this lean zone is wider than the press strip. In a corner the nearest edge counts, so a corner leans only if that edge leads to a sheet and is not claimed. Exactly on a diagonal, where two edges are equally near, the north or south edge wins. Clicking presses.
- **A hover never turns.** Only a drag may commit a turn by being released. When a hover ends, the shell reports a progress of 0 and then releases.
- **Touch and pen.** Dragging inward from a press strip leans by the distance travelled, where 1 is the whole width of the stage, or its whole height for north and south. Releasing past the middle of the stage turns. A touch that moves no more than 8 CSS pixels is a tap, and a tap is a click. A finished drag does not also click. A mouse does not drag, since its hover has already set the progress.
- **Swipes.** A swipe is a touch or pen moving at least 10% of the stage's width within 300 ms, at least twice as far along one axis as across it. It presses the edge a drag that way would turn: leftward is east, rightward west, upward south and downward north. A quick flick that starts in a press strip is a swipe, not a short drag.
- **Arrows.** An arrow key presses the edge it points to. It does nothing while a text field has focus, when the sheet has already handled the key, when it is held down and repeating, or with Alt, Ctrl, Meta or Shift.
- **Keyboard.** The edge labels take focus in order. Enter on a focused label presses its edge.
- **Scrolling.** Arrow keys and swipes move only when they would not otherwise scroll.

**A sheet's own controls win.** A link, a button or a form field belongs to its sheet, and so does anything whose press or key the sheet marks as handled by preventing its default, such as the veil behind something lifted. A click, tap, drag or swipe that starts there is the sheet's, even inside a press strip. An edge label is the shell's and always presses. The shell listens for presses on the stage and for keys on the window, so a sheet marks an event on its own elements, or a key on the document, where it hears it first. To keep a drag or a swipe it marks the `pointerdown`. A sheet with something lifted, such as a book, a letter or a deed, marks the arrow keys as handled, so that an arrow cannot turn the page from under it.

Input goes to the shell and not straight to the navigator, so a press on a claimed edge reaches its sheet. Input is locked while a move plays, which is the navigator's rule.

### Criteria

#### Hover leans and click turns

`req~input-mouse~2`

WHEN a visitor hovers near an edge, the shell SHALL lean toward it; WHEN they click in its press strip or on its label, the shell SHALL press it.

Covers:

- `feat~navigation~1`

Needs: itest

#### A hover leans by closeness

`req~input-hover-closeness~1`

WHILE a mouse is within 20% of the stage's width of an edge, the shell SHALL lean toward the nearest edge, with a progress that rises evenly from 0 at that distance to 1 at the edge. Where two edges are equally near, the north or south edge SHALL count as nearest.

Covers:

- `feat~navigation~1`

Needs: utest

#### A hover never turns

`req~input-hover-never-turns~1`

WHEN a hover ends, the shell SHALL report a lean progress of 0 before it releases the lean, so that no turn begins.

Covers:

- `feat~navigation~1`

Needs: utest

#### Each edge has a press strip

`req~input-press-strip~1`

WHEN a click or tap lands within 8% of the stage's height of one edge, and on no control of the sheet's, the shell SHALL press that edge; IF it lands within that distance of two edges and on no label, THEN the shell SHALL NOT press either.

Covers:

- `feat~navigation~1`

Needs: utest

#### A sheet's own controls win

`req~input-sheet-control-wins~1`

IF a click, tap, drag or swipe starts on a sheet's own control, THEN the shell SHALL neither lean nor press; a click or tap on an edge label SHALL always press its edge.

Covers:

- `feat~navigation~1`

Needs: itest

#### A drag leans in proportion

`req~input-touch-drag~2`

WHILE a touch or pen drags inward from a press strip, the shell SHALL report as lean progress the distance travelled divided by the stage's width for east and west, or by its height for north and south, held between 0 and 1; WHEN it is lifted and the movement is not a swipe, the shell SHALL release the lean. A mouse drag SHALL NOT change the progress in this way.

Covers:

- `feat~navigation~1`

Needs: utest

#### A tap is a click

`req~input-tap~1`

WHEN a touch or pen is lifted having moved no more than 8 CSS pixels, the shell SHALL treat it as a click; a finished drag or swipe SHALL NOT also act as a click.

Covers:

- `feat~navigation~1`

Needs: itest

#### A swipe presses

`req~input-swipe~1`

WHEN a touch or pen moves at least 10% of the stage's width within 300 ms, at least twice as far along one axis as across it, the shell SHALL press east for a leftward swipe, west for a rightward one, south for an upward one and north for a downward one, wherever on the stage it started.

Covers:

- `feat~navigation~1`

Needs: utest

#### Arrow keys press

`req~input-arrows~1`

WHEN a visitor presses an arrow key, the shell SHALL press the edge the arrow points to.

Covers:

- `feat~navigation~1`

Needs: itest

#### Arrow keys that are spoken for

`req~input-arrows-ignored~1`

IF a text field has focus, the sheet has already handled the key, the key is repeating, or Alt, Ctrl, Meta or Shift is held, THEN the shell SHALL NOT act on an arrow key.

Covers:

- `feat~navigation~1`

Needs: itest

#### The keyboard reaches every label

`req~input-keyboard~2`

WHEN a visitor tabs through the page, the shell SHALL give focus to each edge label that is shown, and WHEN they press Enter on one, SHALL press that edge.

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

**Lean.** Leaning toward an edge lifts that edge of the sheet, like lifting the flap of a real map sheet. The sheet hinges on the opposite edge and lifts by the lift angle times the lean's progress, following the visitor without smoothing while the lean is held. Blank paper shows beneath the lifted edge, and the next sheet is not mounted. Releasing lets the edge fall back. An edge that leads nowhere cannot be leaned toward, so it never lifts.

**Turn.** A turn swings the sheet over like a page, in the direction pressed. The sheet hinges on the edge opposite the one pressed and starts from wherever the lean left it, swings up through upright and lands flat beyond the hinge, its reverse blank paper. The leaf is clipped to the stage, so no part of it ever hangs over the surround. The destination is mounted underneath for the whole turn, in a shade that lifts as the leaf goes. East and west wraps are ordinary turns. A spin turns the sheet a full turn about the vertical line through its centre, in the direction pressed, showing blank paper on its reverse between a quarter and three quarters of the way round, and lands on itself. No second sheet is mounted for a spin. A turn cannot be hurried, and a turn cut short by an arrival (Back) is cancelled without finishing.

**Reduced motion.** WHERE the visitor's system asks for reduced motion, the rule is to keep the meaning and remove the travel. The sheet's edge does not lift, and travel becomes a short fade with the sheet changing at once beneath it: the destination is already in place and the old sheet fades away over it. A spin has nothing beneath to reveal, so it becomes a brief dip of the sheet to 60% opacity and back. A refusal becomes a brief flash of the edge, with the note still pinned. The note fades by opacity only, with no drift. The colour seep, which is ink soaking in rather than movement, stays as the lean's cue. A change of setting during a lean or turn applies from the next. The shell chooses by token value and never by mode: where `turn.durationMs` is 0 a turn becomes the fade and a spin the dip, and where `refuse.strainMs` is 0 a refusal becomes the flash. It reads the values once, as each move begins, and where a value leaves something at rest (a lift of 0 degrees, a note with no rise, no drop and a scale of 1) it writes no transform at all.

### Criteria

#### A turn goes the way it was pressed

`req~turn-direction~1`

WHEN a turn to another sheet begins, the leaf SHALL turn in the direction of the edge that was pressed, hinged on the opposite edge.

Covers:

- `feat~navigation~1`

Needs: itest

#### The shell says when the turn is over

`req~turn-reports-finished~1`

WHEN the leaf has come to rest, the shell SHALL tell the navigator once that the turn has finished, and SHALL NOT tell it earlier or twice. IF the turn is cancelled by an arrival, THEN the shell SHALL NOT tell the navigator that it finished.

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

#### A lean lifts its edge

`req~turn-lean-lift~1`

WHILE a visitor leans toward an edge that leads to a sheet, the shell SHALL lift that edge about the opposite edge by the lift angle times the lean's progress.

Covers:

- `feat~navigation~1`

Needs: itest

#### Blank paper lies beneath a lifted edge

`req~turn-lean-blank~1`

WHILE a sheet's edge is lifted, the shell SHALL show blank paper beneath it and SHALL NOT mount the next sheet.

Covers:

- `feat~navigation~1`

Needs: itest

#### A spin goes all the way round

`req~turn-spin~1`

WHEN a visitor presses a spin edge, the shell SHALL turn the sheet a full turn about its vertical centre line in the direction pressed, and SHALL mount no second sheet.

Covers:

- `feat~navigation~1`

Needs: itest

#### The leaf stays on the stage

`req~turn-leaf-clipped~1`

WHILE a leaf turns, the shell SHALL keep every part of it inside the stage.

Covers:

- `feat~navigation~1`

Needs: itest

#### Reduced motion dips a spin

`req~turn-reduced-spin~1`

WHERE the visitor has asked for reduced motion, the shell SHALL replace a spin with a dip of the sheet to 60% opacity and back, and SHALL still tell the navigator when the dip is over.

Covers:

- `feat~navigation~1`

Needs: itest

#### The turn looks like a turned page

By eye: a turn reads as a real page being turned, in all four directions, with the leaf's underside and shade believable, the shade under the leaf fading as it goes, and no seam showing as it lands. A `vtest` fixes a still of the leaf at mid-turn per browser once the look is sealed.

## Dead Ends

### Purpose

Every dead end keeps its full routine, because the failed attempt and its notes are part of what the site is. A visitor who runs into the edge of the map is rewarded for it.

### Scope

In: the failed-attempt routine, the pinned notes and the one-sheet row's spin note. Out: the wording of the notes, which is copy held in `src/data/dead-end-notes.ts`.

### Behaviour

At a dead end the sheet makes a cheeky failed attempt to turn: it hinges on the edge opposite the one pressed, strains up toward the edge, falls back, strains again and flops with bounces, then shakes its head sideways and settles flat. The attempt takes about two seconds and input stays locked until it settles. The note is pinned as the attempt begins, beside the edge that was pressed (top for north, bottom for south, and the sides for a spin). Only one note shows at a time: a new note replaces the old at once, and any turn beginning or the visitor leaving the sheet removes it at once. The note stays about five seconds, then fades, and does not hold the lock. The notes are global content held in one data file in `src/data`, not in the sheets: three sets of five, escalating, each in the voice of an imagined person (a scholar, a clerk, the sheet's keeper). A note names the direction of the dead end where it says so. The first refusal at an edge picks a set at random for that edge, and each further refusal at that edge brings the next note of that set. After the fifth, the final note shows every time, as a hint that this is not working. A one-sheet row's east and west edges spin the sheet and pin a row note. The row notes are two lines shown by turns: the first spin of a visit to the sheet pins the first, the next pins the second, then the first again. The count starts again once the visitor has left the sheet. Only the Drawing Room and the Pumping Station spin; the Exhibition's east and west edges belong to the sheet.

### Criteria

#### Refusing plays the routine and stays put

`req~deadend-routine~1`

WHEN the navigator enters its refusing state, the shell SHALL play the failed attempt, hinged on the edge opposite the one pressed, on the current sheet and SHALL show that sheet resting afterwards.

Covers:

- `feat~navigation~1`
- `feat~explored-not-processed~1`

Needs: itest

#### Notes escalate

`req~deadend-notes-escalate~1`

WHEN the navigator reports a refusal count, the shell SHALL show the note at that position in the set chosen for that edge.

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

#### An edge keeps one set

`req~deadend-set-chosen-once~2`

WHEN the navigator reports a refusal count of one for an edge, the shell SHALL choose one of the three sets at random for that edge, and SHALL keep that set for that edge until its count next returns to one.

Covers:

- `feat~navigation~1`
- `feat~explored-not-processed~1`

Needs: utest

#### A note names its direction

`req~deadend-note-direction~1`

WHEN a note contains `{direction}`, the shell SHALL replace it with "north" or "south", according to the dead end that was pressed.

Covers:

- `feat~navigation~1`

Needs: utest

#### A spin pins its row note

`req~deadend-spin-note~1`

WHEN a spin finishes, the shell SHALL pin the row note for that spin: the first on the first spin since the visitor arrived on the sheet, then the two in turn.

Covers:

- `feat~navigation~1`

Needs: utest

#### A refusal reports that it finished

`req~deadend-reports-finished~1`

WHEN the failed attempt has settled, the shell SHALL tell the navigator once that the refusal has finished, and SHALL NOT tell it earlier or twice.

Covers:

- `feat~navigation~1`
- `feat~explored-not-processed~1`

Needs: utest

#### One note at a time

`req~deadend-note-one-at-a-time~1`

WHEN a note is pinned while another shows, or a turn begins, or the visitor leaves the sheet, the shell SHALL remove the earlier note at once.

Covers:

- `feat~navigation~1`

Needs: itest

#### A note sits beside its edge

`req~deadend-note-beside-edge~1`

WHEN a note is pinned for an edge, the shell SHALL place it on that edge's side of the stage.

Covers:

- `feat~navigation~1`

Needs: itest

#### The notes are held as data

`req~deadend-notes-data~1`

`src/data/dead-end-notes.ts` SHALL hold three sets of five notes and two row notes, and the only marker in any note SHALL be `{direction}`.

Covers:

- `feat~navigation~1`

Needs: utest

## Edge Labels

### Purpose

Tell a visitor which edges lead somewhere without turning the sheet into a menu. Labels are small, in parentheses, as on a USGS quadrangle's neighbours.

### Scope

In: showing, placing and focusing the labels, their look and highlight, and the words they carry. Out: a colour pair for each sheet (Design Tokens in Code) and the font files (`src/tokens/fonts/SPEC.md`).

### Behaviour

Each edge that turns to another sheet shows a short label in parentheses. The label is a descriptive word for the sheet the edge leads to, the same wherever that sheet is reached from:

| Sheet           | Label        |
| --------------- | ------------ |
| Workshop        | (WORK)       |
| Guild Hall      | (CONSULT)    |
| Exhibition      | (PROJECTS)   |
| Drawing Room    | (CONTACT)    |
| Pumping Station | (SITE)       |
| Crossroads      | (CROSSROADS) |

A label is also the keyboard's way to an edge. A dead end and a spin show no label. An edge a sheet has claimed shows the words the sheet gives it, and none when the sheet gives none. The shell puts the parentheses around every label, so a sheet gives bare words, such as `NO. 3`.

**Look.** A label is a small paper chip with square corners and no border. It is set in JetBrains Mono 700, with an adjusted monospace fallback while the file is not there (`src/tokens/fonts/SPEC.md`), at 11.17 units and never below 10 CSS pixels, with a line height of 1 and letter spacing of 0.14 em. The chip is padded 7.5 units above and below the words and 10.6 at either end. Units are stage units, where the visible stage is 1509.43 wide. One pair of colours serves every sheet until the colour tokens exist: ink `#161513` on paper `#fbfaf6`, with the paper at 86% opacity.

**Place.** Each label is centred along its edge, with its outer side 16.6 units in from it. North and south read level. The west label is turned to read from bottom to top, and the east label from top to bottom.

**Highlight.** While the visitor leans toward an edge, on any sheet, its label inverts to paper on solid ink. A claimed edge is not leaned toward, so its label turns to ink on solid paper while the pointer is over it or the keyboard has focused it. Colour changes take 0.3 s, under reduced motion too.

**During a move.** The labels of the sheet being left stay as they are until the turn or arrival has finished, and then give way to those of the sheet landed on.

**Focus.** A label is named by its words and its edge, as in "(WORK), east edge". A label focused by keyboard shows a ring of 2px solid ink, offset 2px, over a paper halo so that it shows on dark art. IF a focused label is hidden for any reason, such as an arrival on a sheet with nothing beyond that edge, or the end of the Exhibition's hall, focus moves to the stage, which shows no ring of its own.

### Criteria

#### A label per edge that leads elsewhere

`req~label-per-edge~2`

For each edge of the mounted sheet that turns to another sheet, the shell SHALL show exactly one label, and SHALL show none on a dead end or a spin.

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

`req~label-parentheses~2`

The shell SHALL put parentheses around the words of every label, including the bare words a sheet gives for a claimed edge.

Covers:

- `feat~navigation~1`

Needs: utest

#### A label is a real control

`req~label-focusable~2`

The shell SHALL make each label reachable by keyboard focus, SHALL name it with its words followed by the edge it controls, as in "(WORK), east edge", and SHALL show a ring around one focused by keyboard.

Covers:

- `feat~navigation~1`

Needs: itest

#### A label sits on its edge

`req~label-placement~1`

The shell SHALL centre each label along its edge with its outer side 16.6 units in from that edge, level on north and south, reading from bottom to top on west and from top to bottom on east.

Covers:

- `feat~navigation~1`

Needs: itest

#### A lean lights its label

`req~label-highlight~1`

WHILE a visitor leans toward an edge that shows a label, the shell SHALL show that label as paper on solid ink, and WHILE the pointer is over a claimed edge's label or the keyboard has focused it, SHALL show it as ink on solid paper.

Covers:

- `feat~navigation~1`

Needs: itest

#### Labels change when the move is over

`req~label-swap-on-finish~1`

WHILE a turn or an arrival is under way, the shell SHALL keep showing the labels of the sheet being left, and WHEN it has finished SHALL show those of the sheet landed on.

Covers:

- `feat~navigation~1`

Needs: utest

#### A hidden label gives up focus

`req~label-hidden-focus~1`

IF a focused label is hidden, THEN the shell SHALL move focus to the stage.

Covers:

- `feat~navigation~1`

Needs: itest

#### The labels look like neighbours' names

By eye: the labels read as small paper tags naming what lies beyond, clear over every sheet's art, and the sheet does not read as a menu.

## Routing, URLs and Per-Sheet Prerender

### Purpose

Every sheet has an address that can be shared, bookmarked and refreshed, and the browser's Back button works. Each sheet is also a real page in the built site, so it can load fast and be found.

### Scope

In: the History API router built on the navigator, one prerendered page per sheet, lazy loading of sheet modules. Out: how a Back or link looks (version 1 simply arrives; a richer approach is version 2).

### Behaviour

Each sheet has its own address and its own prerendered page: `/` for Crossroads, then `/workshop`, `/guild-hall`, `/exhibition`, `/drawing-room` and `/pumping-station`. A visitor who opens an address starts resting on that sheet with no turn, and the shell draws that sheet into what its page already holds. When a turn to another sheet begins the address changes to the destination, so Back in the middle of a turn returns to the sheet being left. A spin, a refusal, an arrival and a press on a claimed edge add no history entry. Back and Forward arrive, with no turn, on the sheet they name, as soon as it is ready. A sheet's module is loaded on demand, and leaning toward an edge starts loading the sheet beyond it, so a press is usually ready when it comes. An address that names no sheet gets the site's not-found page. A trailing slash redirects to the bare address, query strings and fragments are ignored, and capitals matter.

Each page has its own title, which the router also sets whenever the address changes:

| Address            | Title                                    |
| ------------------ | ---------------------------------------- |
| `/`                | Anthony Safford                          |
| `/workshop`        | Work · Anthony Safford                   |
| `/guild-hall`      | Consulting · Anthony Safford             |
| `/exhibition`      | Projects · Anthony Safford               |
| `/drawing-room`    | Contact · Anthony Safford                |
| `/pumping-station` | How this site was made · Anthony Safford |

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

`req~route-address-follows~2`

WHEN a turn to another sheet begins, the router SHALL push the destination sheet's address onto the browser's history, and SHALL push nothing for a spin.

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

`req~route-not-found~2`

IF an address names no sheet, THEN the site SHALL answer with its not-found page, which reads "There is no sheet at this address." and links to Crossroads.

Covers:

- `feat~navigation~1`

Needs: itest

#### Each page has its title

`req~route-title~1`

Each sheet's page SHALL carry that sheet's title, and the router SHALL set the title whenever the address changes.

Covers:

- `feat~navigation~1`

Needs: itest

#### The first sheet reuses its page

`req~shell-first-sheet-reuses-page~1`

WHEN the shell mounts the first sheet of a visit, it SHALL hand it the element that the prerendered page holds for that sheet, with its contents in place.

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

None.
