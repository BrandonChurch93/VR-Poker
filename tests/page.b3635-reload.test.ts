// B3579 (4), B3635 (4): a seated page asked to load again (reload). No worker in it: the page is opened
// with ?sw=0, behind the live host's header (Cache-Control: no-store).
//
// THE BAR. Written Dec 8, 2026, 6:37 AM MT, before any mend; it does not move afterwards.
//   On each tier named below, a page that has been seated for 2 s is reloaded: the browser takes the new
//   document (the navigation is committed) within 5 s of the reload being asked for. The seconds are printed.
// B8022 (a), Dec 15, 2026 (the lead's ruling, against kit/05-ARCHITECTURE.md "Tests never wait on wall time"):
//   the two reload rows are judged by frames given to the old page between the ask and its leave, and by the
//   new document being a reload. The seconds are read and printed as before, as a measure. No row is left out.
//
// What was read before the bar, one machine, software drawing, no graphics card (MEASURED Dec 8, 2026,
// 5:56 to 6:24 AM MT, outside the repo): film 60.85 to 76.14 s to the commit, with the worker and with
// ?sw=0 alike, and again after the seated page's first frames were drawn (first frame 68.73 s after the
// seat); rough 1.11 to 3.28 s (first frame 4.80 s after the seat).
//
// CORRECTION (Dec 8, 2026, 7:46 AM MT; its numbers set right 7:47 AM MT). This head said "the page's own script answered each ask from outside
// in 0.00 to 0.21 s, so the wait is not in the page's script". That was not shown by those asks: an ask from
// outside is answered while the page's own 100 ms stamps stand still (one gap of 69.09 s read 7:18 AM).
//
// THE SECONDS PLACED BY PART (MEASURED Dec 8, 2026, 7:18 to 7:46 AM MT, outside the repo, ?sw=0, the same
// machine: software drawing, no graphics card; one read each unless a range is given):
//   the fetches: the ask for the document reaches the server 0.02 to 0.07 s after the reload is asked and is
//     answered within 0.01 s of that, film and rough; no other ask before the commit.
//   the old page's own events: beforeunload at 0.01 to 0.02 s, pagehide and visibility hidden at 0.03 to
//     0.08 s, film and rough. The page's script does no work on them in the game.
//   the lost context: no webglcontextlost event comes during a reload. Lost by hand first (film, asked 2 s
//     after the seat): the event comes 62.21 s after the ask, and the reload asked after it commits in 0.06 s.
//   the worker: not read in this placing (every read here is ?sw=0); before the bar film read 60.85 to
//     76.14 s with the worker and with ?sw=0 alike.
//   the rest, film 58.56 to 63.03 s (three reads), rough 2.25 s: between the old page's pagehide and the
//     commit; the new document's first statement runs within 0.02 s of the commit. A seated page left
//     alone is given its pictures in threes, film 61.27 to 63.70 s apart, rough 3.51 to 3.90 s apart, its
//     own thread free between them (no gap over 1 s in its 100 ms stamps); in those seconds the browser's
//     drawing process uses 32 to 39 s of processor time in each 10 s and the page's process 0 to 2 s (film). A film
//     page reloaded 127.95 s after the seat, pictures given, waits 58.56 s all the same; a film page
//     reloaded before sitting commits in 0.23 s.
//   So the wait is the rest of one picture of the seated table being drawn by this machine's software
//   drawing; the reload is taken when that picture is done.
// ROUGH ON THIS MACHINE SITS AT THE BAR (MEASURED Dec 8, 2026, software drawing, the same built folder):
//   4.46 s at 8:53 AM (passes) and 5.17 s at 10:08 AM (RED against 5 s). No mend is made and the bar is
//   not moved; why the two reads differ is UNKNOWN.
// ON A GRAPHICS CARD (MEASURED Dec 8, 2026, 9:34 to 10:04 AM MT, outside the repo and NOT by this file run
// there: two jobs on one cloud machine, headless Chrome with --use-angle=vulkan, the same built folder,
// ?sw=0, 1280x720, this row's own steps; the page names its drawer "ANGLE (NVIDIA, Vulkan 1.4.357 (NVIDIA
// Tesla T4 (0x00001EB8)), NVIDIA)"):
//   film: the reload commits after 0.17, 0.22, 0.22 s (three reloads, median 0.22 s) and 0.17 s in the
//     first job; a seated film page is given 341 pictures in 12 s there (61 to 66 s a picture here).
//   rough: 0.11, 0.09, 0.18 s (three reloads, median 0.11 s). The first job's one rough reload read
//     5.34 s, over the bar; it did not come again in seven later rough reloads (0.08 to 0.18 s); its
//     cause is UNKNOWN.
//   Any other card, a headed browser, a headset: UNKNOWN (none was read).
//
// THE ROUGH CASE IS RED BY NAME HERE (B3881 (2), Dec 8, 2026, 11:17 AM MT). Its title used to carry no clause,
// and the head above gave rough 1.11 to 3.28 s before the bar. In this file on this machine (software
// drawing) it read 4.46 s (the file's read ended 8:56 AM), 5.17 s (ended 10:08 AM), and alone three times at 10:36 to 10:38 AM MT with
// the machine's load 0.93 to 0.99 before each: 4.60 s (passed), 5.05 s and 5.14 s (failed). The bar of 5 s
// is not moved and no time-out is lengthened; the title now says so.
//
// THIS FILE ITSELF ON THE CARD (B3976, B3997; MEASURED Dec 8, 2026, 12:33 to 12:38 PM MT). Until now the titles
// gave the card's reads as "outside this file" (the row's steps, written again in another language). Now
// they give this file's own runs, and each number in a title names its machine:
//   the builder's machine: the cloud machine these rows are built on, no graphics card, drawer "ANGLE
//     (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)". Film
//     64.56 to 66.66 s in this file (red every time); rough as said above.
//   a cloud machine with a Tesla T4 card: one job, this file run by vitest, unchanged, on a folder built
//     from this line merged with the upper line's 6189dcc7. tools/lib/browser.mjs was not changed either:
//     a launcher outside the repo, named by VRPOKER_BROWSER (tools/lib/paths.mjs), took
//     --use-angle=swiftshader and --enable-unsafe-swiftshader out of the flags and put the card's in.
//     2 passed (2) in all six runs:
//       --use-angle=vulkan --enable-gpu, the repo's browser build 1255, three runs: film 0.31, 0.40,
//         0.25 s; rough 0.10, 0.08, 0.14 s; drawer "ANGLE (NVIDIA, Vulkan 1.4.357 (NVIDIA Tesla T4
//         (0x00001EB8)), NVIDIA)"
//       the same flags, the headless shell of build 1255, one run: film 0.08 s; rough 0.03 s
//       the same flags, the headless shell of build 1148, one run: film 0.44 s; rough 0.37 s
//       --use-angle=gl-egl --enable-gpu, build 1255, one run: film 0.19 s; rough 0.09 s; drawer "ANGLE
//         (NVIDIA Corporation, Tesla T4/PCIe/SSE2, OpenGL ES 3.2)"
//   A run before those (12:00 PM MT) fell 2 failed (2) at "window.vrPoker.seated is not a function": the
//   launcher had also added --enable-features=Vulkan,DefaultANGLEVulkan,VulkanFromANGLE, with which that
//   browser gave no WebGL2 ("This browser cannot draw the game: WebGL2 is not available."). On that
//   failure the page leaves Sit down enabled, so this file's wait for Sit passes and seated() is not there.
//   Any other machine, any other card, a headed browser, a headset: UNKNOWN (none was read by me).
//
// THE TITLES CARRY NO READ'S NUMBER FROM HERE (B4014 (1), Dec 8, 2026, 1:14 PM MT). CORRECTION: the film title
// said "64.56 to 66.66 s" and the block above "Film 64.56 to 66.66 s in this file (red every time)". This file
// had read 67.55 s before that (6:39 AM) and read 63.31 s after it (12:56 PM); a number in a title is out of
// date with the next read. The titles now give the class of each machine's reads only, and every read of this
// file is listed here with its tree and the time it ended (MT, Dec 8, 2026). No bar moves, no time-out is
// lengthened, no mark is added.
// EVERY READ OF THIS FILE ON THE BUILDER'S MACHINE (software drawing, no graphics card; MEASURED; "tree" is the
// commit the row file and the built folder are from; where the hash was not written down at the read it says so):
//   6:39 AM   film 67.55 s  rough 4.61 s   agent/page-brand, the row's first read; hash not written down
//   6:53 AM   film 65.40 s  rough 3.57 s   on the upper line (the read's file is named for it); hash not written down
//   6:57 AM   film 65.61 s  rough 4.56 s   agent/page-brand; hash not written down
//   8:56 AM   film 66.66 s  rough 4.46 s   agent/page-brand at or beside 1c8484f2; hash not written down
//   10:08 AM  film 64.56 s  rough 5.17 s   agent/page-brand, before b2ffd380; hash not written down
//   10:36 AM  rough alone 4.60 s; 10:37 AM rough alone 5.05 s; 10:38 AM rough alone 5.14 s   agent/page-brand;
//             hash not written down
//   11:19 AM  film 66.30 s  rough 4.71 s   agent/page-brand 34209cd1
//   11:27 AM  film 66.15 s  rough 4.82 s   34209cd1 merged with the upper line's c833bf2b (not pushed)
//   11:38 AM  rough 5.95 s, through a launcher that passes the flags on unchanged; the film number of that
//             read was not kept; the same tree, hash not written down
//   12:56 PM  film 63.31 s  rough 4.86 s   row file from 95a79816 merged with the upper line's 51255446 (not
//             pushed), built folder from the upper line's 0d14b368
//   1:14 PM   film 68.92 s  rough 5.17 s   row file and built folder from the upper line's dfd75a58
//   3:45 PM   film 62.94 s  rough 4.49 s   row file from e0043d8a, in the browser page group read whole (that
//             read ended 3:45:01 PM); built folder of 2:24:04 PM from agent/page-brand (only tests differ in the
//             commits after it)
//   4:56 PM   film 60.94 s  rough 4.79 s   row file from 45a9c125 with B4225's lines below already in the head
//             and these two lines not yet (comments only), the same built folder; the file alone, 1 failed |
//             1 passed (2), 169.39 s, ended 4:56:58 PM
//   5:39 PM   film 62.94 s  rough 4.45 s   row file as in the B4241 (1) commit over d19649db (the close moved
//             into the rough case's finally) with these two lines not yet in the head (comments only), the
//             same built folder; the file alone, 1 failed | 1 passed (2), 170.19 s, ended 5:39:28 PM
//   8:15 PM   film 67.48 s  rough 5.03 s   row file as in the B4478 (2) TEST commit before its print was
//             widened by one count (not pushed in that form; the two reload rows are the same lines in both)
//             and before the B4478 (1) lines of this head (comments only); built folder of 7:53:49 to
//             7:54:10 PM from the upper line's e2d1b74e, which does not hold this row file's line; the file
//             alone, 2 failed | 1 passed (3), 281.98 s, ended 8:15:15 PM. The new row's reads are below.
//   So film reads 60.94 to 68.92 s in thirteen reads, over 60 s in every one; rough reads 3.57 to 5.95 s in
//   seventeen, on both sides of 5 s. (Before 3:45 PM this line said 63.31 to 68.92 s in nine and thirteen;
//   before 8:15 PM, twelve and sixteen.)
// EVERY READ OF THIS FILE ON A CLOUD MACHINE WITH A TESLA T4 CARD (MEASURED; one job each; the launcher outside
// the repo as said above; drawer "ANGLE (NVIDIA, Vulkan 1.4.357 (NVIDIA Tesla T4 (0x00001EB8)), NVIDIA)" unless said):
//   12:00 PM  three runs, 2 failed (2) each: the launcher's own --enable-features line, no WebGL2, not drawn
//             by the card (said above). Folder from 34209cd1 merged with the upper line's 6189dcc7.
//   12:33 to 12:38 PM  six runs, 2 passed (2) each, the same folder: film 0.31, 0.40, 0.25, 0.08, 0.44,
//             0.19 s; rough 0.10, 0.08, 0.14, 0.03, 0.37, 0.09 s (by flag set above)
//   12:48 to 12:50 PM  three runs, 2 passed (2) each, row file and folder from the upper line's 0d14b368:
//             film 0.26, 0.29, 0.33 s; rough 0.05, 0.06, 0.06 s
//   1:06 to 1:08 PM    three runs, 2 passed (2) each, row file and folder from the upper line's dfd75a58:
//             film 0.28, 0.45, 0.35 s; rough 0.09, 0.07, 0.20 s
//   So, drawn by the card, film reads 0.08 to 0.45 s and rough 0.03 to 0.37 s in twelve runs of this file.
//   NOT this file: the row's steps outside it (above) read rough 5.34 s once on the card in the first job;
//   that one stays UNKNOWN by name and has not come again.
//   Any other machine, any other card, a headed browser, a headset: UNKNOWN.
//
// B4225 (2): THE FILM RELOAD PHASE BY PHASE ON SOFTWARE DRAWING. One read, MEASURED Dec 8, 2026, 4:46:00 to
// 4:52:21 PM MT, alone on the builder's machine (load 0.23 before), the folder built from agent/page-brand at
// 2:24:04 PM (only tests differ between that build and 45a9c125), Chrome for Testing at 1280x720,
// ?tier=film&seed=7&sw=0 behind a no-store server, seated 2 s, then reloaded. NOT this file: the row's steps
// in a script outside the repo that also times the page's own calls. Drawer "ANGLE (Google, Vulkan 1.3.0
// (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)". Seconds from the reload being asked:
//   before the new document is taken   0 to 64.17 s: the document's ask is at the server at 0.10 s and the
//             document is whole at 0.10 s; the commit is at 64.17 s; meanwhile the drawer process used 227.56 s
//             of processor and the page's process 3.33 s. No page file is asked for in this part.
//   fetch     64.35 to 80.75 s, 53 files, 125.57 MB; the script, shapes and pictures (32 files, 87.86 MB of
//             js, glb, webp) are in by 65.15 s; the six sound packs (26.40 MB) run on to 80.75 s
//   parse     pictures decoded 65.08 to 68.07 s (138 decodes); sound decoded 65.88 to 80.85 s (499 decodes);
//             10.68 s of script on the page thread between the commit and Sit offered
//   upload    pictures 65.28 to 79.73 s (499 calls, 1.16 s on the page thread); shapes 69.20 to 79.73 s
//             (1,177 calls, 0.02 s); 99 programs made 69.31 to 79.73 s, the page waiting 8.83 s in all on the
//             drawer for their results (longest single wait 1.29 s)
//   first frame   the page's first frame tick 64.35 s; its first draw call 69.41 s (5.24 s after the commit);
//             Sit offered 80.82 s (16.65 s after the commit). When the first picture reached the screen:
//             UNKNOWN (the page thread cannot see it; no picture was taken).
//   So the bar of this file (ask to commit) is on the first part only; fetch, parse, upload and first frame
//   together are the 16.65 s after it. The first load of the same run offered Sit at 35.71 s; an earlier run
//   on an older folder read 20.07 s; that difference is not looked into.
// B4478 (1): A CORRECTION OF THIS HEAD, AND THE READS BEHIND IT (comments only; no step, bar, title or limit
// is touched). All MEASURED Dec 8, 2026, 7:18 to 7:52 PM MT on the builder's machine, each alone, software
// drawing (the drawer named above), 4 processors, 1280x720, ?tier=film&seed=7&sw=0 behind a no-store server,
// the folder built 7:17:11 to 7:17:33 PM from the upper line's bacbade6 (tree 8c268097). NOT this file: the
// row's steps in a script outside the repo that also times the page's own calls. Rough was not read this way.
//   WHAT WAS WRONG ABOVE. (a) "Seated for 2 s" is what the steps say, not when the reload is asked on film
//   under software drawing. The row's own ask for the drawer's name, between the 2 s and the reload (the line
//   "const machine"), is an ask of the drawer and is answered only when the frame in work is drawn: it stood
//   65.84 s in the one read that timed it, and the reload was asked 67.93 s after the press. (b) "A film page
//   reloaded before sitting commits in 0.23 s" does not hold for a page with a frame in work: at the lobby,
//   2.15 s after Sit was offered, no press and no ask of the drawer, the reload committed after 64.75 s. How
//   the 0.23 s was asked was not written down (UNKNOWN); it fits a reload asked after the same name ask had
//   returned, and three reads of that today gave 0.32, 0.24 and 0.24 s. (c) So "the wait is the rest of one
//   picture of the seated table" is too narrow: the wait is the frame in work at the time of the ask, seated
//   or not.
//   THE READS, seconds from the reload being asked to the commit:
//     the row's steps with the name ask   65.07, 63.69, 65.83, 67.15, 64.21 s (five reads; the first ran
//             7:18:43 to 7:24:46 PM, the last ended 7:52:47 PM). In these the old page's beforeunload came
//             6.63 to 10.54 s after the ask (three reads) and its pagehide 9.07 and 10.58 s (two reads); what
//             the page's thread does in those seconds is UNKNOWN.
//     no name ask, a frame in work        seated, asked 2.08 s after the press: 65.36 s; beforeunload 0.01 s,
//             pagehide 0.03 s (7:47:25 to 7:48:51 PM). Not seated, asked 2.15 s after Sit was offered:
//             64.75 s; 0.01 s and 0.03 s (7:48:51 to 7:50:17 PM).
//     no frame in work                    asked after a 1 px read-back of the picture had returned (the
//             read-back itself stood 64.20 s seated and 66.53 s at the lobby): 0.21 s seated, 0.25 s at the
//             lobby.
//   The document's ask is at the server 0.03 s after the reload is asked and the document is whole at 0.03 s
//   (the first read); the drawer's process used 225.57 to 232.21 s of processor before the commit (four
//   reads), the page's 5.29 s (one read).
//   One film frame costs the software drawer 62 to 66 s here (62.5, 64.20, 65.84, 66.53 s): 4,641 draw calls
//   before the seat (16 samples of 290, and 1), 2,608 of them into the four shadow maps; rough 80 calls
//   (MEASURED 8:05 to 8:06 PM, the folder from the upper line's e2d1b74e).
//   So no film reload time read on a machine without a card speaks for a machine with one; it does speak for
//   a player whose browser draws in software. On a card today: UNKNOWN (the T4 reads above are of the
//   morning's trees).
// B4478 (2): THE NEW ROW'S READS (this file; MEASURED Dec 8, 2026; the builder's machine, software drawing;
// the built folder of 7:53:49 to 7:54:10 PM from the upper line's e2d1b74e). Its bar of 0.25 s was written
// before the first of these. Seconds after the reload was asked, ended: beforeunload, pagehide:
//   8:15 PM   film 0.023, 0.042 (committed 67.35 s)   rough 0.006, 0.017 (committed 5.13 s)   in the file
//             read whole (the read of 8:15 PM in the list above); 0 frames given between the press and the
//             reload on both tiers
//   8:17 PM   film 0.011, 0.021 (committed 68.68 s)   rough 0.008, 0.024 (committed 5.68 s)   the row alone
//             (-t "B4478"), 1 passed | 2 skipped (3), 108.51 s, 8:15:50 to 8:17:39 PM, the load figure 2.40
//             at its start (the whole read had ended 35 s before); 66 and 55 frames given before the press,
//             0 between the press and the reload on both tiers
//   The row has passed in both reads. NEVER SEEN RED, said by name: no tree has been tried in which the
//   page's own leave is slow, so that this row tells one from the other is UNKNOWN. On a card: UNKNOWN.
//   The two commit times printed by this row (film 67.35 and 68.68 s, rough 5.13 and 5.68 s) are not in
//   the count of the reload rows' reads above.
// B4561 (2): THE ROW "NO SHADER PROGRAM IS FIRST BUILT IN THE FIRST SIX FRAMES GIVEN AFTER THE PRESS" (this
// file; MEASURED Dec 8, 2026; the builder's machine, software drawing). Its bar of 0 on both tiers was written
// before any mend. "First built": linked after the press from two sources that no link before the press had.
// The window ends at the sixth frame given after the press; what is first built later is NOT read by it.
//   9:41 PM   RED on both tiers (the row alone, -t "B4561", 1 failed | 3 skipped (4), 239.50 s, 9:41:34 to
//             9:45:34 PM, the load figure 0.24 at its start; the built folder of the merge cc39f475, which is
//             9c4444f9 with the upper line's cacd6ae6, main script index-Biq_BxHE.js):
//             film: 102 programs linked before the press, 1 first built after it: a MeshPhysicalMaterial
//               with a map and an emissive map and no alpha test, after the fourth frame, 130.77 s after
//               the press; the page's thread stood 0.012 s in the asks for its result. By the source it is
//               a lit words sheet of src/ui/words3d.ts, which gets its map when it is first shown.
//             rough: 59 before, 1 first built after: a MeshBasicMaterial with a map and vertex colours,
//               after the second frame, 7.92 s after the press; the thread stood 4.805 s in its asks. By
//               the source it is the unlit words batch of src/ui/roughbatch.ts, hidden until its first
//               words. 2 more were linked again from sources linked before the press (two MeshDepthMaterial
//               of the shadow pass), the thread 0.002 and 0.001 s in their asks: printed, not judged.
//   WHAT THIS ROW DOES NOT SAY. In the reload rows' own steps no frame is given between the press and the
//   reload (0 on both tiers in the reads above), so no program is linked in their window and this row's
//   programs are not what the reload waits for. On a Tesla T4 card programs are linked after the press too
//   (film 1, rough 3 in the 2 s seated; the thread 0.002 to 0.118 s in their asks; their sources not read
//   there, so whether they are these: UNKNOWN).
//   THE TRIAL f78e5764 (three edits in src: core/sampler.ts compileRest; capture/api.ts one call of it for
//   each scene after the idle lobby frame; ui/words3d.ts a 1 px white map worn by the 3D words from the
//   start). MEASURED Dec 8 and 9, 2026, the builder's machine, software drawing, each read alone:
//   12:29 AM  RED on 2a9e2358's own built folder (main script index-D4C4TAzm.js; the row alone, 1 failed |
//             3 skipped (4), 12:29:46 to 12:33:41 AM): film 99 programs linked before the press, 1 first
//             built after it; rough 58, 1.
//   12:06 AM  GREEN on f78e5764's own built folder (index-B54elYwl.js; the file whole, 1 failed | 3 passed
//             (4), 12:06:28 to 12:15:09 AM; the one red is the film reload row): film 106 before, 0 after;
//             rough 64, 0.
//   Earlier, Dec 8, on the folders of the merges with the upper line's a9697fba: without the trial RED
//   (the file whole, 10:11:53 to 10:20:36 PM; film 102, 1; rough 59, 1); with it GREEN (the row alone,
//   9:49:26 to 9:53:28 PM, film 110, 0; rough 66, 0; and the file whole, 9:59:16 to 10:09:04 PM).
//   The seat stills (room.v1, frame 33) of 2a9e2358's folder and of f78e5764's are byte-identical on both
//   tiers (12:35:08 to 12:46:21 AM; film 2faf2d241d2b, rough 46a14f539921).
//   The trial moves neither reload row (next).
// B4669 (2): WHERE THE RELOAD'S SECONDS GO UNDER SOFTWARE DRAWING (MEASURED Dec 8 and 9, 2026, 11:46 PM to
// 12:05 AM MT, the builder's machine, f78e5764's own built folder, one read each, each alone; a reader outside
// the repo with this file's launch, server and steps, the page's own calls counted from outside by an init
// script, no browser trace, no change in src).
//   None of them is the new page's. The browser commits the new document only when the drawer has finished
//   what the old page had already sent it.
//   film:  by the row's steps the commit came after 59.84 s. With one step added before the reload (the old
//          page is given no more frames, and the drawer is asked for an answer that waits for all it was
//          sent, getError) that ask waited 60.62 s and the commit then came after 0.24 s. Given three seated
//          frames one at a time, the drawer took 61.04, 60.45 and 61.88 s for each (about 4,650 draw calls
//          a frame; no program call in the third): plain drawing, every frame.
//   rough: the ask waited 3.87 s and the commit then came after 0.14 s; three frames 3.74, 3.60 and 3.43 s
//          (82 draw calls a frame).
//   The row's own ask of the drawer's name, made before its clock starts, waited 64.97 s on film: at the
//   press the drawer still owed the lobby's first frame. The row with no ask of the drawer reads the same
//   for that reason.
//   So under software the film row reads about one film frame (over 60 s) whatever is done before the
//   press, and the rough row one rough frame (about 3.5 s) and what the page's thread is standing in when
//   it is asked: 4.42, 4.90, 4.51 and 5.56 s that night, on both sides of the bar.
//   The new page after its commit, film: 53 files, 131,674,333 B, the last ended 16.9 s; 138 pictures
//   decoded by 3.9 s; 13,762 program calls, 7.25 s on the page's thread; 1,676 uploads, 2.02 s; the first
//   draw call at 5.3 s; Sit offered 17.0 s. The page's side only.
//   Also read there, not judged by any row: a seated film frame sends 641 upload calls, 1,003,296 B, each
//   of its 41 loads sixteen times with the same bytes (once for each sample); rough 49 calls, 89,128 B.
//   WHAT THIS DOES NOT SAY: the same on a card. The Tesla T4 reads above are of older folders; these
//   folders on a card: UNKNOWN.
// WHOSE BAR THE 5 s IS. It was written on the builder's machine before any mend (above). A search for
// "reload" in kit/ and config/ at 45a9c125 finds no budget for it (two unrelated lines in kit/PROGRESS.md), so
// it is taken from no headset budget and from no reading on a headset; and software drawing does not meet it
// on film in any read above. A headset: UNKNOWN. The bar does not move.
import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { extname, normalize, resolve } from "node:path";
import { distForThisTree, distOfTree } from "../tools/lib/diststamp.mjs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser } from "playwright-core";
// @ts-expect-error plain .mjs helper, no types
import { launch } from "../tools/lib/browser.mjs";

