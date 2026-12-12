# RESULT_b7002.md: the fetch of 6:36 AM undone, in the lead's order

Written 6:59 AM MT, Dec 12. All MEASURED, from out/undo_refs.out, undo_move.out, undo_check.out, undo_remove.out (each exit 0).
No gc, no repack, no prune. No page started.

| step | forecast | came | |
|---|---|---|---|
| refs listed from the ref logs | 966: 939 new, 27 moved | 966: 939, 27; none listed twice; each still at the fetch's value | HELD |
| refs after | 217 under refs/remotes/origin | 217; 0 new ones left; 0 moved ones off their old value | HELD |
| the pack's three files moved to /dev/shm | root about 1,975 MB | root 1,973 MB at once, 1,975 MB after; the three sha256 the same before and after | HELD |
| the check | empty | empty: 0 lines | HELD |
| removed from /dev/shm | root about 1,975 MB | root 1,975 MB; /dev/shm 1,957 MB | HELD |

- Root: 573 MB before (571 at the stage's own first line), 1,975 MB after.
- The check: all refs and the eight HEADs walked, 121,240 objects, 0 missing; from each of the eight HEADs 0 missing; the
  eight indexes (5,841 to 19,885 ids each) 0 missing; of the pack's 91,140 objects, those a ref or HEAD reaches and that
  are held nowhere else: 0; fsck --connectivity-only --no-dangling --no-reflogs: exit 0, 0 lines.
- The first run of stage refs was stopped by my hand before any change: its loop ran one git call a ref and was too slow.
  Its print is out/undo_refs.first.out. The loop was mended to one call and pushed before the second run.
- refs/remotes/origin/HEAD is a pointer to origin/main; main was one of the 27, so it reads the old value with it.
- Left as they are, and said: the ref logs of 18 of the 27 moved refs name commits no longer held (git warns "references
  pruned commits"); .git/FETCH_HEAD still has the fetch's 1,155 lines. Neither is a ref, a HEAD or an index.
- The list of the 966 refs with old and new values: out/refs_undo.tsv. With it the fetch can be had again ref by ref.
- Scratch of the check, 25 MB, stays under /dev/shm/mi/b7002, unpushed.

## (3) Whose the eight worktrees are (by file)

/home/user/workspace/VR-Poker (this branch), /tmp/wt231, /tmp/wt26, /tmp/wt31v, /tmp/wtL (its folder is gone), /tmp/wtfit,
/dev/shm/wtsal, /tmp/wtsr1. Made Dec 6 to Dec 9, each last moved Dec 7 to Dec 9. Each is named in my own papers or tools
under pipeline/mouth (5 to 82 files each) and in no file outside it. All are owned by the one user of this box; the only
processes in any of them are the old vite's three, in /tmp/wt26. So by file all eight are mine; none is another
builder's. STATED: a builder in another box has its own root and does not read this one.
