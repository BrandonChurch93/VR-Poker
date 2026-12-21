# B16925 — Vince in the shipped game

**Functional result:** the smile guard stops the spurious release during a raise. A real ball leaves the pick absent, then Vince replaces it. Do not treat these results as visual approval. On the turned live laugh the visible stick starts below the mouth opening. This view does not distinguish a buried section obscured by the lower lip from a shaft passing through skin. Hold that decision for the lead; there is no runtime change in B16925.

## Evidence

Film tier, 16 samples, 480 × 360 native PNGs, 60 ticks/s, 30 captured frames/s. Built Tripo head, game camera, game materials, lighting, poses and sampler; no overlay, resizing, model replacement or manual actor positioning. The page uses smooth faces; B16914's stepped result is a separate CPU probe, not gameplay imagery. The records give commit, tree, frozen build hash, camera, selected morphs, local and world positions, visibility and replay hashes.

- [Scout record](before/record.json): e598294c652331d364f879e9cb558c287b5ce523, tree 9988ea278832fd3be2c9175fc08f164e52c55952. This is B16906 before the guard, **not** the pre-B16906 join. Sparse scout lacked optional voice JSON sidecars. Its laugh did not receive the sound envelope and the player's sleeve blocked the ball. Those scout images are excluded; the raw record retains the omissions and observations.
- [Guarded record](after/record.json): e22317ec48e523c97e254454db1bda1c31277eb1, tree 0b5b43a3636dd869b1e0253a2bd570f0471f425f. Shipped timing sidecars present. No missing requests or page errors. Only compare the raise between builds.

### Raise — night.first, seed 8

Autoplay raised, F1.29 started at 52945. No injected line. The scout and guarded captures have identical take hash, camera, jaw, smile (zero), stretch and pre-onset pixels. No Vince speaking row was active in the talk slice, so the audio-driven laugh path in src/faces/live.ts did not run on this wordless event. The measured pixel differences fit the stick region alone. The three pairs below are the original files, not a composite.

| World tick / offset | Unguarded | Guarded | Different pixels / bounding box | Distance between pick origins |
|---|---|---|---|---|
| 52963 / +0.300 s | [before](before/raise-52963.png) | [after](after/raise-52963.png) | 0 | 0 mm |
| 52965 / +0.333 s | [before](before/raise-52965.png) | [after](after/raise-52965.png) | 1,867 / 85×64 at 286,243 | 12.534 mm |
| 52967 / +0.367 s | [before](before/raise-52967.png) | [after](after/raise-52967.png) | 2,094 / 89×70 at 286,247 | 15.032 mm |

Distances are local between builds at the same tick, not speeds. At 52967 the scout shaft emerges below the lower lip, while the guarded one stays at the corner. Pixel counts use ImageMagick compare -metric AE; bounds use the trimmed nonzero absolute difference.

### Laugh — night.later, seed 16925

The scripted hand dropped a peanut into Sal's glass at simulation tick 599 (world 600). The game's C6.21 started at 1209; the body entered laugh at 1212. At [1220](after/laugh-1220.png), [1256](after/laugh-1256.png), [1292](after/laugh-1292.png) the jaw was .279/.326/.247, smile 1 and stretch .45. The guard is mathematically inactive at that ratio. The pick stays visible throughout these samples. It meets the lower rim in the first and appears below it after the turn in the latter two. These are not a test of every tick or an attribution of the turned appearance to the guard.

### Ball — night.later, seed 16926

The physical throw used B14011's wrist path and the game's own simulated shop ball. Seed 16925 did not lose the pick; 16926 did. [World 1609](after/ball-1609.png) shows contact before the simulation step numbered 1609; [1611](after/ball-1611.png) shows the pick hidden after the hit. Replacement starts 1724. At [1787](after/ball-1787.png) the visible pick is being fitted; at [1789](after/ball-1789.png) it is seated. The hand partly obscures the endpoint, so use the original B14011 contact tests for distances, not these pixels.

## Integration boundary

B16919 (6014e28c2245da555f566378dcb454a063e066d0) has the same src tree as 36d0cbae. Inspect only the guarded candidate and its unit test with:

    git diff 6014e28c2245da555f566378dcb454a063e066d0 e22317ec48e523c97e254454db1bda1c31277eb1 -- src/faces/names.ts tests/B16914/ride.test.ts

The two-file delta is +23/−2 in names.ts (Vince offset, Z turn and the guarded quadratic lip ride), +18/−0 in ride.test.ts. The optional 96-line motion.ts is a measurement tool, not required runtime. No hook, registration, sound, asset, GLB or existing test changes. See [the five existing expected failures](expected.md); this is not an instruction to integrate.

## Recipe

The isolated recorder uses the shipped timing list. It deep-copies every world slice on consecutive ticks; the capture consumes those slices, not the convenience states summary. The first recorder version held references in that summary alone, fixed before the recipe was archived. Use the repository's verified detached reference copy, clean checkouts, and external output directories. The game needs public assets, baked files, models, face files, manifest and nested timing JSONs. The following documents the completed starts, not a request to repeat them.

    node_modules/.bin/tsx tests/B16925/events.mjs /tmp/ev16925
    cp tests/B16925/capture.mjs /tmp/capture16925.mjs

From each noted clean revision the command was node /tmp/capture16925.mjs /tmp/ev16925 OUTSIDE_DIR. The first pass was a sparse scout as described above. Only the final pass used the corrected ball and laugh framing. No full movie, seed 1987 capture, stock face study or hand.whole run.