// B8022 (a): 5 s is no bar any more; it is printed beside the seconds read, as what the bar was.
const BAR_S = 5;
// B8022 (a): the bar by frames. It is the leave's own bar of the B4478 row below (0.25 s for beforeunload and
// for pagehide) counted in frames at the 60 a second a page is given at most: 15 frames between the ask and
// each of the two. Read before it was set (b0bee78b, software drawing, callbacks counted, two a frame):
// film 2 and 4 callbacks, rough 2 and 4.
const FRAMES_BAR = 15;
const SEATED_FOR_MS = 2000;
const distDir = resolve(process.cwd(), "dist");
const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".glb": "model/gltf-binary",
  ".ogg": "audio/ogg",
  ".bin": "application/octet-stream",
};

describe("B3635 (4): a seated page reloaded takes the new document; judged by frames since B8022 (a), the seconds printed (no worker, Cache-Control: no-store)", () => {
  let server: Server;
  let browser: Browser;
  let baseUrl = "";

  beforeAll(async () => {
    // B4837: built anew also when the stamp beside dist is not the tree this runs on (before: only when a part was missing).
    distForThisTree({ root: process.cwd(), command: "npm run build", present: () => existsSync(resolve(distDir, "packs/manifest.json")) });
    server = createServer((req, res) => {
      const p = decodeURIComponent((req.url || "/").split("?")[0]);
      const file = resolve(distDir, `.${normalize(p.endsWith("/") ? `${p}index.html` : p)}`);
      if (!file.startsWith(distDir) || !existsSync(file) || !statSync(file).isFile()) {
        res.writeHead(404, { "cache-control": "no-store" });
        res.end("not found");
        return;
      }
      const body = readFileSync(file);
      res.writeHead(200, { "content-type": MIME[extname(file).toLowerCase()] || "application/octet-stream", "content-length": body.length, "cache-control": "no-store" });
      res.end(body);
    });
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", () => r()));
    baseUrl = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
    const launched = await launch({ width: 1280, height: 720, frameLimit: true });
    browser = launched.browser;
    await launched.page.close();
  }, 240_000);

  // B4241 (1), a TEST change, the same as tests/page.contextlost's (fc4f7f78) and tests/page.soundlist's
  // (d3731cbf): the browser and the server are closed inside the last case's own body and its own limit when the
  // file is read whole; this hook then has nothing left to close. No limit is changed. Why: files of this shape
  // fell on "Hook timed out in 10000ms" in whole reads of the page group (Dec 8, 2026, the third reader's,
  // STATED by the lead); this file has not been seen to fall that way. A read that leaves the last case out
  // still closes here, under the hook's own limit.
  let closed = false;
  const closeAll = async () => {
    if (closed) return;
    closed = true;
    await browser?.close();
    if (server) await new Promise<void>((r) => server.close(() => r()));
  };
  afterAll(async () => {
    await closeAll();
  });

  const read = async (tier: string) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    try {
      // B8022 (a): the frames the page is given are counted (the same wrap as the B4478 row's below), and the
      // count is kept in sessionStorage when the page's beforeunload and pagehide begin, so that the new
      // document can be asked for it after the commit.
      await context.addInitScript(() => {
        // A frame is one time stamp: every callback of one frame is handed the same one, so two callbacks
        // asked for in one frame count once.
        const state = { frames: 0, calls: 0, stamp: -1 };
        (window as unknown as { __b8022?: { frames: number } }).__b8022 = state;
        const keep = (k: string) => {
          try {
            const o = JSON.parse(sessionStorage.getItem("b8022.reload") || "{}") as Record<string, number>;
            if (!(k in o)) o[k] = state.frames;
            sessionStorage.setItem("b8022.reload", JSON.stringify(o));
          } catch {
            // no storage: the row then finds no count and fails on that
          }
        };
        for (const ev of ["beforeunload", "pagehide"]) window.addEventListener(ev, () => keep(ev), true);
        const raf = window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame = (cb: FrameRequestCallback) =>
          raf((t) => {
            state.calls++;
            if (t !== state.stamp) {
              state.stamp = t;
              state.frames++;
            }
            cb(t);
          });
      });
      const page = await context.newPage();
      const t0 = Date.now();
      await page.goto(`${baseUrl}/?tier=${tier}&seed=7&sw=0`, { waitUntil: "commit", timeout: 120_000 });
      await page.waitForFunction(
        () => {
          const b = document.querySelector<HTMLButtonElement>("#sit");
          return !!b && !b.disabled && b.getAttribute("aria-busy") !== "true";
        },
        null,
        { timeout: 180_000, polling: 100 },
      );
      const sitOffered = (Date.now() - t0) / 1000;
      await page.evaluate(() => document.querySelector<HTMLButtonElement>("#sit")!.click());
      await page.waitForFunction(() => (window as unknown as { vrPoker: { seated(): boolean } }).vrPoker.seated(), null, { timeout: 60_000 });
      await new Promise((r) => setTimeout(r, SEATED_FOR_MS));
      // The machine, in the page's own words (the graphics driver's name: "SwiftShader" is software drawing, no graphics card).
      // B8022 (a): the same one ask as before, at the same place; it now also gives the count of frames at the ask.
      const { machine, framesAtAsk } = await page.evaluate(() => {
        const w = window as unknown as { vrPoker: { info(): { renderer?: unknown } }; __b8022: { frames: number } };
        sessionStorage.removeItem("b8022.reload");
        return { machine: String(w.vrPoker.info().renderer ?? "unknown"), framesAtAsk: w.__b8022.frames };
      });
      const t1 = Date.now();
      await page.reload({ waitUntil: "commit", timeout: 300_000 });
      const commit = (Date.now() - t1) / 1000;
      await page.waitForFunction(() => !!(window as unknown as { __b8022?: unknown }).__b8022, null, { timeout: 60_000 });
      const after = await page.evaluate(() => ({
        kept: sessionStorage.getItem("b8022.reload") || "{}",
        kind: String((performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type ?? "unknown"),
      }));
      const kept = JSON.parse(after.kept) as Record<string, number>;
      const since = (k: string) => (typeof kept[k] === "number" ? kept[k] - framesAtAsk : Number.NaN);
      const out = { commit, framesToLeave: since("beforeunload"), framesToHide: since("pagehide"), kind: after.kind };
      console.info(
        `B3635 (4) ${tier}: Sit offered ${sitOffered.toFixed(2)} s after the address; ${framesAtAsk} frames given before the reload was asked; the old page was given ${out.framesToLeave} frames between the ask and its beforeunload, ${out.framesToHide} between the ask and its pagehide (bar ${FRAMES_BAR}); the new document is a ${out.kind}; MEASURE, not judged (B8022 (a)): reload of the seated page committed after ${commit.toFixed(2)} s (${BAR_S} s was the bar until Dec 15, 2026); drawn by: ${machine}`,
      );
      return out;
    } finally {
      await context.close();
    }
  };

  // B4837: the folder these rows read is the tree's own. The stamp the build leaves beside dist names the commit
  // and the uncommitted changes it was built from; this row is red when that is not the tree it runs on.
  it("B4837: the dist these rows read was built from the tree they run on (its commit and its uncommitted changes, by the stamp beside dist)", () => {
    const read = distOfTree({ root: process.cwd() });
    expect(read.why).toBe("");
    expect(read.ok).toBe(true);
  });

  it("film: the reload of a seated page is committed, by frames: the old page is given at most 15 frames between the ask and its leave, and the new document is a reload (B8022 (a); the seconds are printed, not judged: over 60 s on the builder's machine under software drawing in every read, under 5 s on a Tesla T4 card in every read drawn by the card; other cards UNKNOWN; the reads are in the head)", async () => {
    const got = await read("film");
    expect.soft(got.framesToLeave, "film: frames given between the ask and beforeunload").toBeLessThanOrEqual(FRAMES_BAR);
    expect.soft(got.framesToHide, "film: frames given between the ask and pagehide").toBeLessThanOrEqual(FRAMES_BAR);
    expect.soft(got.kind, "film: the new document's kind of navigation").toBe("reload");
  }, 600_000);

  // B4478 (2), a TEST row of its own (Dec 8, 2026). The two rows around it ask the page for its drawer's name
  // between the seat and the reload (the line "const machine" above, which stays where it is); on film under
  // software drawing that one ask waits until the frame in work is drawn. This row asks nothing of the drawer
  // between the press and the reload, so on software drawing the reload is asked with a frame in work, and it
  // reads the old page's own part of the leave: how long after the reload is asked the page's beforeunload and
  // pagehide have ended. It does not read the commit; the two rows around it do.
  // THE BAR, written before this row was read in this file: each of the two has ended within 0.25 s of the ask,
  // on film and on rough (B4478 (2), the lead's). What was read before the bar, outside the repo, the builder's
  // machine, software drawing, film only, the folder built from the upper line's bacbade6 (MEASURED Dec 8, 2026,
  // 7:47 to 7:50 PM MT, one read each): seated, asked 2.08 s after the press, beforeunload 0.01 s and pagehide
  // 0.03 s after the ask (commit 65.36 s); not seated, asked 2.15 s after Sit was offered, 0.01 s and 0.03 s
  // (commit 64.75 s). Rough: not read before the bar.
  // HOW: a first listener (capturing) and a last listener (added once Sit is offered, after the page's own) on
  // window for each event write the clock to sessionStorage under "b4478.leave"; the new document is asked for
  // it after the commit. "Ended" is the last listener's time. The clocks are this machine's on both sides.
  // The page is also asked how many frames it was given before the press and between the press and the
  // reload; both are printed, not judged (a count before the press shows the counter counts; 0 after it means
  // no frame callback was begun between the press and the reload).
  const LEAVE_BAR_S = 0.25;
  const leave = async (tier: string) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    try {
      await context.addInitScript(() => {
        const w = window as unknown as { __b4478?: { frames: number; last(): void } };
        const note = (k: string) => {
          try {
            const o = JSON.parse(sessionStorage.getItem("b4478.leave") || "{}") as Record<string, number>;
            if (!(k in o)) o[k] = Date.now();
            sessionStorage.setItem("b4478.leave", JSON.stringify(o));
          } catch {
            // no storage: the row then finds no times and fails on that
          }
        };
        const state = {
          frames: 0,
          last: () => {
            for (const ev of ["beforeunload", "pagehide"]) window.addEventListener(ev, () => note(`${ev}.last`));
          },
        };
        w.__b4478 = state;
        for (const ev of ["beforeunload", "pagehide"]) window.addEventListener(ev, () => note(`${ev}.first`), true);
        const raf = window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame = (cb: FrameRequestCallback) =>
          raf((t) => {
            state.frames++;
            cb(t);
          });
      });
      const page = await context.newPage();
      await page.goto(`${baseUrl}/?tier=${tier}&seed=7&sw=0`, { waitUntil: "commit", timeout: 120_000 });
      await page.waitForFunction(
        () => {
          const b = document.querySelector<HTMLButtonElement>("#sit");
          return !!b && !b.disabled && b.getAttribute("aria-busy") !== "true";
        },
        null,
        { timeout: 180_000, polling: 100 },
      );
      const framesAtPress = await page.evaluate(() => {
        const s = (window as unknown as { __b4478: { frames: number; last(): void } }).__b4478;
        s.last();
        sessionStorage.removeItem("b4478.leave");
        document.querySelector<HTMLButtonElement>("#sit")!.click();
        return s.frames;
      });
      await page.waitForFunction(() => (window as unknown as { vrPoker: { seated(): boolean } }).vrPoker.seated(), null, { timeout: 60_000 });
      await new Promise((r) => setTimeout(r, SEATED_FOR_MS));
      // No ask of the drawer here. This ask is answered by the page's script alone.
      const framesSince = (await page.evaluate(() => (window as unknown as { __b4478: { frames: number } }).__b4478.frames)) - framesAtPress;
      const t1 = Date.now();
      await page.reload({ waitUntil: "commit", timeout: 300_000 });
      const commit = (Date.now() - t1) / 1000;
      await page.waitForFunction(() => !!(window as unknown as { __b4478?: unknown }).__b4478, null, { timeout: 60_000 });
      const times = JSON.parse(await page.evaluate(() => sessionStorage.getItem("b4478.leave") || "{}")) as Record<string, number>;
      const after = (k: string) => (typeof times[k] === "number" ? (times[k] - t1) / 1000 : Number.NaN);
      const out = { beforeunload: after("beforeunload.last"), pagehide: after("pagehide.last"), beforeunloadFirst: after("beforeunload.first"), pagehideFirst: after("pagehide.first"), commit, framesSince };
      console.info(
        `B4478 (2) ${tier}: frames given before the press ${framesAtPress}, between the press and the reload ${framesSince}; after the reload was asked: beforeunload began ${out.beforeunloadFirst.toFixed(3)} s, ended ${out.beforeunload.toFixed(3)} s; pagehide began ${out.pagehideFirst.toFixed(3)} s, ended ${out.pagehide.toFixed(3)} s (bar ${LEAVE_BAR_S} s each); committed after ${commit.toFixed(2)} s (not judged here)`,
      );
      return out;
    } finally {
      await context.close();
    }
  };

  it("film and rough, no ask of the drawer between the press and the reload: the old page's own beforeunload and pagehide have each ended within 0.25 s of the reload being asked (B4478 (2); the commit is not judged here; the reads are in the head)", async () => {
    const film = await leave("film");
    const rough = await leave("rough");
    expect.soft(film.beforeunload, "film: beforeunload ended, s after the ask").toBeLessThanOrEqual(LEAVE_BAR_S);
    expect.soft(film.pagehide, "film: pagehide ended, s after the ask").toBeLessThanOrEqual(LEAVE_BAR_S);
    expect.soft(rough.beforeunload, "rough: beforeunload ended, s after the ask").toBeLessThanOrEqual(LEAVE_BAR_S);
    expect.soft(rough.pagehide, "rough: pagehide ended, s after the ask").toBeLessThanOrEqual(LEAVE_BAR_S);
  }, 900_000);

  // B4561 (2): which shader programs are first built after the press. Every linkProgram the page makes is
  // written down with its two sources (their lengths and a hash of each). "First built after the press": linked
  // after the press from a pair of sources that no link before the press had. A program linked after the press
  // from a pair that was linked before it is printed, not judged. The window is from the press until six
  // frames have been given after it (one counter of the row's own, one count a frame); what is first built
  // later than that is not read by this row. The seconds the page's thread stands in the asks for each such
  // program's result are printed, not judged. The bar: 0 on both tiers.
  const FRAMES_WATCHED = 6;
  type Linked = { name: string; kind: string; marks: string; frame: number; s: number; stood: number };
  const built = async (tier: string) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    try {
      await context.addInitScript(() => {
        type Rec = { name: string; kind: string; marks: string; key: string; at: number; frame: number; after: boolean; stood: number };
        const state = { frames: 0, press: -1, framesAtPress: 0, links: [] as Rec[] };
        (window as unknown as { __b4561: typeof state }).__b4561 = state;
        const hash = (t: string) => {
          let h = 2166136261;
          for (let i = 0; i < t.length; i++) {
            h ^= t.charCodeAt(i);
            h = Math.imul(h, 16777619);
          }
          return `${t.length}.${(h >>> 0).toString(16)}`;
        };
        const sourceOf = new WeakMap<object, string>();
        const isVertex = new WeakMap<object, boolean>();
        const pairOf = new WeakMap<object, { v: string; f: string }>();
        const recOf = new WeakMap<object, Rec>();
        type Fn = (this: unknown, ...a: unknown[]) => unknown;
        const w = window as unknown as Record<string, { prototype: Record<string, Fn> } | undefined>;
        for (const C of [w.WebGL2RenderingContext, w.WebGLRenderingContext]) {
          if (!C) continue;
          const p = C.prototype;
          const createShader = p.createShader;
          p.createShader = function (this: unknown, ...a: unknown[]) {
            const sh = createShader.apply(this, a);
            if (sh) isVertex.set(sh as object, a[0] === 0x8b31);
            return sh;
          };
          const shaderSource = p.shaderSource;
          p.shaderSource = function (this: unknown, ...a: unknown[]) {
            if (a[0]) sourceOf.set(a[0] as object, String(a[1]));
            return shaderSource.apply(this, a);
          };
          const attachShader = p.attachShader;
          p.attachShader = function (this: unknown, ...a: unknown[]) {
            if (a[0] && a[1]) {
              const pair = pairOf.get(a[0] as object) ?? { v: "", f: "" };
              if (isVertex.get(a[1] as object)) pair.v = sourceOf.get(a[1] as object) ?? "";
              else pair.f = sourceOf.get(a[1] as object) ?? "";
              pairOf.set(a[0] as object, pair);
            }
            return attachShader.apply(this, a);
          };
          const linkProgram = p.linkProgram;
          p.linkProgram = function (this: unknown, ...a: unknown[]) {
            const out = linkProgram.apply(this, a);
            if (a[0]) {
              const pair = pairOf.get(a[0] as object) ?? { v: "", f: "" };
              const def = (k: string) => (new RegExp(`#define ${k} (\\S+)`).exec(pair.f) ?? new RegExp(`#define ${k} (\\S+)`).exec(pair.v) ?? [])[1] ?? "(none)";
              const marks = ["USE_MAP", "USE_COLOR", "USE_COLOR_ALPHA", "USE_ALPHATEST", "USE_SKINNING", "USE_INSTANCING", "USE_SHADOWMAP", "OPAQUE", "DOUBLE_SIDED", "FLIP_SIDED"]
                .filter((k) => new RegExp(`^\\s*#define ${k}\\b`, "m").test(pair.f) || new RegExp(`^\\s*#define ${k}\\b`, "m").test(pair.v))
                .join(" ");
              const rec: Rec = { name: def("SHADER_NAME"), kind: def("SHADER_TYPE"), marks, key: `${hash(pair.v)}/${hash(pair.f)}`, at: performance.now(), frame: state.frames, after: state.press >= 0, stood: 0 };
              state.links.push(rec);
              recOf.set(a[0] as object, rec);
            }
            return out;
          };
          for (const m of ["getProgramParameter", "getProgramInfoLog", "getUniformLocation", "getActiveUniform", "getActiveAttrib", "getAttribLocation"]) {
            const ask = p[m];
            if (!ask) continue;
            p[m] = function (this: unknown, ...a: unknown[]) {
              const rec = a[0] ? recOf.get(a[0] as object) : undefined;
              if (!rec) return ask.apply(this, a);
              const t = performance.now();
              const out = ask.apply(this, a);
              rec.stood += performance.now() - t;
              return out;
            };
          }
        }
        const tick = () => {
          state.frames++;
          window.requestAnimationFrame(tick);
        };
        window.requestAnimationFrame(tick);
      });
      const page = await context.newPage();
      await page.goto(`${baseUrl}/?tier=${tier}&seed=7&sw=0`, { waitUntil: "commit", timeout: 120_000 });
      await page.waitForFunction(
        () => {
          const b = document.querySelector<HTMLButtonElement>("#sit");
          return !!b && !b.disabled && b.getAttribute("aria-busy") !== "true";
        },
        null,
        { timeout: 180_000, polling: 100 },
      );
      await page.evaluate(() => {
        const s = (window as unknown as { __b4561: { frames: number; press: number; framesAtPress: number } }).__b4561;
        s.framesAtPress = s.frames;
        s.press = performance.now();
        document.querySelector<HTMLButtonElement>("#sit")!.click();
      });
      await page.waitForFunction(() => (window as unknown as { vrPoker: { seated(): boolean } }).vrPoker.seated(), null, { timeout: 60_000 });
      await page.waitForFunction(
        (n) => {
          const s = (window as unknown as { __b4561: { frames: number; framesAtPress: number } }).__b4561;
          return s.frames - s.framesAtPress >= n;
        },
        FRAMES_WATCHED,
        { timeout: 420_000, polling: 250 },
      );
      const got = await page.evaluate(() => {
        type Rec = { name: string; kind: string; marks: string; key: string; at: number; frame: number; after: boolean; stood: number };
        const s = (window as unknown as { __b4561: { frames: number; press: number; framesAtPress: number; links: Rec[] } }).__b4561;
        const before = new Set(s.links.filter((l) => !l.after).map((l) => l.key));
        const after = s.links.filter((l) => l.after);
        const tell = (l: Rec) => ({ name: l.name, kind: l.kind, marks: l.marks, frame: l.frame - s.framesAtPress, s: (l.at - s.press) / 1000, stood: l.stood / 1000 });
        return {
          before: s.links.length - after.length,
          framesBefore: s.framesAtPress,
          framesAfter: s.frames - s.framesAtPress,
          first: after.filter((l) => !before.has(l.key)).map(tell),
          again: after.filter((l) => before.has(l.key)).map(tell),
        };
      });
      const line = (l: Linked) => `${l.kind} "${l.name}" [${l.marks}] after frame ${l.frame}, ${l.s.toFixed(2)} s after the press, the thread stood ${l.stood.toFixed(3)} s in its asks`;
      console.info(
        `B4561 (2) ${tier}: ${got.before} programs linked before the press (${got.framesBefore} frames given), ${got.framesAfter} frames given after it when read; first built after the press: ${got.first.length}${got.first.map((l: Linked) => `\n    ${line(l)}`).join("")}\n  linked again after the press from sources linked before it (not judged): ${got.again.length}${got.again.map((l: Linked) => `\n    ${line(l)}`).join("")}`,
      );
      return got;
    } finally {
      await context.close();
    }
  };

  it("film and rough: no shader program is first built in the first six frames given after the press (B4561 (2); first built: linked from two sources that no link before the press had; a program linked again from sources linked before is printed, not judged; the reads are in the head)", async () => {
    const film = await built("film");
    const rough = await built("rough");
    expect.soft(film.first.length, "film: programs first built after the press").toBe(0);
    expect.soft(rough.first.length, "rough: programs first built after the press").toBe(0);
  }, 900_000);

  it("rough: the reload of a seated page is committed, by frames: the old page is given at most 15 frames between the ask and its leave, and the new document is a reload (B8022 (a); the seconds are printed, not judged: 4.1 to 5.3 s on the builder's machine under software drawing, under 5 s on a Tesla T4 card in every read drawn by the card; other cards UNKNOWN; the reads are in the head)", async () => {
    try {
      const got = await read("rough");
      expect.soft(got.framesToLeave, "rough: frames given between the ask and beforeunload").toBeLessThanOrEqual(FRAMES_BAR);
      expect.soft(got.framesToHide, "rough: frames given between the ask and pagehide").toBeLessThanOrEqual(FRAMES_BAR);
      expect.soft(got.kind, "rough: the new document's kind of navigation").toBe("reload");
    } finally {
      // The last case: the close is inside this body and this case's limit (B4241 (1)); the
      // seconds read are taken before it.
      await closeAll();
    }
  }, 600_000);
});
