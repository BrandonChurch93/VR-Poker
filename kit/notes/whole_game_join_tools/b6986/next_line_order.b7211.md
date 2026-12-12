# B7211: what stands offered, the three scratch tops against 07307998, and the order I would lay them in

Written by the joiner after a clock read of 2:22:01 PM MT, Dec 12, 2026; root 1,728 MB free, /dev/shm 3,567 MB free (MEASURED).
A PROPOSAL ONLY. No start was made. Nothing was merged, pushed to a line, laid, offered or named.
The three hashes are scratch tops the lead named to me in B7211 (2). They are NOT offers.

Read against: Z = 07307998cb2eca1b0b812caa47e09c7a6c1c002a (the unread line's top, NOT LAID); T = 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5 (the joined line).
How it was read: `git ls-remote origin` (1,173 lines, to /dev/shm); `gh api .../compare/Z...<hash>` (no objects written); then one fetch by the one sha each, three fetches, the new objects written to /dev/shm/b7211/objects (420 KB in all) and none to root; `git merge-tree --write-tree`, read only, no commit made. Root read 1,728 MB before and after each.

## (1) What stands offered to me beyond 07307998, by my own record

ONE offer:
- 476df05252cbbea459818a0af1f527476928f67b, Sal's head's (scratch/sal-rough-lid-dots-crease; that branch reads ffc50cd3 now, notes past the offer). Base 0743e0b4, through one notes commit fb2e59eb: 2 ahead of T, 3 files (the rough head's file, one script, one paper). On record: kit/notes/whole_game_join.md lines 6640 to 6647 and whole_game_join_tools/waiting_offer_476df052.0743e0b4.print.txt. By B6213 (3) it is not laid alone: it waits for the two pin rows' new hashes, each by its owner. Not fetched. No word on it since.

Held on my record, never an offer with a gate named to me (said so nothing is lost; none is in the line, `git cat-file -e` fails for each in my repo):
- c999a1d6401ee5ef13dd1ec9f42d5b4d0ad87b55, the men's scenes' builder's: 1 file, tests/scene.sal.b707-sip-look.test.ts, 1 commit over 47016648 (B5701 (3), then held by B5755 and B5941 (5)). By ls-remote today it is no branch's top; it resolves by the API.
- 010bfedb68fc9e6fb0690e6cd57d84b8f469d16e, Donnie's head's, on a branch named NOT-TO-LAY (B2458).
Scratch of record, not offers: the engine's owner's trial e705dfa1 (B6629, not laid); my T2 6c4b7847 (B6547, closed NOT MET).

## (2) The three scratch tops against Z, by git merge-tree (MEASURED)

All three resolve on the remote as a branch's top. None is in the line (`git merge-base --is-ancestor <hash> Z`, exit 1 for each).

| hash | owner | branch | base | commits over the base | files | merge-tree against Z |
|---|---|---|---|---|---|---|
| de06a74eb0de3a74bcb5018bb782707dc51cdf6b | the men's | scratch/men_builder-b7162-top | T (0743e0b4) | 2 (186b70d5, de06a74e) | 2: src/scenes/men/reach.ts +29 −1; tests/men.topuprise.test.ts +268, new | CLEAN, exit 0, tree 8486310e |
| 72216020e0bc411bb94adf5055831f0e3708d7e1 | the second table's | twentyone/scratch-a8-b7175-on-0743 | T (0743e0b4) | 1 | 1: src/scenes/table/draw.ts +12 −1 | CLEAN, exit 0, tree 092159c0 |
| ff16c96a485b0334fda4c5d30cebbd7f64983f07 | Sal's scene's | agent/sal2-wrist-trial | 47016648d340fbd4333409e8fef1294207bc02a2, 50 commits behind Z | 2 (3216b9ca, ff16c96a) | 2: src/scenes/sal/built/man.ts +143 −24; src/scenes/sal/built/wrist.ts +36 −8 | CLEAN, exit 0, tree d4944d45 |

- Each is also clean against T (exit 0, three reads). Stacked on Z in the order of (3), all three: clean, tree e3f7bc7d, 5 files against Z, +488 −34. No file is shared by two of them.
- On each of the 5 commits: author Brandon Church, the trailer once and last. 0 files under references/approved, config/, src/core/, src/capture/, kit/CLOCK.json, kit/PROGRESS.md, parts/PARTS.json or vite.config.ts.
- Said plainly, three things:
  1. ff16c96a is not on the joined top. Its two commits are of Dec 10 (their subjects name B5720 (3) and B5748 (2)). src/scenes/sal/built/man.ts was changed on both sides since its base (the line: +18 −2). git joined the two with no conflict; that is a reading of text, not of rows. Neither hash is in my notes (`rg -c 'ff16c96a|3216b9ca' kit/notes/whole_game_join.md`, 0).
  2. tests/men.topuprise.test.ts is new: 5 rows, each with its own limit of 300_000 ms. It imports no browser; by rule 7 it would need no line in vite.config.ts. A new row is 1 more than the 6,329 of my unit whole in each count.
  3. The subjects say what they are and would stand as written if laid: "TRIAL (scratch, named to no one)", "A row on scratch", "SCRATCH (a8)" (with a comment in the code: "NOT OFFERED, NOT LAID"), "sal2 trial", "sal2 scratch trial".
- NOT READ: no row was run on any of the three; tsc was not run on any merged tree.

## (3) The order I would lay them in, if each were offered and ruled (my proposal only)

Each as its own link on the unread line, one `git merge --no-ff` each (no cherry-pick, B1284), so a red names its link and each can be taken back alone. Smallest and nearest the top first.

1. The second table's 72216020 (1 file, +12 −1, base T).
   Gates: B446, tsc and the three (4 starts, 258 s today). The nights' shop, table and world group (121 rows, 219.50 s today). The 18 unit files that name scenes/table/draw (`rg -l 'scenes/table/draw"' tests | wc -l`, 18). Made files 17 of 17 unmoved (508 s today). About 1,000 s and the 18 files' time, which I have not summed.
2. The men's de06a74e (2 files, base T).
   Gates: B446 (258 s). Its own new file, 5 rows, by the owner's bound. The nights' men group (13 files, 619.27 s today). The 13 unit files that name scenes/men/reach (`rg -l 'scenes/men/reach"' tests | wc -l`, 13), tests/men.pacestep among the men's with its two named reds read by number ('79 of 549', '78 of 550'): a changed number there is a changed row, said by name. Made files (508 s). About 1,400 s and the 13 files' time, not summed.
3. Sal's scene's ff16c96a, last, and by my proposal not as it stands: first its owner carries it onto the top of the day (as the men's owner did with 186b70d5) and names his gate, so the join of man.ts is his reading and not git's.
   Gates then: B446 (258 s). The nights' scene group (63 rows, 941.09 s today). The 58 unit and browser files that name scenes/sal/built/man (`rg -l 'scenes/sal/built/man"' tests | wc -l`, 58; 8 of them browser by name) and the 1 that names wrist. tests/scene.sal.idle-sipcut with its 4 named reds read by number. Made files (508 s). About 1,700 s and the 58 files' time, not summed.

After the three, once and not three times: build and hostcheck (52 s), reload and context loss (597 s), my unit whole (14,951 s today), then the third reader's whole read and the lead's word before any lay (B7018).
Where the offer 476df052 would go: after these, in the one step B6213 (3) names, with the two pin rows' owners' hashes. It touches none of the 5 files.
If 07307998 is not laid, the same order stands on T: each of the three is clean against T as well.

Root's low by forecast, for any of these gates: about 1,740 MB (today the gates and the nights' groups began with root at 1,744 to 2,034 MB with dist out of root; the unit whole's least was 1,663 MB). No start under 1,640 MB.

## What this paper does not carry
- No reading of any row on any of the three. No judgement of what they draw.
- The 18, 13 and 58 are files that name the changed file by its path in an import; files that reach it through another file are not counted.
