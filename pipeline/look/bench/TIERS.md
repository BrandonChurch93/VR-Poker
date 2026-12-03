# The tiers' results: the rough tier's draws against the aim (M87, condition 1)

Written December 2, 2026, 6:57 PM MT, by the eighth builder of the look. Every number is MEASURED on the machine
named below unless a line says STATED or UNKNOWN. This record is new: before it no file in the look's folders held
these numbers as the tiers' result (`src/world/README.md` holds an older table; `cost.mjs` prints and writes no
file).

## The result

| rough tier, one sample of the game's first seat view | draws | triangles | textures | the aim (`budgets.rough.drawCalls`) |
|---|---:|---:|---:|---:|
| `main` at 7c7f3f10 (join 31) | 233 | 55,503 | 18 | 100 |
| with the wide light's shadow pass (`agent/world` at f3f8da40, the pass as `c1025bbc` holds it) | 255 | 56,843 | 20 | 100 |

Both are over the aim of 100: `main` by 133 draws, with the pass by 155. The pass is 22 draws and 1,340 triangles
of the 255 (Sal 9 things, Vince 7, Donnie 6, all stand-in). The view is 202 draws and the lamp's own shadow pass
29 draws on both trees.

AFTER JOIN 32 (read again December 2, 2026, 7:32 PM MT, the same machine, the same two commands): 233 AND 255
STILL STAND. `main` at 8f7245d7 (join 32): 233 draws, 55,503 triangles, 18 textures on rough; 233 and 391,818 a
sample on film. `agent/world` at a58939f5 (join 32 merged in): 255, 56,843, 20 on rough; 255 and 393,158 on film.
The lamp's pass 29 draws and 1,428 triangles and the view 202 draws and 53,235 triangles on both trees; the wide
pass 22 draws and 1,340 triangles on the branch, none on `main`. 18 programs and 107 geometries on both.

## M87 conditions summary (updated December 3, 2026, M107 item (f))

Against `budgets.rough.drawCalls` = **100** (STATED aim in `config/showcase.json`; **headset cost UNKNOWN** on Quest 3), no other light, pass, or draw was added on rough:

| rough tier, one sample (`room.v1`, `drawlist.mjs --tier=rough`) | rough draws (`vrPoker.stats()`) | over aim of 100 | triangles | textures | headset cost |
|---|---:|---:|---:|---:|---|
| `main` (`4dff340f`, MEASURED) | **233** | +133 | 55,503 | 18 | **UNKNOWN** |
| `agent/world` (`5ed7461a`, MEASURED; +22 wide shadow pass) | **255** | +155 | 56,843 | 20 | **UNKNOWN** |
| Built Sal (`agent/world` + `origin/agent/scene-sal` + `origin/agent/blender-sal` `1c3ca2a0`, MEASURED in `m102/HEIGHTS.md`) | **270** (268 wrapped draws: wide pass 33 / 28,529 tris, lamp pass 31 / 27,049 tris, view 204 / 80,140 tris) | +170 | 136,558 | 22 | **UNKNOWN** |

M87's four conditions stand: (1) these rough draw counts (`233` main, `255` `agent/world`, `270` built Sal) are recorded here against the STATED aim of `100`, with Quest 3 headset cost **UNKNOWN**; (2) no other light, pass, or draw is added on rough without the manager's word; (3) the built Sal pass breakdown is recorded above and below; (4) if the wide pass must cost less on headset, a smaller shadow map comes first and fewer casters goes to the lead before anything is built.

THE HEADSET'S COST IS UNKNOWN. No headset drew either tree. The machine that read these numbers has no graphics
card; it draws in software. Its times say nothing of a Quest 3. The counts of draws, triangles and textures are the
renderer's own and do not depend on the machine; how long a headset takes to draw them is UNKNOWN.

## The aim, as the config has it

`config/showcase.json`, `budgets.rough` (the look's own `config/look.json` holds no budget):

```
"rough": { "triangles": 200000, "drawCalls": 100, "textureMb": 256,
           "note": "STATED starting numbers for a Quest 3 browser, not measured; Plan 3 owns the real ones" }
```

The aim is STATED, not measured. The kit records it and does not gate on it (`kit/03-METHOD.md` line 163,
`kit/07` line 63). `tiers.rough.what` in the same file: "one sample, with the smaller set of assets: the same
scene, materials and code as the film tier; the tier that runs live in a headset and in tests".

## The commands that read each number

| number | command | time here |
|---|---|---|
| 233, 55,503, 18 (`main`) | `node src/world/bench/drawlist.mjs` in a tree of `origin/main` 7c7f3f10 (a scratch tree with this branch's `src/world/bench/drawlist.mjs` copied in, never pushed: `main` does not hold that script) | 14 s |
| 255, 56,843, 20 (with the pass) | `node src/world/bench/drawlist.mjs` in `agent/world` | 14 s |
| the same two counts again, with the film tier beside them | `node src/world/bench/cost.mjs` in each tree (`main` holds this script) | 35 s on `agent/world`, about 60 s on `main` beside a Blender build |
| 100 | `node -e "console.log(JSON.parse(require('fs').readFileSync('config/showcase.json','utf8')).budgets.rough.drawCalls)"` | under 1 s |

`drawlist.mjs` reads the renderer's own list: tier rough, view `room.v1`, frame 33 of the take `hand.before-draw`,
1280 by 720, one sample. It prints the draws by pass and by thing and the page's own counters beside the sum.
`cost.mjs` reads the page's counters for the same still and prints, word for word here at 6:54 and 6:55 PM MT:

- `agent/world`: "drawCalls 255 against 100: OVER. triangles 56843 against 200000: under. textureMb: not measured
  here (20 textures) against 256." Film tier, 16 samples: 255 draws and 393,158 triangles a sample.
- `main`: "drawCalls 233 against 100: OVER. triangles 55503 against 200000: under. textureMb: not measured here
  (18 textures) against 256." Film tier: 233 draws and 391,818 triangles a sample.

The machine: a Linux sandbox, 4 cores, Chromium drawing by "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device
(Subzero)), SwiftShader driver)". Texture megabytes were not measured: UNKNOWN.

