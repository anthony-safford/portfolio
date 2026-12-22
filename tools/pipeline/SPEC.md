---
parent: docs/INTENTION.md#the-site
refs: []
---

# Pipeline

The build step that turns each sheet's drawn source into the layers the site shows: it runs the sheet's generators with a fixed seed, writes plain-colour SVG, optimises it, bakes each layer's cast shadow into an image in two sizes, and writes the scene description that `src/scene` reads. It holds the two board features of epic 3 that are about art: the Asset Pipeline and Image Tiers. The other two features of that epic, design tokens in code and the shared pieces, are in `src/tokens` and `src/shared`. Both features cover the site's purpose, because art that is made by one repeatable build, from named values, and arrives at the visitor small and ready is what a craftsman's care looks like when the work is a scene of cut paper.

The boundary with its neighbours:

- `src/tokens` holds the colour, type and space values and the rule that art takes plain colour (`req~art-plain-colour~1`). The pipeline reads the values and obeys the rule.
- `src/shared` holds the drawing of Anth0x, the shine, the light cards and the motes. The pipeline builds them into a sheet's layers through the same classes as any other art.
- `src/scene` reads the scene description and runs the layers. The pipeline draws nothing at run time, and nothing in `src/scene` draws art.
- `src/shell` prerenders each sheet's page. The pipeline gives it each sheet's layer markup to place in that page.
- Each sheet's spec holds what is specific to it: its layers, their amplitudes and order, which of its parts move.

Everything in this area runs at build and never reaches the browser. The values below come from the spike on the sealed Pumping Station (18 Dec 2026, `spikes/pumping-pipeline/RESULTS.md`) and from the speed work on the sealed Workshop (`prototypes/workshop-final/OPTIMIZATION.md`).

Proof types: `utest` (a unit test, no browser), `itest` (a test in a real browser or on the built site), `vtest` (a screenshot test against a sealed still). Lines marked **by eye** are judged when a sheet is sealed and carry no id.

## Asset Pipeline

### Purpose

Make every layer of every sheet from source that can be read, reviewed and rebuilt, so that a palette change, a fix to one leaf, or a mirrored wing is made once in the source, and the same source always builds the same files.

### Scope

In: the classes a sheet's art is written with, the build steps from source to layer file, the checks on the output, the scene description, and the markup handed to the prerendered pages. Out: what any sheet draws (each sheet's spec), the colour values (`src/tokens`), the baked shadows (Image Tiers, below), and how the runtime moves a layer (`src/scene`).

### Behaviour

**Source.** A sheet's art is written as a Scene made of Layers, and each Layer is made of Parts. These are typed classes held in this area, and a sheet's folder holds one source file that builds its Scene from them. A Part is one drawn thing: an id, its geometry as SVG nodes, and the colour roles it asks for by name. A Part that is a mirror of another is made by reflecting the first, so the two are the same drawing and cannot drift apart; the leaves, wings, arches and window bars that the sealed scenes repeat are made this way. A Part that moves on its own (a wheel, a hammer, an arm) is marked `moving` and states the point it turns on. A Layer holds its Parts and states its `id`, `kind`, `amp`, `order` and `hinge` as the scene runtime defines them, and, for kind `depth`, its depth from 0 to 4. A Scene holds its Layers in stacking order, and names its sheet and the sheet's colour mode.

