---
parent: docs/INTENTION.md
refs: []
---

# Tokens

The named values every sheet and the shell draw from: motion, colour, type and space, together with the self-hosted fonts the type tokens name. It holds three board features: Motion Tokens (with Motion Core, in `src/core/SPEC.md`), Design Tokens in Code (colour, type and space), and Self-Hosted Fonts. Motion criteria cover Navigation; the rest cover the site's purpose, because a craftsman's care shows in values that are named once and reused rather than typed again.

The values come from the sealed demos. Each snapshot is extracted from the demo code of the sheet it belongs to, and Figma's Library, which records the same values, is a check and never a source.

## Motion Tokens

### Purpose

Keep every timing, distance and angle of the site's motion in one set of named values, each with a Normal and a Reduced value, so that reduced motion is a second column of the same table and not a second code path.

### Scope

In: the motion token names and values, their two modes, and how they reach the page. Out: how the core uses them (`src/core`), what any motion looks like (the shell and the sheets). The tokens for a sheet's arrival effect join the table when tile work designs that effect, and the depth and ruled-line tokens are used when the scene runtime is written.

### Behaviour

The repo holds one snapshot of the motion tokens per mode, in DTCG JSON. The site does not depend on Figma being available: the committed snapshots are what the build reads, and the Figma Motion collection is a record of them. The two snapshots are `src/tokens/motion-normal.tokens.json` and `src/tokens/motion-reduced.tokens.json`. A generator in `tools/tokens/`, given the folder that holds them, writes `motion.css`, with the Normal values on `:root` and the Reduced values inside `@media (prefers-reduced-motion: reduce)`, and `motion.ts`, a plain `as const` object with no imports, holding both sets. Both are written into `src/tokens` and committed. The build runs the generator before Astro, the generator fails on a value that breaks the Reduced rule below, and a test fails when the committed outputs are stale. The page imports `motion.css`; `tokens.css` belongs to Design Tokens in Code.

A snapshot types every number as DTCG `number` and every easing as `cubicBezier`. A flag is 0 or 1 in the snapshot and a boolean in `motion.ts`. A CSS property is named `--motion-` and the token path in kebab case with its suffix kept, as in `--motion-turn-duration-ms`. A value whose name ends in `Ms`, `Deg` or `Px` takes that CSS unit; units of the stage, ratios and flags have none.

The values are the sealed prototype's. The rule behind the Reduced column is to keep the meaning and remove the travel: large movement, parallax and scaling go, and colour, opacity and small in-place changes stay.

