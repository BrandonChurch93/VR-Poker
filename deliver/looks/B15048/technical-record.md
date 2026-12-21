# B15048 · Tripo gameplay recipes and evidence

This is an input to the open Look lock, not the lock, a score, a review or a release. Production source: clean D, `lead/join-b15032` at `df7cd43343ac660a526380394ec247e0c1c9a1b0`. Direction: `kit/PROGRESS.md` on main `41fac311a44f591c3e9791fa220d5a047315d739`, Status 1086 and Look lock, superseding D’s old journal. Use only Brandon’s three supplied Tripo heads. Gameplay first; no polish, new model trial or final film.

MEASURED below means direct static counts of D files, not a playthrough. Settings are read from D source. Prior results identify their own records and do not transfer to D. No render, build, test suite, scoring run or paid call here. For reference integrity, exported the 16 blobs of tree `4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798` by object ID to ignored `out/work/refs48`; SHA-256 passed for all 15 pictures including the contact sheet and all 14 configured basenames matched there. No picture judgment.

## Starting head and measured asset cost

Use the exact pairs below from `public/assets/men/<man>-head.<tier>.glb`, not trial outputs. For provenance see Volume 1 B1175/B1189 (integration and holds). `src/faces/head.ts` selects rough for rough and film for preview/film, finds the named head, morph slots and eyeballs, takes rest transforms, applies shape weights by name and drives the held prop and eye rotations. Preserve embedded extras and the matching body mount; `src/faces/names.ts` supplies prop pose and ride rules. The body’s spare head is not an alternative source. The reproducible starting point here is the delivered D binary, not a claimed recreation of its upstream generation.

| Man and tier | SHA-256 prefix | Bytes | Triangles | Primitives | Unique targets | Embedded images |
|---|---|---:|---:|---:|---:|---:|
| Sal rough | b59581fc60e6c303 | 3,397,200 | 13,309 | 5 | 70 | 7 |
| Sal film | a461f884fc73ff3e | 5,451,236 | 52,038 | 7 | 70 | 7 |
| Vince rough | cf2fda54cd2315dc | 3,539,896 | 13,578 | 4 | 68 | 4 |
| Vince film | 29570caa9cfa7558 | 9,989,532 | 52,188 | 4 | 68 | 4 |
| Donnie rough | 58e180f220d64e73 | 3,406,476 | 12,732 | 5 | 57 | 3 |
| Donnie film | 80c11c2fc05b16ee | 7,627,712 | 47,541 | 6 | 67 | 4 |

MEASURED from the GLB JSON chunks: sum indexed primitive counts divided by three across meshes, count primitives, union mesh extras.targetNames and count images. The three rough heads total 10,343,572 bytes and 39,619 triangles versus 23,068,480 bytes and 151,767 triangles for film. These are file and geometry costs, not resident GPU bytes, rendered draws or frame times. D authoring hours, current frame seconds and physical headset speed are UNKNOWN. As historical context only, `pipeline/faces/HANDOVER.md` reports 2 s for the all-row bake, 2.4 s for check and 3 s for choice on four CPU cores, not D timings.

## Mouth route and step rates

MEASURED: `public/faces` tree `9063aad11a78e9fe8e9c6945db8979bb02878074`. Each of 657 script IDs has a matching ID and speaker in its JSON; 3,219,164 bytes excluding the 53,677-byte index. Of 635 voiced rows, 598 use letters with checked timing and 37 use pulses; 22 silent rows also use pulses. Do not report 657 scored lines. D1.79 is Sal, 3.46 s, 209 frames, checked letters.