The sealed demos draw their scenes with generator functions run in the page at load. The same functions, rewritten as typed Parts, run in Node at build and are tree-shaken out of every script the browser receives (measured on the Pumping Station: the page's script fell from 59 KB to 13.5 KB, and the scene was ready in 125 ms against 423 ms on a desktop, and in 217 ms against 1375 ms on a cheap laptop under a 4× slowdown).

**Escape hatch.** A Layer's art may instead be a committed SVG file, for a drawing that is better made in a vector editor than in code. It joins the same Scene, takes the same checks and the same steps below, and states the same fields.

**One seed.** Any choice that looks random in the source (the spread of leaves along a frieze, the wear on a stone) comes from one seeded generator supplied by the pipeline, with the seed `20261208` that the motes use. The source never calls `Math.random`. One departure from the single seed is listed and kept: three sheets reproduce sealed drawings that were made with their own fixed seeds (Workshop 3, 5, 7, 13, 23, 41, 42 and 91; Drawing Room 5 and 3; Pumping Station 11 for its capitals), and they keep those seeds, named in their art source, so that each drawing stays the sealed one. The departure is recorded here so that the version 2 pass can go back and reduce it, moving each drawing onto the one seed with a fresh look at the result. The spike found the sealed generators already deterministic without a seed (the same files under two seeds), and only the particles drawn at run time random; the rule keeps it so. Two builds of the same source and tokens therefore write the same bytes.

**Colour is resolved at build.** A Part asks for a colour by token name: a role such as `depth2` or `cut`, a primitive, or a sheet-local token. The build looks the name up in the Scene's sheet mode in the committed snapshots and writes the plain value, with the alpha inside it for a see-through token. A built layer holds no reference to a CSS variable and no colour that the sheet's tokens do not hold. A change to a colour token rebuilds the layers that use it, and nothing else.

**Lettering is shapes.** Words drawn into art (a chalked sign, a brass stamp, an engraved plate) are outlined at build from the font files in the repo and written as paths, so a layer looks the same with or without any font loaded. Text a visitor reads or selects is page markup and is not part of any layer (`src/shared`, Case Plaque).

**Optimising.** Each layer is passed through SVGO with the configuration committed in this area: coordinates to 2 decimal places, paths merged where the drawing allows, empty groups and metadata removed, and every `id` that a moving part, a mask or a clip refers to kept. The Pumping Station's 23 layers fell from 1,031 KB to 862 KB, and to 28 KB with brotli. A layer keeps the `vector-effect="non-scaling-stroke"` its source states, since every browser in the support policy draws it; the copy used for the shadow bake has its transforms folded into the path data, because the bake's renderer ignores that attribute (649 leaf paths on the Pumping Station).

**The scene description.** For each Scene the build writes `scene.json`, typed by a `SceneDescription` type that `src/scene` imports. It holds the sheet's name, its mode, the seed, a hash of the source and tokens, and its layers in stacking order. Each layer has:

| Field                                 | Meaning                                                                                                                                                                                                                                                                                    |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `id`, `kind`, `amp`, `order`, `hinge` | the five fields the scene runtime reads                                                                                                                                                                                                                                                    |
| `depth`                               | 0 to 4, for kind `depth` only                                                                                                                                                                                                                                                              |
| `shadowRow`                           | the row of the sheet's card-shadow numbers the layer's shadow is baked from: its `depth` unless the sheet states another (such as 1.5), or the name of another recipe of the sheet's where its sealed scene gives one (the Drawing Room's lustre dishes), or `none`; for kind `depth` only |
| `box`                                 | the layer's view box in scene units, `[0, 0, 1600, 900]` unless the sheet says otherwise                                                                                                                                                                                                   |
| `art`                                 | the layer's SVG file, absent for a layer of kind `live` that holds no SVG, and for a layer whose content is page markup the sheet writes itself (the Workshop's book)                                                                                                                      |
| `shadow`                              | the layer's shadow images by tier (Image Tiers, below), present for kind `depth` only                                                                                                                                                                                                      |
| `parts`                               | the layer's moving parts, each with its `id` and the point it turns on, in layer units                                                                                                                                                                                                     |