| Token                  | Normal          | Reduced         | Effect in Reduced                                     |
| ---------------------- | --------------- | --------------- | ----------------------------------------------------- |
| `turn.durationMs`      | 760             | 0               | The sheet changes at once, hidden under the fade      |
| `travel.fadeMs`        | 0               | 200             | The fade                                              |
| `lean.liftDeg`         | 11              | 0               | No lift                                               |
| `refuse.strainMs`      | 1500            | 0               | No failed attempt                                     |
| `refuse.shakeMs`       | 460             | 0               | No head shake                                         |
| `refuse.flashMs`       | 0               | 400             | The edge flashes instead                              |
| `note.lifeMs`          | 5200            | 5200            | The note is still pinned                              |
| `seep.fillHalfLifeMs`  | 380             | 380             | Seep unchanged                                        |
| `seep.drainHalfLifeMs` | 250             | 250             | Seep unchanged                                        |
| `arrival.popMs`        | 850             | 0               | Scene layers appear in place                          |
| `arrival.staggerMs`    | 90              | 0               | Layers do not wait for one another                    |
| `arrival.firstDelayMs` | 60              | 0               | The first layer does not wait                         |
| `arrival.foldDeg`      | 84              | 0               | Layers start upright                                  |
| `depth.travelScale`    | 1               | 0               | Parallax off during travel                            |
| `depth.driftScale`     | 1               | 0               | No pointer drift                                      |
| `pointer.halfLifeMs`   | 187             | 187             | Smoothing unchanged: the target is already the centre |
| `rule.bendPx`          | 46              | 0               | Ruled lines stay straight                             |
| `ambient.isPlaying`    | true            | false           | Sways and flickers paused                             |
| `lift.letterMs`        | 780             | 0               | The letter appears upright at once                    |
| `lift.recordMs`        | 980             | 0               | The record appears upright at once                    |
| `lift.closeMs`         | 560             | 0               | A lifted sheet goes down at once                      |
| `lift.veilMs`          | 700             | 0               | The veil appears at once                              |
| `hover.riseMs`         | 250             | 250             | The small rise stays: in place                        |
| `clock.tickMs`         | 120             | 0               | The second hand steps without the kick                |
| `turn.easing`          | [.45,.05,.3,1]  | [.45,.05,.3,1]  | Unused: the turn takes no time                        |
| `turn.shadeEasing`     | [0,0,.58,1]     | [0,0,.58,1]     | Unused: there is no leaf to shade                     |
| `lean.releaseMs`       | 320             | 0               | No lifted edge to fall back                           |
| `lean.releaseEasing`   | [.3,.6,.3,1.25] | [.3,.6,.3,1.25] | Unused                                                |
| `travel.easing`        | [0,0,1,1]       | [0,0,1,1]       | The fade is linear                                    |
| `refuse.fallEasing`    | [.5,0,.9,.4]    | [.5,0,.9,.4]    | Unused                                                |
| `refuse.pushEasing`    | [.2,.6,.4,1]    | [.2,.6,.4,1]    | Unused                                                |
| `refuse.shakeEasing`   | [0,0,.58,1]     | [0,0,.58,1]     | Unused                                                |
| `note.easing`          | [0,0,.58,1]     | [0,0,.58,1]     | The fade of the note is unchanged                     |
| `note.enterRiseUnits`  | 14              | 0               | The note does not drift in                            |
| `note.enterScale`      | 1.04            | 1               | The note does not shrink into place                   |
| `note.exitDropUnits`   | 4               | 0               | The note does not drop as it leaves                   |

### Criteria

#### Every token has both modes

`req~motion-token-both-modes~1`

The motion token set SHALL give every token a value in both Normal and Reduced.

Covers:

- `feat~navigation~1`

Needs: utest

#### The values are the sealed ones

`req~motion-token-values~4`

The motion token set SHALL hold the tokens and values in the table above, in both modes.

Covers:

- `feat~navigation~1`

Needs: utest

#### Reduced removes the travel

`req~motion-reduced-no-travel~2`

IF any of `turn.durationMs`, `lean.liftDeg`, `lean.releaseMs`, `refuse.strainMs`, `refuse.shakeMs`, `arrival.popMs`, `arrival.staggerMs`, `arrival.firstDelayMs`, `arrival.foldDeg`, `depth.travelScale`, `depth.driftScale`, `rule.bendPx`, `lift.letterMs`, `lift.recordMs`, `lift.closeMs`, `lift.veilMs`, `clock.tickMs`, `note.enterRiseUnits` or `note.exitDropUnits` is above zero in Reduced, or `note.enterScale` is not 1 in Reduced, THEN the token check SHALL fail the build.

Covers:

- `feat~navigation~1`

Needs: utest

#### One snapshot per mode is committed

`req~motion-token-snapshots~1`

The repo SHALL hold one DTCG JSON snapshot of the motion tokens per mode, and the build SHALL read from them.

Covers:

- `feat~navigation~1`

Needs: utest

#### The build writes the two outputs

`req~motion-token-outputs~2`

WHEN the build runs, it SHALL write `motion.css` with the Normal values on `:root` and the Reduced values inside `@media (prefers-reduced-motion: reduce)`, and SHALL write `motion.ts` holding both sets.

Covers:

- `feat~navigation~1`

Needs: utest

### Open questions

None.

## Design Tokens in Code

### Purpose

Hold every colour, text style and measure of the sheets as named values in the repo, so that no sheet types a colour or a size again and a change is made in one place.

### Scope

In: colour, type and space tokens, their committed snapshots, and how they reach the page. Out: motion tokens (above), the fonts' files (Self-Hosted Fonts, below), and how art layers are drawn and optimised (the asset pipeline).

### Behaviour

**Snapshots.** Colour, type and space each have one committed snapshot in DTCG JSON, read by the build in the same way as the motion snapshots. A build step writes `tokens.css` and `tokens.ts` from them.

