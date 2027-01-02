---
parent: docs/INTENTION.md#navigation
refs: [behaim-erdapfel-1492]
---

# Core

The pure-TypeScript heart of the site: the map of sheets and the navigator that moves a visitor across it. Nothing here touches the page, measures time or uses the network, so everything in it can be tested without a browser. It holds two board features: Map and Navigator Core, and Motion Core and Motion Tokens (whose token values are specified in `src/tokens/SPEC.md`). It also holds the types of the sheet contract, whose behaviour is specified in `src/shell/SPEC.md`.

## Map and Navigator Core

### Purpose

The map decides which sheet lies beyond each edge of each sheet, and the navigator turns a visitor's lean and presses into moves between them. Together they let visitors handle the portfolio "as if handling a real map and its pages" (Navigation), and, because the only way anywhere is through an edge, they keep the deliberate friction of a site that is explored rather than processed.

### Scope

In: the map data (six sheets and their places), the rule that says what lies beyond each edge, the navigator's states and the events that move it between them.

Out: how any of it looks or sounds (the shell and the sheets), how long a turn takes (Motion Core and Motion Tokens), the words on edge labels and on dead-end notes (shell and sheets), URLs and the browser's Back button (shell routing), input devices (shell input). Any travel animation for links and Back is version 2 (one idea: a sailing screen); for now they simply arrive.

### Behaviour

**The map.** Six sheets sit on a grid, each at a coordinate. Crossroads is the centre (0,0). Workshop is east of it (1,0), Guild Hall west (-1,0), Exhibition north (0,1), Drawing Room south (0,-1), and Pumping Station two turns south (0,-2). The map is plain data. Adding a sheet later means adding a coordinate, not changing the rules.

**What lies beyond an edge.** Every sheet has four edges (north, east, south, west) and each one has exactly one outcome:

- _North and south_ lead to the sheet in the neighbouring grid cell, if one exists. If none exists, the edge is a **dead end**. The dead ends are north of Exhibition, south of Pumping Station, and both north and south of Workshop and Guild Hall. There are no corner exits, only real neighbours.
- _East and west_ travel along the sheet's row and wrap round like a globe (Behaim's Erdapfel, 1492): east of the last sheet in a row is the first, so east of Workshop is Guild Hall and west of Guild Hall is Workshop. A wrap is an ordinary turn. When a row holds one sheet, that sheet is both neighbours: the edge is a **spin**, and the sheet turns all the way round and lands on itself. A sheet may claim its east and west edges for its own use, as the Exhibition does to walk its hall: the map data marks them, the navigator treats a claimed edge as neither a turn nor a spin, and the shell hands presses on it to the sheet.

**The navigator.** It is a small state machine that is fed events and reports its state. It is always in one of five states:

- _Resting_ on a sheet.
- _Leaning_ toward an edge that leads somewhere (a dead end or a claimed edge cannot be leaned toward, and stays flat; a dead end is refused when pressed, and a press on a claimed edge does nothing here, since the shell hands it to the sheet), with a progress from 0 to 1. This is the sheet's corner lifting as the visitor hovers or drags. Releasing a lean ends it with no move, unless it is released past halfway (a touch drag), which commits the turn.
- _Turning_ from one sheet to the next, or round to the same sheet for a spin.
- _Refusing_: the failed attempt at a dead end, which carries a count of how many times the visitor has tried this edge on this sheet, so the shell can escalate its notes. The count belongs to the sheet: it starts again at one whenever the visitor has left the sheet and come back. The visitor has left only once a turn or an arrival finishes on another sheet. A spin lands on the sheet it left, and a move cut short goes nowhere, so the count carries on through both.
- _Arriving_ at a sheet, holding both the sheet still showing and the destination.

The navigator never measures time, so it has no timers and never asks the computer what time it is. The shell tells it when a turn or refusal has finished, and the shell, not the navigator, knows how long that takes.

While a turn, a spin, a refusal or an arrival is under way, input is locked: presses and leans are ignored and not queued. An interrupt or speed-up was rejected, since a real page cannot be hurried.

A link or the browser's Back can ask for a sheet that is not next door. In version 1 the navigator does not turn through the sheets between: it **arrives**. The sheet showing stays until the shell reports that the destination is ready, and then the navigator rests on it, with no turn.

