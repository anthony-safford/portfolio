---
parent: docs/INTENTION.md#the-site
refs: []
---

# Shared Pieces

The drawn pieces that more than one sheet uses: the robot Anth0x, the brass case plaque, the shine, the light cards and the motes. Each is made once, here, and every sheet that shows it takes it from here, so it looks the same wherever it appears. The area holds five board features, one section each. All of them cover the site's purpose, because a piece that is drawn once and reused is what a craftsman's care looks like across six sheets.

The boundary is simple. This area holds what a piece is: its drawing, its parts, its colours and the rules of its own small motions. The scene runtime (`src/scene`) and the sheets decide when and where a piece appears and moves. Shared pieces draw nothing on their own, and they are handed everything they need.

## Common Rules

### Purpose

Keep the pieces independent of the page, so that each can be tested alone and any sheet can place it.

### Scope

In: what a shared piece may take in and what it may not. Out: how the scene runtime produces those inputs (`src/scene`).

### Behaviour

A shared piece takes four kinds of input, all given by the scene or the sheet:

- _Pose_: the values that place its moving parts, such as an arm's angle or the eye's state.
- _Pointer_: the smoothed pointer position across the stage, from −0.6 to 0.6 of its width and height, or none when there is no pointer (touch has none).
- _Time passed_: the milliseconds since the last frame, which the shared ticker caps at 100.
- _Mode_: Normal or Reduced motion, and the quality tier (Full or Lite).

A shared piece never reads the page, the pointer, the screen or the time itself, and never asks for frames. The scene gives the inputs, and the piece answers with a drawing or a changed state. Everything in it can therefore be tested with no browser, as the core can.

Colour follows the token rules. A piece drawn as art takes plain colours resolved at build. A piece that is page markup, such as the plaque, reads the colour roles of the sheet it sits in.

### Criteria

#### Shared pieces take their inputs

`req~shared-inputs-given~1`

IF any file in `src/shared` reads the pointer, the page's size, or the time from the browser, or asks for animation frames itself, THEN the lint check SHALL fail.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### Shared pieces depend on tokens only

`req~shared-imports~1`

IF any file in `src/shared` imports from an area other than `src/tokens`, THEN the lint check SHALL fail.

Covers:

- `feat~site-purpose~1`

Needs: utest

### Open questions

None.

## Anth0x

### Purpose

Give the site one character who works in the places where the site is made and shown: a small riveted brass boiler on iron tracks, with one porthole eye and a funnel. He is the site's own invention, not a copy of any historical machine, and the drawing is made once so that he is the same on every sheet he appears on.

### Scope

In: his drawing in front, side and back views, his parts and the points they turn on, the eye's five states, his predecessor v.0, and his four tools. Out: what he does on a sheet (which jobs, in which order, where), which belongs to that sheet's spec. The sealed model sheet (`prototypes/mascot/index.html`) is the reference.

### Behaviour

**Name.** ANTH0X, spelled with a zero. His plate reads `ANTH0X` and `v.2`. The lettering ships as outlines, cut from Archivo 800 and JetBrains Mono, so the plate looks the same with or without those fonts loaded. His predecessor, v.0, is an invented older prototype in tin, and appears only as an exhibit in the Exhibition's Office case.

**Size and place.** He is drawn in robot units inside an 80 by 90 box, with his foot at (40, 88). A sheet places him by his foot and scales him with a single number.

**Parts.** The drawing is separate parts, so a sheet can move each one. Pivots are in robot units.

| Part      | Description                                                   | Pivot                             |
| --------- | ------------------------------------------------------------- | --------------------------------- |
| Eye       | one lens in a brass ring                                      | centre (40, 49)                   |
| Funnel    | toots                                                         | mouth (40, 9)                     |
| Boiler    | riveted brass, two copper bands; the whole of his body        | none                              |
| Left arm  | jointed iron, two-finger claw                                 | shoulder (14, 44), elbow (6, 54)  |
| Right arm | the same; he holds the grabber in it to reach a knob or a key | shoulder (66, 44), elbow (74, 54) |
| Tracks    | iron, three wheels a side                                     | none                              |
| Plate     | engraved brass, four slotted screws, on the back              | none                              |