**Colour has two layers.** Primitives are the named colours (121 from the sealed demos' palettes and blends, each blend recorded with its recipe, plus about 95 for the shared pieces' light, shine and plaque colours). Roles are what a sheet asks for: sky, far, depth 0 to 4, cut, accent, paper, tint, glow, shine and the card shadow numbers. Each of the six sheets gives every role a value, and that set of values is the sheet's mode. A sheet's root carries its mode, so a shared piece such as a light card or the case plaque changes colour with the sheet it sits in without being told. Fixed pieces, such as Anth0x, read primitives and keep their colour on every sheet.

**No colour is written out.** Every colour in hand-written source is a token. The sealed demos are prototypes and sit outside this rule, but it bites when a sheet is ported: measured on 20 Dec, they write out between 9 (Crossroads) and 130 (Guild Hall) colours that no primitive holds, 373 in all, some repeated between sheets, mostly props, text and small details. The rule applies to the port: each sheet's port adds a sheet-local set of tokens for the colours its palette does not hold, extracted from the sealed demo, named by sheet and role, and kept in that sheet's own snapshot. Near-duplicates are kept as sealed and not merged, so every sheet stays exactly as approved, at the cost of larger sets (up to about 130 on Guild Hall). A see-through colour is its own token with the alpha inside it, because Figma and CSS both take alpha from the token and not from the shape.

**Art takes plain colour.** The asset pipeline's generators read the colour tokens and write each layer with plain colours, so a layer can ship as an ordinary image file, and a palette change is a rebuild. Layers hold no references to the page's CSS variables.

**Type.** A text style is a name for one family, cut, size, line height, tracking, case and colour role, for example "Guild hall / Letter". Sizes are scene units at rest and scale with the stage. The sealed demos hold 42 styles; each is extracted by script from the demo's CSS.

**Space.** The scene is 1600 by 900 units. Layers are 106% of the visible stage, so 3% of the stage on each side is overscan that parallax may reveal and never more.

| Token                                | Value           | Meaning                                      |
| ------------------------------------ | --------------- | -------------------------------------------- |
| `scene.w`, `scene.h`                 | 1600, 900       | The drawing area                             |
| `stage.w`, `stage.h`                 | 1509.43, 849.06 | The visible window onto it                   |
| `stage.x`, `stage.y`                 | 45.28, 25.47    | Overscan on each side                        |
| `quiet.right`                        | 649.05          | The plain left 40% of the stage ends here    |
| `edge.offset`                        | 16.6            | Edge label's distance from the edge (1.1cqw) |
| `edge.stripDepth`                    | 42.86           | Depth of the strip that stays free of art    |
| `edge.fontSize`                      | 11.17           | Edge label type (0.74cqw)                    |
| `parallax.reachX`, `parallax.reachY` | 30.8, 15.4      | Furthest a layer drifts                      |

### Criteria

#### Snapshots are committed

`req~design-token-snapshots~1`

The repo SHALL hold one DTCG JSON snapshot each of the colour, type and space tokens, and the build SHALL read them.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A snapshot names its source

`req~design-token-source~1`

Each snapshot SHALL record the file and content hash of the sealed demo it was extracted from, and WHEN that demo's hash differs, the token check SHALL fail the build until the snapshot is re-extracted.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### The build writes the outputs

`req~design-token-outputs~1`

WHEN the build runs, it SHALL write `tokens.css`, holding each sheet's mode as a block selected by that sheet's mode name, and SHALL write `tokens.ts`, holding the token names and their types.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### Every role has a value on every sheet

`req~colour-role-complete~1`

The colour tokens SHALL give every role that a built layer of the sheet asks for a value in each of the six sheet modes, and the token check SHALL list the roles a mode leaves unset.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### No placeholder ships

`req~colour-no-placeholder~1`

IF any colour token has the value `#ff00ff`, which the Library uses for "not in the demo", THEN the token check SHALL fail the build.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A sheet carries its mode

`req~colour-sheet-mode~1`

WHEN a sheet is mounted, its root SHALL carry its mode name, and every colour role SHALL resolve to that mode's value for everything inside it.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### No colour is typed out

`req~colour-no-bare~1`

IF a hand-written source file outside the token snapshots contains a colour value written out, THEN the lint check SHALL fail.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### Art holds no variable references

