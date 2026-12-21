# B16791 · Wordless F1 inventory and package paths

Static review, Dec 21, 2026, 10:19–10:21 MT. Base c90997f50d76ea6d2de7e34136c269f243d45c9d, tree 7ddfb2dcb5ef1e5f56b8e7dc264d4b9f7b0de16a. No gameplay, builds, test runs, media reads, decoder runs, deployment visits or paid calls. Nothing activated or approved.

The 46 F1 IDs in public/faces/index.json split into 24 present in public/audio/manifest.json and 22 absent with silent 1.2-second face files. The 22 are not 22 required purchases. The historical [B15727 queue](https://github.com/BrandonChurch93/VR-Poker/blob/5533471b7f706cc6604c90f23486e1ffbaa88b34/out/B15727/QUEUE.md) classifies 19 potential vocals, two proposed effects and one already audible physical action. No new recording is authorized. The separate tape.load gap is not F1.

## Visual IDs and actual actions

W = public witness (src/faces/witness.ts:12–102); A = direct act (src/faces/acts.ts:148–199); B = body clock (src/faces/body-act.ts:19–74). These are silent visual cues, not evidence that an audio source plays. The exact ID is the act ID; only W needs the witness marker. The ownership inventory is src/faces/acts.ts:81–104.

| ID | Owner | Trigger | Status or collision to avoid |
|---|---|---|---|
| F1.07 | Sal | W another seat raises his bet | Draft bah; turning to the player allowed |
| F1.09 | Sal | W bystander at shown loss, wait for push | Draft ohh; not another cue at push |
| F1.10 | Sal | A showdown name-pot wait +1 tick | Draft throat clear, not speech |
| F1.11 | Sal | A selected puff variants 0/2, final 1.2 s | Draft cough; no extra roll |
| F1.12 | Sal | A slow puff variant 1, final 1.2 s | Draft breath only; cigar.draw exists |
| F1.13 | Sal | B actual tell puff action, 24 puppet steps | Blocked token; no second set of draws at 4/11/18 |
| F1.14 | Sal | B sip variant lip hold ends | Draft ahh, not glass sound |
| F1.15 | Sal | B shuffle starts | Hum failed twice; keep riffle/overhand |
| F1.17 | Vince | A pleased lean-back fallback | Excluded; reactive pool owns it, not D2.r04 |
| F1.21 | Vince | A push wait, another shown strong hand lost and Vince did not win | Held inhale |
| F1.28 | Vince | B settled idle +1 tick after eight puppet steps; no recent/active tell | Proposed click only, not an approved catalog row |
| F1.30 | Vince | B actual drawn sip reaches lowering step | Proposed effect at earlier contact is not this clock |
| F1.36 | Donnie | W big pot pushed, bystander | Draft ohhh; 37/38 precede |
| F1.37 | Donnie | W strong losing hand shown, push wait | Draft wince |
| F1.38 | Donnie | W winner above two pair, no bad beat | Draft whistle, not a spoken word |
| F1.39 | Donnie | W quiet non-late lull, radio off | Held tune |
| F1.40 | Donnie | W quiet non-late lull, same radio piece | Hum held behind 15 |
| F1.41 | Donnie | A shown own loss at push wait | Draft groan |
| F1.42 | Donnie | A fresh physical hit on Donnie and matching startledAt | Draft gasp; no duplicate impact or catch line |
| F1.43 | Donnie | W his bet raised or player folds a free check | Draft pff |
| F1.44 | Donnie | B drum the rail | Excluded; six existing table.fingertap marks |
| F1.46 | Donnie | W late quiet lull | Draft suppressed yawn |

Lulls start one act span before filler, at most once per hand, and break on activity, loss of the gap or incompatible music. The old “constructed only” caveat is superseded by the waiting-player records cited in src/sound/UNBUILT.md:13–23. That correction also distinguishes the physical ball from the shop event alone. Preserve src/sound/system.ts:714–717,795–804 and tests/sound.f1foley.test.ts, tests/B16330/rail.test.ts, tests/shop.ballplayed.test.ts. The six taps are not a voice gap requiring a duplicate, nor are the draws recordings of breath.

## What is already wired

The queue's missing-trigger count predates [B16401](https://github.com/BrandonChurch93/VR-Poker/blob/c74bf06843d8701ad8e1fe042be7245480186111/tests/B16401/followup.md) and [B16409](https://github.com/BrandonChurch93/VR-Poker/blob/90b970d3e616ce14bc0753b7c70bb500e6fbdd94/tests/B16409/receipt.md). Do not add a parallel hisRow scheduler.

- src/faces/gesture-cue.ts:9–32 reads nine W, six A and five B clocks after excluding 17 and 44. The real join is src/sound/index.ts:203–229,280–288,340 and src/sound/wordless.ts:13–87. Only a continuous seated live draw, exact fresh onset, valid mouth and already decoded clip qualify. Final raw-step hit 42 uses tick−1. No late recovery. Speech, siren, hide or loss of the gesture can cancel; active or waiting voices take priority. A grouped draw can miss an earlier onset by design.
- src/sound/gesture-approval.ts:16–33 has an empty production register. The metadata gate requires a unique matching ID, owner, role, single measured nonloop line, no words, passed timing and immutable voice/ID.64hex stem. Roles: 12/13 breath-only, 28 toothpick, others wordless. This does not authorize the historical effect proposals, especially 30, or verify bytes. src/sound/loader.ts:714,1200–1214,1298–1299 offers only slack predecode of already fetched, accepted clips. No production prospects today.
- tests/B16401/wordless.test.ts:79–110,157–184,192–266 checks metadata-only snapshots, one initial fake panner, pause and injected grouped 42/43. tests/B16409/slack.test.ts:66–121 covers synthetic cache capacity, eviction and rejection. Neither proves actual browser onset or availability. The stock tests/sound.unbuilt.test.ts:29–85 explicitly locks the absence, face inventory and paid ledger.

## Real gaps, not new authorizations

1. A future private play has key gesture:Man, source Man.mouth and a finite copy of headDrawn.mouth. The HRTF panner initially uses row.at (src/sound/player.ts:1008–1024). It cannot follow the next mouth: movingSource at :53 only follows things/hands, and lineMouth at :69–78,1790–1795 uses src/sound/line-mouth.ts:12–19 which admits line:Man only. Narrow no-media follow-up: exercise a second moved mouth and missing mouth on the existing private metadata harness, then if authorized follow only an attached private source with matching owner. Do not widen ordinary speech recognition or alter logging. This cannot change today's empty production route.
2. Keep the silent visual file. src/faces/acts.ts:205–208 accepts only silent performances, required by gesture-cue.ts. Rebaking it as non-silent per the older proposal would remove the trigger; tools/pack-assets.mjs:171–218 would also move it out of the early face pack. An accepted gesture would still be an upper-face act, not phoneme synchronization. Confirm intended duration and onset against the actual act before any future review.
3. Stock pipeline/sound/lib/ship.mjs:1037–1071,1192–1201 uses mutable ID stems, not sufficient for acceptance. The separate [B16410 compiler](https://github.com/BrandonChurch93/VR-Poker/blob/e8fbc137ff949f8d310dad0e533eaa3c2ce0d86d/pipeline/sound/gesture-pack/README.md), [B16412 offline stage](https://github.com/BrandonChurch93/VR-Poker/blob/57a5fc22ee82e82fdbbb920aeb8b754343ed6953/pipeline/sound/gesture-pack/STAGING.md) and [B16459 intake](https://github.com/BrandonChurch93/VR-Poker/blob/f2e9be9e1eea5f5c667a411c1231ca0982cbb261/tests/B16459/README.md) are not in this tree. The stage's baseline hash matches the current source manifest, but none publishes, approves or replaces a take. No duplicate tooling needed.
4. src/sound/player.ts:1797–1810 deliberately keeps these offers outside world.sound.events. src/sound/index.ts:237–239 excludes capture; src/sound/testing/offline.ts:339–347 replays only the recorded log with no gesture reader. Capture cannot inherit private audio. Any future parity decision needs separate deterministic timing evidence, not injected game events. Browser cold-load, decoder, movement, cancellation and listening proof for these 20 remain unavailable.

## B16794 · Prior exact-ID review

[B15712 review](https://github.com/BrandonChurch93/VR-Poker/blob/b7944dd1cdaecfbd35478efbc610e92194a1bf52/out/B15712/REVIEW.md#L27-L36) still applies: git comparison found no changes to audio/LEDGER.csv, audio/voice/cuts, script/lines.json or pipeline/sound/rest/out-on-the-leads-word.json. No eligible approved paid take among the 20. Nineteen have no charged exact-ID take; F1.15 alone cost 16 across two failed attempts (two and zero notes, audio/trials/b4285/README.md). No third. Outside those 20, F1.17 has four attempts costing 42, three stop-start failures and a fourth explicitly excluded despite a cut. No substitution. The closed ledger and exact-ID assertions are in tests/sound.unbuilt.test.ts:73–85.

## B16795 · Static package-path cross-check

cece056a0cf90915b5db718778a6035ee3182cf6 and c90997f5 have identical public/audio tree 52c2ca7e1468807d1468c8da4fbdc947368fc2a3 and tools/pack-assets.mjs blob 7785933d06821ccc2b27fb65656dfbd91a5e6ff8. The runtime is not identical. Compare the compact manifest with compact evidence, not the larger source JSON.

One in-memory comparison of saved metadata only; the archives themselves were not fetched, opened, rehashed or decoded. The comparison used previously recorded sizes and digests (estimate 20 s, limit 40 s, exit 0, over 6 GiB free). Expanded the repository [B16441 slices.tsv.gz](https://github.com/BrandonChurch93/VR-Poker/blob/5fca0d84fd4ade59effe1cf60bab29893f558540/tests/B16441/slices.tsv.gz) in memory, SHA-256 060102b1c18f08448af0d42e0da037a02f6994a7a44274356c5faa0b3600446d. Enumerated audio/set-directory/piece.file.extension and the configured probe for each set, checked current Git paths and URL/item/zero-based piece against the saved rows, then bounded each offset plus positive length by its numbered archive size.

- 772 items, 945 pieces and a probe per codec. 1,892 expected distinct paths, 1,892 distinct recorded audio URLs, 1,892 current audio filenames, no unmatched rows or range failures. 1,270 voice timing sidecars are not extra recordings.
- All 24 filename/byte-count/SHA-256 triples from [B16441 archives.json](https://github.com/BrandonChurch93/VR-Poker/blob/5fca0d84fd4ade59effe1cf60bab29893f558540/tests/B16441/archives.json) for both manifests, packs/audio-index.1ed9ac90.json and 21 audio archives (93,489,495 bytes) matched both B16421 [pristine](https://github.com/BrandonChurch93/VR-Poker/blob/c0d1805c2a5e42336f6f0f6b17585c4eeb162f94/tests/B16421/pristine.tsv) and [stage](https://github.com/BrandonChurch93/VR-Poker/blob/c0d1805c2a5e42336f6f0f6b17585c4eeb162f94/tests/B16421/site.tsv). The stage also retains an older compatibility index, not the active one.

This establishes static coverage for the cece056a-equivalent package only. It does not establish which bytes a host currently serves, HTTP responses, cache state, native fallback selection, all gameplay triggers, hearing quality or suitability. The historical decode report is not a new run.
