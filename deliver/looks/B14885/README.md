# B14885 | Paid-glass join, independent check

The exact private candidate fb08a312a129f62582215b04d46df89723c2fa95 passed the original pending-turn glass test. The broader check had one timeout under concurrent load; that single test passed in isolation at its original limit. No production or test edit, no full-suite or live-site claim.

## What changed

The sole parent is 478354a5b860175f1e2cdcd91d4d7bb4d22059d6. The independently assembled index (parent plus shop and paid-glass-b14881 from 02c4f13a514960058089a25beaec80b9059605d0) matches the candidate tree be1eb8c547f088e14ba5b55b80b507572fba4526. Exactly engine, hears, laststep, system and temper under src/shop and pour.test.ts and source.test.ts in tests/paid-glass-b14881 changed. See expected.txt and candidate.txt for every blob.

History check: kit/13-SHOP.md §6, remote main 27af80417d6c9bef9e6599cce8eebe082e8df9ec kit/PROGRESS.md (B14844 unresolved glass, B14843 beer, Dec 20 3:56 continuous possession direction), and 95d7396087b785ef6a0d053c6df9baa97eba4a2d deliver/looks/B14844/README.md. B14844 was a test-only control, not a repair. Its preserved live test blob efa3ba99e5b56019d7e17bc5ee22b547d3aef185 matches B14884 byte for byte. No exhausted fix retried.

The physical splash stays a poured drink, not a thrown item. Shop validates one matching vessel, purchase and loose order. It associates the original object, hand and grab tick with the deferred reply. The queue checks continued ownership before waiting, and again before answering. The object identity check prevents a replacement from impersonating the original glass. This is a gameplay spill-proximity test, not a visual fluid simulation.

## Observations

The seven live cases and thirteen controlled cases all passed in shop.log. For bought.1 the spill started at tick 2474 and mouth flow ended at 2484. Vince took that glass at 2680 only under the uninterrupted grip, with 27.0833% remaining. A release at 2541, with or without a new grab at 2555, instead produced a dodge at 2680. The stock glass produced a dodge at 2674 despite a paid spare. The pending turn, step number and pot were unchanged. Whiskey continuous and retake diverged at 2654 as intended; the beer retake did not confer the original grip.

|Receipt|Outcome|
|---|---|
|shop.log|113/113 in 15 files, includes all 20 paid-glass cases, beer/whiskey, pours, replacement orders, deferred grip, temper and last step|
|opener.log|82/82 in 8 files, including original reserved opener controls; not a fix for the separate B14873 clear-carry reach|
|defense.log|82/82 in 12 files including both paid balls, tracking, real hands and defensive replies|
|by-hands.log|165/166; tests/shop.by-hands.test.ts:1856:18 night.first seed 2 autoplay 36,000 ticks timed out at 31,998 ms versus 30,000. No failed gameplay assertion reported.|
|by-hands-isolated.log|Only that test, after other jobs stopped: 19,082 ms pass, 165 skipped. Same 30,000 ms limit. The original file run remains red.|
|shaders.log|2/2 original rough 142 compiled / 71 linked; film 216 / 108. Zero shader, console shader and GL errors.|
|type.log / type-full.log|First pass missing two sparse pipeline imports (19 TS2307). After full tracked pipeline materialization the identical typecheck passed.|
|build.log / dist.stamp.json|build:play clean stamp, 128 files, 143.81 MB, largest 8.28 MB. Index SHA256 verified against stamp in final.txt.|
|host.log|Strict local host, 14/14 against the same out/work/play/site, no rebuild, no public or headset hardware check|
|determinism.log|hand.whole 6/6, two 6,840-tick takes SHA256 40d4d42d893daabc7d76e52cabee130e0546a05e8712ce1bdccbf512f40465bc|

## Reproduction notes

Use the verified approved copy only. The preparation receipt confirms 15 hashes, 14 keys and all 11,315 listed tracked inputs. The existing clean worktrees supplied hardlinked identical audio, public and additional pipeline files to stay above 5 GiB free; git tree IDs and the 11,730 pipeline-file check are in candidate.txt and pipeline.txt. Dependencies matched parent manifests. prepare.sh shows the original sparse setup; include the entire pipeline for typecheck. The evidence branch is separate from the candidate. Each command and time cap is in its log, with the isolated filter passed as one quoted argument: -t 'night.first, seed 2, 36,000 ticks'. See check.sh for the clean and disk guards. No local build outputs other than reports and stamp are included.
