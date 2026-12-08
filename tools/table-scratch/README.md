# The table unit's scratch tools (B3599, Dec 8, 2026)

Scripts, probes and edit snippets that existed only on the table builder's machine, put here so that they are
not lost with it. Nothing here is run by any project, built into the page or read by a test: every TypeScript
file carries `.txt` after its name so that neither vitest nor tsc takes it up.

- `tmp/hb.sh`, `tmp/hb2.sh`: the heartbeat (an empty commit pushed to agent/blender-table over the hash kept in
  /tmp/hb_parent2, without moving a working copy). `tmp/brk.sh`: break a file by a snippet, run rows, restore.
- `wt3-probes/`: print-only probes written against the code of Dec 8, 2026 (cab0f471). To use one: copy it
  into `tests/` of a scratch worktree without the `.txt`, run `npx vitest run --project unit tests/<name>`, and
  never commit it there. `zz_donnie` (env MAN, SPEED, VIAY, LO, HI): a night, the fan carried through a man's
  head or post by a script, per tick the middle card's step and the world's hand's. `zz_jump`: a hand that
  jumps while a held thing is behind, and a thing let go while behind.
- `wt2-probes/`: older probes (Dec 6 and 7); they may not compile against the tip.
- `draft/`: the scripts (`.sh`, `.py`) and probe rows (`.test.ts.txt`) of /tmp/draft, by the folder they lay
  in. Paths inside them (/tmp/wt, /tmp/wt2, /dev/shm/wt3, /tmp/draft) are the builder's own machine's.

No log, no raw output and no picture is here.
