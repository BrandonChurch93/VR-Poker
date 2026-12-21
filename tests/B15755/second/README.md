# B15755 · Second protocol: separate the cold draw from observation

Preparation only. The [first run](../first/README.md) stopped on a stock PNG and raw pixel mismatch. That first draw was also the only unobserved draw. Do not infer either a shader or an observer fault from it. This protocol holds the product, samples, viewpoint, thresholds and one-line trial fixed. It retains the first draw and measures ordinary repeatability before the observer runs.

## Preconditions and scope

One prior start, no overrun. After B15766 finishes and only on fresh lead GO: live render engineer as **sole** operator, one private Tesla T4, one Chrome launch, two sequential fresh contexts, no retry. Budget estimate 180 seconds, absolute stop 360 seconds including staging, returned packet and shutdown; the outer deadline takes precedence. Over 5 GiB free at every boundary and before each draw; stop on an invalid seal, missing capture route, insufficient space, invalid hardware, context or read error. The second overrun closes the effort. No server code changes, alternate site, deployment, new build, audio action, quality pass or shader edit. No time-based settling.

Use the exact [original protocol](../README.md) source commits, clean trees, tools, sealed production --play routes, emitted shader checks, WebGL observer, 1280×720 capture, seed 1987, rough eyes, hand.before-draw and all frame acceptance criteria, except for the explicitly separated cold/control sequence below. Validate both complete operator inventories against [the original seals](../first/worker.json) before launching. No mixed provenance. Site hashes:

- A, BF 570624497: f523f99a5a04ee65d3c6031dc1d6d8bd203513cb1c57ac9e0d4d4495cfa34133.
- B, trial bd04d2aa9: a618afd0dd576a5143c63264aac2509872f54c3dec9cf8b962fe9cfafd683dbd.

Stage this directory's observe.mjs and recover.mjs beside the unchanged [frame.mjs](../frame.mjs) in a private scratch directory, **outside both sites**. Operator verifies syntax with the archived Node 20.20.2. The driver needs the existing Playwright Core 1.65.2 and Chrome 159.0.8154.6. Both origin roots are given without transforms on distinct loopback ports. OUT must not exist yet. Do not serve the observer.

    node observe.mjs "http://127.0.0.1:${PORT_A}/" "http://127.0.0.1:${PORT_B}/" "$OUT" "$CHROME"

## Fixed draw sequence

Without stepping, five calls to still("eyes") on A and the same five on B. Record every native canvas PNG hash, GL RGBA8 hash, tick and elapsed time. No draw is selected after the fact.

1. C0, the first unhooked draw. Preserve it and measure its complete delta against C1. It is the cold-start diagnostic, not the steady reference. Report any discrepancy. It cannot be used to certify the cold image or be substituted for a failed steady sample.
2. C1 and C2, both unhooked. They must match each other byte for byte before any attribution. Raw bytes are read after each untouched draw, not guessed from PNG size.
3. O1 and O2, each with the original read-only observers. Both must match C1 and C2 in native PNG and GL RGBA8 SHA-256 and zero changed RGBA pixels. O1 and O2 must also match each other on linear-plane SHA-256, recorded state, shader hashes and inputs. No exceptions.

The controls are evaluated even on mismatch. A pixel or hash mismatch is recorded immediately but does not suppress the remaining scheduled evidence. If C1 differs from C2, instability exists before observation. If those agree but O1 or O2 differ, the hooked sequence is not a valid proxy for those controls. Neither tells which subsystem caused it. O1 across A/B is comparable only when every prerequisite holds; on a failed prerequisite any cross-arm numbers are descriptive only. All five ticks must agree within an arm and both arms must have identical inputs apart from the authorized guard/commit difference.

The [original same-pixel gate](../README.md) remains in force: actual four-sample scene target, normalized programs and states equal, A nonfinite RGB plus exact black display restored to B finite and nonblack on more than one row. Zero B invalid pixels, zero newly black pixels and zero linear-bit or display changes outside A's invalid mask. No tolerance, excluded pixel, relaxed threshold or post-hoc crop. Whole-image review and independent receiver verification are still required. This is a steady-frame diagnosis only. Neither this nor the original protocol replaces addendum 015.

## Preserve differences on failure

Return one packet strictly below 1,950,000 bytes in this order: receipt.json, any arm-specific .gz deltas, pixels.csv, A.png. If oversized, partial only; keep the receipts and available deltas and do not rerender. The operator keeps independent seals and shutdown records. The compact receipt's pages record controls C0/C1/C2 and frames O1/O2 in order. A PNG encoding mismatch alone also fails the steady gate. Every returned file named in the receipt includes its SHA-256 and byte count.

- For each arm A and B, any differing display vs C1 writes a separate A-C0.gz, A-C2.gz, A-O1.gz, A-O2.gz or corresponding B file. No file for zero changes. The receipt records counts, inclusive top-left pixel bounds, SHA-256 of the uncompressed record stream, and file hashes of the gzip streams. Each decompressed 12-byte record is a uint32 little-endian bottom-up GL pixel index, four original C1 bytes RGBA and four corresponding draw bytes RGBA. All changes, including alpha, are stored. C1 is recoverable in reverse from O1.
- A.png is A O1 losslessly encoded. The unchanged pixels.csv schema holds A O1 → B O1 data and masks. The sender verifies both lossless PNG decodes and delta reconstruction against observed raw pixels. The receiver must verify the packet, including raw RGBA digests of all ten displays. Native browser PNG hashes and repacked PNG hashes are intentionally separate. The packet does not store the full floating-point planes.

Run offline in the same archived Node/zlib environment on the fresh returned packet, never on a website:

    node recover.mjs "$OUT"

This checks compressed and decompressed hashes, record ordering, indices and old/new bytes, decodes and verifies all ten original RGBA8 hashes, writes B.png and any distinct additional displays without overwriting originals, and records their linkage in verified.json. Open the uncut A and B and any differing control displays. A missing, truncated or unverifiable packet cannot pass.
