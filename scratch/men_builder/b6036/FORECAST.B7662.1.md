# FORECAST.B7662.1 — the reads B7662 (6) grants, named before any is made

Clock read 6:28:49 AM MT, Sunday December 13, by the men's builder. Checkout de06a74e, tree clean. Root 1717 MB free, memory's available column 6875 MB, pgrep 0. Reading only, writing nothing; no start in this line (the start of B7662 (7) gets its own forecast, pushed before it).

## The reads, each inside B7662 (6), none wider

1. src/scenes/men/pushsteps.ts, whole: wc -l, then cat -n.
2. src/scenes/men/reach.ts l.360 to l.470 and l.948 to l.1030: sed -n, those two spans and no other line.
3. The test titles under tests/men* that name the top up, titles alone: ONE rg, case blind, over tests/men*.test.ts, for lines that open a title (it, test or describe, with or without a dotted word, then a bracket) AND carry "top up", "top-up", "top_up" or "topup". The words: rg -n -i '^\s*(it|test|describe)(\.\w+)*\(.*top[ _-]?up' tests/men*.test.ts. No line of a test's body is read.
4. ONE search under src for where the top up's 24 counts are set, with the lines it finds: one rg, case blind, four patterns: (a) top_?up followed within 60 letters on its line by the whole number 24; (b) 24 followed within 60 letters by top_?up; (c) a name that joins top_?up to ticks, counts, len, dur, time or frames; (d) ticks, duration, frames or counts set to 24. The words: rg -n -i -e 'top_?up[^\n]{0,60}\b24\b' -e '\b24\b[^\n]{0,60}top_?up' -e 'top_?up\w*(ticks|counts|len|dur|time|frames)' -e '(ticks|duration|frames|counts)\w*\s*[:=(]\s*24\b' src. Only the lines it prints are read; no file is opened beyond them.
5. src/scenes/sal/built/handsteps.ts l.276 to l.284 and l.314 to l.316: sed -n, those twelve lines.

## Forecast

- (1) 40 to 160 lines; a row for each push clip of Vince and Donnie, each row a small set of step numbers (take, let go); NO row for either top-up clip.
- (2) l.405 to 465 finds a grab for a row from the clip's own posed steps (the pads nearest the pile); l.948 to 1030 is Vince's rise and the body's branch on "no track"; nothing in either span lets a top up through.
- (3) 5 to 25 titles in 3 to 7 files; tests/men.topuprise.test.ts and tests/men.reach-aftertopup.test.ts among them.
- (4) 1 to 4 lines; the 24 is set outside src/scenes, in src/game or src/core, weakly held. If the search finds no line that sets it, it stays NOT READ by name; no second search.
- (5) Sal's stacks are held unseen until a step of his wallet clip, then take their place from his hand each count until a let go at his pile; keyed to step numbers of his clip.

A miss on either side of any of these is said first in the paper. Not read: anything of B7662 (5) (the back of Donnie's rough hand): no file is granted for it and none is opened; the paper will say what read it would take.

Nothing named, offered or laid. No bar MET. Headset: UNKNOWN by name.
