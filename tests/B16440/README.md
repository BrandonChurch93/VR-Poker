# B16440 · Interrupted sip: return corrected, forward starts still red

Base 72260aa3c8b92227dbc9514806fcb7747ade8ad6 → isolated repair 20f564088bf70a6173556fbc6e8909d65d259f43 → early evidence 9da2e8c423245f37e2761b0d66fe98fb90a76b19. Only production change: src/scenes/sal/built/sip.ts (+13/−1, blob 31602a648d68dedc56628d5d4a5cf725d6b8987b). No stock edits. No shader, browser, full-night, render or hardware run. The stock start test remains red.

## Cut back to idle

On rough at tick 2104, a swivel cleared the glass without moving the hold, but left the local wrist outside its YXZ limits (quaternion approximately −.418, −.498, −.222, .726). The next wrist guard changed the hold from (117.8,831.3,−417.9) to (122.2,795.6,−483.2) mm. The fix only rejects that class of swivel during a wide mixed return to idle, falling through to the normal translation stage from restored bones. No history, smoothing, motion retiming or change to the guard.

For deal the draw 0 → idle 1 step → sip 1 cut at 3, left hold step 2 rough 73.244 → 25.453 mm against 0.510 plain. Film 26.207 → 26.207 mm. The [regression](cut.test.ts) includes fresh seek and backwards order. Left forearm/hand skin samples (595 rough, 1060 film) measured no penetration of the standing glass. Both tiers passed. All six stock idle-sipcut assertions passed (0/4620 over), as did B16433, B1197 and sip-glass. The independent [original joined failure](https://github.com/BrandonChurch93/VR-Poker/tree/3f964e13a6030892a6451a513c642c142a05ee35/tests/B16439) was uninstrumented.

## Forward start, separate failure

Stock idle-start rows 1/2: 3/2200 starts had four excessive left wrist steps. In the narrow forward probe, rough/film left wrist millimetres for sip 0 after:

- deal the draw 0, idle 1: step 5 96.305/96.612, step 6 76.804/76.310.
- dealer draws 0, idle 1: step 6 75.234/78.427.
- dealer draws 0, idle 2: step 6 76.114/76.222.

The forward trace did **not** show the elbow-only mechanism. Rough step 5 in the first case already translates 45.025 mm before the guard adds a 21.186 mm displacement. The latter two step 6 clearances translate 29.586 and 23.234 mm, with zero further wrist displacement by the guard. The conditional second repair was not made. No claim about when the forward failure first appeared. The forward [probe source](start.test.ts.txt) is preserved as text, not an additional suite; the unmodified failing stock tests remain in place.

## Three starts, Dec 21 2026 MST

5 GiB floor plus 2 GiB projection per start. All exits 1, no time overrun, no retries. Manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15/15 detached checks, lock 311fe9aedbe1735f976057892739a223459a5644 and FORMAT 32db6a0b515180eb46200ead3eaf40f857f2bd29. Below are raw SHA-256 values before gzip.

1. History and [cut trace](trace.log.gz) 06:49:33–50:06, 5/10 min, 16303390720 then 16303456256 B at 06:49:59. Temporary [trace diff](trace.patch.gz), cut.test.ts before the extra skin check, rough failed, film passed. cded423809ecb31d24e0fd9159e7be1f2caf8dbf5dc3a4c81ff4ad5e6db80524.
2. [Candidate check](check.log.gz) 06:50:50–52:15, 7/14 min. 16301965312 B at 06:50:50 before npm run typecheck (passed) and 06:50:59 before pose suite. 24 passed, 2 failed idle-start row 2, 2 full-night rows excluded by scope. Shader gate not reached. 93117b7edd682a35016bba4a914d2f7c93705e3204208533e3b94b59a5ba5eb3.
3. [Forward trace](start-trace.log.gz) 06:52:50–57, 4/8 min, 16308727808 B. [Temporary trace diff](start-trace.patch.gz) on early evidence parent, both tiers failed. Probe source SHA-256 3f72865ad0e55ea92bea1fafc5759522b71f6c2dc27788f9f86c1c766326dba6. Stopped at diagnostic gate. Log f6152f7cb4d21d444b594d4318830ea514a184d7f99feac37d27c82fd2044fb9.

Vitest command: `node_modules/.bin/vitest run <selection> --reporter=verbose`. First and last selected only tests/B16440/cut.test.ts and tests/B16440/start.test.ts respectively. Middle selection:

`tests/B16440/cut.test.ts tests/scene.sal.idle-sipcut.test.ts tests/scene.sal.idle-start.test.ts tests/scene.sal.b1197-cut-sip.test.ts tests/scene.sal.sip-glass.test.ts tests/B16433/guard.test.ts -t "^(?!.*B2798 .1., B2824: the nights)"`
