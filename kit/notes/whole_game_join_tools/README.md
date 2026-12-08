# The joiner's scratch tools (the lead's B3599)

Copies of the scripts that lived only under `/tmp` on the joiner's machine. They are not part of the game and no test reads them.

- `n25_c.sh`: the chain. It sources `n25_queue` and runs each `step <full sha> <name> <unit|browser|nights|none> <files>` in the main worktree: checkout, `npx tsc --noEmit`, then `npx vitest run --project <p> <files>` with a json report in `/tmp/n20_B_<name>.json`. Before each step it takes `/tmp/n20_insert`, then `/tmp/n20_prio`, if present.
- `n20_prio.run.*.txt`, `n20_insert.run.*.txt`: the last files the chain took, with the halving functions `bis2` (unit), `bis3` (browser) and `bisW` (by a printed number).
- `up_links.txt`: the 43 first-parent links of the upper line, ffd6fda3 (line 1) to 5dd2e808 (line 43).
- `fails.js <name>`: the failed rows of one report. `imp.py <base> <tip> <name>`: the test files that name a source file a lay touches, by project.
- `realmerge.sh`, `reccheck.sh`: a merge that stops on a conflict; the film record's sha lines against a commit's blobs.
- `made_r.sh`, `made2.sh`, `made3.sh`, `made4.sh`, `rec_r.sh`: made files and the film record made again by their commands in the thin worktree.
- `watch_ins.sh`: moves a waiting insert into place when a named line appears in the chain's log.
