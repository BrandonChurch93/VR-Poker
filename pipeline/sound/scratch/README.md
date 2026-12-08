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

A path inside a script is the path on that machine (`/tmp/look/...`, `/home/user/workspace/VR-Poker`).
No key and no credential is in any of them (searched by word before the commit).
