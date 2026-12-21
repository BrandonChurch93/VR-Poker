# B16775 — let a late word finish before the reply

The B16772 case changed from a **237 ms conflict** at the marked boundary to a **13 ms gap** on the player's scheduling clock. A deliberately late Sal starts at 0.8 s, finishing “we?” at 2.429 s. Vince's file starts at 2.30 rather than 2.05 s and his “You” begins at 2.442 s. Both sources start at offset zero, unchanged rate, no stop. This is a source scheduling result, not a native post-guard or human listening verdict.

Only src/sound/player.ts changes production behavior. An eligible predecessor must have actually waited for its file and started behind the night. The player's active, uncut spoken turns must belong to adjacent entries of the same sequence and set-off, on different canonical speaker keys. A scripted interruption, an already overlapping turn, a seek, a held same-key tail alone, an unavailable mark or no actual word intersection does not qualify. When necessary, the player schedules the next file on the audio clock just late enough to clear the previous final mark, rounding only that remaining wait up to whole ticks. A delayed decoder or a clock that has already spent the gap needs correspondingly less or no wait. The player retains the adjusted natural end and lag. An unsounded scheduled reply can be cancelled by stop, replacement, silent replacement or leaving. The game, captions, mouths, scripts, assets and previous tests are unchanged.

## Measurements

Exact base 0af3f6419aff512098280419ce3f97e7a6f5c64b, tree 2777f921b242bfb9a8565c1b3566824dddb2e587. Red commit e9156d84185ad339d3e5ab083875b435061038c7; tested production commit ccdc19f54e587b7a2fb6023abdfdbe73ba156cdf, player blob 4b6a7c314f1d0d11c0a73087ac3c1e4dc73fc045. Both test runs used the same witness blob 3edc56b887218725790cb8b928f83c449a08586c.

- [Red](red.log): 6 failures and 17 passes. The positive and short target-delay cases collide, and all four cancellations arrive after an already started source.
- [Post-change](green.log): 23 focused passes and 49 unchanged neighboring passes. FakeAudio with actual shipped word marks, not a new browser render. The independent full tsc invocation in this same start reported one error in the new witness, reply.test.ts:56 TS2322 (optional literal true versus boolean), none in production. No fourth start.
- After that failure, 5f5420cd2bde2373cac739e8b54aeb3c66157b86 changed only the new stop fixture's line 56 to pass true or undefined, not true or false. New test blob 5c3f46e406d8717154faa5e947d510316555fbfb. addSound already omits atWord unless truthy; the event bytes do not change. No typecheck or rerun of the corrected tree by this worker. Verification of the corrected pin is separate.
- Stock neighbors: talk.heldcut, heldcut-controls, heldword-stall, heldword-suspend, wordcut-late, heldolder, heldunheard and wordrest. No previously exhausted night, seed or negative-control run.

Starts on Dec 21 2026 MST. No paid calls or renders.

1. 10:09:01–02 setup, estimate 120 s / cap 240 s, 17041604608 free bytes, growth allowance 0.75 GiB. Detached approved 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, manifest and 15/15 hash checks, config 14. VRPOKER_REFERENCE_COPY pointed outside this tree into out/B16775/check.
2. 10:09:59–10:10:04 red focused Vitest, 90/180 s, 16971116544 free bytes, allowance 0.5 GiB.
3. 10:10:39–10:13:50 post-change Vitest plus tsc --noEmit, 180/360 s, 16971034624 free bytes, allowance 1 GiB. Elapsed 191 s, over estimate but under cutoff. Both Vitest invocations used --maxWorkers=1 --no-file-parallelism --reporter=verbose.

Logs are raw, including original terminal escapes and final blank line in red.log. SHA-256: red.log a8f32aaf69c5434911d46e23c9b02b80e96a9bd41e234e83a41f35b0ebdcc24a; green.log b39c96c6cc0332e41b76ecc4355c8c8f08eacd47396a07b0f4015c8c056cbc20.