**Eye states.** Five, and exactly one is shown at a time: _rest_ (a gilt pupil looking ahead), _looking_ (the pupil moved to look about), _happy_ (a smile in place of the pupil, when a job is done), _blink_ (a closed lid, momentary) and _lit_ (the lens glowing orange with a gilt pupil). A sheet or the scene chooses the state and when it changes.

**Views.** Front (in each of the five eye states), side and back. The side view shows the duster at his flank. The back view shows the plate.

**Kit.** Four tools, each drawn alone so that he can hold it: a spanner (for the pumping station's steam joints), a bath plug on its chain, a feather duster (cream and buff feathers, with one or two forge-orange), and the extendo grabber (three nested iron sections with brass collars at the butt and at each joint and a small two-pronged pincer at the tip; collapsed it stands upright 24 units above the hand, with the pincers open at 1 and shut at 0.25 of their span).

**Colour.** Every colour is a primitive, the same on every sheet. His colours do not take the mode of the sheet he stands in, because a character does not change colour with the room.

**Where he appears.** The Pumping Station and the Exhibition use the shared drawing. Crossroads draws him in ink and paper from its own source, restocking the bakery (Crossroads spec). He is capped at these three sheets for now; a further appearance is a change to this spec first.

### Criteria

#### The drawing is separate parts

`req~anth0x-parts~1`

Anth0x SHALL be built from the separate parts in the table above, each with its named pivot, so that a sheet can move any one of them without redrawing the others.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### Five eye states, one at a time

`req~anth0x-eye-states~1`

Anth0x SHALL have the eye states rest, looking, happy, blink and lit, and SHALL show exactly one of them at any time.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### The name is spelled with a zero

`req~anth0x-name~1`

The plate SHALL read `ANTH0X` with a zero and `v.2`, and the lettering SHALL be outlines, with no text element and no font reference.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### His colours are fixed

`req~anth0x-colour-fixed~1`

WHEN Anth0x is shown on any sheet, every colour in his drawing SHALL be the same primitive colour as on any other sheet.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### He is placed by his foot

`req~anth0x-foot-point~1`

The drawing SHALL put his foot at (40, 88) in an 80 by 90 box in every view, and a sheet SHALL place him by that point.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### He matches the sealed model sheet

`req~anth0x-parity~1`

Each view, in each eye state, SHALL differ from the sealed model sheet's drawing by no more than 0.1 per cent of its pixels, counting a pixel when any channel differs by more than 32 of 255.

Covers:

- `feat~site-purpose~1`

Needs: vtest

#### Only two sheets show him

`req~anth0x-appearances~1`

IF any sheet other than the Pumping Station and the Exhibition imports Anth0x, v.0 or his kit, THEN the lint check SHALL fail.

Covers:

- `feat~site-purpose~1`

Needs: utest

### Open questions

None.

## Case Plaque

### Purpose

Give the scenes their one kind of lettering that belongs inside the picture: a small gilt plate, engraved in capitals, fixed to a real object. It is how a case, a cabinet or a machine is named without a label floating over the scene.

### Scope

In: the plate's look, its two sizes, and its label. Out: which sheet shows a plaque and what it says (the sheet's spec); any ribbon lettering, which no sealed demo holds yet.

### Behaviour

A plaque is page markup, a real element with real text, not an image, so the label is set in the sheet's own face and is selectable. The plate is a gilt gradient (light at the top, darker at the foot) with a thin dark rim, a pale highlight line along its upper inside edge, and a soft shadow beneath. The label is JetBrains Mono, weight 700, in capitals, tracked at 0.14 em, in a dark brown with a pale cut shadow below the letters.

There are two sizes. _Large_ sets its label at 14 scene units and _Small_ at 11. The plate's own size is given by the sheet, and the label is centred in it. The sealed Exhibition uses one large plaque ("NO. 1") and a small one on each of the cases after it ("NO. 2" and on).

