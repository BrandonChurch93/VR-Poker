# The lay of Z133 07307998 on the joined line, and how it is taken back (B7198 (3))

Written after a clock read of 1:46:26 PM MT, Dec 12, 2026; root 1,730 MB free. A paper only: pushed, NOT ACTED ON. Nothing here is done without the third reader's END of his whole read of 07307998 and the lead's word naming the hash.

No such paper stood before. The nearest is the record of the last move (3d532969 to 0743e0b4, B5998): kit/notes/whole_game_join.md, the entry "B5998: the joined tip moved to 0743e0b4", lines 6345 to 6351. The steps below follow it.

Names: the joined line is `agent/whole-game-upper` (now 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5); the unread line is `agent/whole-game-upper-unread-2` (now 07307998cb2eca1b0b812caa47e09c7a6c1c002a). Read by `git ls-remote`, 2 lines, at 1:46 PM.

## A. The lay, in order (0 starts)

1. Not mine to make, and waited for: the third reader's END mail of his whole read of 07307998, and the lead's word naming 07307998cb2eca1b0b812caa47e09c7a6c1c002a for `agent/whole-game-upper`. A red off the list in his read stops the lay before it begins.
2. The clock, read in its own step. Root, read in its own step: no step under 1,640 MB.
3. Checks by git, no start (each MEASURED today at 1:45 PM, read again at the lay):
   - `git ls-remote origin agent/whole-game-upper agent/whole-game-upper-unread-2`: 0743e0b4 and 07307998. If either differs, stop and mail.
   - `git merge-base --is-ancestor 0743e0b4 07307998`: exit 0.
   - `git rev-list --count 0743e0b4..07307998`: 2 (my merge 07307998 and the engine's owner's a5da067f6). Author Brandon Church on both; the trailer once on both.
   - `git diff --stat 0743e0b4 07307998`: 1 file, src/main.ts, +2 −0. 0 files under references/approved, config/, the room's model, bake_light.py, mix_light.py, parts/PARTS.json, kit/CLOCK.json, kit/PROGRESS.md, src/core/, src/capture/.
   - `git status --short references/approved` 0 lines and `sha256sum -c MANIFEST.sha256` 15 OK in the tree at 07307998.
4. THE MOVE: `git push origin 07307998cb2eca1b0b812caa47e09c7a6c1c002a:refs/heads/agent/whole-game-upper`. Fast-forward, no force, no new commit. The print to expect: `0743e0b4e..07307998c`. The clock read before and after it.
5. `git ls-remote` after: both lines at 07307998. If the joined line is not 07307998, stop and mail.
6. The standing tree (`/home/user/workspace/VR-Poker`), no build: the dist of 0743e0b4 (3,913 files, index 2ae10cca45f9e000) moved to `/dev/shm/b6986/dist_0743e0b4` with its stamp and kept for a taking back; `git checkout --detach 07307998`; Z133's dist (`/dev/shm/b6986/dist_Z133`, stamp 07307998, changes "", 3,915 files, index 20930ce12761110f) put in place; `/tmp/RH.sha` rewritten. Then read: head, status 0, the file count, the index, 0 chrome, 0 vitest.
7. The prints of the move, into kit/notes/whole_game_join_tools/: `red_rows.07307998.print.txt` (the count by value and every reading on 07307998 by name, mine MEASURED and the third reader's STATED; the red by turns apart, none MET); one line on the made files (17 of 17 unmoved, read at 6:53 AM). A notes entry; one commit, pushed.
8. One mail to the lead: the push's print, the two `ls-remote` lines, the clock, root. I name the new tip to no builder and no reader (B5838, B5839).

Not in the lay unless the lead's word asks it: a placer reading before the move (it was asked at the last move; 1 start, 13 s, bound 60).

One thing said: the subject line of a5da067f6 reads "B6920 (1) scratch trial: mount page before 3D prefetches in live mode (not offered)". It would stand on the joined line as written. I rewrite no commit.

Forecast of the lay: about 3 minutes from the word to the mail; the push itself under 10 s. 0 starts. Root's low: about 1,727 MB (no build, no run; the two dists change places, each 278 MB, one always in /dev/shm, which has 3,567 MB free; a notes commit under 1 MB).

## B. The taking back, in order (only on the lead's word naming it)

No force and no hash dies (B4157 (2), B3398): the joined line is never pushed back to 0743e0b4. A taking back is one new commit on top that undoes the link.

1. The clock; root (no step under 1,640 MB).
2. In `/tmp/wt/m3` (branch wg-n7 at 07307998, status 0): `git revert -m 1 --no-commit 07307998cb2eca1b0b812caa47e09c7a6c1c002a`, then `git commit -m "<what is taken back and on whose word>" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>"`. Author Brandon Church; the trailer once. Call it R.
3. Checks by git, no start: `git rev-parse R^{tree}` = 36aa81c505329e71c858dbc49d3a837008148d23, the tree of 0743e0b4 (then every read of 0743e0b4 was made on R's own files); `git diff --stat 07307998 R`: 1 file, src/main.ts, +0 −2; approved 0 lines and 15 OK.
4. The gates of a link (B446), 4 starts, one at a time, forecast and bound pushed first: `npx tsc --noEmit`, tests/table.dealjoin, tests/shop.economy-stress, tests/hands.playthrough. Forecast 258 s (MEASURED on 07307998 today: 8.16, 84.57, 90.48, 74.37 s). If the lead rules that the same tree stands for them, 0 starts.
5. `git push origin R:refs/heads/agent/whole-game-upper-unread-2`, then on the word `git push origin R:refs/heads/agent/whole-game-upper`. Fast-forward, no force. `git ls-remote` after each.
6. The standing tree: Z133's dist moved back to `/dev/shm/b6986/dist_Z133`; `git checkout --detach R`; the kept dist of 0743e0b4 put in place. Its stamp names 0743e0b4, not R: the files are the same tree, the commit named is not. If a stamp naming R is asked: 1 start, a build, 34 s (MEASURED today), the old dist first moved to /dev/shm.
7. The prints, a notes entry, one commit pushed; one mail to the lead.

What a taking back does not do: 07307998 and a5da067f6 stay in the line's history. Whether any reader, builder or headset holds a copy read from 07307998 meanwhile: UNKNOWN to me, and not mine to name.

Forecast of the taking back: about 4 minutes with 0 starts; about 9 minutes with the four gate starts (258 s); 34 s more with a build. Root's low: about 1,720 MB (no dist is written while another stands on root; today root read 2,034 MB at the start of each of the four gate starts and again at the start after them, with the tip's dist out of root).

## C. What this paper does not carry

- No value, bar, mark or limit is chosen or moved by it. Nothing is mended.
- The reading of the third reader stands for itself; my read of 07307998 does not stand in for his (B7198 (2)).
- `main` is the lead's. Nothing here touches it.
