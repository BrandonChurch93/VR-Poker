# B15044 · Candidate D shipping proof

MEASURED Dec 20, 2026 MT. D df7cd43343ac660a526380394ec247e0c1c9a1b0. C 0400f69da12acf40f970f99134dcc52422129481. Local tests only. The previously missing nested portrait responses did not recur. **The parts gate remains red on the same 23 sound stand-ins as C.**

## Host checks

| D command | Passed | Files / total bytes | Largest bytes | Initial files / bytes | Through game ready |
| --- | ---: | ---: | ---: | ---: | ---: |
| npm run hostcheck -- --strict | 14/14 | 3,917 / 285,483,546 | 9,989,532 | 4 / 6,832,918 | 55 / 73,971,687 |
| npm run hostcheck -- --strict --skip-build --dist out/work/play/site | 14/14 | 126 / 143,820,915 | 8,276,780 | 28 / 7,406,322 | 99 / 70,471,109 |

The first check rebuilt standalone from absent dist. The second checked the separate npm run build:play output intact and included pack integrity. Limits: 400 MB total, 10 MB per file, 25 MB initial. Through-ready is not the initial-load limit. Relative to C standalone, total and initial bytes increased 1,335. One additional existing pack, audio-5.b5a218a3.bin (4,900,840 bytes), was requested by ready in this run. This is a timing observation, not new audio.

## Play folder and local routes

Use the existing app folder containing index.html and its siblings, not a flattened file list, the standalone dist or the evidence folder. From the repository root, run one command at a time and open the corresponding loopback path on port 8100 with its trailing slash. Serve only locally; no rewrites, no file URLs and no build step for an existing folder.

| Path | Example static server command |
| --- | --- |
| / | `python3 -m http.server 8100 --bind 127.0.0.1 --directory out/work/play/site` |
| /site/ | `python3 -m http.server 8100 --bind 127.0.0.1 --directory out/work/play` |
| /play/site/ | `python3 -m http.server 8100 --bind 127.0.0.1 --directory out/work` |

The measured runs used the repository's tools/hostcheck.mjs serve helper with these same three roots on ephemeral loopback ports. A new muted Chrome per route (tools/lib/browser.mjs, frameLimit true) loaded the live-mode opening, awaited #sit:enabled and vrPoker.ready, and recorded local response paths and status. Each produced 100 responses, all HTTP 200, no console errors, failed requests, outside destinations or missing files. The three PNGs appeared exactly once per route, with each response body SHA-256 matching its public/assets/ui source. Thus 6/6 nested portraits and 3/3 root, not six different portrait images. See routes.jsonl. The route probe waits for both milestones; its counts are not hostcheck's through-ready sample. No claim of headset use, gameplay completion or a live deployment.

## Identity and deltas

- D siteHash d622bf8151eb5fe13abd11a0e62cea59b5bdc17d7d51f454e1a4193a67838d12. All 126 individual SHA-256/path pairs match the independent B15040 inventory, commit 05a04f30d4cca754786526bcd9ef506e0d95a31e. From the site folder run `sha256sum -c /path/to/d.sha256` with the inventory outside the site.
- C siteHash dc4fece79e6c618c71078ccad5b1bce5487775cae735be6c30192c8984dd8310, 128 files, 143,817,961 bytes. Both freshly built in separate clean worktrees. To recompute from the repository root: `node --input-type=module -e 'import {siteHash} from "./tools/lib/frozen.mjs"; console.log(siteHash("out/work/play/site"))'`. This hashes each sorted relative path plus newline followed by the file bytes, not the inventory text.
- D adds 2,954 bytes overall. 94 identical path/hash pairs including every non-JS/HTML/JSON member. The 30 C-only and 28 D-only names are JS chunks. Four same-path changes: index.html, lobby-still.json (commit), packs/manifest.json (commit), sw.js. No source delta in public, config, tools, package manifests or the parts register.
- D default and hand.whole replay each passed 6/6 at rough 640×360, seed 1987. Both take digests and frame-33 prefixes match C. Whole-hand 6,840 ticks; frame 33 prefix 43b570d8e64c. Stock typecheck exit 0. Controls 37/37: B15022 4, B15025 9, B15027 1, B15028 11, portrait checks 12. These are selected controls, not the full suite.

## Registration and limitations

parts:made exit 0, 1,838 rows. npm run parts exit 1: 1,815 passed, the same 22 F1 voice rows and tape.load failed. All 1,838 ordered parts results equal the C receipt in B15026. Five of six changed source files have direct links to 20 built, passing rows across five units. No direct entry names src/scenes/table/queries.ts; B15028 imports it directly. The register checks file links and state, not full behavior. See parts-delta.tsv. No registration edits.

Separate unit invocation npm run parts -- --unit sal exited 1: 398/398 register rows passed but the required stand-in image was NOT MEASURED. No claim of a unit visual pass. First worktree preparation was stopped before tests when the pathspec began populating unwanted audio files; no reference masters were materialized. Fresh detached sparse worktrees with offline npm ci, no changes before or after testing. The external verified reference copy covered 16 Git blobs, 15 SHA-256 entries and 14 keys.

Only host and play-host logs and JSON omit personal names. Original SHA-256s:

- host.log fd7d061cab12808aa6c68ab0b9e99a7143273e86a7a928879b925722f4bd51e6
- host.json 6ffa17a127de86eca932193a0384e5a800ff19a48d72c019cfd397828545b4ca
- play-host.log 63ec1d781de80432d05d97d0650fcee287cd2b0dcb0f056efcb0e502b1572f06
- play-host.json 95ecf26cf72af2d71a48adbeadfaf60028c5583d0a9ed1f09dee3244d3506a54
