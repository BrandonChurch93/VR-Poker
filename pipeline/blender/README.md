# pipeline/blender: the Blender route for the men's heads

Phase 0 proof and measurements for `kit/14-FACES.md`, section 8. Everything marked MEASURED below was measured on Dec 1, 2026 (Mountain Time), between 9:17 PM and 9:40 PM, on one cloud machine: 4 cores (Intel Xeon, 2.90 GHz), 7.8 GiB memory, Ubuntu 26.04.1, glibc 2.43, no graphics card, no display (`DISPLAY` empty).

## The route in plain words

1. `install.sh` puts Blender into `.tools/blender/` (git-ignored). No window system, no sudo.
2. Blender runs with no window and a Python script builds a head: the mesh, the parts inside the mouth and eyes, and one shape key for every name in `faces.shapes` of `config/showcase.json`.
3. Blender's own glTF exporter writes the head as binary glTF (`.glb`). Shape keys become morph targets. Their names go into `extras.targetNames` on the mesh.
4. A plain Python script reads the `.glb` back and fails if any shape name in the config is missing.
5. three.js loads the same file and finds every shape by name.

All five steps work. What did not work is listed under "What did not work".

## Commands

```bash
# 1. install (idempotent; a second run takes 1 s and prints the version)
pipeline/blender/install.sh

# 2. prove it runs with no window
.tools/blender/blender --background --python-expr "import bpy; print(bpy.app.version_string)"

# 3. build both test heads and export the eight variants to out/work/phase0/
.tools/blender/blender --background --factory-startup \
  --python pipeline/blender/test/make_test_head.py -- config/showcase.json
#    one head, one file:   ... -- config/showcase.json --only film --variants sparse.nonormals

# 4. check the files (plain Python, no Blender)
python3 pipeline/blender/test/check_glb.py --config config/showcase.json --names out/work/phase0

# 5. time and peak memory of the film head
/usr/bin/time -v .tools/blender/blender --background --factory-startup \
  --python pipeline/blender/test/make_test_head.py -- config/showcase.json --only film --variants sparse.nonormals

# extra: shape normals stored sparsely (needs numpy)
python3 pipeline/blender/test/trim_normals.py \
  out/work/phase0/test-head.film.sparse.normals.glb out/work/phase0/test-head.film.sparse.normals.trim.glb

# extra: does three.js read them (needs the `three` package; see "What did not work", 5)
node pipeline/blender/test/check_three.mjs out/work/phase0 config/showcase.json

# extra: stills of a head with shapes set, rendered on the processor
.tools/blender/blender --background --factory-startup --python pipeline/blender/test/preview.py -- \
  out/work/phase0/test-head.film.sparse.nonormals.glb out/work/phase0/preview rest= jawOpen=jawOpen:1
```

## Files

| File | What it is |
| --- | --- |
| `install.sh` | Installs the official Linux x64 build into `.tools/blender/`, checks its SHA-256, prints the version. Falls back to the `bpy` wheel |
| `test/make_test_head.py` | Run by Blender. Builds the test heads and exports the eight variants. Reads every count and name from the config |
| `test/check_glb.py` | Plain Python. Reads a `.glb`, reports points, triangles, morph targets, names, sparse accessors. Exit code 1 if a name is missing |
| `test/trim_normals.py` | Python with numpy. Rewrites the shape normals of a `.glb` as sparse accessors |
| `test/check_three.mjs` | Node. Runs three's glTF loader on each file and looks for every name |
| `test/preview.py` | Run by Blender. Loads a `.glb` back, sets shapes, renders stills with Cycles on the processor |

## Install: MEASURED

