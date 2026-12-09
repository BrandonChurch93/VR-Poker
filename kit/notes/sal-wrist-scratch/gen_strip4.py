# SCRATCH (the lead's B4807 (4) and (5)): makes zz.foldstrip4.test.ts from zz.foldstrip3.test.ts: stills from the
# seat of steps 6 to 13 (12 and 13: the idle that follows the fold, its first two steps), two ways: today (the
# table off, the guard alone) and move (the table baked in man.ts: the fourth way).
# python3 gen_strip4.py   (reads and writes beside itself)
import os
d = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(d, "zz.foldstrip3.test.ts")).read()
def put(a, b):
    global s
    assert s.count(a) == 1, a
    s = s.replace(a, b)
h1 = s.index("import { mkdirSync")
s = '''// SCRATCH, never committed as a row (the lead's B4807 (4) and (5); made by gen_strip4.py from
// zz.foldstrip3.test.ts; needs mend_foldlift.py STAGE=trial FIRST=4 and mend_foldmove.py STAGE=trial with the
// fourth way's table baked in man.ts): stills from the seat of the fold's steps 6 to 11 and of the first two
// steps of the idle that follows it (12, 13), each drawn alone, two ways: today (the table off: the guard alone)
// and move (the baked table); and where his left wrist and forearm stand in the picture against today (the same
// state drawn in Node).
// Env TIER (rough), W, H (1280, 720), VARIANT (1), PLAN ("today:6,7,...;move:...").
''' + s[h1:]
put('mkdirSync("/tmp/zz/strip3", { recursive: true });', 'mkdirSync("/tmp/zz/strip4", { recursive: true });')
put('process.env.PLAN ?? "today:4,5,6,7,8,9,10,11;least:4,5,6,7,8,9,10,11;rise:4,5,6,7,8,9,10,11"', 'process.env.PLAN ?? "today:6,7,8,9,10,11,12,13;move:6,7,8,9,10,11,12,13"')
put('''          W.__zzFoldRedo = true;
          w.tick = since + step * k;
          stills.push(''', '''          W.__zzFoldRedo = true;
          const ended = { action: "fold", variant, since, line: null, lineSince: -1 };
          Object.assign(m, step < 12
            ? { action: "fold", variant, actionSince: since, actionUntil: since + 12 * k, cut: false, cutOf: null, before: idleB, befores: [idleB], homing: null }
            : { action: "idle", variant: 0, actionSince: since + 12 * k, actionUntil: since + 12 * k + 4000, cut: false, cutOf: null, before: ended, befores: [ended], homing: null });
          w.tick = since + step * k;
          stills.push(''')
put("/tmp/zz/strip3/${tier}.step${s.step}.${s.way}.png", "/tmp/zz/strip4/${tier}.step${s.step}.${s.way}.png")
a = s.index("        Object.assign(world.men.Sal as unknown as Record<string, unknown>, { action: \"fold\", variant, actionSince: out.since")
b = s.index("\n", a)
s = s[:a] + '''        const ended: Before = { action: "fold", variant, since: out.since, line: null, lineSince: -1 };
        Object.assign(world.men.Sal as unknown as Record<string, unknown>, step < 12
          ? { action: "fold", variant, actionSince: out.since, actionUntil: out.since + 12 * k, cut: false, cutOf: null, before: idleB, befores: [idleB], homing: null }
          : { action: "idle", variant: 0, actionSince: out.since + 12 * k, actionUntil: out.since + 12 * k + 4000, cut: false, cutOf: null, before: ended, befores: [ended], homing: null });''' + s[b:]
put('for (const way of ["least", "rise"]) for (const step of [4, 5, 6, 7, 8, 9, 10, 11]) {', 'for (const way of ["move"]) for (const step of [6, 7, 8, 9, 10, 11, 12, 13]) {')
open(os.path.join(d, "zz.foldstrip4.test.ts"), "w").write(s)
print("written")
