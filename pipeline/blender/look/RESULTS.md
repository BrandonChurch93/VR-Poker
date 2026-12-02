# Sal, which starting head: what was measured

Round 2 is on top; round 1 follows unchanged below it.

## Round 2

This part written 3:54 AM Mountain Time, Dec 2, 2026 (`TZ=America/Boise date`). Machine: 4 cores, 7 GiB, no graphics card; Blender 5.3.0; three r185 on Node.

The two heads carry new random letters, V and Z, as on the sheets. Which template is which is in `out/work/look/key.json` on the machine that built them and in the report sent with the sheets; it is kept out of this file and off every review picture. Every number below is MEASURED unless it says STATED. No number here was made with a voice file's letter times (kit/addenda/009, section 4, does not touch still mouth shapes and presets).

### What round 2 changed, the same recipe on both heads (STATED: what the scripts now do; SEEN: what a still shows)

1. Eyes: the eyeballs are larger and set back (`eyeScale`, `eyeSetBackM`); the upper lid hood, the bags and the groove under them are pushes laid on after the stiff eye region (`sculpt.lateOps`); the rest face holds a share of the template's own `eyeWide` (`restMix`). SEEN: at rest both heads show an upper lid over the iris and a bag below; in the laugh the eyes are narrow slits with white still showing, not F1's half-open crescents; in the side-eye one eye is shut to a line.
2. Brows: the brow strip is a relief on the rest surface, level at rest, so it rides with every brow unit. SEEN: at rest the brows are level bars with a gap over the eye; they lift in the laugh; one lifts alone in the cocked-brow panel; in the furious panel they drop and knot, with a nose wrinkle and one side of the upper lip raised (`mouthUpperUp` 0.8 on one side, 0.25 on the other).
3. Lower face: jowls, a second chin and a fuller lower lip are pushes kept under about 0.6 of their radius, so space does not fold (the flat shelf under the jaw in round 1 was a fold). SEEN: jowls and a fold under the chin on both; the chin has no distinct ball as F1's has.
4. The cigar sits on the lip line 20 mm in from the corner; `sal_cigarClench` parts the lips round its roundness and closes the gap along a tangent before the corner. SEEN at rest: the lips close round it on both heads, no point where lip meets cigar. SEEN in the laugh (clench 0.7): on one head a lower tooth shows under the cigar at the corner; on the other a small dimple stays above the cigar at the corner.
5. Teeth are the builder's separate blocks on both heads (`builder_teeth`), and a head whose template has no tongue part gets the builder's (`builder_tongue`); `tongueOut` is made by the builder on both, measured on the sculpted head. SEEN: separate teeth in the laugh on both; a tongue tip between the teeth in TH on both.
6. The 15 mouth shapes are one recipe from each head's own units (`speech_from_units.json`) on both heads, and are the set in the exported files. The head whose template brings 15 mouths of its own keeps them as a second set for stills only (`--speech-set`, stills `speech_template_*`).
7. A small surface detail only one template needs is a relief of that template alone (`sculpt.reliefsByTemplate`): a sunk shaded spot under each nose wing on the template without nostril holes.

### What still differs from F1 and P1, as SEEN on the stills beside copies of F1 and P1

1. No nostrils show from the front on the head whose template has none: the underside of its nose faces straight down, and the shaded spot is hidden. UNKNOWN whether it shows from below.
2. The nose is less of a ball than F1's on both heads, in front view and in profile.
3. The chin has no distinct ball; F1's has one above the second chin.
4. The laugh: eyes are slits, not crescents; the mouth is a wide flat opening with a row of upper teeth, where F1's is lopsided and shows the tongue side; the cigar corner as in item 4 above.
5. The brow at rest sits under a ridge shadow and may still read stern; F1's rest brow is lower at the outer end and the lid heavier.
6. The furious panel bares fewer teeth on one head than on the other.
7. Hair fringe is a flat block at the sides; F1 has combed strands. Skin has no pores or thumb marks at this size.
8. UNKNOWN: whether either head reads as clay under the real light of the scene; the stills are plain clay under one key light.

### Numbers (the same text as `numbers.md` sent with the sheets)

### Exports (sparse shapes, no shape normals)

