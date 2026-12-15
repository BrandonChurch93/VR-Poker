# B7991 (3)(b): the smallest form of (1952) (b) as a patch ON PAPER, applied to nothing, at 07307998
Paper only; clock read 5:17:12 PM MT, Dec 14. A note, not a diff file: no line of the game was typed, no `git apply` was made, nothing was compiled or run. Lines "as they stand" are MEASURED by git show at 07307998cb2eca1b0b812caa47e09c7a6c1c002a; lines "as they would read" are mine, on paper. 8 changed lines in 4 files (3 new, 5 changed). The words are src/copy.ts l.106 as they stand: "The headset session did not start; the game plays on the page." No new word.

## 1. src/main.ts (3 lines: 2 new, 1 changed)
As it stands, l.456 to 466 (the parts touched):
```
456      if (requestedSession) {
460        } catch (e) {
461          console.warn(`VR Poker: ${copy.seated.noSession} ${e instanceof Error ? e.message : String(e)}`);
462        }
466      return { seed: w.seed, nightNumber: (w.talk?.memory.nightsPlayed ?? 0) + 1 };
```
As it would read:
```
NEW      let refused = false;                       (before l.456)
NEW          refused = true;                        (after l.461, inside the catch)
466      return { seed: w.seed, nightNumber: (w.talk?.memory.nightsPlayed ?? 0) + 1, sessionRefused: refused };
```

## 2. src/core/world.ts (1 line changed; src/core is the lead's, B794)
As it stands, l.1136:
```
  sitDown(options?: { headset?: boolean }): Promise<{ seed: number; nightNumber: number }>;
```
As it would read:
```
  sitDown(options?: { headset?: boolean }): Promise<{ seed: number; nightNumber: number; sessionRefused?: boolean }>;
```

## 3. src/ui/page/page.ts (3 lines changed): the way "the panel left shown for that case"
As it stands, l.172 and l.212 to 213:
```
172      panel.hidden = next === "seated";
212    const seated = () => {
213      set("seated");
```
As it would read:
```
172      panel.hidden = next === "seated" && sentence === "";
212    const seated = (answer?: { sessionRefused?: boolean }) => {
213      set("seated", answer?.sessionRefused ? copy.seated.noSession : "");
```
Not changed and leaned on: l.160 (`set` takes a sentence), l.163 (it is put in the paragraph), l.165 (the buttons are hidden when seated), l.218 (`seated()` with no answer), l.220 (`.then(seated, …)` hands the answer over), l.9 (`copy` is already imported).

## 4. index.html (1 line new, after l.37)
As it stands, l.27 hides the panel whenever no later rule shows it, and the one rule that shows it is for a page not seated (l.36):
```
27        #still, #panel { display: none; }
```
As it would read, one rule added:
```
NEW       body[data-page="seated"] #panel { display: block; padding: 14px 24px 16px; background: var(--wall); border-top: 1px solid var(--edge); }
```
Leaned on: l.17 (`[hidden] { display: none !important; }`), so a panel with `hidden` set stays hidden as now.

## The other way, in one line
A new paragraph of its own beside page.ts l.89: I count 11 changed lines in all (6 in page.ts: made, appended, filled, shown, hidden again on leaving, and its rule in index.html), against 8; not written out.

## FORECAST of what turns red (no test run, nothing compiled)
- None by file. tests/copy.seated.test.ts l.80 to 83: the words do not change. tests/page.test.ts: its made-up Page answers no such field (l.32), so the panel is hidden as now and l.270 to 272 read the same. tsc: the field may be absent, and the answer's type fits `seated`'s; not compiled, so UNKNOWN until it is.
- A weak point I can see by file: with the panel shown while seated, the title (page.ts l.94) is shown with the sentence, and where the panel lies and whether the picture gets smaller by its height are UNKNOWN: the seated page's layout was not read whole and no page was drawn.

## What it does not tell
- Why the session was refused; whether a headset's browser shows the flat page after a refusal; whether a player there can read it; how long the sentence should stay (as written it stays while seated). No test of record would show it drawn (b7991a). It chooses nothing: whether, which way and by whom are not mine.
