# SCRATCH (the lead's B4791 (3)): makes zz.foldrise4.test.ts (the third way: the table begun on step 4, an even rise
# over steps 4 to 7) from zz.foldrise.test.ts. python3 gen_rise4.py  (reads and writes beside itself)
import os
d = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(d, "zz.foldrise.test.ts")).read()
def put(a, b, n=1):
    global s
    assert s.count(a) == n, (a, s.count(a))
    s = s.replace(a, b)
put("// SCRATCH, never committed (the lead's B4757 (1) and (2); needs mend_foldlift.py STAGE=trial FIRST=5 in man.ts,",
    "// THE THIRD WAY (the lead's B4791 (3)): made from zz.foldrise.test.ts by gen_rise4.py; the table begun on step 4\n// with an even rise over steps 4, 5, 6 and 7 (needs mend_foldlift.py STAGE=trial FIRST=4). What follows is the\n// second way's header, true of this file but for the first step and the rise's four steps.\n// SCRATCH, never committed (the lead's B4757 (1) and (2); needs mend_foldlift.py STAGE=trial FIRST=5 in man.ts,")
put('it("zz foldrise"', 'it("zz foldrise4"')
put("        const t = [0, 0, 0, ...least];\n        t[st - 5] = least[st - 8]! + r;", "        const t = [0, 0, 0, 0, ...least];\n        t[st - 4] = least[st - 8]! + r;")
put("      const t = [a, 2 * a, 3 * a];", "      const t = [a, 2 * a, 3 * a, 4 * a];")
put("        for (let i = 0; i < 3; i++) { const got = liftDrawn(5 + i); if (got > 0.01) t[i] = t[i]! * ((i + 1) * a) / got; }",
    "        for (let i = 0; i < 4; i++) { const got = liftDrawn(4 + i); if (got > 0.01) t[i] = t[i]! * ((i + 1) * a) / got; }")
put('process.env.INCS ?? "10,10.5,11,11.5,12,12.5,13,13.5,14"', 'process.env.INCS ?? "9,9.5,10,10.25,10.5,10.75,11,11.5,12"')
put("by.push(`${tier} s5 ${o[5]!.toFixed(1)}", "by.push(`${tier} s4 ${o[4]!.toFixed(1)} s5 ${o[5]!.toFixed(1)}")
put("drawn above the file's ${[5, 6, 7].map(", "drawn above the file's ${[4, 5, 6, 7].map(")
put("RISETRY even rise as drawn ${inc.toFixed(1)} mm a step", "RISETRY even rise as drawn ${inc.toFixed(2)} mm a step")
put("RISE the table read below, steps 5 to 11, mm:", "RISE the table read below, steps 4 to 11, mm:")
open(os.path.join(d, "zz.foldrise4.test.ts"), "w").write(s)