All the plaque's measures scale with the stage, as every other measure does.

Its colours are colour roles, so a plaque takes the mode of the sheet it sits in. The values the roles hold on the Exhibition are the sealed ones.

### Criteria

#### Two sizes, one set of lettering

`req~plaque-sizes~1`

A plaque SHALL come in Large, with its label at 14 scene units, and Small, with its label at 11, both in JetBrains Mono 700, in capitals, tracked at 0.14 em.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### The label is real text

`req~plaque-real-text~1`

A plaque's label SHALL be text in the page, and not part of an image.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### The label fits its plate

`req~plaque-label-fits~1`

IF a plaque's label is wider than its plate less a margin of one label height on each side, THEN the build check SHALL fail.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### A plaque takes its sheet's colours

`req~plaque-sheet-colour~1`

WHEN a plaque is mounted, every colour in it SHALL be the value that the sheet's mode gives to the plaque's colour roles.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### The plaque matches the sealed look

`req~plaque-parity~1`

The Large and Small plaques on the Exhibition SHALL differ from the sealed demo's by no more than 0.1 per cent of their pixels, counting a pixel when any channel differs by more than 32 of 255.

Covers:

- `feat~site-purpose~1`

Needs: vtest

### Open questions

None.

## Shine

### Purpose

Give each sheet's hero one living highlight: a glint that slides across a piece of metal or glass as the pointer moves. It is the single exception to the fixed light of a scene, and it is what makes the surface read as polished.

### Scope

In: the glint's drawing, what it is clipped to, and how its offset follows the pointer. Out: the pointer's smoothing (the scene runtime), and the sheet's choice of which metal or glass takes a glint, with the offset formulas that are not a straight multiple of the pointer (the Workshop and the Exhibition: their own specs).

### Behaviour

A glint is a soft band of gradient fill, or two: where a sheet's spec gives no bands of its own it is two slanted bands, a wider one with a soft gradient fill and a narrow pale one at 30 per cent opacity beside it. The Crossroads, the Exhibition, the Pumping Station and the Workshop set their own bands in their sheet specs (the Pumping Station's is one upright band, 80 by 140 units, fading to nothing at both sides; the Exhibition's is one smooth band). It is clipped to the shape of the metal or glass it lies on, so nothing of it shows outside that shape. It is a plain gradient fill, with no live filter.

The glint's offset is a multiple of the smoothed pointer's horizontal position, along the scene's horizontal. The multiples in the sealed demos are:

| Sheet           | Glints                                              | Offset                                                 |
| --------------- | --------------------------------------------------- | ------------------------------------------------------ |
| Crossroads      | 1, on the roundel's ring                            | pointer × 150                                          |
| Workshop        | 3                                                   | follows the pointer by its own formula (Workshop spec) |
| Guild Hall      | 3, one on each of the three shields over the portal | pointer × 420                                          |
| Exhibition      | 21, on the case glass                               | follows the pointer across each case (Exhibition spec) |
| Drawing Room    | 2                                                   | pointer × 360                                          |
| Pumping Station | 1                                                   | pointer × 1100                                         |

When the motion mode is Reduced, or there is no pointer, the offset is zero and the glint rests.

### Criteria

#### A glint is clipped to its surface

`req~shine-clipped~1`

Every glint SHALL be clipped to the shape of the metal or glass it lies on.

Covers:

- `feat~site-purpose~1`

Needs: vtest

#### A glint is a plain fill

`req~shine-plain-fill~1`

IF a glint's drawing contains a filter, a blur or a blend mode, THEN the build check SHALL fail.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### The glint follows the pointer

`req~shine-follows-pointer~1`

WHEN the smoothed pointer is at horizontal position x, a glint on Crossroads, Guild Hall, Drawing Room or Pumping Station SHALL be offset by x times the multiple in the table above.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### It rests without a pointer or in Reduced

`req~shine-rests~1`

