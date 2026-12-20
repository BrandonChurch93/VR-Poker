# B14939 · Donnie, two cut zones and one restoration

Both cuts change the visible Tripo model. The surviving half is deliberate. No change to the product is indicated by this comparison. Keep the paired frames with the gameplay receipt. If actual stereo output is a release requirement, check that on a headset separately: this is a desktop WebGL measurement of both shipped head sets, not an XR session or a playthrough.

Columns: virgin → mustache only → both → tonic. Rows: front, rear three-quarter, camera at player seat aimed at Donnie. The JPEGs are indexes, not measurement inputs.

![Rough pairs](rough-pairs.jpg)

![Preview pairs](preview-pairs.jpg)

## What was exercised

- Exact product base c7b76b5f02d38d0390f1b47365a909325e90fa76 (tree 6ab437634d7f057d3e702de812cf3728d9702368). Clean test commit 09cd9103c9ccb55ef550bfa6b0d616ceed912143 adds only tests/tripo-groom-b14939. External archived reference copy: 15 hashes, 14 keyed names. No product, original test, asset or timing changes.
- Local Vite game, Playwright Chromium SwiftShader, capture hand.before-draw seed 1987 tick 4416. Three fixed cameras via vrPoker.setCamera; all 480×400 PNGs from vrPoker.still("eyes"). The seat uses [0,1.25,0.898] with a directed 18° camera, not default framing. No body or head removal, layer isolation, replacement shader or modified light. Mesh.onAfterRender observer records submitted head and hair. Per camera, head matrix and morph weights and tick match exactly across frames.
- Controlled fixture: a separate night.first engine seed 1987 steps 600, then direct shop.useItem events with one step apiece (Donnie mustache, mullet, tonic). Only the two resulting hair flags are copied to the frozen render world. Lip first isolates the painted effect before the additional nape cut. This is not buying, contact, tracking, a live reaction, or the sequence of the older paid visit.
- src/shop/items.ts:814–822,879–889 switches the flags. src/scenes/donnie/built/load.ts loads the head; src/faces/head.ts:64 maps preview to film mesh and rough to rough. src/scenes/donnie/built/man.ts:611 applies the flags. src/capture/api.ts drawGame and drawHeadset use the same scene draw, but headset rendering goes directly to XR cameras rather than through this sampler. Neither stereo output nor 16-sample film rendering was measured. Preview fetched rough as well as film; the submitted 12,499-point head and separate 10,542-point hair identify film, not just a network request.
- tests/faces.hair.test.ts already covers mesh state and shop events without a camera. tests/shop.by-hands.test.ts covers contact. tests/tripo-gate/film-heads.test.ts checks film files. Those were read, not replayed. Earlier 00758ee71 and a3e582577 introduced and calibrated painted hair. kit/13-SHOP.md:80–81 asks for a strip and regrowth, not a clean shave.

## What changed

Left/right below are Donnie's sides (+X is his left). The mustache is paint on skin, not a separate mesh. src/faces/hair.regions.tool.py:23,96–105 selects only positive X among dark points; src/faces/hair.ts:13,51,167–232 tints toward skin and moves inward by 2.5 mm. The original texture is not erased; some ridges and dark edge remain even on the tinted side. The mullet retracts below local y = −45 mm to the nape; upper hair remains.

| Measurement | Rough | Preview, film mesh |
|---|---:|---:|
| Head points | 6,785 | 12,499 |
| Masked mustache points / all identified | 102 / 147 | 159 / 307 |
| Lip moved and tinted, left / right | 102 / 0 | 159 / 0 |
| Additional mullet points moved, left / right | 334 / 235 on head | 1,166 / 1,187 on hair |
| Front pixels changed by lip, screen left / right | 238 / 2,944 | 46 / 2,637 |
| Rear pixels changed by lip | 0 | 0 |
| Rear pixels changed by added mullet cut | 81,229 | 76,649 |
| Seat pixels changed by lip / additional mullet | 1,701 / 5,634 | 1,462 / 5,475 |
| Tonic vs virgin, any RGB difference, all cameras | 0 | 0 |

Pixel changes above use max absolute RGB channel difference >8/255, except restoration uses exact equality. The six virgin/tonic pairs also match byte-for-byte by cmp. Counts include affected shadows and edge sampling; screen halves are not anatomical masks. At the seat the nape is partly cropped, yet its change is visible on the far right. The back exposes the cut directly.

Separate front crops, excluding center seam: ImageMagick -alpha off -crop 64x52+X+196 +repage -colorspace gray -threshold 40%, count black pixels. X=160 (Donnie's right) stays at 1,527 rough / 1,563 preview for all states. X=256 (his left) gives 1,481 → 146 → 146 → 1,481 rough and 1,508 → 148 → 148 → 1,508 preview. These are dark pixels, not classified hair. The remaining contrast does not mean an intact mustache.

## Historical distinction and receipts

B14925 at 9be5ddafe0be55953f6aebd656ee55b9ae04423a shows the reply at 6898, but first.json ends with mustache still whole at 6782. The later 4cc67e0830b630ba703976153835b4968c0f7388 tests/bad-idea-b14925/through-7102.json.gz establishes mullet 6754, skin 6782, mustache 6784 and trace 6898 true/false for mulletCut/mustacheWhole. Its stamp is 07fddeca7cceacc0bdf84c825ecbef0f880dc967, not this base. No diff in src/faces, src/scenes/donnie, src/shop/items.ts or Donnie head GLBs between those product commits. Input and capture paths do differ.

Opt-in command with verified VRPOKER_REFERENCE_COPY and external GROOM_OUT: node_modules/.bin/vitest run --config tests/tripo-groom-b14939/vitest.config.mjs. Only rough selected in attempts A/B; preview skipped there. A (5bebe3fa4) stopped on SSR rewriting browser import. B (e9f4fa918) hit 485 vs 102: normalized Uint16 read as JS double vs Float32 copy. C retains raw counts and compares exact Float32 RGB, also asserts exact moved counts and both sides of nape. No tolerance on these checks. B and C rough PNGs identical by cmp. B14939a/b/c.log preserve all outcomes; attempt-b.json, rough.json and preview.json retain measurements. C: 2/2 passed, 113.58 seconds, no page exceptions.

Rough head SHA-256: 58e180f220d64e73ca750b064427739c33f5f6fbe8719c5518175dd5e4bb71a1. Film head: 80c11c2fc05b16ee82b53ff1ce3bfca26d7f79ec06629015b2f0c73958d35327. Both match src/faces/hair.regions.json.