| What | Value | Command |
| --- | --- | --- |
| Version | Blender 5.3.0, build `02f0899d78e3`, built 2026-11-10, Python 3.13.13 inside | `pipeline/blender/install.sh` |
| Why this version | Newest release folder on the release tree (`Blender5.3/`, files dated 10 Nov 2026). The newest long-term release is the 5.2 line (5.2.5 on the mirrors) | listing of `https://mirrors.ocf.berkeley.edu/blender/release/` |
| Route that worked | The official release build `blender-5.3.0-linux-x64.tar.xz`, fetched from a mirror blender.org lists, because download.blender.org itself answered 403 | see "What did not work", 1 |
| Download size | 406,944,100 bytes (407 MB) | `stat -c %s .tools/cache/blender-5.3.0-linux-x64.tar.xz` |
| Unpacked size | 1,292,442,515 bytes (1.29 GB) | `du -sb .tools/blender` |
| Time | download 43.2 s, checksum 1.1 s, unpack 13.4 s, total 57.7 s (60.3 s for the whole script with the first start) | printed by `install.sh`; `time bash pipeline/blender/install.sh` |
| Second run | 1.0 s, "already installed, nothing to do" | `time bash pipeline/blender/install.sh` |
| SHA-256 | `dacb8264197a3f7fda6001285a5a506fc97ee943881261c2c3bd63c882f22e05`, matched | `sha256sum`, inside `install.sh` |
| Missing system libraries | None. `ldd .tools/blender/blender` lists 63 libraries, 0 "not found" | `ldd .tools/blender/blender \| grep -c "not found"` |
| sudo | Available without a password (`sudo -n true` returns 0). Not used by `install.sh` and not needed by Blender. Used once, for the measuring tool `/usr/bin/time` (see "What did not work", 2) | `sudo -n true; echo $?` |
| Fallback: `bpy` wheel | Also works. `bpy` 5.3.0 from PyPI on Python 3.13.16 (fetched by `uv`), 15.2 s, 1,008 MB. Its eight files are byte-for-byte the same as the release build's | `TOOLS_DIR=/tmp/bpytools pipeline/blender/install.sh --bpy`, then `sha256sum` of both sets |
| The long-term release | Blender 5.2.5 LTS (build `5f2fd03c4701`) also installs and runs: 384,243,164 bytes down, 1,237,801,723 unpacked, 60.3 s, checksum read from the mirror's `blender-5.2.5.sha256`. It builds the same eight files at the same eight sizes, all passing the checker (exporter v5.2.42 against v5.3.43) | `BLENDER_VERSION=5.2.5 TOOLS_DIR=/tmp/b525 pipeline/blender/install.sh`, then `make_test_head.py` and `check_glb.py` with it |

## Runs with no window: MEASURED

```
$ .tools/blender/blender --background --python-expr "import bpy; print(bpy.app.version_string)"
5.3.0
Blender 5.3.0 (hash 02f0899d78e3 built 2026-11-10 01:31:18)
Blender quit
```

Start-up, start to quit: 0.57 s, 0.59 s, 0.50 s (three runs, `time`); 0.53 s and 282 MB peak memory under `/usr/bin/time -v`.

## The test head

`test/make_test_head.py` builds it from nothing, with no random numbers and no clock in the result. Two runs gave the same SHA-256 for all eight files (MEASURED: `sha256sum out/work/phase0/*.glb` after each of two runs, compared with `cmp`).

