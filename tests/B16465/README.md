# B16465 — unfiltered-suite prerequisites, not a suite result

**BLOCKED on the measured revision.** Long runner lifetime would permit staging the known inputs, but cannot make two contradictory Sal assertions true. No suite, selected tests, mouth regeneration, build, gate, QA10, night, browser, drawing, model download, purchase or audio service was started. Counts here are for the unmodified [B16452 commit](https://github.com/BrandonChurch93/VR-Poker/commit/b05ea3a0a651027557329e3254484068d68bddc0), not this evidence branch or a future freeze.

| Object | Exact value |
| --- | --- |
| HEAD | `b05ea3a0a651027557329e3254484068d68bddc0` |
| Tree | `018d36113aa03717be992810f018bb3d658f8ad5` |
| Sole parent, present | `73c70c6ebcc2dae692231c3ae5e8ab1a2860ba16` |
| Working files vs HEAD and index | 14,960/14,960; 1,131,979,662 bytes; 13,921 distinct local blobs; 8,766 skip-worktree entries; clean |
| Sorted tracked SHA256 manifest digest | `cbf9d67e9cf38e6b7efd8a1cea12a15a75d17127864498ceab3ceb44bc84734b` |

The [reproduction procedure](runner.md) separates authorized connected provisioning from the [offline verifier](../../tools/qa/frozen_inputs.py). Use the verifier from an independent trusted location for this exact target, or on a future specifically approved target including the helper. Supply the exact expected commit, tree and ordered parents, not a moving branch or values inferred from the local checkout.

## Two necessary equalities cannot both hold

The [stock test](../pipeline.mouth.bytes.test.ts#L74-L78) computes one hash of the rebuilt head. Line 77 requires it to equal the recorded output; line 78 also requires it to equal the public file when `landed` is true. [The actual record](../../pipeline/mouth/built/bytes.json) sets that flag for Sal, and the exact historical inputs are present. The missing-history skip cannot apply. This is a static contradiction independent of the builder, not a report that a worker executed either assertion.

| Sal | Record output | Tracked public head |
| --- | --- | --- |
| film | `120129b402d5b89f1dbf34081126acfec8a47c426d7241ff1ff9c0257054727c` | `a461f884fc73ff3e70d25a894b15b998620e3c34f47cb883f8167fefc495b351` |
| rough | `e9947cac015a56b8273123eb0056f75b7e12db1c74a22e1c514fedbe4b8a8434` | `b59581fc60e6c303bd4b9fd8b76795bac9d6bf40f496bfe723a383b9d8a00a54` |

Both public hashes agree with the [laugh-strip record](../../pipeline/mouth/built/sal.laughstrip.json) checked by [B4038](../head.sal-b4038-laugh-lower-row.test.ts) and the [asset record](../../ASSETS.md#L73-L74); the film hash also matches the [Lab record](../../pipeline/look/film-lab-record.json). Both Donnie public hashes agree with their recorded outputs; that does not prove a rebuild. [build.sh](../../pipeline/mouth/build.sh), [Sal's fit](../../pipeline/mouth/fit/sal.json), [fit_mouth_first.py](../../pipeline/mouth/fit_mouth_first.py) and the conditional [teeth_nodes.py](../../pipeline/mouth/teeth_nodes.py) describe the mouth stage. [laugh_strip.py](../../pipeline/mouth/laugh_strip.py) measures later files, not a transformation recipe. No verified six-step post-mouth recipe or replay claimed here. Resolve the lineage separately; do not hide the pin, omit a row or substitute bytes.

## What was actually available

- [Manifest digests](manifests.tsv) cover the full checkout and overlapping subsets. Each digest hashes concatenated UTF-8 rows in ascending full-path order: lowercase SHA256 of the raw file, two spaces, repo-relative path, LF. The 3,347 pipeline files include 183 under look. All four tracked night fixtures, all 12 men’s head/body GLBs and 658 public face files are in the measured checkout. Static selection finds 2,055 TypeScript test files plus two pipeline test modules, not the count on [B16121](https://github.com/BrandonChurch93/VR-Poker/blob/f35d1cc52b9617d293eed4b6b13c12e0480ecefe/tests/B16121/README.md).
- [Historical object manifest](history.tsv): all six exact revision:path blobs read with lazy fetching off, four input SHA256s equal the current mouth record, and both Sal forehead blobs resolve at the test’s short ID `73f2fef20`. The formerly optional Sal mouth revision is deliberately present. No replacement or synthetic history.
- Reference tree `4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798`, manifest blob `2711c8ef8df9cac46f3d4573daa3ab9b33e768d0`, manifest SHA256 `862a7e155ab49a70c169ed2262f1b7c2d59941185bee83d1379d0be18fe95f83`. Stock [prepareReferences](../../tools/lib/reference-setup.mjs) accepted all 16 independent files under out/work, including 15/15 digest rows and 14 configured pictures. Tree metadata and object IDs only; the original directory was never checked out.
- [Shipped manifest](../../public/audio/manifest.json): 772 items, 945 pieces (305 effects/loops, 635 voice, five music); every listed source present. The 1,890 original encoded clips matched recorded sizes and digest prefixes plus exact Git bytes. Two decode probes match their originals. Another 1,270 files are timing sidecars, **not clips**. Including the manifest there are 3,163 tracked public audio files. The [23 stock stand-ins](../sound.unbuilt.test.ts#L29-L36) have empty file lists and absent item keys; no substitutes.
- The 3,651 audio files include all 501 voice source WAVs and 501 JSONs, 715 voice cut WAVs and 636 JSONs, 340 SFX source WAVs, 309 SFX cut WAVs, five supplied music files, 582 records, 60 trials, format and ledger. No regeneration, decoding, playback or quality judgment.
- Linux x64, Git 2.53.0, Node 20.20.2, npm 10.8.2. Fresh `npm ci --ignore-scripts --no-audit --no-fund --include=dev --include=optional`: 123 installed, matching every applicable pinned package and installed version, including native optional packages and the super-three alias. [Lockfile](../../package-lock.json) SHA256 `9260c6f90768ab532428805e1bfdfefacb61b853d93cb9db1e84300716930098`. Of those 123, 55 have exact versions but neither integrity nor resolved in either lock. Independent observed installation digest `4112270659832a5264a0fb95ca56071d3f47c383c723b93595454c116ae292f9` over 23,975 rows including hidden lock and link targets (`link:` + literal target instead of digest). This detects future drift from this install; it does not retrospectively authenticate missing upstream checksums.
- Python 3.14.8; imports verified: NumPy 2.5.5, Pillow 13.0.0, SciPy 1.18.1 including spatial, ndimage and sparse.csgraph. FFmpeg and ffprobe 8.0.1-3ubuntu2. Playwright 1.65.2, Chromium revision 1255, embedded version 159.0.8154.6, executable SHA256 `045558b2f167db04624e36d952496705418a85d87ff9b5fb55a8c40cc59201ae`. This runner's headless shell path is a symlink to that same binary, not a separate shell. No launch or inference about graphics, audio or loopback capability.

## Stock optional absences, not passes

- No `.tools/faces/cmudict.dict`: two [face checks](../pipeline-faces.test.ts#L182-L197) conditional on the [pinned dictionary](../../pipeline/faces/lib/words.mjs#L9-L13). Sal’s head itself is present.
- No local `.tools/blender/blender` or `.tools/templates/ICT-FaceKit`: one [rides](../look.rides.test.ts#L107) row and four [lip](../look.lip.test.ts#L363-L420) combinations. No live carryFloor shapes in this Sal config and no head override. NumPy is present.
- Neither optional [B16313](../B16313/mouth.test.ts#L151-L157) external input is tracked or staged. One missing would fail the row; both absent satisfy its skip condition. Do not invent the take or oracle. [STAMPSCAN](../talk.stampscan.test.ts#L34) is opt-in and unset. Stock source-driven branches, expected failures and todos are distinct from missing checkout data. These are static conditions, not observed skip counts.

## Run log and limits

On Dec 21 2026 MT, start 1 (07:28–07:30) provisioned and independently checked components. Free space began at 18,707,959,808 bytes, at least 17,793,257,472 before sparse checkout, 16,549,679,104 before npm and 16,089,378,816 before baseline hashing. The floor was 5 GiB plus headroom for additions. No removals. Exact raw selected bytes exceed the 1,061,430,193 unique-blob bytes because paths can share content.

Start 2 (07:32:19–07:32:23; 16,087,121,920 bytes free) refused a wrong target and missing explicit copy selection. The target invocation exited 1, reported both conflicts, then stopped on an unconditional integrity-field lookup. Start 3 (07:32:39–07:32:44; same free bytes) compared metadata presence as well as values, confirmed package versions, reported both conflicts and exited 1 on an overbroad path guard rejecting Playwright’s own `lib/tools/skills/playwright-cli/references/video-recording.md`. No full manifest stream emitted on either early stop. The group digests above came from the collected inventory and independent checksum transcription check.

The delivered helper narrows the guard to the project references tree and any nested approved subtree while retaining ancestor and link checks. **This final guard edit has not had an end-to-end rerun**; all three starts were consumed. Component evidence above is not a completed verifier pass. An independent authorized verifier-only run should produce exit 1, inventoryComplete true, and only the two Sal conflicts on this exact target. Any different outcome needs investigation. Do not authorize an unfiltered launch on this evidence.