**Sheet data.** A Scene may carry a free `data` object (a sheet's routes, slots and sizes that depend on its camera, which must not reach the browser). The build writes it as `data.json` beside `scene.json`, under the same hashing, and the sheet reads it at mount.

**Output files.** Every file the build writes for art has the hash of its content in its name, so it can be cached for good and a changed file is a new address. They are written under one folder for each sheet.

**The markup for the page.** The build also writes each sheet's layer markup: for each layer in order, a wrapper that carries the layer's `id`, its kind and its hinge, holding the shadow image under the art image. The shell's prerendered page for the sheet places this markup, so the sheet's first paint shows its art with no script. The scene runtime finds the layers in the page by their ids and creates only a layer that is missing (`src/scene`, Scene Runtime).

**Checks.** The build stops with an error that names the layer when any of these fail: ids are unique and every field is present and of the right kind; the two checks the scene spec names (a far layer's amplitude is negative, and no layer's furthest drift passes the overscan); a `shade` layer's amplitude is the one its sheet's light cards give in `src/shared` (0 except on the Exhibition); every colour belongs to the sheet's tokens; no layer holds text, script, or a reference to anything outside itself; each moving part's id exists in its layer. The build also writes a report of each layer's size, raw and with brotli, which the size gates of epic 1 read.

### Criteria

#### A scene is made of layers made of parts

`req~pipeline-source-structure~1`

The pipeline SHALL build every Scene from Layers and every Layer from Parts or from a committed SVG file, and SHALL write one description per Scene that holds each Layer once, in the order the Scene gives.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A description is complete

`req~pipeline-description-complete~1`

The description SHALL give every layer its `id`, `kind`, `amp`, `order`, `hinge` and `box`, a `depth` for each layer of kind `depth`, and its `art`, `shadow`, `shadowRow` and `parts` where the layer has them, and the build SHALL fail if any is missing or of the wrong kind.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### Layer ids are unique

`req~pipeline-unique-ids~1`

IF two layers of one Scene share an id, or two parts of one layer do, THEN the build SHALL fail and name them.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A mirror is a reflection

`req~pipeline-mirror~1`

A Part made as the mirror of another SHALL be the same geometry reflected, so that a change to the first part changes its mirror in the same build.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A committed SVG takes the same checks

`req~pipeline-escape-hatch~1`

A Layer whose art is a committed SVG file SHALL pass every check and every step that a built layer does, and SHALL fail the build in the same way.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### The source draws nothing at random

`req~pipeline-seeded~1`

IF any source file in this area or in a sheet's art source calls `Math.random`, THEN the lint check SHALL fail, and every random choice SHALL come from the one seeded generator with the seed 20261208.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### The same source builds the same bytes

`req~pipeline-deterministic~1`

WHEN the build runs twice on the same source and tokens, every file it writes SHALL be identical byte for byte.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### Colour is resolved from the sheet's tokens

`req~pipeline-colour-from-tokens~1`

Every colour in a built layer SHALL be a value that the Scene's sheet mode holds, as a role, a primitive or a sheet-local token, and IF any is not, THEN the build SHALL fail and name the layer and the value.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A palette change rebuilds only what it touches

`req~pipeline-colour-rebuild~1`

WHEN one colour token changes, the build SHALL write new files for exactly the layers that use it, and the files of every other layer SHALL keep their names.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### Lettering in art is outlined

`req~pipeline-lettering-outlined~1`

IF a built layer contains a text element, THEN the build SHALL fail, and words drawn into art SHALL be paths cut from the font files in the repo.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A layer stands alone

`req~pipeline-self-contained~1`

IF a built layer contains a script, or a reference to anything outside the file other than to an id inside it, THEN the build SHALL fail.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### Layers are optimised

`req~pipeline-svgo~1`

Every built layer SHALL have passed through the committed SVGO configuration, so that running it through again changes nothing, and every id that a moving part, a mask or a clip refers to SHALL survive.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A shadow-bake copy has its transforms folded

`req~pipeline-stroke-baked-for-bake~1`

The copy of a layer that the shadow bake reads SHALL have every non-scaling stroke's transform folded into its path data, and the layer shipped to the browser SHALL keep the attribute.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### Layers carry their moving parts

`req~pipeline-moving-parts~1`

For every Part marked `moving`, the description SHALL list its id and the point it turns on, and the built layer SHALL hold an element with that id.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### Art files are named by their content

`req~pipeline-hashed-names~1`

Every art file the build writes SHALL have the hash of its content in its name, and WHEN a file's content changes its name SHALL change.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### Generators never reach the browser

`req~pipeline-build-only~1`

IF any script in the built site contains the pipeline's classes or any sheet's art source, THEN the build check SHALL fail.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### The page holds each sheet's layers

`req~pipeline-page-markup~1`

The prerendered page of each sheet SHALL hold one wrapper for each layer of its description, in the description's order, each carrying the layer's id, kind and hinge, so that the art is in the page before any script runs.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### Sizes are reported

`req~pipeline-size-report~1`

WHEN the build runs, it SHALL write a report with each layer's art and shadow files, each raw and with brotli, and a total for each sheet.

Covers:

- `feat~site-purpose~1`

Needs: utest

### Open questions

1. **Moving parts and shadows.** Draft position: a moving part is cut out of its layer's still art and shadow and drawn as its own small element, with a live SVG shadow of its own, masked to the clear area of the still art, as the sealed Workshop does (v27). Undecided: whether the mask shows at the part's edge on a sheet whose moving parts are large, which is judged by eye on the first port that has moving parts.
2. **The surround image.** The shell places the old-map surround as one baked image (`src/shell`), made once by a script outside this repo. Draft position: it is one committed AVIF, 3200 by 1800, placed by the shell, and takes no part in the build. Measured on 20 Dec against the demo's 908 KB JPEG: quality 55 is 397 KB and indistinguishable at full size, quality 45 is 275 KB with slightly softer hatching, and quality 35 is 183 KB with visibly smoothed hatching. Starting value: 55. Undecided: whether it should join the build, once there is a reason to remake it.

## Image Tiers

### Purpose

Take the layers' cast shadows off the page's painter and give them to the browser as ready images, in a size that fits the screen, so that every layer is a still picture with a shadow beneath it and nothing blurs at run time.

### Scope

In: the shadow bake, its recipe, its images and their two sizes, and how the browser picks one. Out: the layers' art, which stays SVG, so it needs no sizes (Asset Pipeline, above); a small-phone size, which comes in version 2 with proper portrait; the glow and shade cards, which are light and not shadow (`src/shared`, `src/scene`).

### Behaviour

**Why they are baked.** Drawn as CSS drop shadows, a hard small one and a soft large one on each depth layer, the shadows are repainted by the browser on every frame the layer moves. That was the cost that mattered on the Workshop: removing the filters made a frame about three times cheaper in software rendering, and the 12 Dec speed work, which draws each layer's shadow once into a canvas when the page loads, raised Firefox on the visitor's own machine from 74 to 99 frames a second in the scene, with Chrome already at its 165 Hz limit. The sealed demos therefore already carry baked shadows; what this area changes is where the bake runs. It runs once at build, so no visitor's browser repeats it at load, and the result is an AVIF image instead of a canvas. A baked shadow is just another image that moves with its layer.

**What is baked.** Each layer of kind `depth` has one shadow image: its still art's silhouette, filled black with the layer's alpha, blurred and offset by the sheet's shadow recipe for the layer's shadow row (its depth unless its description gives another). The recipe is the sealed one, a hard offset shadow and a soft shadow whose offset and blur grow with the row (a sheet's row may hold one shadow only, as the Guild Hall's sloop does), held as the card-shadow numbers of the sheet's colour tokens. A layer of kind `far`, `shade`, `glow` or `live` has none, as in the sealed demos. The shadow is cast by the union of the layer's still parts and is drawn beneath the layer's own art, so it shows only where the art does not cover it. The blur's radius is the sigma of the Gaussian, which matches what both Chrome and Firefox draw for a CSS drop shadow and is not half of it.

**The bake.** The shadow images are drawn from the layer's art with a renderer that needs no browser (resvg, as in the spike), and encoded as AVIF with alpha. AVIF is Baseline widely available, with first support in Chrome 85, Firefox 113 and Safari 16.4, so no second format is shipped. The quality starts at the spike's q50 and is tuned when the first sheet is ported. On the Pumping Station a whole scene baked with its shadows came to 240 KB in AVIF at 1600 px against 28 KB of SVG, so only the shadow, which is soft and mostly clear, is made an image, and the art stays vector.

**Two sizes.** Each shadow is baked at two sizes: 1600 pixels wide, one pixel to a scene unit, and 3200 pixels wide. The page offers both through `srcset` with width descriptors, and a `sizes` value equal to the layer's rendered width, which is 106 per cent of the stage (for a layer with a `box`, the two sizes are the box's width in pixels and twice that, so a layer 2400 wide is baked at 2400 and 4800), so the browser chooses from the window and the device's pixel ratio and fetches one. A window on an ordinary laptop takes the first, and a 3440 by 1440 monitor, whose layers are about 2700 pixels wide, takes the second. The two sizes are starting values: a third size can be added if a 4K screen shows a soft edge on a hard shadow.

