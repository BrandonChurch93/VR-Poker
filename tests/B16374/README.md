# Handle-first clippers: controller payment audit

**Red, 37 passed / 2 failed.** Neither early trigger cut Sal’s sides. Each recorded exactly one `use.clippers.skin.sal` and no side cut. Late, off and short met the unchanged contract on each hand. This is evidence on the candidate alone, not a before/after trial or proof of a new regression.

Tested HEAD f1c67732fb11fdfa2ee29704d46b81dcb44f01f8, tree b16dbbaa2dc3030bdd9675aa606cdf11ed0ee675, parent d4c7d5548685727b871323cc0338c17e9c107136 over e5d02889d07fc7ae0066fb58d4330317eacdce5d. Receipt 09cbf24deb9e9c5b1a8f71756cf406494b72223b was not checked out. The production delta from e5d02889 is the facing of served clippers in src/scenes/table/bought.ts:394–404 (blob f20e6a46455e9caf65e088e4ac6fcc65fe53a225). The three XR files have zero diff from e5d02889; the checkout was clean before and after testing.

## Result by hand

The unchanged [payment test](../shop.xr-sal-payment.test.ts) uses controller poses, grip and trigger inputs in night.later, seed 1987, live, byHands, no autoplay. One hand uses the menu, the other takes the actual served clippers and holds them at a fixed aim in the room. Both orders were placed at ticks 129 and 1542 (clippers then peanuts). Each row below has cutAt = −1. Payment and slide are minimum dimensionless ellipsoid radii of the held centre in Sal’s drawn head axes with 60 mm added to each half-axis; ≤1 is in range. Skin is the unexpanded minimum over the observation window, not a grey classification.

| Hand | Trigger | clip.on tick | Payment | Slide | Skin | Use | Result |
|---|---|---:|---:|---:|---:|---|---|
| Right | early |1371|0.857260|1.671986|1.141945|skin|fail|
| Right | late |1912|0.857260|1.671986|1.141945|none|pass|
| Right | off |none|0.857260|1.671986|1.141945|none|pass|
| Right | short |1371|1.143434|1.959624|1.522306|none|pass|
| Left | early |1371|0.860036|1.529161|1.145949|skin|fail|
| Left | late |1892|0.860036|1.529161|1.145949|none|pass|
| Left | off |none|0.860036|1.529161|1.145949|none|pass|
| Left | short |1371|1.128918|1.982530|1.503911|none|pass|

Both failures are at line 123, not in grasp, retained item, arm, stride, lean, skin clearance, phase reach or click checks. Line 124 did not execute in those cases; the actual uses come from the line 112 trace. Controller controls: [lighter release](../shop.xr-lighter-release.test.ts) 27/27; [two lighters](../shop.xr-two-lighters.test.ts) 4/4. No hardware or visual verification.

## What failed

The centre reached the expanded payment zone, but that gate alone does not identify grey hair. [hears.ts](../../src/shop/hears.ts) lines 867–882 classify the centre; 1277–1284 optionally take the tooth result instead. Lines 1752–1772 require a valid held pose, centre outside and tip inside the head, and a consistent face sample on one side. [items.ts](../../src/shop/items.ts) lines 853–866 set salSidesCut only for an eligible sides patch, otherwise returning a bare event. The observed skin event establishes the resolved outcome. The trace does not record the accepted event’s precise tick, tooth samples, override decision or orientation at that tick. It cannot establish which classifier supplied skin, or that reversing service alone caused the failure. No threshold, test or product change proposed.

## Execution record

1. Setup, 90 s estimate / 180 s cap, 1.611 s, exit 1. Fetched agent/b16369-serve-handle, checked pin and ancestry, verified detached manifest and 15 copies, switched to a fresh branch on f1c67732. The final optional SHA command named nonexistent vitest.config.ts rather than vite.config.ts; no test started. [Raw setup log](16374-prep.log) retained as captured: tee to redirected stderr overwrote its header including free-byte value. The initial >5 GiB shell gate preceded the fetch and passed, but that exact value is not recoverable from the log.
2. [Raw controller log](16374-controller.log), 240 s estimate / 480 s cap, 107.661 s group, 107.271 s Vitest command, 104.82 s Vitest report; exit 1. Dec 21 2026 12:42:02–12:43:50 UTC. Rechecked commits, tree, 15/15 detached copies against manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, input hashes including vite.config.ts, and 12,610,834,432 bytes free immediately before tests. Node 20.20.2, Vitest 4.1.12, installed dependencies reused. Single invocation, no retry or third start.

Both groups ran under GNU timeout with `-k 5s` and the caps above. The sole Vitest invocation:

    node_modules/.bin/vitest run tests/shop.xr-sal-payment.test.ts tests/shop.xr-two-lighters.test.ts tests/shop.xr-lighter-release.test.ts --maxWorkers=1 --no-file-parallelism --retry=0 --reporter=verbose

SHA-256 (inputs and lockfile in the controller log):

    a54100da6fa7b28d4bb5bdb6636326ecac2992c89e69b541a097277a6f9de89a  16374-prep.log
    71db2f88dc3b55e5a1e38139100105a47c86e4b620eea9395d782680b95da72f  16374-controller.log
