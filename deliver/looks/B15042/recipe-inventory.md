# Phase 3 · Tripo recipe inventory

Review draft for **D, df7cd43343ac660a526380394ec247e0c1c9a1b0**. The shipped settings are recoverable; a current measured mouth comparison and a joined Sal comparison set are not established here. This is not a Look lock, a grade, an approval or a release decision. No renders or tests were run for this inventory.

All paths and line numbers below refer to D. **L** = `config/look.json`; **C** = `config/showcase.json`; **J** = `kit/PROGRESS.md`. J:1498–1502 is an unfinished sheet with a superseded starting-head choice. J:1897 records the work proceeding in parallel. Use only the supplied Tripo lineage, not that earlier choice. Scope: `kit/08-BUILD-ORDER.md:82–92`, `kit/04-LOOK.md:19–65`, `kit/14-FACES.md` §§7,9–10; freshness: `kit/07-QUALITY-BAR.md:86–94`, addenda 015 §§2.1,2.4 and 016 §3.

## What can be compared now

The strongest retained room/table pairs I could verify are in `out/gates/compare/`. Each JPEG matches its own `.jpg.record.json` kept SHA-256. The records (lines 2–10, 159–173) name **b7cf893f9**, film, hand.before-draw, seed 1987, frame 0, 2720×1530 inputs. L matches D (`e592d9238f78…`); C does not (`0f38b8059782…` then, `3d02c4f1ecc2…` now). These are historical pairs, not proof of D. Checksums only, no rejudging or opening source pictures.

| Comparison | Kept JPEG | SHA-256 prefix |
|---|---|---|
| Lamp pool, Sal and doorway | V1.room.v1.beside.V1.jpg | c8ce7a210c8f |
| Second room view | V2.room.v2.beside.V2.jpg | 2fe058a1f6d5 |
| Third room view | V3.room.v3.beside.V3.jpg | 7fc74f945fef |
| Felt, rail and layout | T.table.top.beside.T.jpg | 2655da547b5d |

For Sal, J:7704 describes the P1 profile beside the joined 54efb254 build, but points to temporary files. J:7299 records an F1 comparison at adbc8dea; J:8253 records a matched-scale laugh crop, not four presets. Neither is a verified current sheet. The retained Tripo rough laugh sheets in `out/tripo_heads/b1217_base/KEY.md:1–9` identify the three heads and lines at cba93995, seed 2. Sheet A is Sal's **line** F1.03, not the reference F1. The earlier paired clips in `out/tripo_heads/b1189/KEY.md:1–9` are not stepped/smooth comparisons.

## Head, mouth and timing

Use `public/assets/men/{sal,vince,donnie}-head.{film,rough}.glb`. Preview uses film; rough has its own meshes (`src/faces/head.ts:63–79,188–191`; `pipeline/faces/faces.mjs:23–35`; `tests/tripo-gate/film-heads.test.ts:18–58`). Keep the fitted mouth interior, separate moving eyeballs, Sal's cigar and Vince's toothpick. J:7476 reports Sal's supplied 147,729,916-byte, 4,999,882-triangle source and the conversion to a moving carrier. Its earlier 2037e4b0 fit and bake measurements are not D's.

Measured from D's binary headers and files, **film / rough** throughout. Triangles sum primitive index counts divided by three; named targets are the union of mesh target names, not proof of working shapes. File bytes are not GPU memory or frame time.

| Head | Bytes | Triangles | Named targets | File SHA-256 prefixes |
|---|---:|---:|---:|---|
| Sal | 5,451,236 / 3,397,200 | 52,038 / 13,309 | 70 / 70 | a461f884fc73 / b59581fc60e6 |
| Vince | 9,989,532 / 3,539,896 | 52,188 / 13,578 | 68 / 68 | 29570caa9cfa / cf2fda54cd23 |
| Donnie | 7,627,712 / 3,406,476 | 47,541 / 12,732 | 67 / 57 | 80c11c2fc05b / 58e180f220d6 |

Donnie's film-only names: jawForward, jawLeft, jawRight, mouthClose, mouthRight, mouthDimpleLeft, mouthDimpleRight, cheekPuff, tongueOut, viseme_sil. This is a file difference, not a visible failure. Check which are requested with positive weights (`src/faces/head.ts:201–209`).

- **Mouth.** Default letters for speech, pulses for wordless work. The D index confirms 657 rows, 22 silent, 598 checked, 3,219,164 row bytes. Bake record: 598 letters, 59 pulses; 162 rows with warnings (`public/faces/index.json:1`, `pipeline/faces/records/bake.json:1–26`, `pipeline/faces/faces.mjs:73–77,145–151`). Sal D1.79 is checked letters, 3.46 s, 209 frames, two closed marks and two teeth marks (`public/faces/D1.79.json:1`). Marks are instructions, not physical contacts. The saved choice and score use a different head (`pipeline/faces/records/choice.json:15–16`, `score.json:1929`); do not transfer the candidate numbers or call letters a measured Tripo winner.
- **Steps.** C:642–647,798–799: 60 Hz clock and bake, two physics substeps, 30 fps capture, 15 Hz body, 15 Hz stepped face (four ticks, two frames). Built face switches initialize smooth, not stepped (`src/scenes/{sal,vince,donnie}/built/index.ts` respectively 46–49,42–45,41–44). Preserve the body steps in either mode. In stepped playback prioritize closures, teeth, widest openings, rests, then midpoints; end at rest (`src/faces/step.ts:25–34,76–87`). Hands, loose objects, light and smoke stay smooth. No side-by-side preference inferred.
- **Live gaze.** C:853–876: blink every 2–6 s over 150 ms, darts 0.8–3 s apart, eyes move over 130 ms; head and shoulders start 100 and 250 ms later. Breath rates Sal/Vince/Donnie 16/12/15 per minute.

