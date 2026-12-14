# A publish by the kit's own words, line by line, beside what I hold on the folder of 07307998

Written after a clock read of 10:57:01 AM MT, Dec 14, 2026; / free 1,699 MB. The next open thing of my notes (B7801 (5)), for the lead's ruling on the public page. PAPER ONLY: text read from the tree of 07307998cb2eca1b0b812caa47e09c7a6c1c002a with `git show` and from my kept logs. Nothing run, nothing built, no browser started, no address opened. The publish is not mine and I ask for none of it.

Text read (blobs in the tree of 07307998): kit/05-ARCHITECTURE.md 63ba466ed34b032dd3a98c7ec628dd480c3567c9, lines 164 to 178; kit/PROGRESS.md 5eef8264daecb8b213888fecd46426d7d1e8fe64 (last changed in this tree by 12800d08911a2f5c07d3fdf3d6026ccdd6b42882, Dec 7, 12:33 PM MT: anything the lead wrote there after that is NOT in this tree and not held by me); tools/signedout.mjs 37e6fc0583a18bbb00f2bef3e9ecae2ac3aab070 (141 lines); vercel.json 15d3b9f5947a8de1a25ffb9f065dc77fd89f2f54; .vercelignore 43972a975569263a8145d36ee3568c1d06a284f9; config/showcase.json, `host` and `repo`.

## The kit's lines, and what I hold on each

| The kit asks (kit/05-ARCHITECTURE.md, Hosting and the live address) | Held on the folder of 07307998 |
|---|---|
| "a site published from the build chat", by `slug` (vr-poker) and `name` (VR Poker) | Not mine. No publish of this hash is held by me. |
| "Publish it so that it opens signed out, and check that in a fresh browser after every publish, keeping a still." | NOT READ. The tool is in the tree: `node tools/signedout.mjs` (it opens the address on the "- Live address:" line of kit/PROGRESS.md, or `--url`; one browser start, line 71; one page load, line 74; exit 0 the game said it is ready, 2 a wall, 3 the game failed or never said ready, 1 the check failed). |
| "`npm run build` ... makes the whole static site in `dist/`: relative paths, no server code, no outside calls" | MEASURED Dec 12: built from the clean commit in 34.29 s; hostcheck strict PASS 13 of 13: index.html asks only for relative paths; 52 files asked for, all from the site. |
| "Limits: `budgets.site`. No shipped file is over `repo.hostedFileMaxMb`" | MEASURED Dec 12 by hostcheck: 283.06 MB of 400; largest file 9.99 MB of 10; first load 4.74 MB of 25. |
| "`.vercelignore` lists what must not ship" | NOT READ by me on this folder: none of hostcheck's 13 lines names `.vercelignore` (MISS of mine in this paper's first writing, which said it was inside the 13; corrected here from /dev/shm/b6986/hostcheck.log). Held from the log: "the deploy settings leave the headset permission alone: vercel.json sets no Permissions-Policy header". Vercel's status: none read by me (the kit: "no Vercel project is connected to this repo", MEASURED Dec 1 by the lead; whether one is now: UNKNOWN). |
| "A headset can start the game only from a page that is allowed the browser feature named in `host.xrCheck`, over HTTPS ... at the live address, as a visitor would open it: whether the game is the top page or sits inside a frame" | MEASURED Dec 12 ONLY where the folder is served as its own page on my machine: xr-spatial-tracking allowed, the game is the top page, navigator.xr present, secure context true. At the live address: NOT READ. |
| "Browsers: current Chrome and Edge at a desktop, and the Meta Quest browser" | Read by me in headless Chrome with software drawing only. The Quest browser: NOT READ (the emulator is not a headset). |

## What kit/PROGRESS.md in this tree says of the live address (STATED there by the lead; as of Dec 7, 12:33 PM MT)

- Line 18, "- Live address:": the address of the form https://www.perplexity.ai/computer/a/vr-poker-... (one such line in the file, by `rg -c "^- Live address:"`: 1). The last upload written on that line: Dec 6, 12:57 AM MT, from 40cff24f, the folder of branch agent/page-dist 66abc987, 3,612 files, 208 MB; "NOT PROVEN signed out": the signed-out tool ended with exit 2, the address answered its browser with HTTP 403 and a page titled "Just a moment...", "a security service's check for bots".
- The upload before it that was read signed out: Dec 3, 3:58 AM MT, from 03a7c26c, "in desktop Chrome, not a headset".
- B27 (Dec 2, line 646): "The headset address, for now, is the entry link that the public page gives its own frame ... opened as a page of its own it serves the game with `xr-spatial-tracking` allowed (MEASURED in a desktop browser only)." The second road, "a site of its own at an address of the kind https://vr-poker.pplx.app, or another host", "is NOT taken on the lead's word ... published only when the user asks for it". "The entry link is not pasted into a status or the repo while it carries a token of the platform's."
- Line 452, taken from an earlier VR test's report (STATED by that report): "the hosted page ran inside a sandboxed frame"; "three files over 10 MB were served through a redirect to a file store".
- Your mail B7801 says the public page serves the build of Dec 7. That upload is not on line 18 of this tree; I hold only its branch (agent/page-built-d7bdc50f4, 23d02fd39ffc94e810352683c848c982ef1d902b, (1915)).

## What follows from the text alone, for Brandon's two asks (no judgement of mine; each line names its source)

1. In a browser at a desktop: by the kit, the live address, opened signed out. What a signed-out visitor is served there now: UNKNOWN to me; the last reading written in this tree (Dec 6) met a bot check and was NOT PROVEN.
2. On his headset: by B27 the public page holds the game in a frame of its own, and the headset address is that frame's entry link opened as a page of its own. Whether a session starts there in the Meta Quest browser: UNKNOWN; by B27 it was measured in a desktop browser only, and by kit/03-METHOD.md, line 22, "Nothing was run on a real headset."
3. The second road of B27 (a site of its own) is the one that asks Brandon's word, by B27 itself. Whether he has given it since: not held by me.
4. My hostcheck line "the game is the top page" must not be read as the live address's: it is the folder served alone on my machine.

## UNKNOWN, and not asked

- Every reading at the live address. The cost of `tools/signedout.mjs` on this machine: not forecast here; it is a browser start and an outside address, neither granted.
- Whether the bot check of Dec 6 still answers a headless browser.
- Nothing named, offered or laid. No bar MET. No publish, build or check is asked by this paper.