| head | file | head points | budget | shapes | came with the starting head | made by the builder | MB | limit MB | how |
| --- | --- | ---: | ---: | ---: | ---: | --- | ---: | ---: | --- |
| V | sal-head.film.glb | 25911 | 30000 | 68 | 52 | 16: viseme_sil, viseme_PP, viseme_FF, viseme_TH, viseme_DD, viseme_kk, viseme_CH, viseme_SS, viseme_nn, viseme_RR, viseme_aa, viseme_E, viseme_I, viseme_O, viseme_U, sal_cigarClench | 8.77 | 10 | template layout subdivided once |
| V | sal-head.rough.glb | 5375 | 8000 | 46 | 30 | 16: viseme_sil, viseme_PP, viseme_FF, viseme_TH, viseme_DD, viseme_kk, viseme_CH, viseme_SS, viseme_nn, viseme_RR, viseme_aa, viseme_E, viseme_I, viseme_O, viseme_U, sal_cigarClench | 1.34 | 10 | template layout as it comes |
| Z | sal-head.film.glb | 17697 | 30000 | 68 | 51 | 17: tongueOut, viseme_sil, viseme_PP, viseme_FF, viseme_TH, viseme_DD, viseme_kk, viseme_CH, viseme_SS, viseme_nn, viseme_RR, viseme_aa, viseme_E, viseme_I, viseme_O, viseme_U, sal_cigarClench | 7.3 | 10 | template layout as it comes |
| Z | sal-head.rough.glb | 7897 | 8000 | 46 | 30 | 16: viseme_sil, viseme_PP, viseme_FF, viseme_TH, viseme_DD, viseme_kk, viseme_CH, viseme_SS, viseme_nn, viseme_RR, viseme_aa, viseme_E, viseme_I, viseme_O, viseme_U, sal_cigarClench | 2.48 | 10 | template layout decimated (collapse), shapes carried over by nearest place on the old surface |

### Surface stretch, summed over every shape (film head)

| head | shapes | median p99 | worst p99 (shape) | shapes with p99 over the limit | stretched cm2, all shapes | squeezed cm2, all shapes |
| --- | ---: | ---: | --- | ---: | ---: | ---: |
| V | 67 | 1.501 | 3.504 (eyeBlinkLeft) | 54 | 2233.0 | 2173.8 |
| Z | 67 | 1.593 | 12.393 (mouthClose) | 63 | 1691.0 | 2012.0 |

### The five worst shapes of each head (stretch p99 at value 1, film head)

| head | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- |
| V | eyeBlinkLeft 3.504 | eyeBlinkRight 3.418 | sal_cigarClench 2.807 | mouthClose 2.38 | browOuterUpRight 2.372 |
| Z | mouthClose 12.393 | mouthRollUpper 3.335 | eyeBlinkRight 3.162 | jawOpen 3.13 | eyeBlinkLeft 3.125 |

The 15 speech names in the files and in the tables here are the set called units on every head.

### Minutes of the builder, round 2