## Surfaces and light

Use the material actually assigned, not the nearest colour from a test swatch. Numbers here are inputs, not measurements of pixels.

- **Clay.** Preserve the fitted head maps. Sal and Vince have base, normal and metallic-roughness textures in both files; Donnie's film face has base and normal, rough adds metallic-roughness. Mask dark hair, brows and mouth before skin grading. Linear head multipliers / minimum roughness / felt contribution: Sal (1.56,1.82,1.72) / .96 / .19; Vince (.47,.79,.69) / .95 / .419 rough, .533 film; Donnie (1.92,2.48,2.28) / .91 / .14 (`src/world/lights.ts:28–47,142–185`). The shared clay recipe L:234–250 is separate: #d9a08e to #a8604c, .74–.86 roughness, 80 mm repeat, .9 mm depth, .25 sheen. Do not paint that over the heads.
- **Cloth.** Keep unassigned pieces in their authored materials. Map only the named garment slots (`src/scenes/{sal,vince,donnie}/built/wear.ts`, respectively 12–29,10–32,1–34; `src/world/materials.ts:192,264–300`). Read each row as roughness endpoints, repeat/depth in mm: Sal pinstripe wool .92→.90, 100/.30; Vince leather jacket .42→.70, 120/.60, knit .95→.95, 80/1.10; Donnie cream satin .30→.38, 60/.08, denim .90→.92, 80/.35. L:580–621,622–677,715–750,678–714,751–789 respectively.
- **Hair.** Retain Sal and Vince's integrated head detail and grade exclusion. Donnie uses a separate film hair mesh, rough flow-directed strand normals (32 mm, max slope .8), and RGB scale (.695,1.5,2.08). See `src/faces/strand-tile.json:1`, `strand-tile.ts:9–20,65–82`, `src/world/lights.ts:136–137`.
- **Eyes.** Use the built eyeballs, cornea .42, roughness .052, strength 22, highlight knee 3.60. Bias Sal (.18,−.17), Vince (.08,−.06), Donnie (.14,.11). Keep lamp-dependent whites and lid shading; Sal rough fill (.54,.54,.48), film (.40,.68,.66), no extra lamps or draws for that fill. L:82–93; `src/world/lights.ts:23–25,271–358`.
- **Room and table.** Mix baked lamp, neon and fill separately. At unit levels the live lamp is #ffe6c2, 2.4 × 3.98 × .43 = 4.10736 cd, 38°/.22 softness, 2048 shadow, warm bounce 1.176; neon #ff3d8c, 11.94 cd, reach 1.65 m lamp-on versus 6 m; fill 1.5. Per-seat top 16°/6.2, fill 14°/1.88, film top shadow 512, intensity .55. L:7–119,199–213; `src/world/look.ts:46–63,165–170`. Keep the 1.2 m table, felt .740 m high, rail crest .752 m. Felt/rail specular inputs .25/.45, normal strengths .95/1 (`pipeline/blender/table/table.layout.json:3–11`, `build_table.py:961–964`).
- **Smoke.** Eight #d8d0c4 sheets, 1.35–1.56 m high, 1.35 m across, density .058, drift .012 m/s; not the Phase 0 count. Threads rise .09 m/s through .62 m, width 8→85 mm, density .36, 48 segments. Follow Sal's lit tip and player cigar state; retain ashtray thread. Night gain caps 1.45× sheets / 1.20× threads. L:121–178; `src/world/smoke.ts:333–361,401–420,439–462`.
- **Capture.** Seat field 70°, ACES exposure 1, RGB gain (1.13,.93,.93), zero lift, saturation 1, lens radius 1.5 mm / focus 1.25 m, half shutter for moving non-puppets. Rough 4× MSAA, preview 4 samples, film 16. L:3–6,181–197; C:301,1321–1334. These are configuration values, not a rendered verification.

## Measured savings and open evidence

The rough head shadow omission saved one draw and 12,366 triangles in 342 of 343 sampled frames, two draws and 25,012 in the other. All 343 sampled images matched at 81685149; older poses differed. This is a bounded precedent, not a D performance result (`src/faces/headcast.ts:1–28`). Current component timings, hardware headset cost, conversion hours and per-material cost are unknown.

Before a decision, the lead still needs:

1. Current clean joined Sal beside P1, all four presets beside F1, seat room and lit/unlit comparisons, fixed patch measurements, smoke on/off and motion, material crops, and a voiced stepped/smooth talk–laugh–look pair with a documented pick. No current viewer delivery or review receipt is established here.
2. Tripo-specific source fit/stretch and viseme recognizability evidence; compare letters, model and hybrid on identical voiced Sal geometry/timing. Verify physical gaps and F/V contact, not just height. C:836–851 thresholds: M/B/P closed gap ≤5% of open, .98 closures, .95 lip-to-teeth, .5 jaw correlation, 1 maximum shape value. Reconcile Donnie's tier target difference before assuming parity.
3. Joined §9 checks across voiced lines and stepped phases, worst twenty, cutoffs, blink/contact and held props, deterministic actions, current costs and the separate faults/review record. This inventory establishes none of those gates.
