# Sal’s ante: a down marker is not felt contact

Evidence only, red. On e5d02889d07fc7ae0066fb58d4330317eacdce5d (tree 0e11955860393adf56ea3a28351d76d7e14fc3a9) stepAnteRap emits from seat:Sal [0, .74, −.40] m, not a measured hand. Moving it to the drawn right hand would put a felt knock in midair. Projecting that hand onto the felt would manufacture a contact. All tested first downs are also blends, hence ineligible. No product changes.

The body record 88ce995e0c46 calls steps 4/7/10/13 up/down/up/down. At the played row, drawAt reports sal.action.call-the-ante.2 step 7 PLAYS, shoulder yaw zero, weight .909824 over idle-at-the-table.1 step 0 HOLD (cut control: lean-back.2 step 11 PLAYS). The sound log contains exactly one Sal table.knock per tested .2, including the cut, and none for hands 1 and 3. No row on step 13.

## Played row

Millimetres. R/L are the lowest sampled skin vertices over the felt disk above its plane, not wrist origins. Gap is Euclidean distance from the cue to that R vertex, not minimum distance to the whole mesh.

| Hand / tick | Rough R | Rough L | Rough gap | Film R | Film L | Film gap |
|---|---:|---:|---:|---:|---:|---:|
| 2 / 88 |111.977|74.698|133.515|111.298|76.279|131.423|
| 5 / 108 |111.045|73.765|132.734|110.365|75.346|130.634|
| 8 / 128 |114.908|77.629|135.983|114.229|79.210|133.914|
| 2 / 88 after lean back |111.363|78.642|136.815|110.854|71.149|135.042|

At tick 88 uncut, rough R ring_2_R is at [−.072519,.851977,−.394675] m and film at [−.069803,.851298,−.396501]. The lower left vertices outside the disk do not indicate contact either: even without the disk filter the lowest L on the three uncut rows is 23.747–27.611 mm above the plane. For hand 2, R at steps 4/6/7/8/10/13 on film is 131.290/102.416/111.298/117.450/114.263/122.584 mm up. The second down has no blend but remains airborne on both tiers.

## Scope and record

Focused engine slices only. Game replaced with one ante_called at start minus two ticks, autonomous Sal business deferred; optional lean-back inbox at tick 8. The puppet supplies variant, history and cut. No play override. joinFromDisk and seatSal, drawAt on cloned worlds, matrix update, dominant hand/finger bone selection, THREE getVertexPosition with full weights, then mesh world transform. Disk radius .517 m, plane .74 m. Direct, reverse seek and forward from start−1 agree on both unrestricted lowest vertex positions at the cue (0 mm delta). This samples vertices, not clipped triangles or pixel visibility. No claim across other pile layouts, entire nights, playback audio, headset or rendered frames. The existing B9192 sound test covers timing and salante.tool.ts aggregates rough wrist and clearance over a night; neither was executed.

- Setup 90/180 s, 12,610,359,296 bytes free, 15 checked copies, 1.706 s exit 0. See 16367-prep.log for pins and asset hashes.
- Red 90/180 s, 12,611,145,728 bytes free, 10.513 s exit 1. Node 20.20.2, Vitest 4.1.12. Command under timeout -k 5s 180s: `node_modules/.bin/vitest run tests/B16367/rap.test.ts --maxWorkers=1 --no-file-parallelism`. Twelve failed soft assertions: two 5 mm bounds (right clearance, cue-to-right gap) × three uncut cases × two tiers. Original driver archived unchanged as rap.test.ts.txt outside discovery. No third start or typecheck: no driver failure or eligible fix.

SHA-256:

    d5ee232095e09aa8332ce5cfd716bee51a88546ea770354cd7d26bec65722a8e  16367-prep.log
    5c214d73199677cc87b6cc3ba802ba93db76afe5f632eac8a8fd93eb2a2a85b0  16367-red.log
    7cd82c44ce7ecdb5e00d951a96be789911e72ab9831fff21a9250869433db7cc  rap.test.ts.txt
