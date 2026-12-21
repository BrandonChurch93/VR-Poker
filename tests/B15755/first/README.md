# B15755 start 1 · Stock frame repeat failed

The [frozen protocol](../README.md) stopped in stock A. **No A/B comparison was made.** The trial has not been shown to cure or cause the dotted tracks. Do not treat this as a shader join, a visual grade or permission for another start.

## What returned

- [Worker record](worker.json): one private Tesla T4 worker, both production --play inventories verified, both 128 files. BF 570624497 and one-line variant bd04d2aa9 match the protocol's commit/tree pair. Only A was opened. The sanitized record includes the original worker start time, free bytes, elapsed seconds, seals and observer receipt digest.
- [Observer record](receipt.json): Chrome on NVIDIA Tesla T4, capture hand.before-draw, seed 1987, rough eyes at 1280×720. A's control and first observed still both report tick 4416, no stand-in units and no recorded browser errors. Both thread passes used highp float, four actual samples, one sample buffer, three instances and 288 indices in an offscreen target. RGB blend factors were source alpha and one minus source alpha. Depth testing was on, depth writes off. This rules out a mediump declaration for this draw, not boundary extrapolation.
- Both observed hashes differ from the unhooked control. The PNG check stopped the run. Independently, the receipt shows distinct raw display RGBA8 hashes too, so the mismatch is not just PNG encoding. Control: fabd446415e58c0241d1d4d7d0bed3551ee138edf2b1c8ba26a89e943f58378e. Observed: c4031e33f0baa785019e08fd5a7d837ce356a1335c9eb317329b01f391e6ece2.
- The observer did not reach the second observed A, either B draw or the pixel-comparison stage. Its files field is empty. No PNG, RGBA plane, CSV or nonfinite mask was returned, and there is no lossless delta to reconstruct. The one recorded linear digest alone says nothing about the presence or location of nonfinite values.

## Scope and timing

Operator-reported Mountain time, Dec 20, 2026: submitted 11:30:32 PM, worker started 11:30:40.279 PM, explicit stop acknowledged at 11:31:21 PM. Observer 23.987 s, worker 31.788 s, about 49 s inclusive. Exit 1, partial, not an overrun. No new launch. [File checksums](SHA256SUMS) cover the two unedited records received from the operator.

The first draw was also the only unhooked control; draw order and observation are confounded. A later separately authorized diagnostic should preserve the first frame's differences and distinguish repeatability without hooks from observer effects before attributing any pixels to the shader. There is no evidence here for a different product change, a relaxed threshold or a claim that the guard worked.