- `pipeline/faces/lib/perform.mjs`, `letters.mjs`, `phoneme_to_viseme.json`, `style.json`: place sounds from checked word timings and pronunciation, blend speech shapes and drive the jaw from loudness. Lead the first sound and returns after at least 150 ms quiet by 62 ms, not the whole line. Wordless beats are not letter-timed speech. Addenda 009 and 013 distinguish checked timing and Vince’s wordless C6.21.
- `config/showcase.json`, `pipeline/faces/lib/format.mjs`, `src/faces/{step,line}.ts`: game and bake 60 Hz; body and face 15 Hz, four ticks per pose, two frames at 30 fps. Save four phase strings. Give closed, teeth, open, rest marks priority in that order; use the middle otherwise and the resting frame last. Speaking starts its own grid on the line’s first tick and reads phase zero. Outside speech, return to the global grid; the last frame eases out over 0.2 s. Player hands, loose objects, light and smoke are not puppet-stepped.
- `src/faces/face.ts` layers live and action movement with line ownership of the mouth, separate laugh handling and a spoken jaw multiplier of 0.62 for Sal and Donnie (Sal also has a beat floor). The file alone is not the final posed mesh. `pipeline/mouth/README.md` describes the fitting process: author hollow, gums, tongue and teeth, fit by man/tier, split rows where specified. Donnie’s files have separate teeth_upper and teeth_lower; do not assume those node names on Sal or Vince.

## Material and lighting settings

`config/look.json` blob `15a5ac9440b2c54cb020ee9eef2e06e6a6486257` supplies defaults. Read with `src/world/{materials,textures,look,lights,smoke}.ts` and each `src/scenes/<man>/built/wear.ts`. Use world material names only where mapped. The layer defaults are 512 px rough, 1024 preview/film, anisotropy 1; the GLB maps are separate.

| World recipe | Seed, steps | Tile / relief, mm | Roughness endpoints | Mapping |
|---|---|---:|---|---|
| Clay | 1987 noise, two dot passes, strokes | 80 / 0.9 | .74 → .86 | Vince and Donnie named skin where present |
| Wool | 8101 weave, stripes, noise | 100 / .30 | .92 → .90 | Sal pinstripe |
| Leather | 8202 dots, strokes, noise | 120 / .60 | .42 → .70 | Vince jacket |
| Knit | 8404 weave, noise | 80 / 1.10 | .95 → .95 | Vince turtleneck |
| Satin | 8303 weave, noise | 60 / .08 | .30 → .38 | Donnie cream sleeves |
| Denim | 8505 weave, noise | 80 / .35 | .90 → .92 | Donnie jeans |

- Cloth and clay: keep Sal’s own waistcoat, shirt, tie, square and vertex-coloured skin. Vince and Donnie rough bodies use packed painted materials for many surfaces; their separate jacket and cream sleeve remain. Do not replace the whole atlas with generic clay. The clay layer mixes #d9a08e and #a8604c, metalness 0, cavity .34, stain .08 at .37 m and sheen .25.
- Skin and hair: Sal carries mended albedo, normal and metallic/roughness; Vince carries colour, normal and roughness. Both include hair in the head rather than a separate hair mesh. Donnie film separates face and hair colour/normal pairs; rough uses the face atlas plus flow attributes. `src/faces/strand-tile.ts` and its JSON apply a 256 × 4 slope tile, .032 m repeat, .8 slope to flow-enabled geometry. `src/world/lights.ts` sets Donnie hair RGB multipliers [.695,1.5,2.08]. MEN_SKIN_GRADE RGB / roughness floor: Sal [1.56,1.82,1.72] / .96; Vince [.47,.79,.69] / .95; Donnie [1.92,2.48,2.28] / .91. Body skin floor .94. Preserve the shader’s masks, mouth exceptions, felt bounce and brow shading.
- Eyes: rotate eyeball_L/R from file rest by pitch/yaw, not a painted gaze. `src/faces/heads.own.json` contains no per-man override. GLB eye material roughness factors are .28 Sal and .05 Vince/Donnie. `tagBuiltEyes` and `injectEyePointShader` in lights.ts supply lamp highlight and per-man sclera treatment, specular knee 3.60. These are not generic eye material defaults.
- Lamp: #ffe6c2, live 38° spot, softness .22, focus .95, reach 7 m. Full-level intensity 2.4 × 3.98 × .43 = 4.10736 cd; warm bounce 1.176, wide spill 0. Keep the separate 72°/.55 bake and smoke cone. Main shadow map 1024 rough, 2048 otherwise. Each seat uses top 16°/.35/6.2 and fill 14°/.45/1.88 (angle/softness/strength), scaled by lamp and swing. Only lit film tops cast 512 px shadows at .55 intensity. Pink neon #ff3d8c reach interpolates from 6 m lamp-off to 1.65 m lamp-on; live fill 1.5.
- Smoke: eight sheets from 1.35 to 1.56 m over 1.35 m, density .058, drift .012 m/s. Instanced 48-segment threads from cigar and ashtray plus a conditional player cigar slot; use live tip where available. Height .62 m, width .008–.085 m, rise .09 m/s, density .36. Night gain up to 1.45× sheets and 1.20× threads. Keep seeded drift and swirls; the legacy layers field is not the sheet count.
- Grade: `src/core/sampler.ts` combines linear samples, ACES exposure 1, gain [1.13,.93,.93], lift zero, saturation 1, clamp and sRGB. See `src/core/headsetgrade.ts` for the headset path. Config shutter .5, lens radius .0015 m and default focus 1.25 m; no headset depth of field. Rough 4× MSAA in one pass is not preview’s four samples or film’s sixteen. The sampler’s output shader by itself does not demonstrate the grain/dither or highlight and shadow limits of kit 04.

