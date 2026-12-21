# B16755 — Cold desktop Call observation stopped before Call

Inconclusive. This visit did not reach the first player betting prompt within the observer's 360,000 ms wait. It did not issue the Call key, attach the planned logpoints or reach any of the four picture triggers. There are no frame hashes, no observed Call voice samples, no measured caption or mouth onset, and no basis for a missing-line or sync ruling. HTTP 200 does not establish decode or playback.

## Recorded visit

Clean 3621e09e0629250c6bf2147fc239e8b9a985725f, tree d4ed67c608e363686626dd885d42b41a678a3171, public tree 36126f62b77ddde4c0d78d257e7be4cc1716c721, all 3,897 public paths present. The observer and output were external until after exit. Node 20.20.2, local Vite, fresh headless Chromium 159.0.8154.6, repository tools/lib/browser.mjs software renderer with frameLimit true, 1280 × 720, muted. Normal live clock, no frame stepping, forced line, file substitution, interception, autoplay or source change. URL query was ?seed=1&preset=night.later, a supported later-night start, not the default opening visit. This seed was selected for the paid turn in tests/hands.qa4.test.ts, not an assertion that this browser reached it.

- [Native log](native.log) lines 38–41: HTTP 200 for the B1.07 and B1.09 face JSON and Opus voice requests. No audio output was recorded.
- Lines 50–51: after Sit down, the first ante prompt was observed at page performance time 257984.9 ms, tick 382. A was accepted: at 258007.2 ms, tick 383, Sal was to shuffle and the pot had grown from three to four stacks. The last emitted page note reads Hand 1, deal, pot $40, you $190, Sal: open round. It is not a terminal game-state snapshot.
- Lines 60–69: [observer](visit.mjs) lines 61 and 71, wait for You:turn exceeded 360000 ms, exit 1. No second browser launch. The intended native source-buffer read would have measured pre-mix PCM rather than acoustic output; it was never executed.

## Start accounting, 2026-12-21 MT

All three slots used. The initial metadata size inquiry triggered partial-clone lazy retrieval; two concurrent listings stopped without checkout, conservatively charged as one setup phase. No browser or gameplay there. The branch setup at 09:44:39 (150 s estimate / 300 s cutoff, 14,068,449,280 bytes free, 1.5 GiB growth) switched to the exact pin but Git rejected the redundant --no-cone option on sparse-checkout add, exit 129. No runtime there.

The final combined start ran 09:45:28–09:55:53 (625 s, estimate 600 s / cutoff 1200 s, 13,168,054,272 bytes free, 1.5 GiB growth). Before the browser, 13,041,274,880 bytes free. Both measured gates reserved 5 GiB beyond projected growth. The existing non-cone checkout used git sparse-checkout add --skip-checks /public/audio/ and the existing dependencies. VRPOKER_REFERENCE_COPY pointed to the separately verified out/b16705 copies of tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 with 14 configured keys and all 15 manifest checks. Command from checkout root: node ../out/B16755/visit.mjs. No retries remain.

- native.log SHA-256 572c2c0ae9e1cda0620134ddb0e84a7f3b49c97025bad75c60c4d7d3d2588da4
- visit.mjs SHA-256 ed107f375636b3829d4112f28de6105e4a65feee3969ed982dc62dfaacb9fc94
