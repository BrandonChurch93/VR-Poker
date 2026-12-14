# B7936 (3): (i) vite 1382 and chain 26565 by file; (ii) the form of the side file

Paper only. Clock read 3:57:44 PM MT, Dec 14, in its own step. Nothing started, nothing fetched. The reads
were named in the notes before they were made (commits 2e8347ecbf1dc79781ae09a682d976eee4228e20 and
25afcb4ec07b75d62b90591acf76e5720fc52e9f). All below MEASURED by file or /proc unless said.

## (i) Vite 1382

- As it runs: `node /home/user/workspace/VR-Poker/node_modules/.bin/vite --port 4802 --strictPort
  --bypass-lock`; cwd, and so its root, `/home/user/workspace/VR-Poker` (vite.config.ts line 307,
  `root: "."`); started 539,787 s before my read (Dec 8); vite 8.4.1 (node_modules/vite/package.json line
  3). Its output: `/proc/1382/fd/1` and `fd/2` both `/dev/null`. It keeps no log.
- What it watches: vite.config.ts sets no `watch` (line 319 is `server: { host: "127.0.0.1" }`, the whole
  of `server`). So vite's own list holds (node_modules/vite/dist/node/chunks/node.js lines 16810 to 16817):
  left out are `**/.git/**`, `**/node_modules/**`, `**/test-results/**`, its cache folder, and the out
  folder `dist` (line 313, `emptyOutDir: true`). All else under the root is watched: `tools/` and `tests/`
  are watched.
- Is either of the 2 files imported by the config: no. vite.config.ts has 3 import lines (1, 2, 4):
  `node:fs`, `vite`, `./tools/lib/facts.mjs`. facts.mjs imports (lines 4 to 6) `node:fs`, `node:crypto`,
  `./paths.mjs`; paths.mjs imports (lines 2 to 6) node's own five only. `rg hostcheck|hostignore` in
  facts.mjs: 0 lines. The config's 2 plugins (lines 8 to 15, 85 on) have `resolveId`, `load`, `transform`
  only: no `configureServer`, `handleHotUpdate`, `hotUpdate`, `watchChange`, `addWatchFile` (rg, 0 lines).
- Is either in the page's modules: no. `rg -l hostcheck src public index.html`: 1 file,
  src/sound/testing/listcheck.mjs, a comment on its line 17; `rg -l "tools/hostcheck|tools\.hostignore"
  src public index.html config`: 0 files.
- So, by vite's code, what 1382 would do:
  - `tools/hostcheck.mjs` changes, then changes back: `handleHMRUpdate` (node.js line 26443) twice. Not the
    config, not a file the config imports, not an env file (lines 26450 to 26453): no restart. No module
    holds it: line 26565, "no modules matched", a debug word only; nothing is sent to a page.
  - `tests/tools.hostignore.test.ts` is added, then removed: `onFileAddUnlink` (line 26046) twice. Not a
    tsconfig (line 6977 asks for a name ending `.json`); not under `public`; no module holds it: nothing
    is sent to a page.
  - A page that asks 4802 for the facts module afresh inside the 40 s would be told commit `34accaf9f`
    (tools/lib/facts.mjs line 40 reads HEAD when the module is loaded). A page already loaded keeps what
    it has.
- What the files cannot settle: (a) that 1382 holds today's config in memory. It began Dec 8 and restarts
  itself when vite.config.ts, facts.mjs or paths.mjs change under it; with its output at /dev/null no
  restart of it was ever recorded. UNKNOWN. (b) What it did at 3:15, 3:32 and 3:43 PM when the three
  sittings changed the same 2 files under it: no record. UNKNOWN. MEASURED only: the same pid lives.
  The one read that would bound it, not made: `ss -tnp` for port 4802 (how many pages hold a line to it
  now; with none, a reload would reach nobody). The one thing that would settle it is a start (a second
  vite with `DEBUG=vite:hmr`): not asked.

## (i) Chain 26565

