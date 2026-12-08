import sys
root=sys.argv[1]
def patch(path, pairs):
    p=root+'/'+path
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1, (path, s.count(a), a[:80])
        s=s.replace(a,b)
    open(p,'w').write(s)
patch('src/scenes/table/things.ts', [
('''export const isFree = (t: Thing): boolean =>''',
'''/**
 * Does `g` stand or lie on the table for what comes down around it? In no hand, on the table, and on no way,
 * or on the one way that has not begun: a thing Sal has touched to take off (takeoff.ts, `data.takeSince`) is
 * his from the touch and is on its way by name, but until it is lifted it stands where it stood, and what is
 * let go over it finds it there (the lead's B1428, 2 e, Dec 6, 2026: "A thing that lands on it in those ticks
 * rests on it until it leaves and then comes down by the table's own rule"). Lifted, it is in the air.
 */
export const standsYet = (g: Thing): boolean => g.where === "table" && g.heldBy === null && (!g.data?.path || typeof g.data.takeSince === "number");
export const isFree = (t: Thing): boolean =>'''),
('''    if (g.heldBy !== null || g.data?.path || (g.where !== "table" && g.where !== "floor")) continue;''',
 '''    // (A thing Sal has touched and not yet lifted lies there still: `standsYet`.)
    if (g.heldBy !== null || (g.data?.path && !standsYet(g)) || (g.where !== "table" && g.where !== "floor")) continue;'''),
('''      if (!g || g === t || !hasKind(g.kind) || !lies(g)) continue;
      const dx = g.p[0] - x;''','''      if (!g || g === t || !hasKind(g.kind) || !standsYet(g)) continue;
      const dx = g.p[0] - x;'''),
])
patch('src/scenes/table/letgo.ts', [
('''    if (g.heldBy !== null || g.where !== "table" || g.data?.path) continue;
    if (Math.hypot(g.p[0], g.p[2]) > TABLE.radius + 0.2) continue;''',
 '''    // On no way; but a thing Sal has touched to take off stands until he lifts it (things.ts, standsYet; B1428, 2 e).
    if (!standsYet(g)) continue;
    if (Math.hypot(g.p[0], g.p[2]) > TABLE.radius + 0.2) continue;'''),
('''isFlat(g) && g.heldBy === null && g.where === "table" && !g.data?.path).map((g) => ({ r: reachOf(g), g, poly: footprintOf(g)''',
 '''isFlat(g) && standsYet(g)).map((g) => ({ r: reachOf(g), g, poly: footprintOf(g)'''),
('''    if (!g || g === t || !hasKind(g.kind) || g.where !== "table" || g.heldBy !== null || g.data?.path) continue;
    const under = g.p[1] - halfOf(g);''','''    if (!g || g === t || !hasKind(g.kind) || !standsYet(g)) continue;
    const under = g.p[1] - halfOf(g);'''),
])
