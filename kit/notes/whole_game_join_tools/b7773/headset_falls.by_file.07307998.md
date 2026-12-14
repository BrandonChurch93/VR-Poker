# B7773 (6): the two headset falls, read by file at 07307998

Clock read 9:23:20 AM MT, Dec 14. Root free 1,701 MB. By the joiner. On paper only: nothing started, no browser,
no test, no build; no line typed under src, tests, tools or config.

Tree read: `/home/user/workspace/VR-Poker`, `git rev-parse HEAD` = 07307998cb2eca1b0b812caa47e09c7a6c1c002a,
`git status --short | wc -l` = 0. Files read (`wc -l`, 3 files): tests/engine.headset.test.ts 602 lines,
tools/lib/browser.mjs 125 lines, tests/engine.headset.helpers.ts 57 lines (by `cat -n`). Beside them, read only:
src/capture/emulated.ts, src/capture/headset.ts, src/capture/api.ts, and the installed packages
playwright-core 1.65.2 (lib/coreBundle.js), vite 8.4.1 (dist/node/chunks/node.js), vitest 4.1.12, iwer 2.9.2
(versions from each package.json). The installed packages are not in the commit's tree; they are what this
machine holds for it.

Every line number below is MEASURED by me in that tree. Every time, count and printed error of a fall is STATED
by the third reader. No cause is named: both stay CAUSE UNKNOWN.

## (i) What closeBrowser does since a996c80e, and which await has no bound of its own

a996c80eeae8f0a4151e7e083ec8666f254fb9ab (Dec 8, "tests: bound Chromium browser.close() teardown in headset &
shaderconsole afterAll hooks (B3024/B3036)"; 3 files: tests/engine.headset.test.ts, tests/join.shaderconsole.test.ts,
tools/lib/browser.mjs). `git log -- tools/lib/browser.mjs` shows it as the last commit on the file.

MEASURED, tools/lib/browser.mjs:

- l.109-118, in `launch`: after `chromium.launch`, a browser CDP session asks `SystemInfo.getProcessInfo` and
  keeps the browser process's id in a WeakMap (l.114). The whole block is in a `try` whose `catch` is empty
  (l.116-118, "non-fatal; closeBrowser falls back to plain browser.close()"). If it throws, no id is kept and
  nothing is printed.
- l.56-101, `closeBrowser(browser, { graceMs = 2500 })`:
  - l.60-65: `browser.close()` is begun, its error swallowed, a flag set when it settles.
  - l.66-69: **if no id was kept: `await closing`, with no bound.** This is the path as it was before a996c80e.
  - l.70-77: else wait for `closing` or 2,500 ms, whichever is first.
  - l.78-91: if not settled: SIGTERM to the kept id, then wait for `closing` or 500 ms.
  - l.92-99: if still not settled: SIGKILL to the kept id, then **`await closing` (l.98), with no bound.**

MEASURED, tests/engine.headset.test.ts l.524-528, the afterAll of the B754 describe:

- l.525 `await closeBrowser(browser)`: bounded at 2,500 + 500 ms EXCEPT at l.67 and l.98 of the helper.
- l.526 `closeAllConnections()`: not awaited; it is not a wait.
- l.527 **`await server?.close()`: no bound of its own.**
- The hook has no limit of its own (no second argument). `rg -n hookTimeout vite.config.ts` prints 0 lines:
  the 10000 ms is the runner's default.

So three awaits can run past the hook's 10 s:

1. browser.mjs l.67: `await closing` when no process id was kept at launch.
2. browser.mjs l.98: `await closing` after SIGKILL. It ends only when playwright's own `browser.close()` settles.
   MEASURED in playwright-core 1.65.2, lib/coreBundle.js: the server side closes by `closeOrKill(30 s)`
   (l.41644-41661, DEFAULT_PLAYWRIGHT_TIMEOUT = 3e4 at l.4971); `gracefullyClose` waits on `waitForCleanup`
   (l.10393-10404), which is fulfilled only after the spawned process's "close" event and the cleanup of its
   temporary folders (l.10374-10382). The id that l.94 signals is the one CDP named, not playwright's spawned
   process id. Whether the two are the same process on this machine: UNKNOWN (not read; reading it needs a start).
3. headset test l.527: vite's `server.close()`. MEASURED in vite 8.4.1, dist/node/chunks/node.js: it awaits
   `Promise.allSettled([watcher.close(), ws.close(), every environment.close(), closeHttpServer(), …])`
   (l.25823-25831); an environment's close waits `while (this._pendingRequests.size > 0)` (l.37746) with no
   bound; `closeHttpServer` destroys the open sockets and waits for the http server's own close (l.26153-26160).

Which of the three ran out in turn 122: UNKNOWN. The hook prints only the runner's line (STATED by the reader:
afterAll hook at 524:3, 10000 ms). Nothing in the hook or the helper prints which step it stood in.
a996c80e's own message gives, for its day, page.close() 58-92 ms and server.close() 231-243 ms and names the
stall as inside browser.close(): STATED by that commit, not read by me, and not shown to be tonight's.

## (ii) Where the row at l.530 spends its time, by its own waits; the fall at 25.9 s placed

