# B6214 (5), step A: a scratch copy of tests/men.moneyfar.test.ts that PRINTS, for Vince, rough, at the shoulders' yaw 0, every
# right- or left-wrist step over the bar with how far over it is. Prints alone: no bar, pin, mark or row of the file is changed in
# the tree; the copy is read once and removed. usage: mf.copy.py <where the copy goes>
import sys
s = open("tests/men.moneyfar.test.ts").read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:70], s.count(a))
    s = s.replace(a, b)
rep("const readSip = async (who: Man, tier: Tier, want: number, name: string, stride = 1): Promise<Read> => {\n",
    "interface OverStep { side: string; phase: string; mm: number; own: number; bar: number; action: string; v: number; last: number; e: number; sip: string; clip: string; step: number; grab: number; back: number }\n"
    "const OVERS: OverStep[] = [];\n"
    "const readSip = async (who: Man, tier: Tier, want: number, name: string, stride = 1): Promise<Read> => {\n")
rep("        if (isOver) { w.over += 1; over[side] = true; }\n",
    "        if (isOver) { w.over += 1; over[side] = true; }\n"
    "        if (isOver && who.who === \"Vince\" && tier === \"rough\" && want === 0 && stride === 1) OVERS.push({ side, phase, mm, own, bar: own > BAR_MM ? own + OWN_STEP_MORE_MM : BAR_MM, action, v, last, e: e + 1, sip: lastTwo(name), clip: lastTwo(n.name), step: n.step, grab: row.grab, back: row.back });\n")
rep("        console.log(`MEASURED ${who.who} ${tier}, the shoulders' yaw at rest ${r.yaw.toFixed(1)}, every sip: ${said(r)}`);\n",
    "        console.log(`MEASURED ${who.who} ${tier}, the shoulders' yaw at rest ${r.yaw.toFixed(1)}, every sip: ${said(r)}`);\n"
    "        if (who.who === \"Vince\" && tier === \"rough\" && want === 0) {\n"
    "          const by = (f: (o: OverStep) => string, list: OverStep[] = OVERS): string => { const m = new Map<string, number>(); for (const o of list) m.set(f(o), (m.get(f(o)) ?? 0) + 1); return [...m].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k}: ${n}`).join(\", \"); };\n"
    "          const bin = (x: number): string => (x <= 1 ? \"a to 1.0 mm\" : x <= 2 ? \"b to 2.0\" : x <= 5 ? \"c to 5.0\" : x <= 10 ? \"d to 10.0\" : x <= 20 ? \"e to 20.0\" : \"f over 20.0\");\n"
    "          const cuts = new Map<string, OverStep>();\n"
    "          for (const o of OVERS) { const k = `${o.sip} cut after step ${o.last} by ${o.action}.${o.v}`; const was = cuts.get(k); if (!was || o.mm - o.bar > was.mm - was.bar) cuts.set(k, o); }\n"
    "          const worst = [...OVERS].sort((a, b) => (b.mm - b.bar) - (a.mm - a.bar)).slice(0, 5);\n"
    "          const sayOne = (o: OverStep): string => `${(o.mm - o.bar).toFixed(1)} mm over (${o.mm.toFixed(1)} mm against a bar of ${o.bar.toFixed(1)}; ${o.side} wrist; ${o.sip} cut after step ${o.last} by ${o.action}.${o.v}, drawn step ${o.e} after the cut, ${o.clip} step ${o.step}, ${o.phase})`;\n"
    "          console.log(`B6214A steps over the bar: ${OVERS.length} in ${cuts.size} cuts; by wrist: ${by((o) => o.side)}; by where: ${by((o) => o.phase)}; by how far over the bar: ${by((o) => bin(o.mm - o.bar)).split(\", \").sort().join(\", \")}`);\n"
    "          console.log(`B6214A cuts by their worst step's distance over the bar: ${by((o) => bin(o.mm - o.bar), [...cuts.values()]).split(\", \").sort().join(\", \")}`);\n"
    "          console.log(`B6214A cuts over by the money move: ${by((o) => o.action, [...cuts.values()])}; by the move and variant: ${by((o) => `${o.action}.${o.v}`, [...cuts.values()])}`);\n"
    "          console.log(`B6214A cuts over by where the sip was cut: ${by((o) => (o.last <= o.grab ? `at or before the grab (step ${o.grab})` : `at or after the back (step ${o.back})`), [...cuts.values()])}; by the cut's step: ${by((o) => `${o.sip} after ${o.last}`, [...cuts.values()])}`);\n"
    "          console.log(`B6214A steps over by the drawn step after the cut: ${by((o) => String(o.e)).split(\", \").sort((a, b) => Number(a.split(\":\")[0]) - Number(b.split(\":\")[0])).join(\", \")}`);\n"
    "          console.log(`B6214A steps over whose own step from rest is itself over 60 mm: ${OVERS.filter((o) => o.own > BAR_MM).length}; within 60 mm: ${OVERS.filter((o) => o.own <= BAR_MM).length}`);\n"
    "          worst.forEach((o, i) => console.log(`B6214A the ${i + 1}. furthest over: ${sayOne(o)}`));\n"
    "        }\n")
open(sys.argv[1], "w").write(s)
print("copy made")
