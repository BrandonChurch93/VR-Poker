# Scratch of the sound's ninth owner (the lead's B3599)

STATED by the lead (B3599): "a machine was lost at 5:04 AM with scratch scripts and trial tools on it alone. At
your next push, put the tools, scripts and notes that exist only on your machine on your agent branch in a
commit of their own."

What is here was on this owner's machine alone. Nothing here is run by the build, by a test or by the gate,
and nothing in the game reads it. It is kept so that a next owner can read how a number was made.

- `look/`: the scripts under `/tmp/look` (`.sh`, `.mjs`, `.py`, `.diff`, `.patch`, `.md`, and `.ts` with `.txt`
  put after its name so that no tool takes it for a file of the game), each under 200 kB, by its own path;
  and the records (`.tsv`, `.txt`) of `mend/b3507`, `mend/b3520`, `mend/b3593` and `send/`.
- `tmp/`: four scripts that lay in `/tmp` itself.
- `b3593/`: the temporary line in the player for a measure, and the scratch test that used it.

The ones in use on Dec 8, 2026:
- `look/mend/tt23/b2638-tests.sh`: the whole sound set and tsc, with their exit codes written beside it.
- `look/mend/b3507/proof2.sh` (and 3, 4): the B446 proof on a scratch merge.
- `look/mend/tt23/gate5-*.sh`: the whole gate's run. Not to be run without the lead's GO (B3223 (5)).
- `look/mend/b3593/print.mjs`: the print of B3593 (2), from the shipped files.
- `look/mend/b3745/clip.mjs`: makes the held-lines clip for Brandon's ear from the shipped files; `tails.mjs`: the first count of the cut tails.
- `look/mend/b3771/`: the lead's B3771. `heldlines-trial-b3771.txt`, `heldlines-tail.txt`, `heldlines-row2.txt`: the tool's prints on the trial, after the tail's change and after the row's want. `*-edit.py`: the edits as they were made, in order (model, tool, test, player, demand; later, row, row-demand). `proof-b446.sh` and `proof-on-upper-f4a01da7.txt`: B446's proof on a scratch merge with the upper line; `resolve.py`: the one conflict's resolution. `moneydrop.patch`: the three files that follow the table's call of `money.drop`, with the moved pins (not on this branch: see the hand-over). `mix.*.txt`: the two gags through `tools/mix.mjs`. `handover-build.py`: how the hand-over's section was put together. The `.summary.txt` files are vitest's own lines of a red or green run.

A path inside a script is the path on that machine (`/tmp/look/...`, `/home/user/workspace/VR-Poker`).
No key and no credential is in any of them (searched by word before the commit).
- `look/mend/b3783/`: the lead's B3783 and B3813. `side-by-side.txt` (made by `side.py` from the tool's two JSON prints, not kept): the row's want by the play against the whole moment; `heldlines-byplay.txt`, `heldlines-whole.txt`: the tool's prints of each; `whole-moment.worktree.patch`: the whole-moment want as it was tried, never committed. `*-edit.py`, `whole-red.py`, `whole-change.py`, `room-pin.py`, `handover.py`: the edits as they were made. `*.summary.txt`: the vitest lines of the red and green runs. `moneydrop-*`: the patch's runs on the scratch merge with the table's `74e818d8`; the patch itself is `look/mend/b3771/moneydrop.patch` (made again here, without PLAYED.md). `push2.sh`: the guarded push of B3585.
- `look/mend/b3783/` again, after the push of `113a7c84`: `resolve2.py`: the resolution of the one conflict (`src/sound/player.ts`, the waiting loop of `sync`) on a merge with the upper line `e568d02a`; `proof2.txt`: B446's proof on that merge; `push3.sh`: the guarded push as it was run; `page/`: the two reads of `tests/page.b2821` after `npm run build` (`run.sh`, each link's exits and the vitest lines), which is not the sound's.
- `look/mend/b3830/`: the lead's B3830 and B3849. `firstway.player.patch`, `heldlines-nowant.txt`, `nowant-print.mjs`, `nowant-print.txt`: the decodes for nothing with the row's want and on a scratch tree without it (the patch taken out by `git apply -R`; a print only). `money/`: `variants.mjs` (the made-up takes), `read.sh`, `print.txt`: `money.drop`'s put-down and bounce through the mixer on the scratch merge `c90fd3c7`; `pieces.mjs`, `pieces.txt`: which piece the row draws at the table's speeds. `shoploops-on-0bc46851.tsv`: the shop's loops at a gag's last tick on the shop's mend; `shoploops-raw.mjs`, `shoploops-raw.txt`: the equal instant at tick 1,560 to the last bit; `looprows-on-shop.summary.txt`: the loops' row on a scratch merge with the shop's tip. `handover.py`: the hand-over's words as they were written.
- `look/mend/b3867/`: the lead's B3867. `notake.mjs`, `notake.txt`: which rows the trigger list can ask for have no take that ships, and the cost. `who-trial.py`, `who-trial.worktree.patch`: the trial of a "who" row that wants nothing, as it was laid on a detached tree, never committed; `heldlines-who.txt`: the tool's print on it; `who-print.mjs`, `who-print.txt`: no want, the want as it ships and the trial side by side. `handover.py`: the words as written. `look/mend/b3830/push4.sh`: the guarded push of `b28d4ed1`.
- `look/mend/b3885/`: the lead's B3885 (3), B3895, B3907. `sent-and-bursts.mjs`, `sent-and-bursts.txt`: every take of a row with no word bought alone, what was sent for it and its bursts and gaps by the stop-start check's own counter (run from the clone's root as a copy; no call): the print the one named change of the call was chosen from. `rest.red.summary.txt`: the vitest lines of the guard's six rows failing before the guard was written, then the green. `call1.out`: the tool's print of the one paid call (D2.r02, Dec 8, 2026, 11:14:08 AM MT, 9 credits); `measure1.out`: the measure with no call; `ship1.out`: the ship; `notake.after.txt`: `b3867/notake.mjs` read again after the ship (0 rows with no take; its line of credits left is written into that script from the earlier read and is stale: the ledger reads 25,299). `handover.py`: the words as written. `look/mend/b3867/push5.sh`: the guarded push of `30ca16b0` as it was run.