**What does not change.** Lite keeps the shadows, because Lite removes exactly three costs and shadows are not among them. Reduced motion keeps them too. A shadow image moves with its layer by the same shift, in the same wrapper, and so it can never separate from its art.

**Cost to the first visit.** A visitor to one sheet fetches that sheet's art and its shadows at one size, and nothing for any other sheet. The size report from the Asset Pipeline gives the bytes per sheet at each size, and the size gates of epic 1 hold the limit, which they set from Core Web Vitals and the Lighthouse mobile profile, not from the spike.

### Criteria

#### Depth layers have a shadow, no other layer does

`req~tiers-shadow-depth-only~1`

The build SHALL write a shadow image for every layer of kind `depth` whose recipe is not none and whose still parts are not empty, and for no layer of any other kind.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### The recipe comes from the tokens

`req~tiers-recipe-tokens~1`

The shadow of a layer SHALL be drawn with the card-shadow numbers of its sheet's colour tokens for its shadow row, so that WHEN one of those numbers changes the layer's shadow files SHALL change and no other layer's SHALL.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### The shadow is cast by the still art only

`req~tiers-still-union~1`

A layer's shadow SHALL be the silhouette of its still parts, and SHALL NOT include any part marked `moving`.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A baked shadow matches the browser's own

`req~tiers-shadow-parity~1`

