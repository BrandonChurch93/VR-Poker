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
