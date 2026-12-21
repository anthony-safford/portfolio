---
status: accepted
date: 2026-12-21
decision-makers: Anthony Safford
---

# Build every sheet's art at build time, as typed source to layered SVG

## Context and Problem Statement

The sealed demos draw their scenes by running seeded JavaScript generator functions in the page at load. A sheet's HTML is 31 to 448 KB, the scripts that draw the art are shipped to every visitor, and each visit repeats the drawing. The demos already avoid repainting CSS drop shadows every frame: the Workshop, for one, draws each layer's shadow once into a canvas at load (12 Dec speed work), which cost about a second on every visit.

How is each sheet's art made, kept, and delivered to the visitor so that it can be reviewed, rebuilt and cached for good, and arrives small and ready?

## Decision Drivers

- A palette change, a fix to one leaf, or a mirrored wing is made once in the source.
- The same source must always build the same bytes.
- Art is delivered small: on the Pumping Station, 23 layers are 28 KB as optimised SVG with brotli and 240 KB as one baked AVIF.
- The browser should receive no art-drawing code and do no shadow baking of its own; in the spike, drawing at load cost 1375 ms against 217 ms on a cheap-laptop profile.
- Light must stay fixed while layers move (style rule 13), so shade must not be baked into moving layers.
- The site depends on no design tool at run time, and Figma is a record, not the source.

## Considered Options

- Typed Scene, Layer and Part classes run in Node at build, writing layered SVG, with each depth layer's shadow baked to an AVIF
- Run the generators in the page, as the demos do
- Bake every layer to bitmaps
- Commit hand-edited SVG files as the only source

## Decision Outcome

Chosen option: "Typed classes run at build, writing layered SVG with baked shadows", because it makes the art once, from source that can be read, and delivers it as small vector files with a ready-made shadow beneath each depth layer.

The pipeline, in order:

1. A sheet's art is a Scene of Layers made of Parts, written as typed classes. A Part that mirrors another is made by reflecting it, so the two cannot drift apart. A Part that moves is marked `moving` with the point it turns on.
2. A committed SVG file may stand in for a Layer's art where a vector editor serves better. It takes the same checks and steps.
3. The source never calls `Math.random`. Randomness comes from one seeded generator, so two builds of the same source and tokens write the same bytes. Three sheets keep their sealed drawings' own seeds, listed in `tools/pipeline/SPEC.md`.
4. Colour is resolved at build from the sheet's tokens and written as plain values. A built layer holds no CSS variable, so a palette change is a rebuild.
5. Lettering inside art is outlined to paths. Text a visitor reads is page markup.
6. Each layer is optimised with SVGO, with the configuration committed.
7. Each depth layer's shadow is cast from its still art, rendered without a browser (resvg), and encoded as AVIF at two sizes. Art stays vector. No layer is filtered at run time.
8. The build writes `scene.json` (typed by `SceneDescription`), optional `data.json`, the layer markup for each sheet's prerendered page, and a size report. Every file's name carries a hash of its content.
9. The generators never reach the browser.

Moving layers are not baked with shade. The Lite tier at run time swaps blend-mode glow and shade for plain translucent gradients (`src/scene`).

### Consequences

- Good, because the art is small, cacheable for good, and drawn by no script at run time.
- Good, because the same build serves any sheet: a new sheet is a new source file.
- Good, because the shadow bake that the demos run in every visitor's browser at load moves to build time. The frame-rate gain of baking over per-frame CSS shadows (Firefox on the visitor's own machine, 74 to 99 frames a second in the Workshop scene) was won by the earlier in-page bake and is kept, not newly earned.
- Bad, because the build is a real program with its own tests and checks; art can now fail a build.
- Bad, because the sealed demos' generators must be rewritten as typed Parts, one sheet at a time, and each port must be checked against its sealed still.
- Bad, because resvg ignores `vector-effect="non-scaling-stroke"` and cannot find unlisted system fonts, so the bake uses a copy with transforms folded into path data and lettering outlined first.
- Neutral: the frame rate in a software-rendered cheap profile did not change when shadows were baked, because it is bound by fill rate. Blend-mode layers, not shadows, were the bigger cost there, which is why they are handled by the Lite tier.

### Confirmation

- `tools/pipeline/SPEC.md` holds the criteria: unique layer ids, a complete description, mirrors as reflections, seeded and deterministic builds, colour from tokens, shadows only on depth layers, a shadow matching the browser's own, hashed names, and a size report.
- CI fails the build when any check names a layer that breaks it, and the size gates read the report against budgets taken from Core Web Vitals and the Lighthouse mobile profile.
- Visual tests compare each built sheet with its sealed still in Chromium, Firefox and WebKit.

## Pros and Cons of the Options

### Typed classes at build, layered SVG, baked depth shadows

- Good, because the source is reviewable, mirrored parts stay identical, and the output is deterministic.
- Good, because SVG is more than ten times smaller than any bitmap of the same scene.
- Bad, because there is one more program to maintain.

### Run the generators in the page

- Good, because it needs no build step for art, as in the demos.
- Bad, because the page's script was 59 KB against 13.5 KB when the generators are tree-shaken out, scene-ready was three to six times slower, and each visitor's machine repeats the same drawing.

### Bake every layer to bitmaps

- Good, because every layer is one flat image and the browser draws nothing.
- Bad, because the art is ten times heavier, loses crisp scaling, and shades baked into moving layers would make light move with the pointer.

### Commit hand-edited SVG files as the only source

- Good, because the files are plain and any editor opens them.
- Bad, because repeated and mirrored parts would drift, a palette change would be a manual edit across files, and nothing would check the result.

## More Information

- Agreed 18 Dec 2026 after the Pumping Station spike (`spikes/pumping-pipeline/RESULTS.md`); shapes settled in the 20 Dec spec work.
- Rejected there as well: three.js, and any run-time quality picker. Those belong to the scene runtime and are not part of this decision.
- Related: `tools/pipeline/SPEC.md` (Asset Pipeline, Image Tiers), `src/scene/SPEC.md`, `src/tokens/SPEC.md` (art takes plain colour).
- Version 2 may move the three sheets' own seeds onto the one seed, with a fresh look at each drawing.