A layer's baked shadow, placed under its art, SHALL differ from the same layer drawn with the CSS drop-shadow recipe by a mean of less than 1 of 255 per channel, in Chromium and in Firefox.

Covers:

- `feat~site-purpose~1`

Needs: vtest

#### No layer is filtered at run time

`req~tiers-no-run-time-filter~1`

IF a layer's wrapper, its art or its shadow in the built site carries a CSS filter or an SVG filter, THEN the build check SHALL fail; a moving part's own shadow is not a layer and is excepted.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### A shadow sits under its art

`req~tiers-shadow-under~1`

Within a layer's wrapper, the shadow image SHALL come before the art in drawing order, so that it is beneath it.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### A shadow is an AVIF

`req~tiers-avif~1`

Every shadow file SHALL be an AVIF image with an alpha channel, and the site SHALL ship no other format of it.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### Each shadow has two sizes

`req~tiers-two-sizes~1`

Every shadow SHALL be written at 1600 and at 3200 pixels wide, and the page SHALL offer both through `srcset` with width descriptors and a `sizes` value equal to the layer's rendered width.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### The browser fetches one size

`req~tiers-one-size-fetched~1`

WHEN a sheet is shown, the browser SHALL request one size of each of its shadows: the 1600 size in a window 1366 pixels wide at a pixel ratio of 1, and the 3200 size in a window 3440 pixels wide.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### A sheet fetches only its own images

`req~tiers-own-sheet-only~1`

WHEN a sheet is visited, the browser SHALL NOT request any art or shadow file of another sheet until that sheet is approached.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### Lite and Reduced keep the shadows

`req~tiers-modes-keep~1`

WHILE the quality tier is Lite or the motion mode is Reduced, every shadow image SHALL be shown exactly as in Full and Normal.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### Shadows are named by their content

`req~tiers-hashed-names~1`

Every shadow file SHALL have the hash of its content in its name, with its size.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### The report gives bytes per size

`req~tiers-size-report~1`

The size report SHALL give each sheet's total shadow bytes for the 1600 size and for the 3200 size, raw and with brotli.

Covers:

- `feat~site-purpose~1`

Needs: utest

### Open questions

1. **Shadow bytes.** No sheet has been baked yet, so the shadows' real size is unknown. Draft position: the spike's whole scene bounds the worst case (240 KB at the first size and 526 KB at the second, art included), shadows alone will be well under that, and the limit is set by the size gates of epic 1. If a sheet's shadows pass the limit, the soft shadow alone is baked at half size, because it is blurred and loses nothing, and the hard shadow stays at full size. Undecided: whether that is needed, which is known when Crossroads is ported.
