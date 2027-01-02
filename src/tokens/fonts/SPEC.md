---
parent: docs/INTENTION.md
refs: []
---

# Fonts

The typefaces the site draws with, served from the site itself. The board feature is Self-Hosted Fonts. The face lists and the load helper live beside this file, so that the shell and every sheet may import them (ADR 0002).

## Self-Hosted Fonts

### Purpose

Serve every typeface from the site itself, so that no visitor's request goes to a font service, the lettering is the same on every device, and no wrong face is shown for the first 3 seconds.

### Scope

In: the font files, their subsets and licences, fallbacks, the face lists, preloading, and the wait before a sheet reports ready. Out: which style uses which face (the type tokens, `src/tokens`).

### Behaviour

The sealed demos load their faces from Google's font service. The site replaces that with files in the repo, served from the same origin.

| Family                | Cuts                                       | Used by                                                                                       |
| --------------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------- |
| Archivo               | variable: weight 600 to 800, at width 100  | the Guild Hall, inside its proof slip                                                         |
| JetBrains Mono        | 700                                        | edge labels and the case plaque                                                               |
| IM Fell English       | regular, italic                            | Workshop and Guild Hall; the italic also the Exhibition, the Drawing Room and the pinned note |
| IM Fell English SC    | regular                                    | Workshop, Guild Hall                                                                          |
| Goudy Bookletter 1911 | regular                                    | Exhibition, Drawing Room, Pumping Station                                                     |
| Source Sans 3         | variable, as upstream (400, 600, 700 used) | Guild Hall, inside the drawing of the commission's own interface                              |

**Files.** The sources are the upright files of the google/fonts repository at commit `d50d12f162efc7bde4ce60f64b03949c56c9f317`. A script in `tools/fonts` downloads them, checks each against its sha256 and writes WOFF2. The WOFF2 files are committed and the sources are not. The three IM Fell faces and Source Sans 3 declare Reserved Font Names, so they are compressed to WOFF2 and otherwise left whole. The others are cut to Basic Latin, Latin-1 Supplement and general punctuation, and JetBrains Mono and Archivo are cut down to the weights above.

**Licences.** All six families are under the SIL Open Font License, which is not the licence of the code. Each family's licence text is served at `/licences/fonts/<family>.txt`, where `<family>` is its name in lower case with hyphens.

**Outlining only.** Three further families only outline lettering at build and are never shipped: Gelasio Bold Italic, the open twin of Georgia, for the Pumping Station's lettering, and Liberation Serif Regular and Carlito Regular for the Drawing Room's clock and résumé PDF. Each is under the SIL Open Font License (checked 21 Dec: Gelasio and Carlito against the Google Fonts repository's metadata, Liberation against its repository's licence file). The asset pipeline fetches them when it is built: Gelasio and Carlito from google/fonts at the commit above, and Liberation Serif, which is not there, from its own source at its own pin. It also outlines from the full upstream files of the shipped families, since the shipped Archivo has no width axis. IM Fell English italic, which the Exhibition's doodle labels are outlined from, is already among the six families.

**Face lists.** The faces each part of the site uses are held as data, in three groups. Each sheet's list is marked built or not, and porting a sheet marks it built. A placeholder preloads and waits for none of its list. It does set its name in Goudy Bookletter 1911, so that the stand-in pages read alike in every browser.

| Group     | Faces                                                                           |
| --------- | ------------------------------------------------------------------------------- |
| Shell     | JetBrains Mono 700, preloaded; IM Fell English italic, loaded when idle         |
| Per sheet | Crossroads: none beyond the shell's                                             |
|           | Workshop and Guild Hall: IM Fell English regular and italic, IM Fell English SC |
|           | Exhibition and Drawing Room: Goudy Bookletter 1911, IM Fell English italic      |
|           | Pumping Station: Goudy Bookletter 1911                                          |
| On demand | Source Sans 3 and Archivo, for the Guild Hall's proof slip as it lifts          |

Faces on demand are never preloaded or waited for. The shell's italic, for the pinned note, is loaded in idle time once the first sheet is ready. The portrait sheet loads it for itself, and the not-found page uses no font of the site's. When the type tokens exist, a test of theirs holds that every text style's face is listed.

**Loading.** Every page declares all six families, since a turn mounts the next sheet into the same document, and only the preloading differs. Each face is declared with `font-display: block`. Each built sheet waits for the faces on its list, through one helper, before it reports `ready`. The helper gives up after 3 seconds and never fails: the sheet then shows in its fallback faces. The 3 seconds is a starting value, to be tuned once the site is tested on real connections.

**Fallbacks.** Each family has a fallback stack of faces the device already has, with size and line metrics adjusted to match. JetBrains Mono is the exception: nothing is adjusted for a bold monospace, so its stack names Courier New, whose letters are as wide as its own, ahead of `monospace`. This holds the edge labels still. Page text and the pinned note are not promised the same layout: an italic gets no adjusted face of its own, and Linux and Android often lack the faces the adjustment names.

### Criteria

#### No request leaves the site for a font

`req~fonts-self-hosted~1`

The built site SHALL make no request to any font host other than its own origin.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### Every listed face ships, and no other

`req~fonts-set~2`

The build SHALL ship a WOFF2 file for every family and cut the face lists name, and SHALL ship no file for any that they do not.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### Licences travel with the files

`req~fonts-licence~2`

Every font family in the build SHALL have its licence text at `/licences/fonts/<family>.txt`.

Covers:

- `feat~site-purpose~1`

Needs: utest

#### A sheet preloads its own faces only

`req~fonts-preload-sheet~2`

A sheet's page SHALL preload the shell's preloaded face and, once the sheet is built, the faces on its list, and SHALL preload no other.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### A blocked font moves no label

`req~fonts-fallback-metrics~2`

WHEN font requests are blocked, each edge label's box SHALL stay within 2 CSS pixels of its loaded size.

Covers:

- `feat~site-purpose~1`

Needs: itest

#### A sheet waits for its faces

`req~fonts-ready-wait~2`

A sheet SHALL NOT report `ready` until the faces on its list have each loaded or failed, or 3 seconds have passed, whichever comes first, and a font that fails SHALL NOT make `ready` fail.

Covers:

- `feat~site-purpose~1`

Needs: itest

### Open questions

None.
