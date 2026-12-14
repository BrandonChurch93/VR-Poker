# B7786 (4): does the forecast of (1900) change by the reader's kept logs, and which unbounded await does the timing point to

Clock read 9:40:42 AM MT, Dec 14. Root free 1,701 MB. By the joiner. On paper only: nothing started; no line
typed under src, tests, tools or config.

Tree read: `/home/user/workspace/VR-Poker` at 07307998cb2eca1b0b812caa47e09c7a6c1c002a, status 0 lines.
Line numbers MEASURED by me. Every time and count of a turn is STATED by the third reader (his 9:31 AM mail;
his paper read/R/07307998_each/falls_107_122.txt is outside the repo and not a reading of record, B6519 (2);
I have not read it). The lead's ruling B7786 (2) is taken: of the two forms the THROW is kept on paper; a
bound that runs out stays red by name.

## Short answer

- Turn 107: the forecast does NOT change. One thing it leaned on is now a little firmer; the status stays UNKNOWN.
- Turn 122: the forecast does NOT change in kind (one of three bound lines; with the throw, the hook red by
  name at that step). The timing points, WEAKLY, to `browser.close()` not settling (the `closing` promise, which
  l.67 and l.98 of the helper both wait on) and away from the server's close at the test's l.527. It cannot
  tell l.67 from l.98. So: which of the three, UNKNOWN; l.527 the least held up by the timing, not shut out.

## Turn 107 (the B754 row, "Target crashed" at 561:16)

STATED by the reader: the row's length 25.912 s; the log's last line of that suite is its beforeAll's setup
line, the row prints no line of its own; at the fall memory available 6,068 MB, load 4.08, 9 chrome alive
against 12 in other blocks, the busiest chrome at 197 percent of a processor holding 565 MB; the browser 11 to
12 s old when the row began; the page ended while the session was being ended.

Against my forecast:

- "One PAGE ENDED line with status and errorCode": stands. It leans on the browser being alive to send the
  event after the page's process ended. His 9 chrome alive at the fall (read by him as the browser still up
  less the page) is with that, not against it. STATED, one block, no like block beside it.
- "Which status: UNKNOWN": stands. His block does not show the machine short of memory (6,068 MB available).
  A page's own process can end for want of memory inside its own limits with the machine not short: not shut
  out, not shown. No status is forecast.
- "The bounds print nothing": stands. Turn 107 had no failed suite, so the hook ended inside 10 s.
- His placing (after the 20 frames, while the session was being ended) is the same as mine in (1898), each
  from the row's lines, his from 561:16 and mine by file. Two readings of the same lines, not two proofs.
- MEASURED by file, for what the page does at that point: l.561-568 of the test calls `vrPoker.headset.end()`
  and pumps 50 times beside it; `end()` is `session.end()` then a wait for the session's "end" event
  (src/capture/headset.ts l.46-51, l.85-88). What the browser's drawer does when the session's two-eye target
  at 1280x720 and 4 samples is let go: NOT READ, UNKNOWN.

## Turn 122 (the afterAll hook of the B754 suite at 524:3, 10000 ms; 8 of 8 rows green)

STATED by the reader: the hook fell between the seventh row and the eighth; file 393.34 s, rows 358.41 s,
outside rows 34.93 s, against 27.07 to 31.94 s (middle 28.57) in the 164 other turns; the eighth row 36.33 s
(all turns 32.23 to 38.67, middle 33.36); no browser left over seen 2 m 22 s after; chrome right after the
file NOT HELD.

What the hook does, MEASURED by file (the paper of (1898) has the lines):

- With a process id kept: wait `closing` up to 2,500 ms; SIGTERM; wait up to 500 ms; SIGKILL; `await closing`
  (l.98, no bound). Then the test's l.527, `await server?.close()` (no bound).
- With no id kept: `await closing` (l.67, no bound). Then l.527.
- `closing` is playwright's `browser.close()`. MEASURED, playwright-core 1.65.2, lib/coreBundle.js: it settles
  only after the spawned browser process's "close" event and the removal of its temporary folders
  (l.10374-10382, l.10393-10404), or after playwright's own 30 s (l.41644-41661).
