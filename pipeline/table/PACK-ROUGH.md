# pack_rough.mjs: the rough table's pictures on shared sheets

The lead's rulings B658, B681, B709 and B727 (Dec 5, 2026). A step the table's builder runs after every export;
it never writes over what it reads and opens no film file.

## The command line

```
bash pipeline/blender/table/make_table.sh rough
bash pipeline/blender/table/make_props.sh rough
node pipeline/table/pack_rough.mjs \
  public/models/table/table.rough.glb public/models/table/table_props.rough.glb \
  out/work/table_pack/table.rough.glb out/work/table_pack/table_props.rough.glb \
  --record out/work/table_pack/record.json
```

With no option the tool does what the lead ruled the default (B727; "(e)" of
`pipeline/look/bench/table_pack/B709.md`, where its counts are). It is the same as writing:

```
--merge-table --align 16 --gutter 8 --sheet sharp=prop.stack.mat,prop.roll.mat \
  --keep prop.lighter.mat,prop.keys.mat
```

and every see-through material (`alphaMode` BLEND: the glass, the bottle, the ashtray's glass, the whiskey) is
left on its own material and its own pictures, byte for byte, as the cards are. There is no `table.sheet.clear`.

To switch a part of the default off: `--keep-shapes` (the table's 8 shapes stay), `--sheet none` (no sharp
sheet), `--keep none` (the lighter and the keys go on the solid sheet), `--pack-clear` (the see-through
materials go on a sheet of their own, `table.sheet.clear`), `--align 1`, `--gutter <pixels>`. A `--sheet` or a
`--keep` that is given takes the place of the default's, it is not added to it.

The four paths are: the exported table, the exported things, the packed table, the packed things. The two
packed files are then copied over the two public files and committed by the table's builder (not by this tool:
an output path that is one of the inputs is refused, so the export can always be packed again).

| argument | what it does |
|---|---|
| `--merge-table` | the default. The table's 8 shapes become 2: `table.cast` (table, rail, chairs, crate, side table) and `table.flat` (felt, line, tape); the things keep every node, mesh and run |
| `--keep-shapes` | every node, mesh and run of the table too keeps its name, its triangles and its place; only UVs and the material change |
| `--size <sheet>=<W>x<H>` | pins a sheet (`table`, `solid`, `sharp`, `clear`); without it a sheet is the fewest pixels that hold its places, in whole 16s |
| `--scale <material>=<factor>` | a material's place at less (or more) than its picture's own pixels, for example `--scale table.table.mat=0.8` |
| `--quality <1-100>` | the JPEGs' quality (colour and normal); 90 when not given |
| `--gutter <pixels>` | the border of continued picture round each place; 8 when not given |
| `--names cast=<name>,flat=<name>` | the two merged shapes' names |
| `--pack-cards` | puts the cards on the solid sheet too (the card shader of `draw.ts` cannot read that; off) |
| `--sheet <name>=<material>,<material>...` | puts the named materials on a sheet of their own, `table.sheet.<name>` (one more material). When not given: `sharp=prop.stack.mat,prop.roll.mat`, because `draw.ts` sets anisotropy 8 on a stack's and a roll's colour picture and a shared picture would carry that to every thing on the sheet. `--sheet none`: no such sheet |
| `--keep <material>,<material>...` | leaves the named materials out of the sheets, each on its own material and its own three pictures byte for byte, as the cards are (B709). When not given: `prop.lighter.mat,prop.keys.mat`. `--keep none`: none by name. A name neither file has is an error (exit 1) |
| `--pack-clear` | puts the see-through materials (`alphaMode` BLEND) on a sheet of their own, `table.sheet.clear`, as the tool did before B727. Without it each stays on its own material and pictures, byte for byte |
| `--align <A>` | each place is put where its pixels sat in their own picture, give or take a whole A (a power of two), and its box is a whole A; the sheet's smaller copies then hold the very pixels the picture's own smaller copies held, down to the copy where one pixel is A x A. Costs memory (the record says each sheet's); 16 when not given, `--align 1` is off |
| `--no-specular-picture` | leaves the small specular picture out: one index and one specular colour a sheet, the alpha of the rough-metal picture then stands for both (the tool as it was at `7c8824a5`) |
| `--lossless` | writes the colour and the normal pictures as PNG, not JPEG |
| `--own-materials`, `--own-samplers` | for measuring only: each old material stays a material of its own on the shared sheets (and, with the second, reads them through textures of its own) |
| `--pictures <folder>` | also writes each sheet's three pictures as files |
| `--record <file.json>` | also writes the numbers: each sheet's size, places and memory, each shape's triangles, corners, pixels a metre and UV box |

## What a sheet's one material keeps of each thing (B681)

- Reflectance. A sheet's things differ in index of refraction and specular colour factor; one material has one of
  each. Each thing's own reflectance at normal incidence is written in a fourth, small picture
  (`table.sheet.<sheet>.specular`, `KHR_materials_specular.specularColorTexture`): one pixel for 8 x 8 of the sheet
  (16 x 16 with `--gutter 8` or more), grey, read at its nearest pixel with no smaller copies, as a part of the
  sheet's greatest (the material's `specularColorFactor`). The thing's own `specularFactor` is the alpha of the
  rough-metal picture. A sheet whose things all reflect alike has no such picture.