- `sh /tmp/n27_c.sh` (24 lines), cwd the standing tree, started 530,615 s before my read. It sits in line
  23: `while [ ! -f /tmp/n27_stop ]; do hook; prio; sleep 3; done`. `/tmp/n27_queue` (81 lines) was read
  once, at line 22, before the loop; it is not read again.
- It acts on two files, not one: `/tmp/n27_insert` (line 7, `hook`) and `/tmp/n27_prio` (line 8, `prio`):
  each is moved to a `.run.<seconds>` name and sourced. A third, `/tmp/n27_stop` (line 23), ends it.
  None of the three is there now (`ls`, 3 "No such file"). The `/tmp/n27_insert.keep*` names are not read.
- Only if a sourced file calls `step` with a hash other than its `LAST` (lines 9 to 13) does it touch the
  tree: on a dirty tree `git checkout -q -- .` (line 11), then `git checkout -q --detach <hash>` (line 12),
  then tsc. With no such file it runs `sleep 3` and two tests of a file's being there: it reads nothing of
  the tree and of HEAD.
- I alone write those files. Whether any other hand on this machine could: UNKNOWN; none has, by the
  names in /tmp.

## (ii) The side file: a form only

- Path, written first: `/dev/shm/b7928p/hostcheck.34accaf9.json.record.json`, beside the tool's record
  `/dev/shm/b7928p/hostcheck.34accaf9.json`. Written by the sitting's `sh` with `printf`; no node.
- Fields, and how each is got:
  - `what`: "the row over the held dist, from a clean commit; not a hostcheck of record (cleanBuild false)".
  - `commit`: the full 40, `git rev-parse HEAD`, read after the checkout and again after the run; the two
    must be the same and be 34accaf9fc990d993be7462b531d5cc82bd8ae4f, or the proof is void.
  - `changes`: `git status --porcelain | wc -l`, before the run and after: 0 and 0, or void.
  - `recordCommit`: the 9 characters as the tool's record has them (`grep -o '"commit": "[^"]*"'`).
  - `command`: the line as run. `exit`. `lines`: `grep -c '^PASS\|^FAIL\|^WARN'` of the log.
  - `tool`: `tools/hostcheck.mjs`, `sha256sum` (e4c308b2… expected). `test`: `tests/tools.hostignore.test.ts`,
    `sha256sum` (71d2ba74…). `ignoreFile`: `.vercelignore`, `sha256sum`.
  - `dist`: files (`find dist -type f | wc -l`, 3,915 expected), digest (the sittings' command, 4fbe4b64…
    expected), `builtFrom` (the commit in `dist.stamp.json` as it stands, read by `grep`).
  - `record`, `log`: path, bytes, `sha256sum` of each.
  - `began`, `ended`: `TZ=America/Boise date`, each in its own step. `seconds`.
  - `rootFreeMb` before and after; `leastMemAvailableMb`.
  - `back`: after the move back: full HEAD, status lines, the tool's sha256 (9020625a… expected).
- Committed, place 1 (`agent/whole-game`): the three files (record, side file, log) copied from /dev/shm to
  `kit/notes/whole_game_join_tools/b7773/proof_34accaf9/` in the notes tree, `git add`, one commit, pushed.
  The standing tree is not touched. The commit's first words (a notes commit begins "Notes only:" by
  B855 (3); a proof is not a note): yours.
- Committed, place 2 (a child of 34accaf9 on `agent/whole-game-local-not-offered-4`): by plumbing, as the
  first was: a `GIT_INDEX_FILE` in /dev/shm, `git read-tree 34accaf9…`, `git hash-object -w` of the three,
  `git update-index --add --cacheinfo`, `git write-tree`, `git commit-tree -p 34accaf9…`, a push that
  moves the branch forward, no force. No working tree touched. The path inside that tree: yours. The
  branch's tip then is no longer 34accaf9; the record names 34accaf9, its parent.
- Either place: df read before the write of objects (B7211); under 40 KB of objects FORECAST (my last such
  forecast fell: 48,290 against "under 40 KB").