- MEASURED: the helper signals ONE process, `process.kill(pid, …)` (browser.mjs l.80, l.94). Playwright starts
  the browser as the leader of its own process group with its output on pipes (l.10325, in either of its two
  forms; l.10331 `detached`) and its own kill signals the whole group (l.10417
  `process.kill(-spawnedProcess.pid, "SIGKILL")`). So after the helper's SIGKILL of the one process, that
  process's children are not signalled by the helper.
- STATED from the runtime's own documentation by my memory, NOT READ here: a child process's "close" event
  comes after the process has ended AND its output pipes have closed. If a child of the browser (its drawer,
  say) still holds those pipes, "close" waits for it. Whether that is what happened: UNKNOWN. It is a way l.98
  could stand long with the browser's main process gone, by file; no log shows it.

A sum of mine on the reader's numbers, WEAK, NOT MEASURED:

- If turn 122's hook stood the full 10 s and all else outside the rows was as on other turns, then on other
  turns the same hook takes 10 - (34.93 - 28.57) = about 3.6 s at the middle, and between about 2.1 s and
  7.0 s at the two ends of his range (10 - (34.93 - 27.07) and 10 - (34.93 - 31.94)).
- About 3.6 s is more than the 2,500 ms grace and near 2,500 + 500 + a short server close (a996c80e's message
  gives 231 to 243 ms for `server.close()` on its day, STATED by that commit). That would fit a hook that on
  ordinary turns goes on to SIGTERM, and whose `closing` then settles within about a second.
- What it leans on: that the time outside rows on other turns is otherwise like turn 122's. That time also
  holds the file's loading, two setups and the first suite's hook; none is printed apart. So it is a sum on
  an "if", and nothing more.

What the timing points to, each of the three:

| await | what would have to be so in turn 122 | held up by the timing? |
| --- | --- | --- |
| browser.mjs l.67 | no process id kept at that launch (the try at l.110-118 threw), and `browser.close()` then not settled for 10 s | Not told apart from l.98. By file I can name nothing that makes that try throw on one turn in 166; nothing prints whether an id was kept. UNKNOWN. |
| browser.mjs l.98 | an id kept; `browser.close()` not settled after 2,500 ms, SIGTERM, 500 ms and SIGKILL, for about 7 s more | Fits the sum above (ordinary turns already past the grace; here the settling did not come). WEAK. |
| the test's l.527 | `closeBrowser` back in its ordinary time, then vite's `server.close()` standing about 6 to 7 s against 231 to 243 ms on a996c80e's day | The least held up: the row had ended, the browser was closed or killed before it, and l.526 had dropped the connections. Not shut out: vite waits on its pending requests with no bound (node.js l.37746). |

So the timing points, WEAKLY, at `browser.close()` (l.67 or l.98) and not at the server; between l.67 and l.98
it says nothing. Named as a pointing, not as a cause: both falls stay FELL ONCE, CAUSE UNKNOWN.

Two more things his numbers show, STATED, with what they do and do not mean by file:

- The runner does not stop a hook that has run out: it goes on to the next suite and the hook's own waits go
  on beside it (STATED from my memory of the runner, NOT READ here). His eighth row took 36.33 s, inside the
  range of all turns: no sign there of a second wait laid on it.
- No browser left over 2 m 22 s later: the close did end, or the browser was gone, by then. When: UNKNOWN.

## Does the diff NOT TYPED of (1900) change by this

No line of it changes. Two notes for the lead's whole ruling, on paper:

1. With the THROW kept (B7786 (2)), `within` rejects with the step's name instead of going on:
   `setTimeout(() => reject(new Error(...)), ms)` in the place of the print-and-resolve. Still 14 lines in 2 files.
   In `closeBrowser` a throw at l.67 or l.98 goes up to the hook, which then fails at once BY NAME, and the
   test's l.526-527 (the server's close) do not run for that suite unless the hook catches. NOT TYPED.
2. If the pointing above is right, a bound at l.98 names the step but does not end the browser's children:
   the fewest lines for that would be the group's signal in the place of the one process's (`-pid`), which
   holds only if the id kept at l.114 is the group's leader. Whether it is: UNKNOWN (not read; reading it
   needs a start). Not in the diff; said, not offered.

## What stays UNKNOWN

- The cause of each fall.
- Whether an id was kept at turn 122's launch; which await stood; when the close ended.
- Whether the id the helper keeps is the process playwright waits on, or its group's leader.
- The page's status and code at turn 107.
