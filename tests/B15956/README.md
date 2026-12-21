# B15956 · Stock hand checks on B15955

On December 21, 2026, 01:22:07.965–01:22:18.308 MT, one unmodified `npm run hands` (tsx tools/lib/gate-hands.ts) exited 0 in 10.329 s, estimate 60 s / hard stop 120 s. Clean before and after: [a9fbcc94274ea34879e24688003976a44f2c963a](https://github.com/BrandonChurch93/VR-Poker/blob/a9fbcc94274ea34879e24688003976a44f2c963a/package.json), tree ab8169f0eedb6b5b2bf0349e249262af6977f91a. Node 20.20.2, npm 10.8.2. Free bytes 6,961,168,384 before and 6,949,249,024 after. No other test, gate, build, browser or render started here.

One shallow no-checkout clone from agent/b15955-joined-inventories (17+ GiB available; 102.144 s, 90/180 s estimate/cap). First archived HEAD:references into external out/b15956; SHA-256 manifest there 15/15 before sparse hydration excluding the protected folder. One root npm ci --no-audit --no-fund, 7,463,579,648 bytes available, exit 0, 5.809 s, 120/240 s estimate/cap. [Raw combined output](hands.txt) captured outside the checkout, SHA-256 1d0c80e4ef662b9e9f934b8a76d60473272ee65b71a882c33182aabfc2a66ed6.

## Measured

17/17 in configured order, all heldIn names exact. 3,886 reported ticks, including 2,436 held at 60 Hz, across independent routes. All lengths in mm, blend in ticks. Negative depth or felt means separation, not penetration. Worst depth 3.89/4 (cigar cutter); thumb 7.333/8 and blend 7/7 (fan); return 0/2. Minimum hand gap 36.707, head gap 249.1. No positive felt intrusion.

| Grip | Ticks | Held | Depth | Thumb | Blend | Return | Felt | Hands | Head |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| card fan | 259 | 161 | 2.47 | 7.333 | 7 | 0 | 0 | 36.707 | 331.427 |
| single card | 213 | 151 | 1.85 | 6.66 | 6 | 0 | 0 | 127.6 | 354.8 |
| banded stack | 213 | 151 | -0.01 | 0.14 | 6 | 0 | -3.752 | 132.3 | 371.8 |
| roll | 207 | 144 | 0 | 6.23 | 6 | 0 | -2 | 141.2 | 349.7 |
| whiskey glass | 241 | 160 | -0.04 | 3.95 | 6 | 0 | -2 | 133.6 | 347.1 |
| whiskey bottle | 261 | 168 | -0.04 | 2.48 | 6 | 0 | -17 | 135.3 | 327.7 |
| beer bottle | 250 | 162 | -0.09 | 1.86 | 6 | 0 | -17 | 132.8 | 340.3 |
| bottle opener | 206 | 144 | 2 | 0 | 6 | 0 | 0 | 101.1 | 342.9 |
| lighter | 206 | 144 | 0.97 | 0 | 6 | 0 | -30.327 | 141.3 | 342.9 |
| peanut | 206 | 144 | 1.31 | 0 | 6 | 0 | 0 | 122 | 342.9 |
| dice | 206 | 144 | 0.77 | 0 | 6 | 0 | 0 | 122.2 | 342.9 |
| car keys | 206 | 144 | 0 | 0 | 6 | 0 | -9.866 | 131.3 | 371.7 |
| lamp chain | 374 | 29 | 0.034 | 0.013 | 6 | 0 | -45.623 | 114.064 | 249.1 |
| ranking card | 213 | 151 | 1.74 | 0 | 6 | 0 | 0 | 107.6 | 367.7 |
| house card | 213 | 151 | 1.77 | 0 | 6 | 0 | 0 | 109.8 | 367.9 |
| cigar | 206 | 144 | 0.61 | 0 | 6 | 0 | 0 | 122.3 | 342.8 |
| cigar cutter | 206 | 144 | 3.89 | 0 | 6 | 0 | 0 | 123.3 | 342.8 |

[Stock bench](https://github.com/BrandonChurch93/VR-Poker/blob/a9fbcc94274ea34879e24688003976a44f2c963a/tools/lib/gate-hands.ts#L75-L159): 15 right-hand seed-11 take/look/wait/put/rest fixtures, each verified against table port sizes. Clearance checked each script tick, held contact while held; 30 additional settling ticks per fixture are not in the totals or clearance loop. Final placement and lag checked after settling. [Separate routes](https://github.com/BrandonChurch93/VR-Poker/blob/a9fbcc94274ea34879e24688003976a44f2c963a/tools/lib/grip-routes.ts#L51-L212): real dealt fan seed 4, 805 card checks, 97 raised ticks, 5 returned; room chain seed 2, 55 mm pull once, released, pending unchanged, zero final extension. These are not 17 full gameplay uses.

## Prior measurements and the single tick

[B14481](https://github.com/BrandonChurch93/VR-Poker/blob/dfbd6a5b8f68e19e35c3bda7e9e4511aba94f39d/kit/PROGRESS.md#L1520) was on 049c7edd0, not this build. Comparing every old numbers field from [B14930 raw.tar.gz, hands.json](https://github.com/BrandonChurch93/VR-Poker/blob/e48a233d23053d0ccb6242e182f718bc55bd17a5/deliver/looks/B14930/raw.tar.gz) on c7b76b5f02d38d0390f1b47365a909325e90fa76 with this output isolates beer bottle only. Total 3,887 → 3,886; beer 251 → 250, held unchanged at 162, thus 89 → 88 non-held. Beer depth −0.03 → −0.09, thumb 3.24 → 1.86, head gap 339.4 → 340.3. The other 16 rows match.

Likely mechanism, not a phase trace: the [beer-only B15184 change](https://github.com/BrandonChurch93/VR-Poker/blob/a9fbcc94274ea34879e24688003976a44f2c963a/tests/B15184/after.md) moved the selected wrap from 66 to 70 mm along the fingers, re-solving closure. The [solver](https://github.com/BrandonChurch93/VR-Poker/blob/a9fbcc94274ea34879e24688003976a44f2c963a/src/hands/grips.ts#L365-L389) restricts only beer; the [script](https://github.com/BrandonChurch93/VR-Poker/blob/a9fbcc94274ea34879e24688003976a44f2c963a/src/hands/sources/scripted.ts#L137-L152) rounds distance-based reach times to ticks. A changed wrist target can cross that rounding boundary. The aggregates cannot identify whether approach or return changed, or establish causality by themselves. No retest.

## Contact limits

[Bench geometry](https://github.com/BrandonChurch93/VR-Poker/blob/a9fbcc94274ea34879e24688003976a44f2c963a/src/hands/bench.ts#L43-L86) uses wrist, tip and knuckle spheres for clearance, a 100 mm head sphere and a bounded felt-plane check. [Skin depth](https://github.com/BrandonChurch93/VR-Poker/blob/a9fbcc94274ea34879e24688003976a44f2c963a/src/hands/grips.ts#L453-L472) tests modeled fingers against the held object's analytical shape, not the rendered, deformed palm, thumb root, sleeve or prop triangles. Thumb seat is checked only once blended; a gap within tolerance does not prove continuous physical contact. No universal hand-versus-every-other-object check, between-tick sweep, left-hand acquisition, flat-bottle recovery, mouse, tracked-device or real headset result follows. Keep the [separate flat whiskey mesh failure](https://github.com/BrandonChurch93/VR-Poker/blob/dfbd6a5b8f68e19e35c3bda7e9e4511aba94f39d/kit/PROGRESS.md#L1638-L1640) open.

## Determinism preflight only — closed

[Phase 7](https://github.com/BrandonChurch93/VR-Poker/blob/a9fbcc94274ea34879e24688003976a44f2c963a/tools/lib/gate3.mjs#L713-L720) calls `npm run -s determinism -- --preset hand.whole`, not bare phase0.throw. [Stock inputs](https://github.com/BrandonChurch93/VR-Poker/blob/a9fbcc94274ea34879e24688003976a44f2c963a/tools/determinism.mjs#L18-L95): seed 1987, rough 640×360; one frozen Vite build plus public assets, two fresh software WebGL2 Chromium sessions. Six checks: 97 single vs grouped steps, complete take equality across loads, frame 33 alone vs after 20, after 30–33 and repeated, and 20 distinct from 33. [Record validation](https://github.com/BrandonChurch93/VR-Poker/blob/a9fbcc94274ea34879e24688003976a44f2c963a/tools/lib/gate2.mjs#L87-L103) needs exit 0, matching commit and preset, passing nonempty checks including take twice in out/work/determinism/determinism.json. No current record obtained.

The [historical L night](https://github.com/BrandonChurch93/VR-Poker/blob/7bef9da1d/deliver/looks/B15151/L144-phase7.night.capture.json) is gate-night, 23 hands / 121,132 ticks, ended left, not this proof. [B15873](https://github.com/BrandonChurch93/VR-Poker/blob/dfbd6a5b8f68e19e35c3bda7e9e4511aba94f39d/kit/PROGRESS.md#L1610) closed that night. Independently, [Dec 20 20:56 and 21:12 MT](https://github.com/BrandonChurch93/VR-Poker/blob/dfbd6a5b8f68e19e35c3bda7e9e4511aba94f39d/kit/PROGRESS.md#L1638-L1640) explicitly close exhausted hand.whole and carry spent determinism. [19:45 MT](https://github.com/BrandonChurch93/VR-Poker/blob/dfbd6a5b8f68e19e35c3bda7e9e4511aba94f39d/kit/PROGRESS.md#L1652) records no rerun. No workaround or new start.

Historical replay/determinism reports in the journal, not credits on this SHA: [B14487](https://github.com/BrandonChurch93/VR-Poker/blob/dfbd6a5b8f68e19e35c3bda7e9e4511aba94f39d/kit/PROGRESS.md#L1510), [B14729](https://github.com/BrandonChurch93/VR-Poker/blob/dfbd6a5b8f68e19e35c3bda7e9e4511aba94f39d/kit/PROGRESS.md#L1375), [B14757 and B14767](https://github.com/BrandonChurch93/VR-Poker/blob/dfbd6a5b8f68e19e35c3bda7e9e4511aba94f39d/kit/PROGRESS.md#L1347-L1355), [B14869 and B14889](https://github.com/BrandonChurch93/VR-Poker/blob/dfbd6a5b8f68e19e35c3bda7e9e4511aba94f39d/kit/PROGRESS.md#L1316-L1322), [B14929 and B14974 (old H)](https://github.com/BrandonChurch93/VR-Poker/blob/dfbd6a5b8f68e19e35c3bda7e9e4511aba94f39d/kit/PROGRESS.md#L1298-L1306), [B15026 both checks and D](https://github.com/BrandonChurch93/VR-Poker/blob/dfbd6a5b8f68e19e35c3bda7e9e4511aba94f39d/kit/PROGRESS.md#L1272-L1276), [L](https://github.com/BrandonChurch93/VR-Poker/blob/dfbd6a5b8f68e19e35c3bda7e9e4511aba94f39d/kit/PROGRESS.md#L1255). Status [1082](https://github.com/BrandonChurch93/VR-Poker/blob/dfbd6a5b8f68e19e35c3bda7e9e4511aba94f39d/kit/PROGRESS.md#L91) repeats old H, not an extra start. Journal summaries are not a per-process ledger: some omit the preset, repeat earlier results or report multiple checks together. No exact independent start count inferred from them.