MEASURED, tests/engine.headset.test.ts, the row l.530-569 (its own limit 600000 at l.569). Its waits, in order:

| line | what it waits on | bound of its own |
| --- | --- | --- |
| 531 | one page.evaluate: `info().format` | none (the row's 600 s) |
| 533-538 | one page.evaluate: hand input, head set, `pump(2)` (2 frames) | none |
| 539 | `page.click("#sit")` | playwright's default click limit |
| 540 | one page.evaluate: `headset.state()` | none |
| 541-547 | a loop, up to 400 turns; each turn 2 page.evaluates: `seated()`, then one microtask, `pump(1)`, `state()` | 400 turns |
| 551 | one page.evaluate: `vrPokerEmulator.play(20)`: 20 ticks, one session frame each (src/capture/emulated.ts l.90-116) | none |
| 554-558 | one page.evaluate: `isContextLost()` | none |
| 559-560 | two expects, no wait (context not lost; 0 error or pageerror lines) | - |
| 561-568 | one page.evaluate: `headset.end()` begun, then 50 turns of `pump(1)` + one microtask, then `await p` | none |

The setup (l.512-523: server, launch, goto, `waitForEmulatedFirstFrame`) is the beforeAll, with its own 240000.
Whether the reader's row seconds (68.5 to 75.2 s green) hold the beforeAll or not: UNKNOWN to me (his print, not read).

Placing the fall, WEAK (it rests on the reader's printed "561:16" and "25.9 s", both STATED; no log of the page is held):

- The throw is at l.561, the evaluate that calls `headset.end()`. For the row to reach l.561, l.552, 553, 559
  and 560 passed: 20 frames, 0 lost ticks, context not lost, 0 error lines. So the 20 frames were drawn and read
  back BEFORE the fall. The page ended AFTER the 20 frames: after the evaluate of l.554 came back, and before the
  evaluate of l.561 came back. Not before the frames and not in them.
- Inside l.561 the page does this: `api.headset.end()` (src/capture/api.ts l.916-919) awaits
  `headset.end()` (src/capture/headset.ts l.85-88): `session.end()` then `await hasEnded`, the promise the
  session's "end" event fulfils (l.46-51); beside it the row pumps 50 times. Which of these the page stood in
  when it ended: UNKNOWN.
- Where a green row's about 70 s go among the lines above: UNKNOWN by file. No step of the row prints its time.
  If the row's clock begins at l.531 and a green row passes l.560 at about the same 25.9 s, then about 45 s of a
  green row are inside l.561 (the end and its 50 pumps): this is a sum on two ifs, WEAK, NOT MEASURED.

## (iii) Does anything print the page's own reason when a page ends? The one line NOT TYPED

MEASURED: no.

- `rg -n 'page\.on\(|browser\.on\(|context\.on\(|"crash"|disconnected'` over tests/engine.headset.test.ts,
  tests/engine.headset.helpers.ts, tools/lib/browser.mjs, tools/lib/page.mjs: 2 lines, both in browser.mjs:
  l.122 `page.on("console", …)` and l.123 `page.on("pageerror", …)`. Both only push to `consoleLines`.
  No listener for "crash", for "close", or for the browser's "disconnected".
- `consoleLines` is read in the B754 row once, at l.560, BEFORE l.561. After a throw at l.561 nothing prints it.
- playwright-core 1.65.2, lib/coreBundle.js: a page's end by crash is `_didCrash()` (l.23962-23968): it emits
  "crash" with no argument. The error text is `"Target crashed " + error.browserLogMessage()` (l.13164), and
  that log is filled only from `_browserDisconnectedLogs` (l.36729, set at l.36686 when the BROWSER disconnects).
  In turn 107 the print was "Target crashed" alone (STATED by the reader): no browser log came with it.
- The browser's own stderr lines are taken by playwright (l.10366-10369, `[pid=…][err] …`) into its launch log
  and its recent-logs collector. Whether they reach any print of the test after launch: UNKNOWN (not read).

The one line, NOT TYPED, that would print that a page ended, when, and the page's last lines; it would stand
after l.123 of tools/lib/browser.mjs:

    page.on("crash", () => console.error(`page ended (crash) ${new Date().toISOString()} ${page.url()} | last lines: ${consoleLines.slice(-8).join(" | ")}`));

What that line does NOT give: the reason. Playwright's "crash" event carries none (l.23962-23968). The reason
itself is carried, by the protocol's own types in this tree (node_modules/playwright-core/types/protocol.d.ts
l.18874-18885, `Target.targetCrashed`: `status` "Termination status type", `errorCode`), on a browser-level
CDP event. To print it needs more than one line: a browser CDP session kept open (launch detaches its own at
l.115) and target discovery turned on. Whether the event fires in this browser for this fall: UNKNOWN.
Not typed, not tried.

## What stays UNKNOWN

- The cause of the fall in turn 107 and of the hook's timeout in turn 122.
- Which of the three unbounded awaits ran out in turn 122.
- Whether the id kept at l.114 is the process playwright waits on.
- Where a green row's 70 s go, step by step.
- Whether tonight's hook timeout has the cause a996c80e named on Dec 8.