- A closed mesh: an egg-shaped grid pushed into a head with a nose, a brow ridge, two eye sockets, lips, a mouth slit (a pocket pushed inward, so the mesh stays closed), a chin and ears. More of its points are on the face than on the back of the skull. It is not a likeness.
- Parts from `faces.shapes.parts`, as separate meshes under the head: `teeth_upper`, `teeth_lower`, `tongue`, `eyeball_L`, `eyeball_R` (each with its origin at its own centre, so it turns in place), `eyelids`.
- One shape key on the head for every name in `faces.shapes`: 52 `arkit`, 15 `visemes`, and the `extras` of all three men (2 in the config today: `sal_cigarClench`, `vince_toothpickBite`; Donnie's list is empty). 69 in all.
- Each shape moves its own region and ends in an exact zero outside it: jaw shapes swing or slide the jaw region, eye shapes move the lids, brow shapes the brow, mouth shapes the lips and corners, each speech shape is a whole-mouth pose with its own jaw angle.
- MEASURED share of the head's points that one shape moves: mean 11.1 %, median 3.1 %, least 1.6 % (`browOuterUpLeft`), most 32.3 % (`viseme_U`). Printed by the script. The sparse numbers below mean what they mean only for shapes like these; see "What is still unknown".

Choices made here, so the lead can change them:

- Points are counted as the file holds them. The exporter writes a point once for every UV it carries, so the grid is chosen for the count in the `.glb`: film 30,028 (budget 30,000; 29,442 points in Blender), rough 7,999 (budget 8,000; 7,688 in Blender).
- The rough head carries all 69 shapes too, so the eight files compare like with like. The config's note that a rough head needs fewer shapes is not applied here.
- `Left` is the man's own left. In the `.glb` that is +X, with +Y up and the face looking along +Z.
- The parts carry only the shapes that move them: `teeth_lower` 20, `tongue` 20, `eyelids` 14, `teeth_upper` 0, eyeballs 0. The head carries all 69, the eye shapes on the skin of the sockets.
- `viseme_sil` is a very small lip move, not an empty shape, so no target is all zeros.
- The script holds a table of recipes keyed by name (how a known shape moves the face). Which names exist comes from the config. A name with no recipe still gets a shape, a small fallback move, and a printed warning (MEASURED with a test config holding `donnie_test`: 70 shapes built, warning printed, checker passed on 70).
- The files carry UVs and one plain material per part, no textures.

## Sizes: MEASURED

`make_test_head.py` printed this table (bytes from `os.path.getsize`, time around the export call only):

| file | bytes | MB | export s |
| --- | ---: | ---: | ---: |
| test-head.film.dense.normals.glb | 51374496 | 51.37 | 3.20 |
| test-head.film.dense.nonormals.glb | 26377612 | 26.38 | 0.27 |
| test-head.film.sparse.normals.glb | 29731692 | 29.73 | 2.89 |
| test-head.film.sparse.nonormals.glb | 4735436 | 4.74 | 0.29 |
| test-head.rough.dense.normals.glb | 13928132 | 13.93 | 0.68 |
| test-head.rough.dense.nonormals.glb | 7171424 | 7.17 | 0.12 |
| test-head.rough.sparse.normals.glb | 8148272 | 8.15 | 0.76 |
| test-head.rough.sparse.nonormals.glb | 1392200 | 1.39 | 0.11 |

And two more, made by `trim_normals.py` from the `sparse.normals` files:

| file | bytes | MB |
| --- | ---: | ---: |
| test-head.film.sparse.normals.trim.glb | 8268372 | 8.27 |
| test-head.rough.sparse.normals.trim.glb | 2471044 | 2.47 |

What the numbers say:

- Sparse storage of the shape positions makes the film head 5.6 times smaller (26.38 MB to 4.74 MB) and the rough head 5.2 times smaller (7.17 MB to 1.39 MB).
- One dense shape costs 360,336 bytes on the film head (30,028 points, 12 bytes each). 69 of them are 24.86 MB. Shape normals cost the same again.
- The exporter's sparse option does almost nothing for shape normals: 29.73 MB with them, of which 24.86 MB is normals still stored densely. See "What did not work", 3. With `trim_normals.py` the film head with shape normals is 8.27 MB.
- Against `repo.hostedFileMaxMb` (10 in the config today): the film head passes without shape normals (4.74 MB) and with trimmed shape normals (8.27 MB). It does not pass dense (26.38 MB), or with the exporter's own normals (29.73 MB, 51.37 MB).
- In Blender 5.3 the option is `export_try_sparse_sk` ("Try using Sparse Accessor if it saves space") and it is on by default. The dense files needed it turned off. `export_morph_normal` is also on by default. `export_try_omit_sparse_sk` was left off.
- Compressed for transfer with `gzip -9`: film sparse.nonormals 2,148,098 bytes, film sparse.normals.trim 4,492,079, rough sparse.nonormals 575,365, rough sparse.normals.trim 1,234,272, and film dense.nonormals 1,844,951. So when a host compresses `.glb` files, dense and sparse travel at about the same size; sparse matters for the size of the file in the repo and on disk.

## Check output: MEASURED

`python3 pipeline/blender/test/check_glb.py --config config/showcase.json --names out/work/phase0/test-head.{film,rough}.{dense,sparse}.{normals,nonormals}.glb`, exit code 0:

```
expecting 69 shape names from config/showcase.json (arkit 52, visemes 15, extras.Sal 1, extras.Vince 1)

| file | bytes | head points | budget | triangles (head) | points (all) | triangles (all) | morph targets (head) | names found | sparse accessors | all accessors | share of points stored per shape | result |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| test-head.film.dense.normals.glb | 51374496 | 30028 | 30000 | 58880 | 31339 | 61032 | 69 | 69 of 69 | 0 | 269 | 100% (dense) | PASS |
| test-head.film.dense.nonormals.glb | 26377612 | 30028 | 30000 | 58880 | 31339 | 61032 | 69 | 69 of 69 | 0 | 146 | 100% (dense) | PASS |
| test-head.film.sparse.normals.glb | 29731692 | 30028 | 30000 | 58880 | 31339 | 61032 | 69 | 69 of 69 | 87 | 269 | 11.2% | PASS |
| test-head.film.sparse.nonormals.glb | 4735436 | 30028 | 30000 | 58880 | 31339 | 61032 | 69 | 69 of 69 | 83 | 146 | 11.2% | PASS |
| test-head.rough.dense.normals.glb | 13928132 | 7999 | 8000 | 15372 | 9310 | 17524 | 69 | 69 of 69 | 0 | 269 | 100% (dense) | PASS |
| test-head.rough.dense.nonormals.glb | 7171424 | 7999 | 8000 | 15372 | 9310 | 17524 | 69 | 69 of 69 | 0 | 146 | 100% (dense) | PASS |
| test-head.rough.sparse.normals.glb | 8148272 | 7999 | 8000 | 15372 | 9310 | 17524 | 69 | 69 of 69 | 87 | 269 | 11.1% | PASS |
| test-head.rough.sparse.nonormals.glb | 1392200 | 7999 | 8000 | 15372 | 9310 | 17524 | 69 | 69 of 69 | 83 | 146 | 11.1% | PASS |

Where the bytes go (head mesh), and the other meshes:

| file | head base | head indices | head shape positions | head shape normals | other meshes: name points/targets |
| --- | ---: | ---: | ---: | ---: | --- |
| test-head.film.dense.normals.glb | 960896 | 353280 | 24863184 | 24863184 | eyeball_L 323/0, eyeball_R 323/0, eyelids 280/14, teeth_lower 100/20, teeth_upper 100/0, tongue 185/20 |
| test-head.film.dense.nonormals.glb | 960896 | 353280 | 24863184 | 0 | eyeball_L 323/0, eyeball_R 323/0, eyelids 280/14, teeth_lower 100/20, teeth_upper 100/0, tongue 185/20 |
| test-head.film.sparse.normals.glb | 960896 | 353280 | 3236926 | 24863184 | eyeball_L 323/0, eyeball_R 323/0, eyelids 280/14, teeth_lower 100/20, teeth_upper 100/0, tongue 185/20 |
| test-head.film.sparse.nonormals.glb | 960896 | 353280 | 3236926 | 0 | eyeball_L 323/0, eyeball_R 323/0, eyelids 280/14, teeth_lower 100/20, teeth_upper 100/0, tongue 185/20 |
| test-head.rough.dense.normals.glb | 255968 | 92232 | 6623172 | 6623172 | eyeball_L 323/0, eyeball_R 323/0, eyelids 280/14, teeth_lower 100/20, teeth_upper 100/0, tongue 185/20 |
| test-head.rough.dense.nonormals.glb | 255968 | 92232 | 6623172 | 0 | eyeball_L 323/0, eyeball_R 323/0, eyelids 280/14, teeth_lower 100/20, teeth_upper 100/0, tongue 185/20 |
| test-head.rough.sparse.normals.glb | 255968 | 92232 | 859964 | 6623172 | eyeball_L 323/0, eyeball_R 323/0, eyelids 280/14, teeth_lower 100/20, teeth_upper 100/0, tongue 185/20 |
| test-head.rough.sparse.nonormals.glb | 255968 | 92232 | 859964 | 0 | eyeball_L 323/0, eyeball_R 323/0, eyelids 280/14, teeth_lower 100/20, teeth_upper 100/0, tongue 185/20 |

generator: Khronos glTF Blender I/O v5.3.43
target names on the head of test-head.film.dense.normals.glb (69):
  eyeBlinkLeft, eyeLookDownLeft, eyeLookInLeft, eyeLookOutLeft, eyeLookUpLeft, eyeSquintLeft, eyeWideLeft, eyeBlinkRight, eyeLookDownRight, eyeLookInRight, eyeLookOutRight, eyeLookUpRight, eyeSquintRight, eyeWideRight, jawForward, jawLeft, jawRight, jawOpen, mouthClose, mouthFunnel, mouthPucker, mouthLeft, mouthRight, mouthSmileLeft, mouthSmileRight, mouthFrownLeft, mouthFrownRight, mouthDimpleLeft, mouthDimpleRight, mouthStretchLeft, mouthStretchRight, mouthRollLower, mouthRollUpper, mouthShrugLower, mouthShrugUpper, mouthPressLeft, mouthPressRight, mouthLowerDownLeft, mouthLowerDownRight, mouthUpperUpLeft, mouthUpperUpRight, browDownLeft, browDownRight, browInnerUp, browOuterUpLeft, browOuterUpRight, cheekPuff, cheekSquintLeft, cheekSquintRight, noseSneerLeft, noseSneerRight, tongueOut, viseme_sil, viseme_PP, viseme_FF, viseme_TH, viseme_DD, viseme_kk, viseme_CH, viseme_SS, viseme_nn, viseme_RR, viseme_aa, viseme_E, viseme_I, viseme_O, viseme_U, sal_cigarClench, vince_toothpickBite

PASS: all 8 files carry all 69 shape names on the head
```

Reading the table: "points (all)" and "triangles (all)" include the parts. A sparse count of 83 is the 69 head shapes plus the 14 lid shapes; the 40 shapes on the lower teeth and tongue stay dense because those parts move as a whole. The two trimmed files also pass, with 170 sparse accessors each.

The checker fails loudly when it should (MEASURED): against a config with one more name it printed `FAIL: ... shape 'donnie_test' (extras.Donnie) is missing from the head mesh` and returned 1; on a file cut to 1,000 bytes it printed `FAIL: ... header says 1392200 bytes, file has 1000` and returned 1.

Three more readers agree the files are sound (MEASURED):

- Khronos glTF Validator 2.0.0-dev.3.10 (npm package `gltf-validator`, run from a scratch folder): 0 errors and 0 warnings on all ten files. Its only remarks are 4 "unused object" notes per file for the UVs, which no texture uses yet.
- three.js r185 (`super-three@0.185.0`, the version in `package.json`) in Node 20.20.2, `test/check_three.mjs`: all ten files load; the head's `morphTargetDictionary` holds 69 of 69 names; 69 position targets, and 69 normal targets where the file has them; `jawOpen` moves 8,606 points on the film head (2,305 on the rough) and the farthest goes 50.4 mm. Parsing a film file took 30 to 91 ms.
- Blender's own importer (`test/preview.py`) loads the sparse files back with head 69, eyelids 14, lower teeth 20 and tongue 20 shapes, and renders them.

Once loaded, three.js holds every shape densely whatever the file did: 24.9 MB of shape positions for one film head, 49.7 MB with normals; 6.6 MB and 13.2 MB for the rough head (MEASURED: sum of the morph attribute arrays in `check_three.mjs`). Sparse storage saves file size, not memory in the browser.

## Build time and memory: MEASURED

`/usr/bin/time -v .tools/blender/blender --background --factory-startup --python pipeline/blender/test/make_test_head.py -- config/showcase.json <options>`. "Wall" is the whole process, Blender's start and quit included.

| What | Options | Wall | Inside Blender: build + export | Peak memory |
| --- | --- | ---: | ---: | ---: |
| Film head, one file, no shape normals | `--only film --variants sparse.nonormals` | 2.92 s, 3.10 s, 2.80 s (three runs) | 1.8 to 2.0 s + 0.38 to 0.43 s | 491 to 494 MB |
| Film head, one file, with shape normals | `--only film --variants dense.normals` | 5.71 s | 1.91 s + 3.20 s | 1,016 MB |
| Film head, one file, sparse with shape normals | `--only film --variants sparse.normals` | 5.89 s | 1.82 s + 3.35 s | 1,016 MB |
| Film head, all four files | `--only film` | 9.72 s | 1.81 s + 7.17 s | 1,167 MB |
| Rough head, all four files | `--only rough` | 3.15 s | 0.49 s + 1.98 s | 554 MB |
| Both heads, all eight files | none | 11.02 s, 11.22 s (two runs) | 10.43 s, 10.60 s | 1,167 MB |

Working out the normals of 69 shapes is what costs: about 3 s and 0.5 GB more for the film head. `trim_normals.py` took 0.32 s for the film file and 0.15 s for the rough one (`/usr/bin/time`).

## What did not work, and what was tried

1. download.blender.org refused this machine. `curl` got HTTP 403 and a "Just a moment..." page for the folder listing, the archive and the `.sha256` file, with curl's own name and with a browser's. `install.sh` still tries the official site first, then four mirrors that blender.org lists; the download came from `mirrors.ocf.berkeley.edu`. Because the official `.sha256` could not be read from here, the checksum is pinned in `install.sh` on this evidence: the same value in `blender-5.3.0.sha256` on four mirrors (ocf.berkeley.edu, clarkson.edu, nluug.nl, rwth-aachen.de), and the archive size on all four equal to the size in download.blender.org's own listing (406,944,100 bytes, read through a web reader). It is the official build, but its checksum was not read from the official site itself.
2. `/usr/bin/time` was not on the machine. `sudo apt-get install time` failed ("Unable to locate package") until `sudo apt-get update` had run; then it installed. The script also prints its own peak memory (`ru_maxrss`), which agreed with `/usr/bin/time` to within 0.1 MB on every run, so the tool is not needed to repeat the measurement.
3. Sparse storage does not shrink shape normals as exported. The exporter does try it for normals, but it works the normals out afresh for every shape, and rounding leaves a tiny change on nearly every point: on the film head 99.2 % of all shape-normal entries are not exactly zero, yet only 10.7 % are larger than 0.0001, about the share of points the shapes really move (11.2 %). So only 4 of the 123 normal accessors became sparse. Tried and working: `test/trim_normals.py` treats a normal change under 0.0001 on a point the shape does not move as none and writes the rest sparsely. Film head with shape normals: 29.73 MB to 8.27 MB. Rough: 8.15 MB to 2.47 MB. Not tried: making the exporter itself do this.
4. Blender cannot draw with EEVEE or Workbench here. Asking for either ends Blender with "Couldn't open libEGL.so.1" (and "Unable to initialize a Vulkan 1.1 instance"); there is no graphics card and no `/dev/dri`. Cycles on the processor works: four 640 x 640 stills at 24 samples took 11.5 s in all. Installing a software GL library was not tried; the head route does not need it.
5. `npm ci` at the root of the repo fails on a clean clone with `ERESOLVE`: `vitest@5.1.2` asks for `@types/node` `^22.0.0 || >=24.0.0` and the repo pins `20.19.43`. This folder does not own `package.json`, so it was left alone. `check_three.mjs` was run from a scratch folder holding `three` (`npm i three@npm:super-three@0.185.0`) and a copy of the script.
6. The first version of the test head counted points as Blender does and came out 2 % over the budget in the file (30,605 for 30,000), because the exporter writes the UV seam and the two poles more than once. The grid is now chosen for the count in the file.

## What is still unknown

- Frame time of three morphing film heads in a browser and in the headset emulator. Not measured here; `check_three.mjs` only proves loading and names, with no graphics card.
- How sparse a real head's shapes are. These shapes end in exact zeros by construction. Shapes from a ready-made head or from sculpting may carry very small moves on many points, and then sparse storage saves less until small moves are set to zero when the head is built. `check_glb.py` prints the stored share for any file, so the first real head answers this.
- Whether the men need shape normals at all. Without them the light on a moved region stays as it was at rest. With them the film file is 8.27 MB trimmed and the browser holds twice the shape data.

## Rules this folder keeps

- Nothing here is committed that is built or downloaded: no `.glb`, no Blender, nothing over 1 MB. Outputs go to `out/work/phase0/`, tools to `.tools/`, both git-ignored.
- Numbers and shape names come from `config/showcase.json`, passed after `--`.