One builder, from the job's start (10:02:23 UTC) to these sheets (10:52:34 UTC): 50 minutes, MEASURED from the work log's stamps. Minutes on one head alone are MEASURED from stamps, each within about 2 minutes: the head without a tongue of its own (three tries at sliding the fused tongue, then the builder's tongue), and the head whose nose ends lower (a nostril dent of its own) and whose upper teeth sat high (4 to 7 mm). All other work was one recipe for both heads and is split evenly.

| head | minutes on this head alone | share of the common minutes | sum |
| --- | ---: | ---: | ---: |
| V | 7 | 16.5 | 23.5 |
| Z | 10 | 16.5 | 26.5 |

Common minutes (one recipe, both heads): 33.

No number in this file was made with a voice file's letter times: the sheets judge still mouth shapes and presets only (kit/addenda/009, section 4, does not touch them).

### How far each speech shape moves the skin (farthest point, mm, at value 1)

| shape | V | Z |
| --- | ---: | ---: |
| viseme_sil | 0.1 | 0.1 |
| viseme_PP | 9.2 | 9.7 |
| viseme_FF | 7.9 | 14.9 |
| viseme_TH | 11.2 | 12.0 |
| viseme_DD | 9.4 | 10.0 |
| viseme_kk | 14.1 | 14.7 |
| viseme_CH | 14.9 | 16.1 |
| viseme_SS | 9.9 | 12.0 |
| viseme_nn | 6.5 | 7.0 |
| viseme_RR | 12.7 | 13.5 |
| viseme_aa | 34.0 | 36.6 |
| viseme_E | 17.6 | 17.6 |
| viseme_I | 12.7 | 15.2 |
| viseme_O | 26.3 | 27.2 |
| viseme_U | 15.6 | 19.6 |

### Seconds (one run, both heads building side by side)

| head | build_native | build_film | stretch | objects | stills_presets | stills_eyes | stills_speech | stills_stretch | export_film | export_rough | rough_stills_presets | total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| V | 0.9 | 2.99 | 0.71 | 0.49 | 26.67 | 46.12 | 174.36 | 26.05 | 0.7 | 0.15 | 12.87 | 292.01 |
| Z | 1.82 | 0.0 | 0.44 | 0.35 | 24.99 | 47.46 | 91.41 | 51.53 | 1.25 | 2.83 | 26.73 | 248.81 |

### What causes the worst stretch on each head

Z: `mouthClose`, p99 12.393, largest single triangle 111.972 (MEASURED). It is a unit that came with the starting head, not a shape the builder made. MEASURED: at value 1 its farthest point moves 51.9 mm, against 57.7 mm for `jawOpen` on the same head; the most stretched triangle lies on the middle line below the lower lip, at x -1.4 mm, z -77.7 mm (chin at -150.6 mm). SEEN on the stretch still: alone at value 1 the lower lip is carried up over the upper lip to the underside of the nose, while the chin stays. STATED: the unit is the one that shuts the lips over an opened jaw, so alone it lifts the lower lip by nearly the whole travel of the jaw and the skin between lip and chin pays for it. UNKNOWN (not measured in this round): the stretch of `mouthClose` together with `jawOpen`, which is how it is meant to be used; no preset uses it, and the speech recipe uses it once, at 0.05 in `viseme_PP`. The same unit on the other head: p99 2.38, farthest 39.8 mm.

V: `eyeBlinkLeft`, p99 3.504, largest single triangle 41.318 (MEASURED), also a unit that came with the starting head. MEASURED: its farthest point moves 18.1 mm; the most stretched triangle lies at the outer corner of the eye, at x 58.0 mm, z -0.7 mm. STATED: round 2 enlarged the eyeballs, set them back and opened the rest lids a little (`restMix`), so the upper lid has farther to travel over a short strip of lid skin, and the strip stretches most where the moving lid meets the still skin at the corner. SEEN on the eyes still: closed, the lid line on this head has a kink near the outer corner; on the other head a thin sliver of eyeball still shows at closed.

### Checks (`pipeline/blender/test/check_glb.py` and `check_three.mjs`, both unchanged)

The checks were given a config that lists Sal's names only (the repo's config lists the extra shapes of all three men), and for the rough head the names the rough head carries.

| head | file | bytes | head points | budget | morph targets (head) | names found | sparse accessors | share of points stored per shape | check_glb |
| --- | --- | ---: | ---: | ---: | ---: | --- | ---: | ---: | --- |
| V | sal-head.film.glb | 8774540 | 25911 | 30000 | 68 | 68 of 68 | 68 | 30.2% | PASS |
| V | sal-head.rough.glb | 1344256 | 5375 | 8000 | 46 | 46 of 46 | 46 | 29.3% | PASS |
| Z | sal-head.film.glb | 7300540 | 17697 | 30000 | 68 | 68 of 68 | 68 | 37.6% | PASS |
| Z | sal-head.rough.glb | 2483504 | 7897 | 8000 | 46 | 46 of 46 | 46 | 39.8% | PASS |

| head | file | head points | names found | position targets | normal targets | jawOpen: points moved | jawOpen: farthest mm | shapes in memory MB | parse ms | check_three |
| --- | --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| V | sal-head.film.glb | 25911 | 68 of 68 | 68 | 0 | 14859 | 53.7 | 21.1 | 37 | PASS |
| V | sal-head.rough.glb | 5375 | 46 of 46 | 46 | 0 | 2894 | 54.4 | 3.0 | 18 | PASS |
| Z | sal-head.film.glb | 17697 | 68 of 68 | 68 | 0 | 12408 | 57.7 | 14.4 | 34 | PASS |
| Z | sal-head.rough.glb | 7897 | 46 of 46 | 46 | 0 | 5447 | 57.5 | 4.4 | 21 | PASS |

### Records

Script hashes of this run:

| file | SHA-256 |
| --- | --- |
| `pipeline/blender/look/build_head.py` | `170f442699f69615ba8963a02c5e2e8fbaf3dc20e38e699749d25874e1a742dd` |
| `pipeline/blender/look/sculpt.py` | `f13f8dfdc790dbfdd96ac36a8abd163a8071397dae906b89724f1487b6a9193c` |
| `pipeline/blender/look/templates.py` | `c97de0a06332ea00ee886dadbcbc9c83765533a29fd924db0c6655d75e281023` |
| `pipeline/blender/look/look.json` | `072cf746a2b98b4d31c48de9e103f9f6c7cc60139248e6c2782aa399ce22282a` |
| `pipeline/blender/look/speech_from_units.json` | `5d85fd9f808a18eb6bb23e66fdb203ffa78b2b94f85524e12e772283d68b5982` |
| `pipeline/blender/sal/sal.json` | `96f3248352e21d4c7538f90f63f8c2c7a5c7cff3ea8036b5afeb7023cb73be2e` |

Both records carry the same hashes: yes.

## Round 1 (as written then; letters A and B are round 1's, not round 2's)

Run finished 2:02 AM Mountain Time, Dec 2, 2026. This file written 02:03 Mountain Time (both from `TZ=America/Boise date`).
Machine: 4 cores (Intel Xeon, 2.90 GHz), 7.8 GiB, no graphics card, Linux-6.1.155-x86_64-with-glibc2.43; Blender 5.3.0; three r185 on Node 20.20.2.

The two heads are called A and B here, as on the sheets. Which template is which is in `out/work/look/key.json` and in each head's `record.json` on the machine that built them, and in the report sent with the sheets; it is kept out of this file and off every picture so that the sheets can be judged without it. The table of exports does say how many shapes came with each starting head and which the builder made.

Every number below is MEASURED unless it says STATED.

### Exports (sparse shapes, no shape normals)

| head | file | head points | budget | shapes | came with the starting head | made by the builder | MB | limit MB | how |
| --- | --- | ---: | ---: | ---: | ---: | --- | ---: | ---: | --- |
| A | sal-head.film.glb | 22461 | 30000 | 68 | 51 | 17: tongueOut, viseme_sil, viseme_PP, viseme_FF, viseme_TH, viseme_DD, viseme_kk, viseme_CH, viseme_SS, viseme_nn, viseme_RR, viseme_aa, viseme_E, viseme_I, viseme_O, viseme_U, sal_cigarClench | 8.06 | 10 | template layout as it comes |
| A | sal-head.rough.glb | 7955 | 8000 | 45 | 29 | 16: viseme_sil, viseme_PP, viseme_FF, viseme_TH, viseme_DD, viseme_kk, viseme_CH, viseme_SS, viseme_nn, viseme_RR, viseme_aa, viseme_E, viseme_I, viseme_O, viseme_U, sal_cigarClench | 2.39 | 10 | template layout decimated (collapse), shapes carried over by nearest place on the old surface |
| B | sal-head.film.glb | 26033 | 30000 | 68 | 67 | 1: sal_cigarClench | 7.66 | 10 | template layout subdivided once |
| B | sal-head.rough.glb | 5031 | 8000 | 45 | 44 | 1: sal_cigarClench | 1.04 | 10 | template layout as it comes |

### Surface stretch, summed over every shape (film head)

| head | shapes | median p99 | worst p99 (shape) | shapes with p99 over the limit | stretched cm2, all shapes | squeezed cm2, all shapes |
| --- | ---: | ---: | --- | ---: | ---: | ---: |
| A | 67 | 1.695 | 13.96 (mouthClose) | 61 | 2369.1 | 2867.6 |
| B | 67 | 1.466 | 5.086 (sal_cigarClench) | 56 | 2510.9 | 2415.3 |

### How far each speech shape moves the skin (farthest point, mm, at value 1)

| shape | A | B |
| --- | ---: | ---: |
| viseme_sil | 0.1 | 0.1 |
| viseme_PP | 9.1 | 12.2 |
| viseme_FF | 13.3 | 8.7 |
| viseme_TH | 16.7 | 8.2 |
| viseme_DD | 13.7 | 7.0 |
| viseme_kk | 20.9 | 9.3 |
| viseme_CH | 14.9 | 10.0 |
| viseme_SS | 12.4 | 8.8 |
| viseme_nn | 9.6 | 7.9 |
| viseme_RR | 14.7 | 11.0 |
| viseme_aa | 52.1 | 48.5 |
| viseme_E | 24.6 | 10.7 |
| viseme_I | 15.8 | 15.1 |
| viseme_O | 37.4 | 14.6 |
| viseme_U | 21.3 | 8.7 |

