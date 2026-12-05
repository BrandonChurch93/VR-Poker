# pack_rough.mjs: the rough table's pictures on three sheets

The lead's ruling B658 (Dec 5, 2026). A step the table's builder runs after every export; it never writes over
what it reads and opens no film file.

## The command line

```
bash pipeline/blender/table/make_table.sh rough
bash pipeline/blender/table/make_props.sh rough
node pipeline/table/pack_rough.mjs --keep-shapes \
  public/models/table/table.rough.glb public/models/table/table_props.rough.glb \
  out/work/table_pack/table.rough.glb out/work/table_pack/table_props.rough.glb \
  --pictures out/work/table_pack/sheets --record out/work/table_pack/record.json
```

The setting the lead took for the merged table's trial (B709, "R3"), with what item 4 of B709 measured added
(the whiskey on a sheet of its own; the lighter and the keys left on their own pictures):

```
node pipeline/table/pack_rough.mjs --merge-table \
  public/models/table/table.rough.glb public/models/table/table_props.rough.glb \
  out/work/table_pack/table.rough.glb out/work/table_pack/table_props.rough.glb \
  --align 16 --gutter 8 --sheet sharp=prop.stack.mat,prop.roll.mat \
  --sheet liquid=prop.liquid.mat --keep prop.lighter.mat,prop.keys.mat \
  --record out/work/table_pack/record.json
```

Whether the last line of options stands is the lead's to rule; the counts are in
`pipeline/look/bench/table_pack/B709.md`.

The four paths are: the exported table, the exported things, the packed table, the packed things. The two
packed files are then copied over the two public files and committed by the table's builder (not by this tool:
an output path that is one of the inputs is refused, so the export can always be packed again).

| argument | what it does |
|---|---|
| `--keep-shapes` | every node, mesh and run keeps its name, its triangles and its place; only UVs and the material change |
| `--merge-table` | as above, and the table's 8 shapes become 2: `table.cast` (table, rail, chairs, crate, side table) and `table.flat` (felt, line, tape) |
| `--size <sheet>=<W>x<H>` | pins a sheet (`table`, `solid`, `clear`); without it a sheet is the fewest pixels that hold its places, in whole 16s |
| `--scale <material>=<factor>` | a material's place at less (or more) than its picture's own pixels, for example `--scale table.table.mat=0.8` |
| `--quality <1-100>` | the JPEGs' quality (colour and normal); 90 when not given |
| `--gutter <pixels>` | the border of continued picture round each place; 4 when not given |
| `--names cast=<name>,flat=<name>` | the two merged shapes' names |
| `--pack-cards` | puts the cards on the solid sheet too (the card shader of `draw.ts` cannot read that; off) |
| `--sheet <name>=<material>,<material>...` | puts the named materials on a sheet of their own, `table.sheet.<name>` (one more material). For the page as it stands: `--sheet sharp=prop.stack.mat,prop.roll.mat`, because `draw.ts` sets anisotropy 8 on a stack's and a roll's colour picture and a shared picture would carry that to every thing on the sheet |
| `--keep <material>,<material>...` | leaves the named materials out of the sheets, each on its own material and its own three pictures byte for byte, as the cards are (B709). A name neither file has is an error (exit 1) |
| `--align <A>` | each place is put where its pixels sat in their own picture, give or take a whole A (a power of two), and its box is a whole A; the sheet's smaller copies then hold the very pixels the picture's own smaller copies held, down to the copy where one pixel is A x A. Costs memory (see below); off when not given |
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

- The packed table: one material `table.sheet.table`, three pictures. `--keep-shapes`: the 8 shapes by their
  names. `--merge-table`: `table.cast` and `table.flat`; each node's `extras.runs` says where each old shape's
  triangles lie (`start` and `count` in the index list, `firstCorner` and `corners`), and `extras.castShadow`
  is true for the first and false for the second.
- The packed things: `table.sheet.solid` (everything not see-through), `table.sheet.clear` (alphaMode BLEND:
  the glass, the bottle, the ashtray's glass, the whiskey), and `prop.cards.mat` with the cards' own three
  pictures, byte for byte. Every node keeps its name and its `extras` (`kind`, `partId`).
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