An arrival wins over a move in progress: if Back arrives mid-turn, the turn is cut short, since the page address must match the sheet, and the sheet showing is the one the turn was leaving. A new arrival replaces the destination of one still waiting. The navigator cannot tell one finish from another, so the shell must cancel the completion of any move it cuts short.

A navigator starts at whichever sheet it is given, so a visitor who arrives by a link to Workshop starts resting on Workshop.

### Criteria

#### Six sheets at their places

`req~map-six-sheets~1`

The map SHALL hold exactly six sheets at these coordinates: Crossroads (0,0), Workshop (1,0), Guild Hall (-1,0), Exhibition (0,1), Drawing Room (0,-1) and Pumping Station (0,-2).

Covers:

- `feat~navigation~1`

Needs: utest

#### No two sheets share a place

`req~map-places-unique~1`

The map SHALL NOT hold two sheets at the same coordinate.

Covers:

- `feat~navigation~1`

Needs: utest

#### Vertical edges lead to the neighbouring cell

`req~edge-vertical-neighbour~1`

WHEN a visitor moves north or south from a sheet and a sheet exists in the neighbouring grid cell, the map SHALL report that sheet as the destination.

Covers:

- `feat~navigation~1`

Needs: utest

#### Vertical edges end

`req~edge-vertical-dead-end~1`

IF no sheet exists in the neighbouring grid cell, THEN the map SHALL report the north or south edge as a dead end.

Covers:

- `feat~navigation~1`

Needs: utest

#### Rows wrap east and west

`req~edge-row-wraps~1`

WHEN a visitor moves east or west from a sheet that shares its row with other sheets, the map SHALL report the next sheet along the row in that direction, and past the end of the row SHALL report the sheet at the other end.

Covers:

- `feat~navigation~1`

Needs: utest

#### A row of one spins

`req~edge-row-of-one-spins~1`

IF a sheet is alone in its row and has not claimed its east and west edges, THEN the map SHALL report both as a spin, with the sheet itself as the destination; and a claimed edge SHALL be reported as claimed, with no destination.

Covers:

- `feat~navigation~1`

Needs: utest

#### No corner exits

`req~edge-no-diagonals~1`

The map SHALL offer only north, east, south and west as directions of travel.

Covers:

- `feat~navigation~1`
- `feat~explored-not-processed~1`

Needs: utest

#### The navigator starts resting

`req~navigator-starts-resting~1`

WHEN a navigator is created with a sheet from the map, it SHALL be resting on that sheet.

Covers:

- `feat~navigation~1`

Needs: utest

#### An unknown sheet is refused

`req~navigator-unknown-start~1`

IF a navigator is created with a sheet that is not on the map, THEN it SHALL fail with an error and SHALL NOT choose a sheet of its own.

Covers:

- `feat~navigation~1`

Needs: utest

#### A press turns to the neighbour

`req~navigator-press-turns~1`

WHEN a visitor presses an edge that leads to a sheet and the navigator is resting or leaning, the navigator SHALL turn toward that sheet in the direction pressed.

Covers:

- `feat~navigation~1`

Needs: utest

#### A turn ends on its destination

`req~navigator-turn-ends~1`

WHEN the shell reports that a turn has finished, the navigator SHALL rest on the sheet it turned to.

Covers:

- `feat~navigation~1`

Needs: utest

#### Leaning reports where the visitor leans

`req~navigator-lean-reported~1`

WHILE the visitor leans toward an edge, the navigator SHALL report that edge and a progress between 0 and 1, so the sheet's lift and the colour seep can follow it.

Covers:

- `feat~navigation~1`

Needs: utest

#### A dead end cannot be leaned toward

`req~navigator-no-lean-at-dead-end~1`

IF a visitor leans toward an edge that is a dead end, THEN the navigator SHALL stay resting and SHALL report no lean.

Covers:

- `feat~navigation~1`

Needs: utest

#### Releasing a short lean does nothing

`req~navigator-short-release~1`

WHEN a lean is released at no more than halfway, the navigator SHALL return to resting on the same sheet without turning.

Covers:

- `feat~navigation~1`

Needs: utest

#### Releasing a long lean turns

`req~navigator-long-release~1`

WHEN a lean toward an edge that leads to a sheet is released at more than halfway, the navigator SHALL turn toward that sheet.

