# B14862 · private dart join

Receipt only. Base 802f114e207b3ee382032ad9355de4de2dd112cf. No opener, test substitutes, or edits to product. No private Git parents are on this proof branch.

With the two parent commits available privately, in a sparse checkout excluding the approved originals:

```sh
a=48ea4a95ad19caf1baacacb18dd1ef4c7dc4767b
b=ca26a6a200da538dc2f8beff0cdaea6021f91694
test "$(git merge-tree --write-tree "$a" "$b")" = da2de69cdf2eb560c7e28160082d4b583b0f6519
test "$(git hash-object -t commit -w commit.raw)" = 80e8edded8b3ae80a6eaef1cef437c3bfdd13a62
```

commit.raw is the exact commit-tree body with parents in that order. identity.log records HEAD, tree, src, tests and the incremental diff from B14848. delta.raw and numstat.log show the full diff from the clean base, with full object IDs in the former. git diff --check passed. External reference archive: MANIFEST verified, prepareReferences checked configuration before tests.

tree.log contains direct ls-tree output; its last line is SHA-256 of git diff --full-index --binary 802f114e2 HEAD. The two *.patch.log files are full-index text diffs from 802f114e2. Each was applied after git apply --check to fresh external git cat-file copies of the two base paths (path-limited archive stopped before use due to broad prefetch). The outputs matched the following Git blobs exactly (validated.log, in order):

- src/hands/sources/mouse.ts: 5fa2dacc817d10de9e6cd63c2caf433d1e655e64
- src/shop/hears.ts: 3ccae07fbc3f4f0ad753a65ba1243d0abde05737

Runner check.sh takes the expected tree, external B14862_OUT logs directory and VRPOKER_REFERENCE_COPY from the environment; positional arguments are a fresh log name, estimated seconds and the complete command. Disk floor 5 GiB; hard timeout twice the estimate.

## Joined dart measurements

Clean install and typecheck passed. Use the corrected check.sh here, not the first receipt version: a line-numbered copy failed to parse before installation, then a trailing number raised a wrapper error after the successful install. Neither installed packages a second time nor launched any test. Verified the corrected runner byte-for-byte against B14856 with only the output variable renamed.

darts.log: 26/26 in two files. Of these, 23 are hearing-unit tests with constructed events. Three are simulated controller inputs through the house card and actual table solver, not a headset recording. These were the two tracked files in the join; no frozen fixture overlay.

| Mode | Second release | First dart | Sal |
|---|---|---|---|
| Single | none | bought.1.2 from 1052 | hit 1074 |
| Same | bought.1 at 1074 | same flight | hit 1074 |
| Earlier | bought.1 at 1072 | same flight | hit 1074 |

All three show one house receipt for darts, two stacks, peak step 0.067454 m, peak head step 0.014485 m and shoulder extent 0.490 m. Only bought.1.2 is caught. The throw is heard at 1074, catch.palm for Sal and use.darts.hit.sal raised and dispatched at 1075, event given at 1076; Sal's temper goes from 0 to 1.

Money exclusions: no rerun or clearance of parked reserve-payment, pot-flight, wager, owed or price-flight failures. No inference about money correctness from a purchase or a scripted shop trigger.

## Shader and adjacent checks

Both unmodified room.shaders tiers passed. Rough 142 compiled / 71 linked; film 216 / 108. Each reported zero shader, console shader and GL errors. Walls returned visible RGB and the developed print was drawn once per tier.

adjacent.log: 48/48 across eight files. Beer source 10 (scripted hand actions and high-level triggers including the press control, not physical input); case closure 4 (simulated joints/controllers, both sides; not a reach-distance test); dice provenance 19; pour flow 3; pour spacing 2; table beer and cap 4 each; desktop mouse darts live gap 2. Excluded shop.dartserve with its price/owed scenarios.

Total 76 passing checks in 11 files. Build, strict local package check and determinism moved to the lead's single-parent B14869 replica by request. The private queue was stopped after adjacent completed cleanly; no private package built here.