WHILE the motion mode is Reduced or there is no pointer, every glint SHALL have an offset of zero.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### Each sheet has its sealed glints

`req~shine-set~1`

Each sheet SHALL ship exactly the number of glints in the table above.

Covers:

- `feat~site-purpose~1`

Needs: utest

### Open questions

None.

## Light Cards

### Purpose

Make a scene feel lit from its own openings and fires. A light card is a soft, see-through layer laid over the art: a _glow_ that brightens where light falls, and a _shade_ that darkens where the cut cards shut it out. Together they give the paper layers their sun and their shadows without any picture ever being repainted.

### Scope

In: the two kinds of card, their blend, their drift and their span, and the Lite form. Out: where a sheet's openings and fires are, and so the shapes of its cards (each sheet's spec); the choice between Full and Lite (`src/scene`).

### Behaviour

**Two kinds.** A glow lightens the art beneath it (screen blend) and a shade darkens it (multiply blend). Every sheet has a glow; every sheet except Crossroads has a shade. Crossroads is monochrome and has light only.

**One fixed light.** A scene has one light. Its cards fall away from its sources, and the shapes are drawn once at build and never change. Cards never move with the pointer as the art does, apart from the small drift below, which holds each card against the opening it belongs to.

**Drift.** A card drifts a little with the pointer, at the amplitude of the layer that holds its source, so that a beam stays on its window as the window moves. The sealed values, in scene units:

| Sheet           | Glow | Shade |
| --------------- | ---- | ----- |
| Crossroads      | 8    | none  |
| Workshop        | 6    | 0     |
| Guild Hall      | 8    | 0     |
| Exhibition      | 8    | 12    |
| Drawing Room    | 8    | 0     |
| Pumping Station | 6    | 0     |

**Span.** A card covers its layer: 1600 by 900 units, drawn on a view box with the overscan around it. The Exhibition's cards are 2400 units wide, from −720, because its hall extends past the stage.

**Colour.** Each sheet's cards take the sheet's glow and shade colours, resolved at build as plain colour. A see-through colour is one token with its alpha inside it.

**Lite.** When the scene runs the Lite quality tier, the two blends are replaced by plain translucent gradients of the same shapes, so that nothing needs a blend at draw time. The shapes and drift are unchanged.

### Criteria

#### Glow and shade, and Crossroads has no shade

`req~light-kinds~1`

Each sheet SHALL have a glow card, and each sheet except Crossroads SHALL have a shade card.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### Full blends them

`req~light-blend~1`

WHILE the quality tier is Full, a glow card SHALL be drawn with the screen blend and a shade card with the multiply blend.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### Lite uses no blend

`req~light-lite-no-blend~1`

WHILE the quality tier is Lite, no light card SHALL be drawn with a blend mode, and each SHALL be a plain translucent gradient of the same shape.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### A card is drawn once

`req~light-static~1`

IF a light card's drawing contains a filter or an animation, THEN the build check SHALL fail.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### The drift is the sealed drift

`req~light-drift~1`

Each card's drift amplitude SHALL be the value in the table above.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A card covers its layer

`req~light-span~1`

A light card SHALL cover its layer's span: 1600 by 900 units with the overscan on every side, except the Exhibition's, which SHALL cover 2400 by 900 units from −720.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A card has its sheet's colours

`req~light-sheet-colour~1`

Each card SHALL use the glow or shade colour that its sheet's mode gives, written as plain colour at build.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### The cards match the sealed demos

`req~light-parity~1`

Each sheet's cards, drawn alone over the same plain backing, SHALL differ from the sealed demo's by no more than 0.1 per cent of their pixels, counting a pixel when any channel differs by more than 32 of 255.

Covers:

- `feat~site-purpose~1`

Needs: vtest

### Open questions

None.

## Motes

### Purpose

Give every sheet something that always drifts: fine particles that fit the place, such as dust in window light. They are small, they twinkle, and they brighten where light falls, so a still scene is never still.

### Scope