## With the built Sal: the pass by thing, rough and film (M87, condition 3)

MEASURED December 2, 2026, 7:02 to 7:04 PM MT, on a scratch tree that is never pushed: `agent/world` f3f8da40 with
`origin/agent/scene-sal` 56b85fa9 merged, `BUILT_FILES_ON_MAIN` set true in the scratch tree only and the four
built files copied to its `public/assets/men/`. The files are the scene's own, built here and their sha256 read:

| file | built from | sha256 (MEASURED; the same as the scene's hand-over states) |
|---|---|---|
| `sal-body.film.glb` | `agent/blender-sal` 7e61b511, `make_body.sh quick` | 8ae228428391c9f24ad9ad21b1b6dda074fe9360aaa07ec1dbe2db9822f06626 |
| `sal-body.rough.glb` | the same | 2d87237727c054c1325419ad26c85ba25cfb8b505137b49d9a471932f7c15113 |
| `sal-head.film.glb` | `agent/blender-look` eb597495, `rebuild_all.sh --only=ict_facekit` | 8a8b33f72827393eacb78afc350d5ee8e60432fc1a6d65c67add4f2410d6cae0 |
| `sal-head.rough.glb` | the same | f1c72820b8a5675d0acfadc36753a663ce135b90db3fa89d76b6538e817eb92d |

`node src/world/bench/drawlist.mjs --tier rough` and `--tier film` in that tree (14 s and 50 s). Vince and Donnie
are still the stand-ins. A sample:

| the wide light's shadow pass, by thing | rough: draws | rough: triangles | film: draws | film: triangles |
|---|---:|---:|---:|---:|
| built Sal's body (8 of his 10 meshes: body, buttons, jacket, pocket square, ring, shirt, tie, waistcoat) | 8 | 9,160 | 8 | 26,428 |
| built Sal's head (1 mesh) | 1 | 14,797 | 1 | 33,780 |
| built Sal's eyeballs (3 meshes each) | 6 | 1,392 | 6 | 1,392 |
| built Sal's cigar (3 meshes) | 3 | 396 | 3 | 396 |
| Vince, stand-in | 7 | 384 | 7 | 384 |
| Donnie, stand-in | 6 | 372 | 6 | 372 |
| THE PASS | 31 | 26,501 | 31 | 62,752 |

The sixth builder's STATED 33 draws and 27,413 triangles do NOT stand with the scene's own files: the pass reads
31 draws and 26,501 triangles on rough. The 2 draws fewer are Sal's shoes and trousers, which are not walked in
(the scene's bounds cull them when the file is the one its `bounds.json` was read from; the sixth builder's body
was its own quick rebuild, where they were walked in: STATED by its hand-over). The triangles differ by more than
the two meshes' 1,784 because the files differ.

| a sample of the whole frame with the built Sal | rough | film |
|---|---:|---:|
| draws (the page's own counter) | 268 | 268 |
| triangles | 134,042 | 585,598 |
| textures | 22 | 22 |
| the view | 204 draws, 79,896 triangles | 204 draws, 455,706 triangles |
| the lamp's own shadow pass | 31 draws, 26,805 triangles | 31 draws, 66,300 triangles |
| the wide light's shadow pass | 31 draws, 26,501 triangles | 31 draws, 62,752 triangles |

Against the stand-ins on `agent/world` (255 draws, 56,843 triangles, 20 textures on rough): 13 draws, 77,199
triangles and 2 textures more. Of the 13 draws, 9 are the wide light's pass (22 to 31), 2 the lamp's own pass (29
to 31) and 2 the view (202 to 204). Against the aim of 100 draws: 268, over by 168. On rough the pass's triangles
go from 1,340 to 26,501. The headset's cost of this is UNKNOWN. With Vince and Donnie built too: not measured,
UNKNOWN.

The wrappers wrote down 266 draws of the page's 268 (271 things wrapped): 2 draws of the frame are not a mesh, a
line or points of the scene. The passes above are the wrappers' own.

## What is not in these numbers

- The built men, in the first table. Its counts are of the stand-ins the game draws today. The pass with built heads and with the built
  Sal's body costs more: the part above (built Sal) and `pipeline/look/bench/m90/HEADS.md` (three built heads
  stood by the bench: 24 draws of the pass).
- The manager's word (M87) is for the 22 draws on rough as they are. No other light, pass or draw is added on rough
  without the manager's word. If the pass must cost less, a smaller shadow picture comes first; fewer casters goes
  to the lead before it is built.