### Seconds (one run, both heads building side by side)

| head | build_native | build_film | stretch | objects | stills_presets | stills_eyes | stills_speech | stills_stretch | export_film | export_rough | rough_stills_presets | total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A | 1.85 | 0.0 | 0.49 | 0.38 | 25.34 | 44.06 | 93.8 | 44.36 | 0.87 | 2.82 | 25.53 | 239.5 |
| B | 0.71 | 2.95 | 0.69 | 0.41 | 25.79 | 47.49 | 92.79 | 46.3 | 1.06 | 0.19 | 22.68 | 241.06 |

### three.js finds every shape by name (`pipeline/blender/test/check_three.mjs`, unchanged)

The check was given a config that lists Sal's names only (the repo's config lists the extra shapes of all three men), and for the rough head the names the rough head carries.

| head | file | head points | names found | position targets | normal targets | jawOpen: points moved | jawOpen: farthest mm | shapes in memory MB | parse ms | result |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| A | sal-head.film.glb | 22461 | 68 of 68 | 68 | 0 | 14694 | 83.5 | 18.3 | 117 | PASS |
| A | sal-head.rough.glb | 7955 | 45 of 45 | 45 | 0 | 5395 | 82.5 | 4.3 | 17 | PASS |
| B | sal-head.film.glb | 26033 | 68 of 68 | 68 | 0 | 14920 | 79.7 | 21.2 | 34 | PASS |
| B | sal-head.rough.glb | 5031 | 45 of 45 | 45 | 0 | 2722 | 80.3 | 2.7 | 17 | PASS |

### The hours each cost

From the job's start (1:01:44 AM) to this file (02:03:20 AM): 62 minutes of one builder, MEASURED from the work log's stamps. Nearly all of it was work both heads share (the frame, the sculpt, the eyes, the cigar, the presets, the stills, the stretch measure, the exports, the sheets); that is split evenly. What only one head needed is STATED: my estimate afterwards, because only two of these items were stamped as they happened (the teeth of B, about 6 minutes; the blink of A, about 2 minutes). Each estimate could be 5 minutes out either way, which is more than the difference between the two heads: on this measure they cost the same.

| head | its own work (STATED) | minutes of its own (STATED) | half of the shared 39 minutes | hours |
| --- | --- | ---: | ---: | ---: |
| A | reading its files and part ranges; the 16 shapes it does not bring (tongueOut and the 15 speech shapes, made as mixes); finding the tongue by place; reducing it to the rough budget, with the crash on the way and carrying the shapes over; its blink scaled by 1.12; its own neutral mouth | 11 | 19 | 0.51 |
| B | reading its mesh, groups and two shape packs; the dark inside of the mouth it does not bring; its teeth band found hidden behind the lip, lowered 4 mm, and its own laugh weights; subdividing once for the film head | 12 | 19 | 0.52 |

Machine time for one full build of one head (build, stretch measure, 4 + 6 + 15 + 12 + 4 stills, two exports) is in the seconds table above.

### Records

Each head's `record.json` holds: the SHA-256 of the six files the head is built from, the Blender version, the machine, the seconds of every step, what the template lacked, which shapes the builder made and how, the full stretch table, the exports and the names on the rough head.

Script hashes of this run (the same for both heads):

| file | SHA-256 |
| --- | --- |
| `pipeline/blender/look/build_head.py` | `9f454d9a3397a8d4516a34d71687373ef503f3c96bb606af7e28c83e24278d24` |
| `pipeline/blender/look/sculpt.py` | `04d996d80e4b021517238517d28fadd2820afdec17d84333cc2456424190ea3e` |
| `pipeline/blender/look/templates.py` | `c97de0a06332ea00ee886dadbcbc9c83765533a29fd924db0c6655d75e281023` |
| `pipeline/blender/look/look.json` | `98015a784a9cc231a61f0dad89a24f500ba5fad41f946b4e0b23b15b363c7dad` |
| `pipeline/blender/look/speech_from_units.json` | `00d0cbf33ed0b054d686d25f792a1d28d6573b26d8ff435f9b317454c2d07ffd` |
| `pipeline/blender/sal/sal.json` | `4a23894339c14f00f1fcfc2b65554274e87d39dba800a373b6e26547ddc47a8b` |

Both records carry the same hashes: yes.
