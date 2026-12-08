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