- Normal scale. Each thing's sideways numbers are written times (its scale / the sheet's greatest), the normal is
  NOT brought back to length 1, and the material's `normalTexture.scale` is the sheet's greatest: the page then
  works the sum it works today at every smaller copy.
- Clearcoat: its strength in the red of the rough-metal picture. Metal and rough factors: in the picture.

## What it writes

- The packed table: one material `table.sheet.table`, three pictures and the small specular one. With no
  option (`--merge-table`): `table.cast` and `table.flat`; each node's `extras.runs` says where each old shape's
  triangles lie (`start` and `count` in the index list, `firstCorner` and `corners`), and `extras.castShadow`
  is true for the first and false for the second. `--keep-shapes`: the 8 shapes by their names.
- The packed things, with no option: `table.sheet.solid` (what is not see-through and not named below),
  `table.sheet.sharp` (the stacks and the rolls), and, each with its own numbers, pictures and UVs byte for
  byte: the four see-through materials (`prop.glass.mat`, `prop.wbottle.mat`, `prop.ashtray.mat`,
  `prop.liquid.mat`, by their `alphaMode`, not by these names), `prop.lighter.mat`, `prop.keys.mat` and
  `prop.cards.mat`. With `--pack-clear` the see-through ones are on `table.sheet.clear` instead. Every node
  keeps its name and its `extras` (`kind`, `partId`).
- Each sheet's material: `baseColorTexture` (JPEG; PNG with alpha on the clear sheet), `normalTexture` (JPEG),
  `metallicRoughnessTexture` (PNG: green rough, blue metal). The same PNG is the material's
  `KHR_materials_specular.specularTexture` (alpha: each old material's specular strength) and, where a sheet
  has clearcoat, its `KHR_materials_clearcoat.clearcoatTexture` (red). Colour factor, normal scale, rough and
  metal factors are 1 on the sheet's material: they are in the pictures. `extras.regions` gives each old
  material's place on the sheet in pixels. The sheet's sampler does not repeat.
- Corners: a corner is doubled only where two of its triangles lay in different repeats of a picture. Triangles
  and their order are not changed.

## What it cannot hold

One material has one index of refraction and one specular colour factor. The sheet takes those of most of its
triangles. A material with another index or factor gets the alpha that gives its old reflectance at normal
incidence, held to 1; the tool prints each such material and how far it is from today (`specularResidual` in
the record).

## The proofs

`pipeline/look/bench/table_pack/` (PROOF.md, the sheets as pictures, the pairs, the record).
The test: `npx vitest run tests/table.pack-rough.test.ts`.
