# B15755 · Black dots along the smoke ribbons

This is an isolated rendering-defect experiment, not a reported result, a quality round, a ship decision or authorization to launch. The operator needs a separate explicit GO. Do not join this branch as a unit: the product trial and external observer are separate commits.

## Source boundary

Use only the clean, sealed production player packages from the approved build operator, rechecking their existing custody records before launch. Both must use the same production --play build route. No new pins, Vite substitution, added assets, alternate pages, server transforms, public endpoints or product instrumentation.

| Arm | Clean source commit | Tree | src/world/smoke.ts blob |
| --- | --- | --- | --- |
| A stock BF | 570624497894a5f88d80ea0c329435096ed11d2f | ec931b36d7113a096a3c152d7fc11b552bca6503 | 8ccdaf4390fda906ccd98dc2ac9d92bf95f4f99d |
| B trial | bd04d2aa93792f33eafb11bad4aa9feb8c76ad8c | cb872dab11953448ade478c8936db58de02dcfae | e75cdedebdf8e6ec9f321f8c397e8b553a0c268d |

B's sole parent is A. The entire source delta is one line, src/world/smoke.ts:227. The stock interpolation yields 1 − abs(2x − 1). Its fractional power at line 234 has an undefined domain for negative input. The trial computes max(0, 1 − abs(2x − 1)) instead. For every x in [0,1] this gives the same number. A multisampled boundary pixel may cover a triangle away from its center, leaving the ordinary interpolant outside the ribbon. This is a hypothesis about these particular pixels, not proof of a GPU instruction or an assumption that every implementation returns NaN. No texture, appearance setting, geometry, precision qualifier, sample count, alpha curve or blending change.

B15694 was a static observation, not a controlled run. The earlier AZ B15695/second/partial JPEGs at 9d96aeefefa27b32290b60603a32680331a3bc81 show paired moving tracks in h1-pot, aim and hold-early. AZ 81fd612b9 and BF have the same smoke source blob; the JPEGs do not establish same-pixel causation. No earlier start of this controlled comparison was identified in the current journal or shader history. Per lead: 0/3 at preparation, do not retry on your own.

## Static preflight

- Verify both sealed JS payloads contain the ordinary game capture entry, vrPoker, still, hand.before-draw, rough, uThick and the expected distinct edge expressions. The production player drops studies and film assets, not this rough game route (tools/build.mjs:45–50,98–102; tools/lib/play-site.mjs:43–73,90–91; src/main.ts:77–97,191,376–380; src/capture/api.ts:64–73,1005–1028). No capture entry, no launch.
- Verify both sources' sample route: src/main.ts:82 defaults to live rough eyes. config/showcase.json:1322–1332 sets rough 4, preview 4, film 16. Only rough uses a single scene pass with hardware MSAA, capped by actual device capability (src/capture/api.ts:184–188,494–508; src/core/sampler.ts:186–216,313–324). The final canvas is not the scene sample target. This protocol requires four actual scene samples. The ordinary room binds the Sal, ashtray and optional player slots at src/scenes/room/shapes.ts:573–578,723–735. Do not disable smoke or change the scene.
- Check more than 5 GiB free at each boundary and before each render. Stage observe.mjs and frame.mjs together outside both sites with the existing Playwright Core 1.65.2 / Node 20.20.2 environment; use the existing hardware Chrome 159.0.8154.6. Do not install with this protocol. The worker must enforce its total deadline from initial entry, collect partial records on failure and terminate the entire job even on driver timeout.

## One authorized start

Estimate 240 seconds total, hard stop 480 seconds total including launch, observation, recovery of the packet and teardown. One Tesla T4, one headless Chrome launch, two sequential fresh contexts, one page each, A then B. No retry, reload, extra control build, wall-time stepping, alternate tier, GPU fallback, extra frame or restaging. A second overrun closes the effort. The outer worker's earlier deadline always wins over the observer's internal watchdog.

The operator serves each sealed root unmodified on a different loopback port, with no directory outside the approved static root exposed. These are parameter names, not public addresses. OUT must be a new directory under an existing parent, outside either tree. After GO only:

    node observe.mjs "http://127.0.0.1:${PORT_A}/" "http://127.0.0.1:${PORT_B}/" "$OUT" "$CHROME"

