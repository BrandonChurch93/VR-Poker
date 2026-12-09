import sys
p=sys.argv[1]+'/src/scenes/table/takeoff.ts'
s=open(p).read()
a='''    if (age <= TAKE_WAY.liftTicks) continue;
    t.p = takeWayAt('''
b='''    if (age <= TAKE_WAY.liftTicks) continue;
    // The lift: what came to lie on it while it stood (things.ts, standsYet; B1428, 2 e) wakes, and comes down
    // by the table's own rule.
    if (t.where === "table") {
      for (const g of things.list) {
        if (!g || g === t || g.asleep !== true || g.where !== "table" || g.heldBy !== null || g.data?.path) continue;
        if (g.p[1] > t.p[1] && Math.abs(g.p[0] - t.p[0]) <= 0.13 && Math.abs(g.p[2] - t.p[2]) <= 0.13) wake(g);
      }
    }
    t.p = takeWayAt('''
assert s.count(a)==1
s=s.replace(a,b)
a='''//   stepTakenOff(...)        one tick: from since + touchTicks the thing is Sal's and no hand takes it; it
//                            does not move before since + liftTicks; then it goes up,'''
b='''//   stepTakenOff(...)        one tick: from since + touchTicks the thing is Sal's and no hand takes it; it
//                            does not move before since + liftTicks, and stands there for what comes down
//                            around it as it stood before the touch (things.ts, standsYet); then it goes up,'''
assert s.count(a)==1
s=s.replace(a,b)
open(p,'w').write(s)
