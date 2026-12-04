# Generated men: the record

Branch `agent/generated-men`, built on whole-game `155057ae`. Every claim is MEASURED (a run or a read of today,
December 4, 2026, Mountain Time), STATED (told to this unit or remembered, not run) or UNKNOWN.

**Standing of everything here.** The pictures the meshes were made from are a **derived working input (lead, Dec 4,
3:00 PM MT)**, not approved pictures. Every Hunyuan mesh, and every file fitted to or baked from one, is a
**stand-in, never shipped** (lead's ruling, Dec 4, 3:46 PM MT: the licence's territory clause, the page is public).
None of them is under `public/`. Colour is **projected, not generated**: the two derived pictures laid on the mesh
from the front and from the back, with the pictures' own painted light left in.

## A2: what made the meshes (MEASURED unless marked)

| File (not in the repository when over 10,000,000 bytes) | Bytes | sha256 | Made by |
|---|---|---|---|
| `/tmp/gen/sal_body_apose_fb.hy2mv.shape.glb` (the body mesh) | 14,431,368 | `55405ab899442612c7f7b00fb61b4f281498942bd2e2e1d7b0f9535db4250d1a` | Space `tencent/Hunyuan3D-2mv`, `/shape_generation`, model `hunyuan3d-dit-v2-mv-turbo`; inputs the derived A-pose front and back cut-outs (`inputs_derived/sal/apose_front.png`, `apose_back.png`); seed 1234, steps 30, guidance 5.0, octree 384, background removal on, 8000 chunks; 2026-12-04T22:08:40Z |
| `/tmp/gen/sal_head_hy2mv.shape.glb` (head trial) | 19,649,860 | `dc6bf9d9c8c44d363752fb4b898276af801def691c8ab6edb1e520d7c6d3ce2e` | same Space and settings; inputs a front and a side head picture (see `trial/sal_head/record.json`) |
| `/tmp/gen/sal_body_hy2mv.shape.glb` (arms down, spare, not used) | not committed | in `spaces/` run log only | same Space |

Licence of the model and of what it makes: **Tencent Hunyuan 3D 2.0 Community License**
(https://huggingface.co/tencent/Hunyuan3D-2mv/blob/main/LICENSE, read today). Clause 5(c): "You must not use,
reproduce, modify, distribute, or display the Tencent Hunyuan 3D 2.0 Works, Output or results of the Tencent Hunyuan
3D 2.0 Works outside the Territory."; clause 1(l): the Territory leaves out "the European Union, United Kingdom and
South Korea".

No paid call, no sign-up, no key: the Spaces were called without a login (the calls are in `spaces/`).

Closed roads (MEASURED): the Hunyuan3D-2mv Space's free GPU allowance ran out after three meshes; the Space's
`/generation_all` (mesh with generated colour) answered `AppError: Unknown format for load: ply`;
`trellis-community/TRELLIS` answered with a quota error; `microsoft/TRELLIS.2` asked for a paid plan. So there is no
generated mesh of Vince or Donnie, and no generated colour. A CPU run of Hunyuan for them is ruled out by the lead.

## How the trial body file is made

One command (needs the raw mesh above and the hand-built man's files; see the head of the script):

    bash pipeline/generated/build_body.sh sal

It builds film and rough twice and compares them: film `23d95095ab0e7f4535f6b01d7f26feba1742604591204c8d30b6bd874350730e`
(5,706,976 bytes), rough `45562adf44cc7cd6509e07ff3cc13985fb22f9d1f99fda42db06fda4dc35351b` (3,890,032 bytes), second
build the same bytes for both (MEASURED).

1. `fit_body.py`: finds our skeleton's joints inside the standing mesh from its outline alone (no number typed by
   hand): floor, crotch, shoulders, wrists, the cut line under the chin. The mesh is 1.494 m tall after scaling
   (Sal's standing height). The generated man's arms and shoulders are narrower than our skeleton's: with no change
   the cloth would have to stretch by 1.2475 along the arm chain. The mismatch is split: the mesh is widened in x by
   **1.1913** and the rest is taken as stretch along the bones (upper arm 1.087, forearm 1.132, thigh 1.129,
   shin 1.146, lower trunk 1.026).
2. `prep_mesh.py` (Blender, no render): scales, widens, cuts the head off at the collar plane ("cut it at the mount;
   the head is ours") and both hands off at the cuff planes, keeps the largest piece, thins it to the film and rough
   triangle counts (the part under the table top first).
3. `bind_body.py`: weights are taken from the hand-built cloth posed into the generated stance (nearest six points,
   12 smoothing rounds, the four largest kept); the mesh is then carried from its A-pose into our skeleton's own rest
   pose bone by bone; the three cut rims get caps; the colour is the two derived pictures. The hand-built cloth
   meshes leave the file; `sal_body` (our skin: hands) and `sal_ring` stay; skeleton, named points and all 143
   performances are byte-for-byte those of the hand-built file (digests compared in the script).

**Hands: ours.** The generated fingers on the A-pose mesh are curled and fused (STATED by eye on the clay preview), so
our rigged hands are kept and joined at the cuff (lead's ruling of 3:01 PM).
**Head: ours.** The Pass 26 head file, unchanged, on the mount.

## Counts (MEASURED)

| | generated trial | hand-built (Pass 26) | budget |
|---|---|---|---|
| body film, triangles | 54,346 (suit 50,818 + hands 3,272 + ring 256) | 55,038 | 55,038 |
| body film, bytes | 5,706,976 | 5,444,764 | 10,000,000 |
| body rough, triangles | 17,840 (suit 16,120 + hands 1,656 + ring 64) | 22,494 | — |
| body rough, bytes | 3,890,032 | 4,121,496 | 10,000,000 |
| colour picture | one, 2048 x 2048 JPEG, 572,498 bytes (rough: 1024 x 1024, 185,839 bytes) | per part | — |

Draw calls and frame triangles are in `pipeline/look/bench/generated_men_pass1/metrics.json` (from the game's own
counter on each still).

## Head trial

`trial/sal_head/`: clay stills beside copies of F1 and P1, a Draco copy of the shape (883,088 bytes, 676,924
triangles, not thinned), `record.json`. Stand-in, never shipped.

## Open image-to-3D generators (read only, nothing run)

In the pass report and in `pipeline/look/bench/generated_men_pass1/generators.md`.