Request exactly /?mode=capture&tier=rough&w=1280&h=720&seed=1987&preset=hand.before-draw on both. Await window.vrPoker.ready. At the preset's opening tick, call still("eyes") three times without stepping: stock control without draw hooks, then two observed stills. This gives six 1280×720 lossless stills total across the two pages. Compare A/A and B/B independently before attributing a single pixel. Capture is a fixed game frame, not a live hand, a headset test, a replay of the old JPEG or an audio trial.

## Evidence and hard gates

1. Require hardware ANGLE NVIDIA T4 from Chrome and the drawing context. Reject external requests, failed transfers, HTTP errors, console errors, shader errors, context loss, read errors, missing scene or stand-in units, unexpected commit, tier, seed, preset, tick or dimensions. Check stock canvas PNG and display RGBA8 hashes against each observed draw on its own arm, without tolerance. Require identical repeated input, state, raw and display hashes within each arm.
2. Identify the indexed instanced thread program by 288 indices (48 segments), three instances, uThick, and linked source. Check active gain path, no flagged diagnostic, actual SAMPLES=4 and SAMPLE_BUFFERS=1, offscreen scene, full viewport, blend on, depth test on, depth writes off. Record precision, per-pass blend equations/factors, depth/cull state, matrices and thread uniforms. Between arms require identical recorded inputs, ticks, assets, config/look hashes, renderer, programs and states after normalizing only the one guard and excluding commit identifiers. No shader substitution or marker draws.
3. In each observed draw identify the final onscreen grade quad's tSum texture on its actual uniform unit (src/core/sampler.ts:75–107,375–385). Restore the active unit immediately. After still returns, read default RGBA8 and attach that exact resolved texture at mip zero to a temporary READ_FRAMEBUFFER only. Require complete float RGBA16F; read RGBA/FLOAT. Restore previous READ binding and release only the observer's temporary framebuffer. Do not read a multisample attachment directly or infer samples from the default framebuffer. Record SHA-256 of both raw planes in native GL row order. No replacement draw or write to the resolved texture.
4. Compare every one of the 921,600 coordinates. CSV origin is top left, zero based, y = 719 − GL row. Mask bits 0–3 are NaN in RGBA, bits 4–7 infinity in RGBA. A restored dot requires nonfinite A RGB (not just alpha), A display RGB exactly (0,0,0), B finite RGBA and B display max(R,G,B)>0 at the identical coordinate. Require restoration on at least two distinct scanlines. Require zero B nonfinite pixels, zero newly black pixels, zero display changes outside A's nonfinite mask and zero linear bit changes there, including alpha. No single-pixel exemption, cropping, tolerance, JPEG, resampling or threshold adjustment. Missing or sanitized nonfinite evidence is inconclusive, not a pass.
5. Receipt status matched-pixels-awaiting-whole-frame-review means the numeric conditions held, not that all visible trails are gone. Open both full native frames together, locate the recovered coordinates on the two visible smoke boundaries and check that smoke, cards, man and table are still drawn. Reject unrelated changes or disappearing features. No claim about the exact internal pow result or fragment precision from the resolved texture alone. Addendum 015's independent room.shaders and clean joined film still remain required for any future shader join. Neither is in this run.

## Lossless transport

Return receipt.json, A.png and pixels.csv together in the same call, under 1,950,000 bytes total. If the full packet cannot be returned, mark it partial and retain the receipt first. Do not rerun. Only opaque output is accepted. A.png encodes the original RGBA8 plane as RGB with implicit alpha 255; CSV includes all changed pixels and invalid masks. The sender verifies a byte-exact round trip against both original planes before reporting a match. The CSV storage cap is fail-closed, never an exemption. Native canvas PNG byte hashes are control records, distinct from the losslessly repacked PNGs.

After receipt, with the same Node/zlib environment and frame.mjs beside recover.mjs, reconstruct offline to a new file. No website, render or GPU is involved:

    node recover.mjs "$OUT" "$OUT/B.png"

Verify the received PNG and CSV hashes, the decoded A and rebuilt B raw GL RGBA8 hashes, and the reconstructed PNG hash. Any discrepancy blocks proof. Preserve the original packet and the operator's independent custody, elapsed-time and shutdown records; keep evidence separate from the two product commits.
