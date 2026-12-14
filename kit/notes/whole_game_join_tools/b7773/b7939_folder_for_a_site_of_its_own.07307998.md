# B7939 (3)(b): what it would take to hand 07307998 over as a folder for a site of its own

Paper only. Clock read 4:04:51 PM MT, Dec 14, in its own step. / free 1,694 MB. Nothing built, published,
laid, fetched or started. Brandon has NOT given the word; that word is his alone. The reads were named
before they were made (commit 83c0208f7139a4c408fcbc66711e5039e1a0adb8). MEASURED by file unless said.
Where a paper of mine already holds a thing it is named with its lines and not written again. All papers
named are in `kit/notes/whole_game_join_tools/b7773/` on `agent/whole-game`.

## 1. The folder: in hand, nothing to build

- On my machine: `/home/user/workspace/VR-Poker/dist`, built Dec 12 from 07307998 with status 0; 3,915
  files, 283.06 MB. Paper `b7801_vii_cost_of_a_page_folder.07307998.md`, lines 5 to 15.
- On the remote: the same folder, at the root of branch `agent/page-built-07307998c`, commit
  0e46adbc9eb78e2746c169167e8841f935b98548, tree 3f997f32480ed3b90fbda013f294da0c7b8dbdc6. Paper
  `b7812_page_branch.07307998.md`, lines 5 to 17. The branch read again at 4:02 PM: `0e46adbc9eb7`.
- Unchanged since: the folder's digest `4fbe4b64…` over 3,915 files was read the same after each of
  today's three sittings (the last 3:43 PM).
- What the folder is NOT: read by a hostcheck with a build (the one record is `--skip-build`, 13 of 13,
  Dec 12); read at any address but my machine's; read in a headset.
- A new build, if one were wanted: the same paper, lines 17 to 26. Not asked.

## 2. The steps, each as its command, with seconds

Road 1, the folder as it stands (no build anywhere):

| Step | Command | Seconds |
| --- | --- | --- |
| Take the folder (the taker's machine) | `git fetch origin agent/page-built-07307998c` then `git worktree add <dir> FETCH_HEAD` | UNKNOWN there. For scale, MEASURED here: my push of it sent 225.0 MB in 23.75 s. 283 MB on the taker's disk |
| Prove it is the folder | `sha256sum index.html` → `20930ce12761110f…66c8`; `find . -type f \| wc -l` → 3,915 (less `.git`) | FORECAST under 5 s |
| Publish | The publisher's own tool, on the folder, by `slug` vr-poker and `name` VR Poker (config/showcase.json lines 3, 4; kit/05 line 168). Not mine; its command and seconds: UNKNOWN to me | UNKNOWN |
| Read it signed out | `node tools/signedout.mjs --url <address>` (one browser start, one page load; exit 0 ready, 2 a wall, 3 never ready). Paper `b7801_publish_by_the_kit.07307998.md`, line 12 | never timed by me: UNKNOWN |
| Ask the address for the headset permission | `node tools/hostcheck.mjs --skip-build --live --url <address>` (never a failure; it writes down what was served) | FORECAST about 22 s plus the address's own load |

On my machine this road needs nothing: no fetch, no build, 0 MB.

Road 2, Brandon's own hosting, "the repo must deploy there as it stands" (kit/05 line 169; config
`host.after`: "Vercel"). The host builds; I hand over no folder:

| Step | Command (vercel.json, 9 lines) | Seconds |
| --- | --- | --- |
| Install | `npm ci` (node `>=20`, package.json line 8) | on the host: UNKNOWN |
| Build | `npm run build` = `node tools/build.mjs`, output `dist` | here 32.3 s and 34.29 s (Dec 12); on the host: UNKNOWN |

What stands in that road's way, by file:
- The commit must be on a branch the host builds. 07307998 is on `agent/whole-game-upper`, not on `main`;
  `main` is the lead's alone.
- A project connected to the repo: kit/05 line 174, "MEASURED Dec 1, 2026: no Vercel project is
  connected". Since: UNKNOWN. The host's tool is on this machine's PATH (`/usr/local/bin/vercel`);
  whether it is signed in: not read, and not mine to read.
