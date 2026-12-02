# Sal, which starting head: what was measured

Run finished 2:02 AM Mountain Time, Dec 2, 2026. This file written 02:03 Mountain Time (both from `TZ=America/Boise date`).
Machine: 4 cores (Intel Xeon, 2.90 GHz), 7.8 GiB, no graphics card, Linux-6.1.155-x86_64-with-glibc2.43; Blender 5.3.0; three r185 on Node 20.20.2.

The two heads are called A and B here, as on the sheets. Which template is which is in `out/work/look/key.json` and in each head's `record.json` on the machine that built them, and in the report sent with the sheets; it is kept out of this file and off every picture so that the sheets can be judged without it. The table of exports does say how many shapes came with each starting head and which the builder made.

Every number below is MEASURED unless it says STATED.

## Exports (sparse shapes, no shape normals)

| head | file | head points | budget | shapes | came with the starting head | made by the builder | MB | limit MB | how |
| --- | --- | ---: | ---: | ---: | ---: | --- | ---: | ---: | --- |
| A | sal-head.film.glb | 22461 | 30000 | 68 | 51 | 17: tongueOut, viseme_sil, viseme_PP, viseme_FF, viseme_TH, viseme_DD, viseme_kk, viseme_CH, viseme_SS, viseme_nn, viseme_RR, viseme_aa, viseme_E, viseme_I, viseme_O, viseme_U, sal_cigarClench | 8.06 | 10 | template layout as it comes |
| A | sal-head.rough.glb | 7955 | 8000 | 45 | 29 | 16: viseme_sil, viseme_PP, viseme_FF, viseme_TH, viseme_DD, viseme_kk, viseme_CH, viseme_SS, viseme_nn, viseme_RR, viseme_aa, viseme_E, viseme_I, viseme_O, viseme_U, sal_cigarClench | 2.39 | 10 | template layout decimated (collapse), shapes carried over by nearest place on the old surface |
| B | sal-head.film.glb | 26033 | 30000 | 68 | 67 | 1: sal_cigarClench | 7.66 | 10 | template layout subdivided once |
| B | sal-head.rough.glb | 5031 | 8000 | 45 | 44 | 1: sal_cigarClench | 1.04 | 10 | template layout as it comes |

## Surface stretch, summed over every shape (film head)

| head | shapes | median p99 | worst p99 (shape) | shapes with p99 over the limit | stretched cm2, all shapes | squeezed cm2, all shapes |
| --- | ---: | ---: | --- | ---: | ---: | ---: |
| A | 67 | 1.695 | 13.96 (mouthClose) | 61 | 2369.1 | 2867.6 |
| B | 67 | 1.466 | 5.086 (sal_cigarClench) | 56 | 2510.9 | 2415.3 |

## How far each speech shape moves the skin (farthest point, mm, at value 1)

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

## Seconds (one run, both heads building side by side)

| head | build_native | build_film | stretch | objects | stills_presets | stills_eyes | stills_speech | stills_stretch | export_film | export_rough | rough_stills_presets | total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A | 1.85 | 0.0 | 0.49 | 0.38 | 25.34 | 44.06 | 93.8 | 44.36 | 0.87 | 2.82 | 25.53 | 239.5 |
| B | 0.71 | 2.95 | 0.69 | 0.41 | 25.79 | 47.49 | 92.79 | 46.3 | 1.06 | 0.19 | 22.68 | 241.06 |

## three.js finds every shape by name (`pipeline/blender/test/check_three.mjs`, unchanged)

The check was given a config that lists Sal's names only (the repo's config lists the extra shapes of all three men), and for the rough head the names the rough head carries.

| head | file | head points | names found | position targets | normal targets | jawOpen: points moved | jawOpen: farthest mm | shapes in memory MB | parse ms | result |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| A | sal-head.film.glb | 22461 | 68 of 68 | 68 | 0 | 14694 | 83.5 | 18.3 | 117 | PASS |
| A | sal-head.rough.glb | 7955 | 45 of 45 | 45 | 0 | 5395 | 82.5 | 4.3 | 17 | PASS |
| B | sal-head.film.glb | 26033 | 68 of 68 | 68 | 0 | 14920 | 79.7 | 21.2 | 34 | PASS |
| B | sal-head.rough.glb | 5031 | 45 of 45 | 45 | 0 | 2722 | 80.3 | 2.7 | 17 | PASS |

## The hours each cost

From the job's start (1:01:44 AM) to this file (02:03:20 AM): 62 minutes of one builder, MEASURED from the work log's stamps. Nearly all of it was work both heads share (the frame, the sculpt, the eyes, the cigar, the presets, the stills, the stretch measure, the exports, the sheets); that is split evenly. What only one head needed is STATED: my estimate afterwards, because only two of these items were stamped as they happened (the teeth of B, about 6 minutes; the blink of A, about 2 minutes). Each estimate could be 5 minutes out either way, which is more than the difference between the two heads: on this measure they cost the same.

| head | its own work (STATED) | minutes of its own (STATED) | half of the shared 39 minutes | hours |
| --- | --- | ---: | ---: | ---: |
| A | reading its files and part ranges; the 16 shapes it does not bring (tongueOut and the 15 speech shapes, made as mixes); finding the tongue by place; reducing it to the rough budget, with the crash on the way and carrying the shapes over; its blink scaled by 1.12; its own neutral mouth | 11 | 19 | 0.51 |
| B | reading its mesh, groups and two shape packs; the dark inside of the mouth it does not bring; its teeth band found hidden behind the lip, lowered 4 mm, and its own laugh weights; subdividing once for the film head | 12 | 19 | 0.52 |

Machine time for one full build of one head (build, stretch measure, 4 + 6 + 15 + 12 + 4 stills, two exports) is in the seconds table above.

## Records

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
