# B16417 · A thrown ten stays visible in Vince’s hand

MEASURED: Both shipped tiers omitted stack.You.14 for 89 held ticks, then drew it on all 30 ticks from flight to rest. With the renderer fix both tiers draw the same instance ID exactly once on all 119 ticks. All 14 exclusion cases per tier still produce zero visible rows for the tested ID.

## Evidence and limits

[Unchanged fixture](catch-draw.test.ts) · [before](red.log) · [after](green.log). Each run makes a single scripted left-hand take and toss in night.later seed 16417 with autoplay off. The engine supplies the actual hit, payment, catch, path and sound. Both tiers read the same saved worlds without rerunning the throw between tiers.

Grip at step 67; release and hit 152; one $10 payment at 153, You −$10, Vince +$10, pot unchanged. One non-looping catch.palm at step 154, at (−0.499, 0.94, 0), source stack. Last held step 242, first flight step 243, asleep in Vince’s pile at 272. A saved world numbered N shows the result of step N−1.

| World ticks | Rough before → after | Film before → after |
| --- | --- | --- |
| 155–243, catch through last hold | 0/89 → 89/89 | 0/89 → 89/89 |
| 244–273, flight through rest | 30/30 → 30/30 | 30/30 → 30/30 |
| Seek 243, 273, 155, 244, 243, 155 | 010100 → 111111 | 010100 → 111111 |

Each digit in held and flightToRest is the visible instance count for one successive world, starting at firstWorld and launch + 2 respectively. Seek runs first, starting with a cold draw of the last held world. The test compares all 16 entries of both the native Three.js matrix and the renderer’s place row against the matrix composed from the actual position and quaternion. Maximum absolute error after the change: 2.838921953074447e−8, below 1e−6. The fixture checks actual scene instance data from the GLBs with image decoding stubbed, not rendered pixels, occlusion, headset display or human listening.

Top-up cash at the same palm stays hidden. Copies of the catch world separately test expired or future timing, mismatched release, infinite release, NaN start, wrong owner, displaced palm or path origin, a hand or player grip, pot spot, inactive path and competing move stamp. None changes the original throw. The draw change leaves ordinary hand moves, Sal overrides, floor lifts, flight and the existing pose, lighting and shadow pipeline in charge. No simulation, money or sound changes.

## Provenance · 21 December 2026, America/Boise

Base [52cfee69ec9ae9fd7a29951c972dccd6995f1fd0](https://github.com/BrandonChurch93/VR-Poker/commit/52cfee69ec9ae9fd7a29951c972dccd6995f1fd0), tree b07681f74ff3212266ee8bc0087b20fbc99241ff. The only production change is [draw.ts](../../src/scenes/table/draw.ts), blob ea2833292eefc55d526cd5cc048a071ea202f63b → d0e11cd4d06e646ad7ba4cb95dc212a1f73b8f04. Test blob f6e1b89f66edb4fd829be375531196a4177938d3 in both runs. The exact Vitest invocation from the root was `node_modules/.bin/vitest run tests/B16417/catch-draw.test.ts --no-file-parallelism`. Raw logs include the outer timeout, timestamp, available bytes and status.

1. [Setup](setup.log), estimate 2 min, cutoff 4. Branch and external-copy verification 06:23:32–33 exit 0. A separate trailing config lookup reported `cat: vitest.config.ts: No such file or directory` (status 1); the repo config is vite.config.ts.
2. Before, estimate 4 min, cutoff 8. 06:24:03–15, exit 1, 2/2 failed: “AssertionError: ticks without exactly one stack: expected 89 to be +0 // Object.is equality”.
3. After, estimate 5 min, cutoff 10. 06:24:31–43, exit 0, 2/2 passed. No further runs.

SHA-256 of red.log: c88ce51bb110ce6eba6c70637d69617d3eae8e2c0b141fe2a99daa112115ea5d. SHA-256 of green.log: 29426722c41b9a797e4235f6cea359e6e600ae6fdded7da5d65811bbb9edd1a2.
