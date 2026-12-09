p='/tmp/wt/src/scenes/table/letgo.ts'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a
    s=s.replace(a,b)
rep("    const goal = goalOf(things.list, t, home);\n    if (!goal) { forget(t); continue; }\n    t.data.letGoTries = tries + 1;",
"    const __g=(globalThis as any).__T ??= {}; const __t0=performance.now();\n    const goal = goalOf(things.list, t, home);\n    __g.goalOf=(__g.goalOf??0)+performance.now()-__t0;\n    if (!goal) { forget(t); continue; }\n    t.data.letGoTries = tries + 1;")
rep("    const st = standingOf(list, t, true);\n    if (tipsUp) t.data.tip = false;\n    const there = ghostAt(t, goal.at, goal.q);\n    const r = Math.max(reachOf(t), reachOf(there));\n    const way = slideWay(st, [t.p[0], t.p[2]], goal.at, r);",
"    const __t4=performance.now();\n    const st = standingOf(list, t, true);\n    __g.standingOf=performance.now()-__t4;\n    if (tipsUp) t.data.tip = false;\n    const there = ghostAt(t, goal.at, goal.q);\n    const r = Math.max(reachOf(t), reachOf(there));\n    const __t1=performance.now();\n    const way = slideWay(st, [t.p[0], t.p[2]], goal.at, r);\n    __g.slideWay=performance.now()-__t1;")
rep("      const over = liftedWay(list, t, st.filter((g) => g.flat !== true), goal.at, goal.q);\n      startGoWay(things, t, over.pts, goal.q, over.turnOn);\n    }\n  }\n  return went;",
"      const __t3=performance.now();\n      const over = liftedWay(list, t, st.filter((g) => g.flat !== true), goal.at, goal.q);\n      __g.liftedWay=performance.now()-__t3;\n      const __t5=performance.now();\n      startGoWay(things, t, over.pts, goal.q, over.turnOn);\n      __g.startGoWay=performance.now()-__t5;\n    }\n  }\n  return went;")
rep("  const a = cellNear(from);\n  const b = cellNear(to);\n  if (!a || !b) return null;",
"  const __s0=performance.now();\n  const a = cellNear(from);\n  const b = cellNear(to);\n  { const __g=(globalThis as any).__T ??= {}; __g.cellNearMs=performance.now()-__s0; }\n  if (!a || !b) return null;")
rep("export const stepLetGoRest = (things: ThingsSlice, homeOf: (things: ThingsSlice, t: Thing) => Home): string[] => {\n  const went: string[] = [];",
"export const stepLetGoRest = (things: ThingsSlice, homeOf: (things: ThingsSlice, t: Thing) => Home): string[] => {\n  const __r0=performance.now(); try { return __stepLetGoRest(things, homeOf); } finally { const __g=(globalThis as any).__T ??= {}; __g.restStep=Math.max(__g.restStep??0, performance.now()-__r0); }\n};\nconst __stepLetGoRest = (things: ThingsSlice, homeOf: (things: ThingsSlice, t: Thing) => Home): string[] => {\n  const went: string[] = [];")
open(p,'w').write(s)
