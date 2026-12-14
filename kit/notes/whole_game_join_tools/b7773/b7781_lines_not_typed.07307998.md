# B7781 (3): the fewest lines NOT TYPED that would print a page's end with its reason and bound the three awaits

Clock read 9:32:45 AM MT, Dec 14. Root free 1,701 MB. By the joiner. On paper only. NOTHING BELOW IS TYPED INTO
THE TREE: no line under src, tests, tools or config was changed; nothing was started; the diff was not applied
and not tried, so whether it runs is UNKNOWN.

Tree read: `/home/user/workspace/VR-Poker` at 07307998cb2eca1b0b812caa47e09c7a6c1c002a, status 0 lines.
Line numbers MEASURED by me in that tree. The falls' times and prints are STATED by the third reader.

## (i) One diff, NOT TYPED

```diff
--- a/tools/lib/browser.mjs
+++ b/tools/lib/browser.mjs
@@ l.47 @@
 const browserPids = new WeakMap();
 
+/** Waits for `p`, but no longer than `ms`. When the time runs out it prints which wait it was and goes on. */
+export const within = (p, ms, what) =>
+  new Promise((resolve) => {
+    const t = setTimeout(() => (console.error(`NOT SETTLED after ${ms} ms, gone on without it: ${what}`), resolve()), ms);
+    t.unref?.();
+    Promise.resolve(p).catch(() => {}).then(() => (clearTimeout(t), resolve()));
+  });
+
@@ l.66-69 @@
   if (!pid) {
-    await closing;
+    await within(closing, graceMs, "closeBrowser: browser.close(), no process id kept at launch");
     return;
   }
@@ l.97-99 @@
       }
-      await closing;
+      await within(closing, 500, "closeBrowser: browser.close() after SIGKILL");
     }
@@ l.114-116 @@
     if (main?.id) browserPids.set(browser, main.id);
-    await cdp.detach().catch(() => {});
+    cdp.on("Target.targetCrashed", (e) => console.error(`PAGE ENDED ${new Date().toISOString()}: status ${e.status}, errorCode ${e.errorCode}, target ${e.targetId}`));
+    await cdp.send("Target.setDiscoverTargets", { discover: true });
   } catch {
--- a/tests/engine.headset.test.ts
+++ b/tests/engine.headset.test.ts
@@ l.12 @@
-import { closeBrowser, launch } from "../tools/lib/browser.mjs";
+import { closeBrowser, launch, within } from "../tools/lib/browser.mjs";
@@ l.527 @@
-    await server?.close();
+    await within(server?.close(), 2500, "B754 afterAll: server.close()");
```

By count: tools/lib/browser.mjs 8 lines added (one comment, six of the helper, one blank), 2 lines replaced
(l.67, l.98), 1 line replaced by 2 (l.115). tests/engine.headset.test.ts 2 lines replaced (l.12, l.527).
Two files, 14 lines in all.

The numbers in it are not a choice of mine (B3676). 2,500 and 500 are the helper's own two numbers as they
stand at l.56 (`graceMs = 2500`) and l.85 (`500`), set in again. With them the hook's longest way is
2,500 + 500 + 500 + 2,500 = 6,000 ms against the runner's 10,000. Any other number is the lead's word or the
owner's.

What the diff leaves alone: no limit, no bar, no test's expect, no row's name. The same `await server?.close()`
stands at l.194 and l.598 of the same file and at l.213 of tests/join.shaderconsole.test.ts; B7781 names l.527
alone, so they are not in the diff.

Four things the diff would change beside the prints, said so they are no surprise:

1. A bound that runs out lets the hook END. The suite would then pass, with one line on stderr that no row
   reads. So turn 122's fall would be a printed line and not a red, unless the print is counted by someone.
   To keep it red with its step named, `resolve()` in the timer becomes a throw (`reject(new Error(…))`, the
   same count of lines): the hook then fails by name at once instead of by the runner's 10 s.
2. At l.67 (no process id kept) nothing kills the browser after the bound: a browser process may be left behind.
3. The browser CDP session is kept open for the browser's life and target discovery is on. Whether that
   changes how long `browser.close()` takes, or anything a row measures: UNKNOWN.
4. `within` leans on the test process's timers. If that process's own thread stands still, nothing is bounded.

## (ii) What each would have printed at turn 107 and at turn 122: a forecast, and what it leans on

| | turn 107 (B754 row, "Target crashed" at 561:16, 25.912 s) | turn 122 (afterAll hook at 524:3, 10000 ms; 8 of 8 rows green) |
| --- | --- | --- |
| the `Target.targetCrashed` line | FORECAST: one line, "PAGE ENDED <time>: status <…>, errorCode <…>, target <…>". Which status and code: UNKNOWN. | FORECAST: nothing. |
| the bound at l.67 | FORECAST: nothing. | FORECAST: one of these three prints, naming the step, IF the 10 s went in one of the three awaits. Which: UNKNOWN. |
| the bound at l.98 | FORECAST: nothing. | as above |
| the bound at the test's l.527 | FORECAST: nothing. | as above |

What the forecasts lean on:

- Turn 107, the crashed line. MEASURED: playwright's "Target crashed" is raised only after the page's session
  got `Inspector.targetCrashed` (playwright-core 1.65.2, lib/coreBundle.js l.39345, l.39714-39716, l.13164). So
  at turn 107 this browser did tell its debugger that the page's process had ended by a crash.
  MEASURED: the protocol's types in this tree hold `Target.targetCrashed` with `status` ("Termination status
  type") and `errorCode` (node_modules/playwright-core/types/protocol.d.ts l.18874-18885).
  STATED from my memory of the browser's own source, NOT READ here: that event is sent for the same end, on a
  session that has asked `Target.setDiscoverTargets`. Whether playwright's browser session lets that ask
  through, and whether the event comes in this browser build: UNKNOWN. If the ask throws, the empty catch at
  l.116 swallows it and nothing at all is printed; the process id is kept before it, so the close is as now.
- Turn 107, the bounds. STATED by the reader: one failed row, no failed suite, in turn 107. So the hook ended
  inside 10 s there. Whether a close went past a bound's time on that turn: UNKNOWN; if it did, a line would print.
- Turn 122, the crashed line. STATED by the reader: 8 of 8 rows green, no "Target crashed". A page that ended
  after its row's last ask would print a line; nothing held shows one did.
- Turn 122, the bounds. MEASURED by file: the hook (l.524-528) holds three awaits and no more; inside
  `closeBrowser` the two bounded waits sum to 3,000 ms (l.70-77, l.84-91); the rest is l.67, l.98 and the test's
  l.527. So by file the hook's 10 s can have gone only in one of those three, or in the test process's own
  thread standing still (then no timer fires and nothing is printed).
- STATED by the reader (his 9:31 AM mail, from his kept logs): turn 122's file spent 34.93 s outside its rows
  against a middle of 28.57 s in 164 other turns: 6.36 s over. A sum of mine on his numbers, WEAK, NOT MEASURED:
  if the hook stood 10 s in turn 122 and all else was as on a middle turn, the same hook takes about 3.6 s on a
  middle turn. That is more than the 2,500 ms grace. It would fit a close that goes on to SIGTERM on ordinary
  turns too. Nothing prints which way a close went, so this stays a sum.
- STATED by the reader: at turn 107's fall 9 chrome alive against 12 in other blocks, memory available
  6,068 MB; no block is held for a green B754 row, so there is no like reading beside it.

## (iii) By count, which tests load that helper: what such a change would touch

MEASURED in the tree at 07307998 (`git ls-files`: 841 tracked test files, `*.test.ts` and `*.test.mjs`):

- `rg -l 'lib/browser\.mjs' tests`: **38 files** under tests/ hold an import line of tools/lib/browser.mjs.
  Names imported: `launch` alone in 35; `closeBrowser, launch` in 2; `FRAME_LIMIT_OFF, argsFor, browserArgs,
  launch` in 1. Of the 38: 36 are in the `browser` list of vite.config.ts (83 entries), 1 is in the nights
  list (30 entries), 1 is a helper file (tests/world.sal.bodymask.helpers.ts), in neither.
- `launch(` is called 46 times in those 38 files (`rg -c 'await launch\(|= launch\('`). The two lines at l.115
  are inside `launch`: every one of the 46 calls would run them.
- `closeBrowser(` is called at 4 places in 2 test files: tests/engine.headset.test.ts l.192, l.525, l.596 and
  tests/join.shaderconsole.test.ts l.211; and once inside the helper (l.124, the `close` that `launch` hands
  back). How many tests call that handed-back `close`: NOT COUNTED, UNKNOWN.
- The headset file's rows A (l.197) and B (l.369) close by `closeBrowser` at l.192: both are on my list as red
  by turns. The change at l.67 and l.98 would run under them.
- Outside tests/: `rg -l 'browser\.mjs'` names 46 more files under pipeline/, src/, tools/ and vite.config.ts
  (scripts, handovers and comments among them; not split by me). tools/lib/page.mjs imports `browserVersion`
  alone from it, not `launch`.
- Through another file: 56 test files hold a non-type import of tools/lib/page.mjs, cli.mjs, frozen.mjs,
  cardvideo.mjs or loader.mjs; with the 38 that is 67 test files one step away or direct (56 in the browser
  list, 1 in nights, 10 in neither). Of those five only page.mjs imports browser.mjs directly, and it takes no
  `launch` from it: whether any of these 56 reaches `launch` or `closeBrowser` that way was NOT traced. An upper
  count, not a count of what the change touches.
- The third reader's turns read two files: tests/engine.headset.test.ts (in the 38, calls `closeBrowser`) and
  tests/page.b3635-reload.test.ts (in the 38, `launch` alone; it closes by `browser?.close()` at l.333).

So: the page's-end line would run in every test of the 38 that launches (46 calls), 36 of them in the browser
group of record; the two bounds in the helper would run in 2 test files; the bound at l.527 in one hook.

## What stays UNKNOWN

- Whether the diff runs at all, and whether `Target.targetCrashed` comes in this browser.
- The status and code of turn 107's end.
- Which await ran out in turn 122.
- Whether an open browser session changes any reading.
