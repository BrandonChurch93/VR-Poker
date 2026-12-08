# SCRATCH (the lead's B4017 (b)): a copy of tests/scene.<man>.body-wholestep.test.ts as tests/zz.<man>reach.test.ts
# that also counts the off-step ticks on which the reach's share differs from the tick before's (the ticks the
# reach's row looks at), the ticks a share is given at all, and the largest move of his right hold on them.
# SEEDS=2,1987,3 picks the nights. Never committed under tests/.
import sys
for man in ('vince','donnie'):
    s=open('tests/scene.%s.body-wholestep.test.ts'%man).read()
    def rep(a,b,n=1):
        global s
        assert s.count(a)==n, (man,a,s.count(a))
        s=s.replace(a,b)
    rep('  byTalk: string[];\n}\n', '  byTalk: string[];\n  offShare: number; shareTicks: number; anyShare: number; mostAtShare: number; mostAtShareWhere: string;\n}\n')
    rep('byReach: [], byTalk: [] };', 'byReach: [], byTalk: [], offShare: 0, shareTicks: 0, anyShare: 0, mostAtShare: 0, mostAtShareWhere: "" };')
    a='    if (has && offStep) {\n'
    rep(a, '    if (share !== null) out.shareTicks++;\n    if (has && share !== shareWas) out.anyShare++;\n'+a)
    a='      const reachs = mmR > HOLD_MOST_MM && share !== shareWas;\n'
    rep(a, '      if (share !== shareWas) { out.offShare++; if (mmR > out.mostAtShare) { out.mostAtShare = mmR; out.mostAtShareWhere = where; } }\n'+a)
    a='  return out;\n};\n'
    rep(a, '  console.log(`REACH COUNT %s seed ${seed}: ${out.ticks} ticks, ${out.off} off-step; a share given on ${out.shareTicks} ticks; the share differs from the tick before on ${out.anyShare} ticks, ${out.offShare} of them off-step (the ticks the reach\'s row looks at); on those his right hold goes ${out.mostAtShare.toFixed(4)} mm at the most (${out.mostAtShareWhere}); over ${HOLD_MOST_MM} mm on ${out.byReach.length}`);\n'%man.capitalize()+a)
    rep('] as const;\n\ninterface HoldRead', '].filter((n) => (process.env.SEEDS ?? "2,1987,3").split(",").map(Number).includes(n[0] as number)) as unknown as readonly (readonly [number, number, number, boolean, boolean])[];\n\ninterface HoldRead')
    open('tests/zz.%sreach.test.ts'%man,'w').write(s)
print('scratch laid')