`req~art-plain-colour~1`

IF a built art layer contains a reference to a CSS variable, THEN the build check SHALL fail.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A text style is complete

`req~type-style-complete~1`

Every text style SHALL state its family, cut, size, line height, tracking, case and a colour role that exists.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### The measures are the sealed ones

`req~space-values~1`

The space tokens SHALL hold the values in the table above.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### Parallax stays inside the overscan

`req~space-parallax-in-overscan~1`

IF a parallax reach token exceeds the overscan on its axis, THEN the token check SHALL fail the build.

Covers:

- `feat~site-purpose~1`

Needs: utest

### Open questions

None.

## Self-Hosted Fonts

### Purpose

Serve every typeface from the site itself, so that no visitor's request goes to a font service, the lettering is the same on every device, and a sheet is never seen in the wrong face.

### Scope

In: the font files, their subsets and licences, fallbacks, preloading, and the wait before a sheet reports ready. Out: which style uses which face (the type tokens above).

### Behaviour

The sealed demos load their faces from Google's font service. The site replaces that with files in the repo, served from the same origin.

| Family                | Cuts                                         | Used by                                                          |
| --------------------- | -------------------------------------------- | ---------------------------------------------------------------- |
| Archivo               | variable: width 62 to 125, weight 300 to 900 | the shell, Crossroads, and the Guild Hall inside its proof slip  |
| JetBrains Mono        | 400, 600, 700                                | edge labels, Crossroads and the case plaque                      |
| IM Fell English       | regular, italic                              | Workshop, Guild Hall, Exhibition, Drawing Room                   |
| IM Fell English SC    | regular                                      | Workshop, Guild Hall                                             |
| Goudy Bookletter 1911 | regular                                      | Exhibition, Drawing Room, Pumping Station                        |
| Source Sans 3         | 400, 600, 700                                | Guild Hall, inside the drawing of the commission's own interface |

Files are WOFF2, cut to Basic Latin, Latin-1 Supplement and general punctuation. All six families are under the SIL Open Font License (checked against the Google Fonts repository's metadata on 20 Dec), which allows self-hosting and subsetting. Each ships with its licence text beside the file. Three further families are kept in the repo only, to outline lettering at build, and are never shipped: Gelasio Bold Italic, the open twin of Georgia, for the Pumping Station's lettering, and Liberation Serif Regular and Carlito Regular for the Drawing Room's clock and résumé PDF. Each is under the SIL Open Font License (checked 21 Dec: Gelasio and Carlito against the Google Fonts repository's metadata, Liberation against its repository's licence file). IM Fell English italic, which the Exhibition's doodle labels are outlined from, is already among the six families.

Each family has a fallback stack whose size and line metrics are adjusted to match, so that if the file arrives late, nothing on the sheet moves. Each sheet's page preloads only that sheet's faces. The shell's `ready` for a sheet waits for that sheet's faces to load, and gives up waiting after 3 seconds, after which the sheet shows in its fallback faces. The 3 seconds is a starting value, to be tuned once the site is tested on real connections.

### Criteria

#### No request leaves the site for a font

`req~fonts-self-hosted~1`

The built site SHALL make no request to any font host other than its own origin.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### Every named family ships, and no other

`req~fonts-set~1`

The build SHALL ship a WOFF2 file for every family and cut the type tokens name, and SHALL ship no file for any that they do not.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### Licences travel with the files

`req~fonts-licence~1`

Every font file in the build SHALL have its licence text beside it.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A sheet preloads its own faces only

`req~fonts-preload-sheet~1`

A sheet's page SHALL preload the faces that sheet's text styles use, and SHALL preload no other.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### A late font moves nothing

`req~fonts-fallback-metrics~1`

WHEN a family's file has not arrived, the text SHALL be drawn in its fallback stack, whose metrics are adjusted so the layout is the same as with the family.

Covers:

- `feat~site-purpose~1`

Needs: vtest

#### A sheet waits for its faces

`req~fonts-ready-wait~1`

A sheet SHALL NOT report `ready` until its faces have loaded or 3 seconds have passed, whichever comes first.

Covers:

- `feat~site-purpose~1`

Needs: itest

### Open questions

None.
