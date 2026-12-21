# B16026 • Banded stack grip on R

One unmodified [hands.flat-core](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/tests/hands.flat-core.test.ts#L223-L262) unit invocation on clean [R](https://github.com/BrandonChurch93/VR-Poker/commit/3aac0ae8f17139aab6d6deba5c8840052cbc8451), tree d3a34ff4f60c0de48e1e2493ddf4e00e2af204e2. Fixture blob 77d22b74739440d5bf9404e5128399d2390a035c. External archive of R:references verified 15/15 before checkout. Existing dependencies retained with identical package and lock blobs to H. Free bytes 5,869,629,440 before prep, 5,546,049,536 before test.

Dec 21 2026 02:06:14–02:06:25 MT. One worker, retry zero, estimate 20s / limit 40s, Linux subreaper with separate group kill set at 39s. Exit 0 after 11.411s, all children reaped. Both cases passed. Clean afterward. Command and full measurements in flat.log.

Seed 1987, night.later. Each hand separately takes stack.You.0, looks, waits and rests. Both skin measures agreed. Both cases classified 60/60 stacks with the banded grip and reported no skipped entries.

| Hand | Held / 600 | At hold | Deepest (4 mm limit) | Thumb (8 mm limit) | Blend ticks / limit | Least up |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Right | 557 | 551 | −0.01 mm | 0.14 mm | 6 / 7 | 0.993 |
| Left | 571 | 565 | 0.10 mm | 0.14 mm | 6 / 7 | 0.993 |

Supplemental held-tick check only. Not the full core-grip gate, a put-down or sleeper test, or evidence clearing the [stack.You.2 failure](https://github.com/BrandonChurch93/VR-Poker/tree/c62669fde88f35ac0e29c83dc768a196dbb23afa/tests/B15987).

SHA256:

    4cfe7ac5e13818295e8cb59de58ea19cc4c764aba0ca061335b224f94ac7bccc  prep.log
    69794ed2e6a4dae87a2d4bd3fb823b28d4d21b7f3cfa18f342376f8011d4f6f8  flat.log
    6f5e8f92e0d67ab836f3ba9eedf3db5dd32c3e5b6e615f1ac32c595cb1e55a04  flat.json
