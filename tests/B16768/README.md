# B16768 · Where the second warning came from

The [two stock failures](https://github.com/BrandonChurch93/VR-Poker/blob/dbc1fc9eff7ec077c28e4cec45e304042f53f995/tests/B16756/README.md) remain red. The [line 219 expectation](../men.lineplay.test.ts#L217-L222) depends on a second warning the script does not permit on this contact. Changing the gesture, reviving an old pose or delaying the table would hide that discrepancy. This branch contains evidence only.

## Controlled difference

On [f36fc40a](https://github.com/BrandonChurch93/VR-Poker/commit/f36fc40a05832a91e4353d21fe4fe67fd445319c), compare the [historical resolver](https://github.com/BrandonChurch93/VR-Poker/blob/6824ebd1cf6b2fd3b4011bea6e38db0e08767784/src/shop/temper.ts#L261-L270) with the [current resolver](../../src/shop/temper.ts#L265-L278). The former tracked one spent moment, the latter counts qualifying occurrences for C6.m03. Both revisions have identical men.lineplay.test.ts (68f0bd25bb6e999636990c3beacc22cff01a602d), script rows and moments. From B16756's c8fb65b5 to f36fc40a the only production change is the Vince dart cuff check. No dart enters this comparison.

The [paired output](job2.log) changes just the temper module for the same three accepted stamps from [B16758](https://github.com/BrandonChurch93/VR-Poker/blob/cdc83af3d495be9c2d34a8003c976f57d8e666ae/tests/B16758/B16758-j2.log). No H2.04 id is supplied to the selector. The current notePeanut, notePhysical, stepGesture, stepPeanutReplies, linePoseAt and talkForANight are common to both arms.

| Boundary | Historical 73b57446 | Current 8d0c0dc2 |
|---|---|---|
| First hit 316 | C6.07 from 324 | Same |
| Second hit 434 | hands.peanut.vince **and** temper.vince.2 | hands.peanut.vince only, ownWarning stamped 434 |
| Images 436–520 | C6.09 glance, H2.04 waiting | Same glance, nothing waiting |
| Image 524 | H2.04 starts | No gesture |
| Third hit 549, table entry 550 | H2.04 step 6, share 0.5 | No gesture |
| Carry starts 551, stage 3 at 563 | C6.10, prior H2.04 since 524, lead share 0.5 | C6.10, no prior, no lead |

[The table](../../src/scenes/table/peanut.ts#L144-L152) snapshots an existing unfinished gesture; [the carry](../../src/scenes/men/lineplay.ts#L102-L113) reads the recorded start. Both still transfer the historical gesture when it exists. The original assertion therefore tests a dependency on the older trigger, not a dropped live gesture.

## Speech and shipped audio

[Rule 6](../../kit/addenda/001-shop-lines.md#L140) allows the generic warning only if the act has no own line this time. [C6.m03](../../script/moments.json#L5778-L5834) has three distinct turns. At the second, [C6.09](../../script/lines.json#L6139-L6153) says “That's two, I'm counting.” [H2.04](../../script/lines.json#L15135-L15149) says “Last time.” Both are voiced lines. They are not both legal for hit 434.

- Historical scheduler: C6.07 [436,591), C6.09 [591,730), **also H2.04 [730,804)** from the same 434 cause, then C6.10 [820,875).
- Current: the same first two lines, then C6.10 [730,785). The physical glance ends before the second spoken line even begins.
- Positive control: keep the first peanut, substitute hands.throw.vince at 434 with no own line and stop there. Current code raises temper.vince.2 and schedules H2.04 [591,665). In this control the logged hit object identifies the source timestamp, not a second simulated projectile.

Offline FFmpeg volumedetect on the shipped Git blobs decoded non-silent samples for both codecs. Peak dBFS Opus / MP3: C6.09 −5.1 / −4.7, H2.04 −6.0 / −4.6. The [manifest](../../public/audio/manifest.json) gives 2.31 and 1.24 seconds respectively. These are file-level and scheduler checks, not browser playback, perceived loudness or an in-headset listening claim.

## Scope and record

The [archived diagnostic source](compare.ts.txt) ran from out/B16768/compare.ts, not a test discovery path. It reads the B16758 trace as trace.log, supplies game envelopes, an idle bench from the observed first free image, the saved peanut order and handoff position. Physical steps run through image 563. A separate fourth-night scheduler with seed 1987, measured manifest durations and no deal runs through 1500. It does not drive the puppet. This isolates cause and transfer, not a new physics run, either draw tier, later mouth contact, withdrawal or full-night proof.

The historical module at out/B16768/src/shop/temper.ts was read by Git blob 73b57446d32638cb458d5098322d363186513131. Relative imports use linked current core, buying, memory and catalog. Current module blob 8d0c0dc2251d3f20d18c6e356e26d3885f6fca5c. Trace SHA-256 82ddc72b4ec8ded2271c9e613cc4352bb7e6f8129fc283e1be28f4caf821bd0b, source SHA-256 0a28b6ce920094b2b11ba5a3d5dce45e9a120abfd8dc9ffd710009800c4eefb6.

- Setup Dec 21 2026 09:59:56–10:00:06 MST, 45/90 s, +350 MiB projected. Verified detached 15 hashes, 14 config names + contact and the approved tree and manifest identities.
- Comparison 10:00:59–10:01:01 MST, 30/60 s, +60 MiB projected, 8.1 GiB free. FFmpeg checks plus node_modules/.bin/tsx out/B16768/compare.ts, exit 0. Raw log SHA-256 2954b6d8347984ca9b885f5c1019a6c0bb0722e4cd27725020dbf875b7d0b367. No third start, stock rerun, typecheck, source change, generation or edited test.