In: the ambient mote field, its rules of drift and brightness, its drawing, and its rest state. Out: where a sheet's light falls and where its motes begin (each sheet's spec); the particles a sheet draws for its own events, such as embers, steam, spray and the Guild Hall's salute smoke, which stay with the sheet that draws them.

### Behaviour

**A mote.** Each has a position, a velocity, a depth between 6 and 30, a radius, and a twinkle phase. A field is a list of motes, started from a seed so that the same seed always gives the same field. The sealed seed is 20261208.

**Each step.** The twinkle phase advances by the time passed. The velocity is pulled toward a slow wandering target (a sum of sine waves of the phase and the mote's height), is slowed by drag, and is nudged a little up and to the left. The position advances by the velocity. A mote that leaves one edge of the drawing appears again at the opposite edge, or a little below the top when it has gone off the foot.

**Brightness.** A mote's alpha is a base floor plus a gain where the sheet's light falls (a value from 0 to 1, from the sheet's light mask), times a twinkle of 75 to 100 per cent. A mote in the light is up to 40 per cent bigger. A mote with an alpha under 0.02 is not drawn.

**Depth.** The drawn position shifts against the smoothed pointer by its depth, so that nearer motes drift further, as the layers do.

**Drawing.** One canvas draws the whole field: one filled circle per mote, with no shadow, no blur and no gradient. The canvas is a fixed layer in the scene and is cleared and redrawn each frame.

**Per sheet.** The sheets differ only in their recipe. Counts, colours and ranges as in the sealed demos:

| Sheet           | Motes | Colours                           | Radius      | Alpha        |
| --------------- | ----- | --------------------------------- | ----------- | ------------ |
| Crossroads      | 22    | white                             | 1.2 to 2.5  | 0.9          |
| Workshop        | 120   | warm beige, cream                 | 0.85 to 3.4 | 0.05 to 0.80 |
| Guild Hall      | 190   | pale green-grey, pale green-white | 0.83 to 3.3 | 0.04 to 0.85 |
| Exhibition      | 180   | cream                             | 0.8 to 3.1  | 0.02 to 0.72 |
| Drawing Room    | 160   | pale grey-white                   | 0.84 to 2.9 | 0.03 to 0.68 |
| Pumping Station | 190   | cream                             | 0.7 to 2.8  | 0.02 to 0.68 |

Each sheet's own spec gives its areas of start and its light mask.

**Reduced motion.** The field does not step and the depth shift is zero. The motes are drawn at their seeded rest positions, so the scene still shows its particles.

**Lite.** The field draws every other mote.

### Criteria

#### The same seed gives the same field

`req~motes-seeded~1`

WHEN a field is started from a seed, it SHALL have the same motes in the same places every time, and SHALL use no unseeded random numbers.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### Each sheet has its recipe

`req~motes-recipe~1`

Each sheet's mote field SHALL have the count, colours, radius range and alpha range in the table above.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A mote stays in the drawing

`req~motes-wrap~1`

WHEN a mote's position passes an edge of the drawing, it SHALL reappear at the opposite edge, or just below the top when it has passed the foot.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### Light brightens a mote

`req~motes-light-gain~1`

A mote where the light mask is 1 SHALL have a higher alpha and up to 40 per cent more radius than the same mote where the mask is 0.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A faint mote is skipped

`req~motes-faint-skipped~1`

IF a mote's alpha is under 0.02, THEN it SHALL NOT be drawn.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### Reduced motion rests the field

`req~motes-reduced-rest~1`

WHILE the motion mode is Reduced, the field SHALL NOT move, the depth shift SHALL be zero, and the motes SHALL be drawn at their seeded rest positions.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### Lite draws half

`req~motes-lite-half~1`

WHILE the quality tier is Lite, the field SHALL draw every other mote.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A mote costs one plain fill

`req~motes-plain-draw~1`

The field's drawing SHALL use one filled circle per mote and SHALL NOT set a shadow, a blur, a filter or a gradient.

Covers:

- `feat~site-purpose~1`

Needs: utest

### Open questions

None.