Covers:

- `feat~navigation~1`

Needs: utest

#### A dead end refuses

`req~navigator-dead-end-refuses~1`

WHEN a visitor presses an edge that is a dead end, the navigator SHALL enter the refusing state and SHALL stay on the same sheet.

Covers:

- `feat~navigation~1`

Needs: utest

#### Refusals are counted

`req~navigator-refusals-counted~1`

WHEN a visitor is refused at the same dead end again without having left the sheet, the navigator SHALL report a higher count of refusals than before, so the notes can escalate.

Covers:

- `feat~navigation~1`

Needs: utest

#### Leaving a sheet resets its refusals

`req~navigator-refusals-reset~2`

WHEN a turn or an arrival has finished on another sheet, the navigator SHALL count that sheet's refusals from one again; a move that is cut short, or that finishes on the sheet already showing, SHALL keep the count.

Covers:

- `feat~navigation~1`

Needs: utest

#### A spin turns round

`req~navigator-spin-turns~1`

WHEN a visitor presses a spin edge, the navigator SHALL turn, and on finishing SHALL rest on the same sheet.

Covers:

- `feat~navigation~1`

Needs: utest

#### A link or Back starts an arrival

`req~navigator-arrives~2`

WHEN the shell asks the navigator to arrive at a sheet on the map, the navigator SHALL enter the arriving state without turning, whatever it was doing, holding that sheet as the destination and the sheet showing; during a turn, the sheet showing is the one the turn was leaving.

Covers:

- `feat~navigation~1`

Needs: utest

#### An arrival ends on its destination

`req~navigator-arrival-ends~1`

WHEN the shell reports that an arrival has finished, the navigator SHALL rest on its destination.

Covers:

- `feat~navigation~1`

Needs: utest

#### A new arrival replaces the last

`req~navigator-arrival-replaced~1`

WHEN the shell asks to arrive while an arrival is waiting, the navigator SHALL replace the destination and SHALL keep the sheet showing.

Covers:

- `feat~navigation~1`

Needs: utest

#### Arriving at an unknown sheet is refused

`req~navigator-unknown-arrival~1`

IF the shell asks the navigator to arrive at a sheet that is not on the map, THEN the navigator SHALL fail with an error and SHALL stay where it is.

Covers:

- `feat~navigation~1`

Needs: utest

#### Input is locked while a move plays

`req~navigator-input-locked~2`

WHILE a turn, a refusal or an arrival is under way, the navigator SHALL ignore every press and lean, and SHALL NOT queue them for later.

Covers:

- `feat~navigation~1`
- `feat~explored-not-processed~1`

Needs: utest

#### The navigator measures no time

`req~navigator-no-timekeeping~1`

The navigator SHALL change state only when it is given an event, and SHALL NOT read the system time or set a timer.

Covers:

- `feat~navigation~1`

Needs: utest

### Open questions

None.

## Motion Core and Motion Tokens

### Purpose

Give every moving part of the site one clock, one way to start an animation and one way to honour a visitor's wish for less motion, so a sheet cannot drift out of step with the rest or ignore the setting.

### Scope

In: the motion mode (Normal or Reduced), the shared ticker, and the animation adapter. Out: the token values and how they reach the page (`src/tokens`), what any animation looks like (the shell and the sheets), and the navigator's rules (above).

### Behaviour

**The motion object.** `createMotion` takes the token values for both modes, the mode, a frame source, an animate function and a way to report a failure, and returns one object: the mode, the values for that mode, `setMode`, `watchMode`, `join` for the ticker and `animate` for the adapter. The shell's start-up builds it once and hands it to everything that moves, sheets through `mount`. The core keeps no instance of its own, so nothing is ever used before it is set up, and a test hands in a fake. The core defines the types of the values and is handed the values.

**Mode.** A motion object holds one motion mode, Normal or Reduced. The mode is a required argument of `createMotion`, so there is no hidden default. The core never looks at the visitor's system setting itself: one shell module reads it, passes the first mode and listens for changes. `watchMode` calls back after each change and returns the way to stop. Everything that moves reads its values through the motion object, so no renderer branches on a flag.

