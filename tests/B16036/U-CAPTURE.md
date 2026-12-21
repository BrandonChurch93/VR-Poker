# B16036 — U direct audio projections, final start 3 of 3

This is a separately authorized U capture after the R validation was closed at start 2. The earlier README and controls describe that earlier decision and are intentionally unchanged. No further starts.

- Tested U ba78d060fb91e3c572c35cbac211088c4c00a130, tree d691ff40f42997b7ea0a4a73f28d36c6c28e7aac, sole parent T 65f61fb564e9ef5ac2f9708626cf687d43efdffd. No product, script, tool or stock test changes.
- Fixture pinned in evidence commit 9f45251716b2add22cefbd09354f5eb70dc09367. Only tests/B16036/direct-u.test.ts (blob dab0cf137bf60581a34cbb224f53c3522b9a09f1) staged on clean detached U at launch. It reuses the two live input paths from fixture fb7341c01704f54fc0ec325fd4ce761ad1c9eebf. The evidence branch is not the tested build.
- Setup PGID 24988, 25/50 s, elapsed 1.706 s. External copies 15/15 by SHA-256; references tree, package, lock and sound manifest unchanged from R. Setup and capture each checked 17 GiB free. Capture PGID 25799, estimate 55 s, TERM after 108 s, KILL after 2 s, elapsed 18.622 s. Exit 0, two tests passed, no retries. See direct-u.log (terminal colors and trailing whitespace removed).

    node_modules/.bin/vitest run tests/B16036/direct-u.test.ts --no-file-parallelism --maxWorkers=1 --retry=0 --reporter=verbose

## What was recorded

Two independent mode:live simulations from tick 0 with byHands true, autoplay false, scripted wrist and finger controls, no device or playback. readTheList before both legs: 635/657 voice lengths from the manifest. Neither the earlier direct shop controls nor any synthetic audio row is included. Clock 60 Hz. A tick T contact appears in state T+1.

- Later night seed 1060: purchased roll bought.1 struck rail at tick 1233, speed 1.50 m/s. Both coin events use the struck point, not the held roll center. Sal's A1.11 was speaking from tick 1191 to 1329. 1594 simulation ticks, 1595 listener samples, 52 sound events, 360 ticks after contact read.
- First night seed 2: physical ante, open right hand against Vince's face at tick 4815, blockedBy speed 7.9110994 m/s. The sound uses the accepted wrist, not a measured skin vertex. No line speaking at that instant. 5398 ticks, 5399 listener samples, 144 sound events, 582 ticks after contact read. Voice end 5366 plus 32 ticks retained.

## Sealed handoff

Each output is labelled as an audio-only projection for the stock mixer, not a WorldTake or a scene. Legacy vr-poker-take v1 container, clock, original absolute SoundEvent rows (including null positions), event counts, head p,q track of width 7 at states 0 through ticks, timing and input digests, actual contact and overlap telemetry. Empty legacy HandMove and smoke arrays mean no such legacy commands. No truncation of the input prelude, substitutions, retiming, hand-authored sound events, forced stops or extra listener motion. No claim of playback, audibility or mix quality.

The designated mixer engineer confirmed byte sizes, SHA-256s, tracks, event counts and contact positions at destination. Runtime JSON files stay under out/work and are not committed.

| File | Bytes | SHA-256 |
|---|---:|---|
| B16036-U-rail.json | 43099 | a09c157c14d7641a181afe09b2c91ea8a682dd9a311872836599b77ab88d9936 |
| B16036-U-slap.json | 229112 | f0889a61e4325ad3ba3431625aa32f0a5a6a0f46d2d2c3b43335e93083c30d2f |
