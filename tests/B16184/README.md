# B16184 — AG music and ledger checks

The three selected files passed across two runs on clean detached [AG](https://github.com/BrandonChurch93/VR-Poker/commit/05715a6692cdd1bdd87539dad0bbc3156bfc9887), tree `50ffd7563bc808ea76a05ad76a4a5c136582f5a8`, sole parent `fffec78379fea5477cce471036f6b5d3d8c29512`. This is not a single green three-file run or a full suite. The ledger adds up but the total is **407 credits over the explicitly authorized amount**. Nothing was bought, generated or published.

## Three starts

| Dec 21, 2026 MT | Group | Free bytes before | Estimate / SIGKILL (s) | Wall seconds | Exit |
|---|---|---:|---:|---:|---:|
| 03:26:54 | [Preparation](prep.log) | 16,344,207,360 | 180 / 360 | 33.259 | 0 |
| 03:27:36 | [Three files](units.log) | 14,434,160,640 | 210 / 420 | 6.712 | 1 |
| 03:28:13 | [Five sparse inputs and two affected files](units3.log) | 14,415,298,560 | 210 / 420 | 9.016 | 0 |

Each group had a 5 GiB minimum disk check. Before npm ci the machine had 14,802,857,984 bytes free, and immediately before the final Vitest payload it had 14,415,097,856. The preparation log lists the exact sparse patterns, package pins and input digests. All 3,651 tracked audio paths, 3,163 public/audio paths and 1,136 pipeline/sound paths were materialized. A separate out/ copy from Git tree ID `4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798` passed all 15 manifest checks and the stock verifier via VRPOKER_REFERENCE_COPY. No original checkout.

```sh
node_modules/.bin/vitest run --project unit --maxWorkers=1 tests/sound.music.test.ts tests/sound.ledger.test.ts tests/sound.ledgercheck.test.ts
```

Start 2: 10 ledger unit checks passed. Music failed collection before running tests: src/faces/rest.ts imported a missing pipeline/blender/sal/sal.json. The ledger integration assertion at tests/sound.ledgercheck.test.ts:16 received empty stdout, not the expected success message. The child stderr was not reported. The initial sparse preparation missed the face and body data imported through the game code.

```sh
git sparse-checkout add /pipeline/blender/{donnie,sal,vince}/body.json /pipeline/blender/sal/sal.json /pipeline/heads/vince/presets.json
node_modules/.bin/vitest run --project unit --maxWorkers=1 tests/sound.music.test.ts tests/sound.ledgercheck.test.ts
```

Start 3: the five JSONs matched their Git blob IDs. Both unchanged test files passed, music 18/18 and ledger integration 1/1. The ledger unit file was not rerun. No other launch. The shipping suite was excluded because tests/sound.ship.test.ts writes synthetic WAVs and invokes an encoder. No tests, scripts or pins changed.

## What the ledger proves

The [integration assertions](../sound.ledgercheck.test.ts#L11-L20) require the stock local check to exit successfully, print no fault and acknowledge 842 rows, 25,407 of 25,000 credits and 407 over. The [checker](../../pipeline/sound/sound.mjs#L264-L289) validates against the historical 26,400 ceiling, not the authorization; see [the recorded policy](../../config/showcase.json#L305-L310). A passing arithmetic and file coverage check does not mean spending stayed within budget.

## Release music inventory

The [inventory](music-inventory.log) records SHA-256 of five sources and ten shipped files, disk sizes, manifest data and credit text. The five source hashes match the config and manifest. Each encoded file matches its manifest byte count and 16-character hash prefix. Both sets carry five entries, with stored readBack.pass true; these were not fresh decodes or listening tests.

| Track | Use | Opus/Ogg bytes | MP3 bytes |
|---|---|---:|---:|
| Last Kiss Goodnight | Radio | 3,286,133 | 4,469,780 |
| In Your Arms | Radio | 2,977,277 | 4,051,604 |
| Apero Hour | Radio | 4,618,758 | 6,794,516 |
| Nile's Blues | Radio | 2,570,283 | 3,684,692 |
| Two Finger Johnny | Donnie's tape | 4,518,417 | 4,610,900 |
| Total | Five pieces | 17,970,868 | 23,611,492 |

All five credit lines match in [ASSETS.md](../../ASSETS.md#L23-L29), [CREDITS.md](../../CREDITS.md#L5-L13) and the manifest: the quoted title followed by Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0. https://creativecommons.org/licenses/by/4.0/ . The [page copy](../../src/copy.ts#L9) generates the same lines from the config and [includes them in Credits](../../src/copy.ts#L99-L111). No browser, deployed-site, full-mix or playback claim.