**Ticker.** One shared ticker drives every per-frame update on the site. It takes a frame source: the browser's frame callback in the page, a hand-wound one in tests. Each frame it gives every subscriber the milliseconds since the previous frame, never more than 100; the first frame after it starts reports 0. A subscriber that joins is first called on the next frame, and one that leaves is not called again, so an unmounted sheet never hears a frame. An error from one subscriber is reported, and the others still run. A hidden tab pauses frames, so the first frame back would otherwise report a gap of minutes and fling every moving part to its end; capped, the site resumes where it left off. When nothing is subscribed it asks for no more frames.

**Adapter.** Animations that need keyframes go through one thin adapter, which hides the animation library behind an interface the shell and sheets share. The core defines that interface and holds no library code; the binding to Motion (MIT, chosen because it is small and can be swapped) sits in the shell, because Motion animates page elements and the core touches no page. Nothing else imports it, and the full timeline build loads lazily per sheet only where choreography needs it. An animation reports its completion once, which is how the shell learns a turn has finished.

The call is `animate(element, { keyframes, offsets, durationMs, easing }, onFinish)`, and it returns the way to cancel. `keyframes` holds one array per property, and `offsets` may be left out. `easing` is one cubic bezier, as four numbers, for the whole run, or an array with one for each step. After a finish or a cancel the element's inline styles are as they were before. A caller cancels an animation before animating the same property of the same element again, because the library stops the earlier one, keeps its pose and never reports it. There is no delay option: one animation follows another by starting when the first finishes, as the failed attempt's shake follows its strain, and cancelling covers whichever is running. The binding saves and restores the inline styles, since the library writes the final value into them; it always passes an easing, since the library's default is ease-out; it passes easings as four numbers, since a `cubic-bezier(...)` string becomes linear without a word; and it converts milliseconds to the library's seconds.

### Criteria

#### The core holds a motion mode

`req~motion-mode-input~2`

A motion object SHALL hold exactly one motion mode, Normal or Reduced, and SHALL be given it, both when it is created and when it changes.

Covers:

- `feat~navigation~1`

Needs: utest

#### A change of mode applies at once

`req~motion-mode-live~2`

WHEN the motion mode changes while a sheet is showing, the core SHALL use the new mode's values from the next read, without a reload, and SHALL tell every watcher that has not stopped.

Covers:

- `feat~navigation~1`

Needs: utest

#### Only one place reads the setting

`req~motion-setting-read-once~2`

The hand-written code of the site SHALL read the visitor's reduced-motion system setting in exactly one place.

Covers:

- `feat~navigation~1`

Needs: utest

#### One ticker for every frame

`req~motion-single-ticker~2`

WHILE any number of subscribers are running, the ticker SHALL ask its frame source for one frame per frame, and SHALL call each subscriber once per frame with the milliseconds since the previous frame, or 0 on the first frame after it starts. A subscriber that joins SHALL first be called on the next frame, one that leaves SHALL NOT be called again, and an error from one SHALL be reported and SHALL NOT stop the others.

Covers:

- `feat~navigation~1`

Needs: utest

#### An idle ticker stops

`req~motion-ticker-idle~1`

WHEN the last subscriber leaves, the ticker SHALL stop asking for frames, and WHEN a subscriber joins again, SHALL start asking again.

Covers:

- `feat~navigation~1`

Needs: utest

#### The core imports nothing from the site

`req~core-imports-nothing~1`

IF any file in `src/core` imports from any other part of the site, THEN the lint check SHALL fail.

Covers:

- `feat~navigation~1`

Needs: utest

#### The animation library has one door

`req~motion-adapter-only~1`

No file other than the adapter's binding in the shell SHALL import the animation library, and no file in `src/core` SHALL import it.

Covers:

- `feat~navigation~1`

Needs: utest

#### A long gap is capped

`req~motion-ticker-gap-cap~1`

WHEN a frame arrives more than 100 milliseconds after the previous one, the ticker SHALL report 100 milliseconds to its subscribers.

Covers:

- `feat~navigation~1`

Needs: utest

#### An animation finishes once

`req~motion-finish-once~2`

WHEN an animation started through the adapter completes, the adapter SHALL report completion exactly once, and SHALL report nothing if it was cancelled. Either way it SHALL leave the element's inline styles as they were before.

Covers:

- `feat~navigation~1`

Needs: utest

### Open questions

None.
