# B14993 · Hand controls on join 14990

MEASURED Dec 20 2026 MT, 3e91f0f805d937ffd288424d32cac14f68062696, tree 9fa4df62941eb084433755978eb95ce93cc58d1e. TypeScript passed and 50/50 cases in 12 selected suites passed. This is focused input and return evidence, not a release gate.

## What ran

| Log | MT interval | Suites | Cases | Scope |
| --- | --- | ---: | ---: | --- |
| setup.log | 17:15:32–17:15:41 | — | — | npm run typecheck, tsc --noEmit, exit 0 |
| new.log | 17:15:52–17:16:30 | 2/2 | 6/6 | B14988 split input 2 and B14986 keep five 4; 35.34 s |
| original.log | 17:16:34–17:18:21 | 8/8 | 39/39 | Original hand controls, blob-identical to 802f114e207b3ee382032ad9355de4de2dd112cf; 104.13 s |
| adjacent.log | 17:18:23–17:18:40 | 2/2 | 5/5 | B14977 precontact 2 and reservation 3, unchanged from 0c48dd2d1b2108a16fdbf05d1928b8ed52af5d5b; 13.21 s |

The split test replaces a closed right-hand input without an absent frame in both directions while the left keeps four cards. It checks the single returns, the left replacement releases the fan, the player can reclaim five and trade only slot 1, and cash is unchanged. Original controls cover fan hold 17, lag recovery 5, pinch 2, turning 6, hot-plug and loss 4, session split 1, interrupted fifth card 1, returning fan handoff 3. These separate grip geometry from missing or replaced inputs.

Both tiers in keep-five: the injected requests at 2043 and 2074 applied at 2044 and 2076, each for 96 steps. The ten went airborne at 2122. Nearest fingertip-to-card distances were below 0.001 mm at 2137 and 2157 respectively. Five card poses stayed unchanged in the post-release checks. Peak right wrist step across the four traces was 46.28 mm rounded. This measures the closest approach to any of the five, not five separate contacts. B14977 checks the uninterrupted near throw with both tiers: first contact 2060, pickup 2062, zero missed contact samples through 2121, air 2122 and rest 2151. That does not establish uninterrupted cash contact during the injected requests.

## Reproducibility and limits

Fresh sparse worktree, empty git status before and after jobs. Exported approved tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 by object ID to external out/check93, checked 15/15 SHA-256 manifest entries, 14 distinct config matches and prepareReferences with VRPOKER_REFERENCE_COPY. Reused a copy of same-machine B14983 npm ci dependencies; verified identical package files and assets, including 28 GLB headers and blob IDs. Node 20.20.2. Logs were external until completion and show UTC Dec 21; color escapes stripped. Explicit filenames, one worker per run, serial jobs, no retries or test timeout edits. Sampled disk free roughly every second with a 5,600,000,000-byte stop threshold; minimum 16,659,505,152 bytes.

No other new paths selected. No browser, shader or physical device test. Prior reds remain open; this does not assess last-call ordering, other return scenarios or the full suite.
