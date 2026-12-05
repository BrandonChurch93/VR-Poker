# The rough table packed on three sheets: what was measured

The lead's ruling B658 (Dec 5, 2026). Made by `make_proof.sh` from the two committed rough files:

```
54430386f22a1c7bc48bc601e722b2c3a3f004bba8af24bec1422c80472ebc53  public/models/table/table.rough.glb
a982c660c843b9aa6452fac93466e2ceb7862d4fbd345f107405d3ba01ed9e6b  public/models/table/table_props.rough.glb
```

MEASURED: read by a tool from a file or a drawing. STATED: said by a person or a brief, not measured here. UNKNOWN: not measured.
MB is 1,048,576 bytes. A picture's memory is width x height x 4 x 4/3.

## 1. Shapes (`--keep-shapes`)

MEASURED by the tool (`record.keep-shapes.json`). Pixels a metre: the square root of (the picture's pixels a triangle covers over its area in the world), weighted by area, the material's largest picture before, the sheet after.

| file | shape | sheet | triangles before | after | corners before | after | pixels a metre before | after | ratio | UVs after (least u, least v, greatest u, greatest v) | inside 0 to 1 |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|---|
| table.rough.glb | `table.chairs` | table | 624 | 624 | 1,248 | 1,248 | 2161.5 | 2161.5 | 1 | 0.4058, 0.6944, 0.8981, 0.9944 | yes |
| table.rough.glb | `table.felt` | table | 1,216 | 1,216 | 641 | 641 | 975.2 | 975.2 | 1 | 0.0047, 0.0021, 0.9799, 0.4423 | yes |
| table.rough.glb | `table.rail` | table | 1,536 | 1,536 | 845 | 910 | 718.2 | 718.2 | 1 | 0.0039, 0.4465, 0.9885, 0.5576 | yes |
| table.rough.glb | `table.rail.tape` | table | 360 | 360 | 240 | 240 | 1822.9 | 1822.9 | 1 | 0.4058, 0.5613, 0.6519, 0.6679 | yes |
| table.rough.glb | `table.side-crate` | table | 372 | 372 | 744 | 744 | 1547.3 | 1239.1 | 0.8008 | 0.0039, 0.5612, 0.3981, 0.7391 | yes |
| table.rough.glb | `table.side-table` | table | 192 | 192 | 384 | 384 | 1766.1 | 1414.3 | 0.8008 | 0.0039, 0.7426, 0.3981, 0.9206 | yes |
| table.rough.glb | `table.table` | table | 2,440 | 2,440 | 2,206 | 2,488 | 1494 | 1494 | 1 | 0.4058, 0.6715, 0.9288, 0.9472 | yes |
| table.rough.glb | `table.the-line` | table | 2,304 | 2,304 | 1,920 | 2,400 | 20908.1 | 20908.1 | 1 | 0.0042, 0.9241, 0.1272, 0.9796 | yes |
| table_props.rough.glb | `table.thing.ashtray` | clear | 504 | 504 | 502 | 510 | 1789 | 1789 | 1 | 0.0084, 0.0042, 0.9496, 0.2611 | yes |
| table_props.rough.glb | `table.thing.ashtray` run 1 | solid | 366 | 366 | 293 | 293 | 3297.9 | 3297.9 | 1 | 0.0050, 0.7752, 0.3250, 0.8622 | yes |
| table_props.rough.glb | `table.thing.banded-stack` | solid | 56 | 56 | 95 | 95 | 5482.2 | 5482.2 | 1 | 0.0050, 0.0017, 0.6450, 0.1957 | yes |
| table_props.rough.glb | `table.thing.beer-bottle` | solid | 364 | 364 | 225 | 225 | 2634.8 | 2634.8 | 1 | 0.3350, 0.7895, 0.9750, 0.9855 | yes |
| table_props.rough.glb | `table.thing.beer-case` | solid | 132 | 132 | 264 | 264 | 3638.7 | 3638.7 | 1 | 0.0050, 0.1990, 0.6194, 0.3910 | yes |
| table_props.rough.glb | `table.thing.beer-case` run 1 | solid | 1,260 | 1,260 | 792 | 792 | 3025 | 3025 | 1 | 0.3350, 0.7895, 0.9750, 0.8835 | yes |
| table_props.rough.glb | `table.thing.bottle-caps` | solid | 840 | 840 | 464 | 464 | 3659.1 | 3659.1 | 1 | 0.0060, 0.9492, 0.3142, 0.9961 | yes |
| table_props.rough.glb | `table.thing.bottle-opener` | solid | 292 | 292 | 344 | 344 | 12252.5 | 12252.5 | 1 | 0.0060, 0.8659, 0.2940, 0.9459 | yes |
| table_props.rough.glb | `table.thing.car-keys` | solid | 668 | 668 | 1,280 | 1,280 | 28953.4 | 28953.4 | 1 | 0.6560, 0.0018, 0.9440, 0.0818 | yes |
| table_props.rough.glb | `table.thing.cards` | own | 44 | 44 | 72 | 72 | 2890.9 | 2890.9 | 1 | not moved (own material) | not moved |
| table_props.rough.glb | `table.thing.cigar-box` | solid | 552 | 552 | 660 | 660 | 2181.4 | 2181.4 | 1 | 0.6150, 0.5948, 0.9350, 0.6908 | yes |
| table_props.rough.glb | `table.thing.cigar-cutter` | solid | 996 | 996 | 2,562 | 2,562 | 11394.9 | 11394.9 | 1 | 0.6556, 0.0852, 0.9756, 0.1852 | yes |
| table_props.rough.glb | `table.thing.cigars` | solid | 100 | 100 | 77 | 82 | 2951 | 2951 | 1 | 0.6555, 0.1885, 0.9755, 0.2865 | yes |
| table_props.rough.glb | `table.thing.dice` | solid | 60 | 60 | 48 | 48 | 11132.9 | 11132.9 | 1 | 0.0052, 0.5891, 0.6048, 0.7719 | yes |
| table_props.rough.glb | `table.thing.lighter` | solid | 396 | 396 | 704 | 704 | 11238.9 | 11238.9 | 1 | 0.6552, 0.2901, 0.9624, 0.3881 | yes |
| table_props.rough.glb | `table.thing.liquid` | clear | 180 | 180 | 133 | 138 | 70.4 | 70.4 | 1 | 0.4949, 0.2697, 0.9655, 0.4951 | yes |
| table_props.rough.glb | `table.thing.matchbook` | solid | 84 | 84 | 168 | 168 | 6714.8 | 6714.8 | 1 | 0.6557, 0.3916, 0.9693, 0.4896 | yes |
| table_props.rough.glb | `table.thing.peanut` | solid | 100 | 100 | 77 | 82 | 10775.1 | 10775.1 | 1 | 0.6555, 0.4932, 0.9755, 0.5912 | yes |
| table_props.rough.glb | `table.thing.peanut-bowl` | solid | 2,688 | 2,688 | 2,099 | 2,099 | 3340.8 | 3340.8 | 1 | 0.6150, 0.6941, 0.9350, 0.7861 | yes |
| table_props.rough.glb | `table.thing.roll` | solid | 280 | 280 | 180 | 180 | 4248 | 4248 | 1 | 0.0050, 0.3944, 0.6450, 0.5856 | yes |
| table_props.rough.glb | `table.thing.whiskey-bottle` | clear | 768 | 768 | 475 | 492 | 1814.6 | 1814.6 | 1 | 0.0080, 0.5100, 0.9491, 0.9876 | yes |
| table_props.rough.glb | `table.thing.whiskey-glass` | clear | 396 | 396 | 364 | 374 | 1699 | 1699 | 1 | 0.0078, 0.2691, 0.4783, 0.5018 | yes |

- `table.rough.glb`: 8 shapes, 7 materials, 21 pictures, 9,044 triangles, 1,731,920 bytes -> 8 shapes, 1 materials, 3 pictures, 9,044 triangles, 3,118,376 bytes. MEASURED.
- `table_props.rough.glb`: 20 shapes, 21 materials, 63 pictures, 11,126 triangles, 2,435,068 bytes -> 20 shapes, 3 materials, 9 pictures, 11,126 triangles, 2,181,000 bytes. MEASURED.
- Corners doubled where a picture repeats or a triangle crossed a repeat's border: `table.rail` 845 to 910, `table.table` 2,206 to 2,488, `table.the-line` 1,920 to 2,400, `table.thing.ashtray` 502 to 510, `table.thing.cigars` 77 to 82, `table.thing.liquid` 133 to 138, `table.thing.peanut` 77 to 82, `table.thing.whiskey-bottle` 475 to 492, `table.thing.whiskey-glass` 364 to 374. MEASURED.
- Under 1.0 of today's: `table.side-crate` 0.8008, `table.side-table` 0.8008. Both are the table builder's pin (STATED, 5:06 AM MT: "Crate, side table and chairs' wood may go to 0.8"); the chairs share the table's wood (`table.table.mat`) and stay at 1. None is under 0.8. `--scale <material>=1` puts them back.

## 2. The three sheets

MEASURED by the tool. The pictures are in `sheets/`.

| sheet | material | size | materials before | pictures before | pictures after | memory before (MB) | memory after (MB) | pixels used by places | colour | normal | rough-metal |
|---|---|---|---:|---:|---:|---:|---:|---:|---|---|---|
| table | `table.sheet.table` | 1040x2304 | 7 | 21 | 3 | 33.25 | 36.56 | 91% | `sheets/table.colour.jpg` 324,513 bytes | `sheets/table.normal.jpg` 1,110,809 bytes | `sheets/table.roughmetal.png` 1,184,396 bytes |
| solid | `table.sheet.solid` | 800x2560 | 16 | 48 | 3 | 25.00 | 31.25 | 95% | `sheets/solid.colour.jpg` 404,471 bytes | `sheets/solid.normal.jpg` 239,092 bytes | `sheets/solid.roughmetal.png` 409,448 bytes |
| clear | `table.sheet.clear` | 544x1056 | 4 | 12 | 3 | 8.00 | 8.77 | 95% | `sheets/clear.colour.png` 64,748 bytes | `sheets/clear.normal.jpg` 20,302 bytes | `sheets/clear.roughmetal.png` 26,415 bytes |
| (cards, not packed) | `prop.cards.mat` | 3 x 1024x640 | 1 | 3 | 3 | 10.00 | 10.00 | | | | |
| sum | | | | | | 76.25 | 86.58 | | | | |

- The packed pictures take 86.58 MB against today's 76.25 MB: 10.33 MB MORE. MEASURED. The table builder's pin is "not over today's sum unless the lead rules more" (STATED). This default does not meet it. See section 7 for why and for what would.
- The sheets are not powers of two (whole 16s). The page draws with WebGL2, which takes them with mipmaps (STATED from WebGL2's rules; the seat pair below was drawn from them).
- Places on each sheet, in pixels: `record.keep-shapes.json`, `sheets[].places`.

What one material cannot hold (MEASURED by the tool from the materials' numbers; not measured in a drawing). The reflectance straight on is that of the part that is not metal; where the rough-metal picture says metal, the colour picture gives the reflectance as today:

| sheet | material | its index | its specular colour factor | the sheet's index | the sheet's factor | reflectance straight on, over today's | strength at grazing, over today's |
|---|---|---:|---:|---:|---:|---:|---:|
| table | `table.rail.tape.mat` | 1.50 | 1.10 | 1.50 | 1.00 | 0.9091 | 1 |
| solid | `prop.bbottle.mat` | 1.45 | 1.40 | 1.45 | 1.00 | 0.7143 | 1 |
| solid | `prop.caps.mat` | 1.45 | 1.76 | 1.45 | 1.00 | 0.5682 | 1 |
| solid | `prop.opener.mat` | 1.45 | 1.80 | 1.45 | 1.00 | 0.5556 | 1 |
| solid | `prop.keys.mat` | 1.45 | 1.40 | 1.45 | 1.00 | 0.7143 | 1 |
| solid | `prop.cutter.mat` | 1.45 | 1.76 | 1.45 | 1.00 | 0.5682 | 1 |
| solid | `prop.lighter.mat` | 1.45 | 1.70 | 1.45 | 1.00 | 0.5882 | 1 |
| clear | `prop.liquid.mat` | 1.36 | 1.10 | 1.52 | 1.60 | 1 | 0.3757 |
| clear | `prop.wbottle.mat` | 1.52 | 1.70 | 1.52 | 1.60 | 0.9412 | 1 |

Things that carry a clearcoat today (the sheet's rough-metal picture holds it in red): `prop.caps.mat` 0.18; `prop.opener.mat` 0.20; `prop.cutter.mat` 0.18; `prop.lighter.mat` 0.14; `prop.ashtray.mat` 0.15; `prop.wbottle.mat` 0.20; `prop.glass.mat` 0.15. MEASURED.

Specular strength written to alpha, each material: `table.table.mat` 0.80; `table.felt.mat` 0.50; `table.rail.mat` 0.90; `table.rail.tape.mat` 1.00; `table.side-crate.mat` 0.50; `table.side-table.mat` 0.76; `table.the-line.mat` 0.40; `prop.ashtray.ash.mat` 0.44; `prop.stack.mat` 0.44; `prop.bbottle.mat` 1.00; `prop.bcase.mat` 0.50; `prop.caps.mat` 1.00; `prop.opener.mat` 1.00; `prop.keys.mat` 1.00; `prop.cbox.mat` 0.80; `prop.cutter.mat` 1.00; `prop.cigar.mat` 0.56; `prop.dice.mat` 0.84; `prop.lighter.mat` 1.00; `prop.match.mat` 0.50; `prop.peanut.mat` 0.50; `prop.pbowl.mat` 0.90; `prop.roll.mat` 0.48; `prop.ashtray.mat` 1.00; `prop.liquid.mat` 0.38; `prop.wbottle.mat` 1.00; `prop.glass.mat` 1.00. MEASURED.

## 3. The same bytes on a second run

MEASURED (`sha256.txt`): two runs of `--keep-shapes`, one of `--merge-table`.

```
c1175b0526d37aa9f267b530e84735579315e9ae6676477b4719da33f5a2d007  run1/table.rough.glb
c1175b0526d37aa9f267b530e84735579315e9ae6676477b4719da33f5a2d007  run2/table.rough.glb
b2b13b5ab52aa68b3ea9eaf00970f23cdd08905c4c1dc4bdd48f9580da91e703  run1/table_props.rough.glb
b2b13b5ab52aa68b3ea9eaf00970f23cdd08905c4c1dc4bdd48f9580da91e703  run2/table_props.rough.glb
367fd3f0dce8b05503073124ed625cff32df0880709e218efecd9502ffb97463  merged/table.rough.glb
b2b13b5ab52aa68b3ea9eaf00970f23cdd08905c4c1dc4bdd48f9580da91e703  merged/table_props.rough.glb
```

- Run 1 and run 2: the same bytes, both files. The things' file of `--merge-table` is the same bytes as `--keep-shapes`'.

## 4. The pair from the seat, rough tier (`--keep-shapes` laid over the two public files in the working tree only)

MEASURED. `draw_pair.sh`: `src/world/bench/still.mjs --view room.v1 --tier rough --preset hand.before-draw --frame 33`, at 1280x720 and at 3840x2160 (my reading of "at 3x": the seat's view drawn with three times the pixels each way; STATED as a reading, the lead may mean another tool). `src/scenes/table/draw.ts` untouched. Files drawn for "after":

```
c1175b0526d37aa9f267b530e84735579315e9ae6676477b4719da33f5a2d007  public/models/table/table.rough.glb
b2b13b5ab52aa68b3ea9eaf00970f23cdd08905c4c1dc4bdd48f9580da91e703  public/models/table/table_props.rough.glb
```

| pair | size | pixels that differ | of | largest step (0-255) | over 1 | over 2 | over 4 | over 8 | over 16 | over 32 | mean step |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| before.seat.png and after.seat.png | 1280x720 | 107,765 | 921,600 | 141 | 32,028 | 16,876 | 8,323 | 3,975 | 1,253 | 365 | 0.2522 |
| before.3x.png and after.3x.png | 3840x2160 | 970,903 | 8,294,400 | 152 | 272,973 | 114,629 | 37,287 | 15,266 | 3,935 | 1,052 | 0.1995 |
| before.3x.png and after.3x.png (box 300,1080,1700,1080) | 1700x1080 | 474,788 | 1,836,000 | 118 | 115,924 | 39,734 | 11,145 | 3,811 | 1,281 | 451 | 0.3909 |
| before.3x.png and after.3x.png (box 1840,1080,1700,1080) | 1700x1080 | 485,184 | 1,836,000 | 152 | 150,068 | 73,206 | 26,463 | 11,620 | 2,657 | 601 | 0.5007 |
| before.seat.png and before2.seat.png | 1280x720 | 0 | 921,600 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0.0 |

- `before2.seat.png` is the committed files drawn a second time: what two drawings of the same files differ by.
- Pictures: `pair/before.seat.png`, `pair/after.seat.png`, `pair/seat_before_after_difference.jpg` (before, after, difference times 8); `pair/before.3x.jpg`, `pair/after.3x.jpg` (the 3840x2160 drawings as JPEGs of quality 90: the PNGs are 10.6 MB each and were measured, not committed); `pair/3x_left_...jpg` and `pair/3x_right_...jpg` (the table's part of the 3x drawing at its own pixels: before, after, difference times 8).
- NOT measured: whether a person reads any thing as coarser. The numbers say where pixels changed and by how much, no more.

Draws and triangles by the joiner's tool (`pipeline/look/bench/whole_game_join1/drawlines.mjs --tier rough --preset hand.before-draw --frame 33`), MEASURED:

| | the table's line | the whole frame |
|---|---|---|
| before | 53 draws of 20, 57,360 triangles of 45,000 | 141 draws of 100, 347,595 triangles of 200,000 |
| after | 53 draws of 20, 57,360 triangles of 45,000 | 141 draws of 100, 347,595 triangles of 200,000 |

- Draws cut by the packed files alone: 0 on the table's line, 0 in the whole frame. `draw.ts` clones each shape's material as it comes, so one material in the file is still one material a shape in the page.

## 5. `--merge-table`

MEASURED by the tool (`record.merge-table.json`):

| shape | casts a shadow | made of | triangles before | after | corners after |
|---|---|---|---:|---:|---:|
| `table.cast` | yes | `table.chairs`, `table.rail`, `table.side-crate`, `table.side-table`, `table.table` | 5,164 | 5,164 | 5,774 |
| `table.flat` | no | `table.felt`, `table.rail.tape`, `table.the-line` | 3,880 | 3,880 | 3,281 |

CORRECTED (B681): the first writing of this said `draw.ts` looks up the table's eight shapes by name. It does not: it adds the file's scene whole and walks every mesh, so it should draw the merged file as it stands (`table.flat` would cast a shadow on rough until it is named flat or `userData.castShadow` is read). `tests/table.pbr-and-budget.test.ts` does hold the rough file's names to the film file's. The merged file was NOT drawn by the page here (STATED from reading both; `draw.ts` was not run on it and not changed). It is shown on a bare page of this folder (`bare.mjs`): three's own loader, one white directional light of intensity 3, nothing else. MEASURED:

| file | label | draws | triangles | shapes | pictures | picture |
|---|---|---:|---:|---:|---:|---|
| table | today | 8 | 9,044 | 8 | 21 | `bare/table_today.png` |
| table | keep | 8 | 9,044 | 8 | 3 | `bare/table_keep.png` |
| table | merged | 2 | 9,044 | 2 | 3 | `bare/table_merged.png` |
| props | today | 26 | 12,974 | 22 | 63 | `bare/props_today.png` |
| props | keep | 26 | 12,974 | 22 | 9 | `bare/props_keep.png` |

| pair on the bare page | pixels that differ | of | largest step | over 8 | over 32 | mean step |
|---|---:|---:|---:|---:|---:|---:|
| bare_table/today.png and bare_table/keep.png | 337,805 | 921,600 | 52 | 1,989 | 44 | 0.4571 |
| bare_table/keep.png and bare_table/merged.png | 3 | 921,600 | 23 | 3 | 0 | 0.0001 |
| bare_table/today.png and bare_table/merged.png | 337,806 | 921,600 | 52 | 1,992 | 44 | 0.4572 |
| bare_props/today.png and bare_props/keep.png | 100,395 | 921,600 | 99 | 5,072 | 150 | 0.2524 |

- The things' triangles on the bare page are counted with the see-through ones drawn twice (both sides), as three does it.
- Beside pictures: `bare/table_today_keep_difference.jpg`, `bare/table_keep_merged_difference.jpg`, `bare/props_today_keep_difference.jpg`.

## 6. The test

`tests/table.pack-rough.test.ts` runs the tool on the two committed rough files into a temp folder: names kept, triangle counts, UVs inside 0 to 1, one material and three pictures a sheet, the cards' own pictures byte for byte, the same bytes on a second run, the two merged shapes with their parts' triangles, and the refusals (a film file; an output that is an input).

- Shown failing once, MEASURED at 5:27 AM MT: with two lines put into the tool in the working tree only (`at: Date.now()` in each sheet material's `extras`, and `uv[0] += 1` for `table.felt`), 3 of 5 failed: "table.felt: greatest UV: expected 1.4923076629638672 to be less than or equal to 1", the second run's sha256 not the first's, and "table.flat: greatest UV: expected 1.4923076629638672 to be less than or equal to 1". The two lines were taken out again (the tool's sha256 before and after the trial was the same).
- Passing, MEASURED at 5:30 AM MT on the tool as committed: 5 of 5, 13.93 s for the file (`npx vitest run tests/table.pack-rough.test.ts`); the slowest test 4.43 s.
- The repo's timeout for a test is 30 s (`vite.config.ts`); it is not changed. This machine has 4 cores.
- `npx tsc --noEmit`: 0 errors, MEASURED at 5:30 AM MT. The whole `npm test` was not run.

## 7. What the default does not meet, and what is not known

- Memory. The table builder's pin (STATED): not over today's sum. MEASURED: over it, see section 2. Why, MEASURED from the record: (a) the table sheet's places with their gutters are 2,172,296 pixels, which alone are 33.15 MB against today's 33.25; the sheet's unused pixels are the rest; (b) on the solid sheet four of today's materials have a 512x512 colour picture with 256x256 normal and rough-metal pictures (`prop.bbottle.mat`, `prop.bcase.mat`, `prop.roll.mat`; `prop.wbottle.mat` on the clear sheet): a sheet's three pictures are one size here, so those two pictures of each grow fourfold; (c) a picture that repeats is drawn out over more than one repeat (the table's wood: 544x744 for a 512x512 picture).
- `--size table=2048x1024` (the builder's pick) is refused at these scales: the places need 2048x1289. With `--scale table.table.mat=0.8` as well it is still refused, and the tool then prints `table.chairs` and `table.table` at 0.7997 of today's. MEASURED.
- Powers of two would be 2048x2048, 2048x2048 (or 1024x4096) and 1024x1024: 64 + 64 + 16 MB. MEASURED earlier in the session with an older state of the tool; not run again.
- What would bring the sum under today's is a choice for the lead, and is NOT built: the normal and rough-metal pictures of a sheet at a smaller size than its colour picture (those four materials would then be as today, and every material whose normal picture is as large as its colour picture would be coarser in its normal).
- Specular and clearcoat: section 2's table is computed from the materials' numbers. How much of the pair's difference each row makes was NOT measured.
- The pair's largest steps (section 4) are single pixels and small groups on the things on the felt; which of them come from the specular rows above, from the JPEG being written a second time (colour and normal are decoded and written again at quality 90), or from mip levels of a sheet that is not square was NOT taken apart. UNKNOWN.
- A headset was not used. UNKNOWN: anything about the look in a headset.
- The film files were not opened or written (the tool refuses a path with `.film.` in its name; the test holds it to that).