## Evidence boundary for kit 14

Section 7 starting head is now directed, not a new competition. The old template results are inapplicable. All six D heads have jawOpen and both mouth rolls. Five carry 15 configured viseme names; rough Donnie has 14, lacking viseme_sil, which no Donnie performance curve requests. That distinction matters for a full shape inventory versus playback. No current evidence here establishes all-shape stretch, worst crops, a blind 15-sound identification or four-preset comparison for the supplied Sal.

For the mouth, `pipeline/faces/records/choice.json` tested D1.79 on hash c625a318819a752b, not D’s Sal. Historical letters/model/hybrid reached 3/3, 1/3, 3/3 closures respectively, all 2/2 F/V by height, jaw correlations .715/.229/.315 and peak 1. Only letters cleared that old machine comparison. `records/score.json` likewise uses that older head and only 30 scored lines. Neither proves a D winner. Retain letters in gameplay; a same-Tripo, same-line comparison and listening evidence (or explicitly unwatched word sheets) remain unverified. Do not revive the prior head.

| Section 9 requirement | What is known and what remains |
|---|---|
| Rows and shapes | MEASURED D: 657/657 matching files; union of curve keys by speaker, Sal 48, Vince 42, Donnie 41, zero missing against either tier’s named targets. This is name coverage, not motion. |
| Voiced lines and worst 20 | UNKNOWN for D. `pipeline/faces/faces.mjs` now points to Tripo film files, skips silent and wordless rows, and separates unchecked timings. Need mesh totals and worst 20: M/B/P gap ≤5% of open on ≥98%, F/V ≥95%, jaw correlation ≥.5, max ≤1. Height alone cannot prove tooth contact. Do not extrapolate film results to rough or baked results to live poses. |
| Closures after stepping | MEASURED D: 644 closed marks and all 657 files have four pick strings. Prior `tools/lib/gate-runs/07307998/phase3.txt` passed 644 closures across four phases; the presence of D strings is not a fresh distinct-step or physical seal result. |
| Facial penetration and blink | Same prior log passed a whole-step blink control. All-shape and mood-mix lid coverage, tongue/teeth/eye clearance and mustache, cigar and toothpick attachment remain unverified here. `tools/lib/gate3.mjs:557` explicitly reports aggregate face and hand penetration NOT MEASURED. |
| Actions and holds | D `parts/PARTS.json` labels 90 Sal, 82 Vince, 79 Donnie action rows built. Labels do not prove parts checks or contact. Prior log failed 0/90 Sal parts despite passing the variant control (minimum three). Need current parts evidence and per-hold clearance, not a claim of 90 missing actions. |
| Repeatability | Prior log passed 657 byte-repeat rows and 4/4 seed controls. D tick-by-tick identity not established here. Viewer source `src/ui/faceview.ts` alone is not proof of a served stepped/smooth, audible, slider-controlled review. |

The prior gate also reported 598 lines without a measured head. Its result is history, not a rerun of today’s checker. For any future proof use the clean joined commit under addendum 015. Keep §9 open until supported; `kit/08-BUILD-ORDER.md` separately requires committed comparisons, a journal entry and the score/fault record. None is granted by this inventory. No manager action, production change or review decision is implied.
