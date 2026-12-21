# B16022 · R stock sound contracts — timed out

One start on [R](https://github.com/BrandonChurch93/VR-Poker/commit/3aac0ae8f17139aab6d6deba5c8840052cbc8451), tree d3a34ff4f60c0de48e1e2493ddf4e00e2af204e2. The [runner output](unit.txt) has no case or skip results. Do not count any pass, failure or confirmed skip. No retry, reduced run, new inventory or product changes.

[Preparation](prep.txt): one 2.024 s process group (estimate 60 s, limit 120 s). Existing sparse checkout switched to R, approved paths excluded, unchanged locked dependencies and four test blobs compared with 44668216910c6603a7dfc0226abbd5dedff0baba. External H archive copy verified 15/15. Clean before and after the test. Available 8,982,540,288 bytes before prep and 8,982,204,416 before the unit start, both above 5 GiB. [B15984 raw shop log](https://github.com/BrandonChurch93/VR-Poker/blob/34ad361f6f951584b6e90c914ef6bd88acd39a06/tests/B15984/phase6.log) lists buying, comeback, disposal, flow3d, gags and items, not bounces.

    export VRPOKER_REFERENCE_COPY="$PWD/out/work/B16013/approved" NO_COLOR=1 NODE_OPTIONS=--max-old-space-size=1536
    node_modules/.bin/vitest run --project unit tests/talk.pagewants.test.ts tests/page.seat-visibility.test.ts tests/shop.bounces.test.ts tests/sound.realhands.test.ts -t "the page's wants, one helper|seated desktop visibility|what the table says happened to the ball|a thrown thing that hits a man|through the game: the table drops the thing|a stake with no hand in it" --maxWorkers=1 --retry=0 --no-cache --reporter=verbose

Static filter scope: 4 page wants, 4 seat visibility, 6 shop bounces and 1 no-hand stake, 15 intended. The other 22 realhands cases including keys.offer were excluded by name, not observed skips.

Start 2026-12-21 09:06:17 UTC. Estimate 30 s, hard limit 60 s. Process group 9522 received SIGKILL at the cap. Wrapper recorded 60.018 s elapsed and timeout status 124, then the immediate process-group check still found the group and signalled it again, returning 125. Subsequent ps found no group members. Disk after 8,461,582,336 bytes.

The estimate missed setup work: the [five steps](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/tests/sound.realhands.test.ts#L532-L539) occur after [keys.hand](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/src/capture/presets.ts#L115) [advances to keys_staked](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/src/capture/worldtake.ts#L161-L165). This is a possible source of delay, not evidence identifying the active case at termination.