- The build starts ONE browser for the lobby still (tools/build.mjs lines 53 to 56) through
  `playwright-core`, which brings no browser: it looks for `VRPOKER_BROWSER`, `/usr/bin/chromium`,
  `/usr/bin/chromium-browser`, `/usr/bin/google-chrome` (tools/lib/paths.mjs lines 52 to 64). Whether the
  host's build machine has one: UNKNOWN. Without one the build fails, unless `VRP_SKIP_LOBBY_STILL=1`,
  which also turns off the build's own check of the still (lines 82 to 86).
- The build names the folder's cache by `git rev-parse --short HEAD` (tools/build.mjs line 46; `dist/sw.js`
  line 2, `vr-poker-07307998c`). Where the host builds with no `.git`, the name is `no-commit`
  (tools/lib/paths.mjs line 36), the same for every build. What the worker's hand-over to a later folder
  (B3573) does then: not read by me. UNKNOWN.
- What the host would be sent with `.vercelignore` applied, by `git ls-tree -r -l 07307998…` and the 15
  rules: 8,462 files, 989 MB stay (of 21,433 files, 5,761 MB; 12,971 files, 4,773 MB left out). Of the
  989: `audio/` 661 MB (the build reads `audio/music/source/` alone, 34.4 MB, by `.vercelignore` lines 2,
  3), `public/` 233 MB, `references/` 78 MB. The host's limits on such a sending: not read by me. UNKNOWN.
- The deploy check of kit/shared/HOUSE-RULES.md line 90 ("build with the Vercel ignore file applied …
  read Vercel's status for the pushed commit"): never made by me on any hash. The build's own files read
  nothing under `kit/`, `tests/`, `pipeline/` by `rg` over 6 files (0 lines outside comments): FORECAST
  that it builds with them gone; UNKNOWN until built so. The one start that would settle it (a copy of the
  989 MB to /dev/shm and one build there): not asked.
- The ignore-file row (34accaf9) is not on 07307998: on this top, hostcheck reads no `.vercelignore`.

## 3. What the headset's browser asks of the page, and what the folder holds for it

- HTTPS and `navigator.xr`: the page asks `isSessionSupported("immersive-vr")` (src/core/headset.ts lines
  21, 36 to 38) and then a session with `requiredFeatures: ["local-floor"]`, `optionalFeatures:
  ["hand-tracking"]` (line 28; src/main.ts lines 432 to 437). The folder holds no server code; HTTPS is
  the host's.
- The permission `xr-spatial-tracking` (config/showcase.json line 21): allowed where the folder is its own
  top page. MEASURED Dec 12 on my machine only, in desktop Chrome (hostcheck log line 10). Inside a frame
  it is the framing page that must allow it: not the folder's. `vercel.json` sets no Permissions-Policy
  header (log line 14).
- The folder's root: `index.html` (5,969 bytes), `sw.js`, `assets`, `audio`, `baked`, `faces`, `models`,
  `packs`, `lobby-still.json`, `lobby-still.png`. Every path is relative (`base: "./"`, vite.config.ts line
  308; index.html names `./assets/index-COc4IE9L.js`): it can sit at a root or under a path.
- `sw.js` must be served from the folder's own place, as a script, over HTTPS: the page registers
  `./sw.js` in live mode (src/ui/boot.ts lines 13 to 17; off with `?sw=0`). A host that sends it through
  a redirect or from another origin: UNKNOWN what follows.
- No cross-origin isolation is asked: `rg "SharedArrayBuffer|crossOriginIsolated" src`: 0 lines.
- Sizes: largest file 9.99 MB of 10; first load 4.73 MB (the first paper, line 12). STATED in
  kit/PROGRESS.md line 452 of an earlier upload: "the hosted page ran inside a sandboxed frame"; "three
  files over 10 MB were served through a redirect". No file of this folder is over 10 MB.

## 4. UNKNOWN until a real headset

- Whether a session starts in the Meta Quest browser at all. kit/03-METHOD.md line 22: "Nothing was run on
  a real headset"; src/main.ts line 416: "Never run on a headset: proven in the emulator only".
- Frames a second, memory and load time there (24 glb files, 102.8 MB; 283 MB whole); whether the worker
  and its cache behave there; hands against controllers; whether sound starts.
- What the red rows of this hash mean there: film red 191 of 191 readings, rough red 11 of 191 by turns,
  the two headset matters FELL ONCE, cause UNKNOWN (the third reader's line of 3:53:58 PM, STATED by him).
  The count stays 33 against 36; none called MET. An emulator is not a headset.
- Every reading at a public address.

Nothing named, offered, laid, built or published. I ask for none of it.
