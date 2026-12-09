s = open('/tmp/scratch/p8/zz.donniemanP.ts').read()
a = "          const at = Math.min(lookTickBefore(st), lookTickBefore({ actionSince: cameIn.since, lookSince: st.lookSince }));\n          paceWas = {"
assert s.count(a) == 1
b = ("          const at0 = Math.min(lookTickBefore(st), lookTickBefore({ actionSince: cameIn.since, lookSince: st.lookSince }));\n"
     "          // THE TRIAL (scratch only, B5223 (b)): joined smooth the read's tick is taken at his body's last whole step of then\n"
     "          let from417 = -Infinity;\n"
     "          for (const sn of [st.actionSince, cameIn.since, ...(st.befores ?? []).map((x) => x.since), ...(st.beforesLong ?? []).map((x) => x.since)]) if (sn <= at0 && sn > from417) from417 = sn;\n"
     "          const at = man.stepped || from417 === -Infinity ? at0 : at0 - sinceBodyStep(at0, from417, k);\n"
     "          paceWas = {")
o = s.replace(a, b)
h = '{ site: "417", tick, at: at, answer: paceWas.before }'
assert o.count(h) == 1
o = o.replace(h, '{ site: "417", tick, at: at, answer: paceWas.before, at0, from: from417 }')
assert len(o.splitlines()) == len(s.splitlines()) + 4
open('/tmp/scratch/p10/zz.donnieman417.ts', 'w').write(o)
print('ok', len(o.splitlines()))
