import sys,re
v=sys.argv[1]; f='/home/user/workspace/vr/src/scenes/sal/built/man.ts'; s=open(f).read(); n0=len(s)
if v=='p1':
    k='import { keysHandOver, keysMoveOf, keysPlanAt } from "./keys";\n'
    assert s.count(k)==1; s=s.replace(k,'')
    m=re.search(r'import \{[^\n]*\} from "./moneyway";\n',s); assert m
    s=s[:m.end()]+k+s[m.end():]
elif v=='p2':
    a='    // C, a trial (B3795 (3)): the turn of his chest for a take-off\'s lean, laid with the shoulders\' yaw below.\n    let takeYaw = 0;\n'
    b='    // B5479 (5), a scratch build: his right hand at the keys he takes (./keys.ts).\n    let isKeysPlan = false;\n'
    assert s.count(a+b)==1; s=s.replace(a+b,b+a)
elif v=='p3':
    a='      if (isTakeOffPlan && servePlan) takeYaw = takeOffTrunkYawRad(Math.min(leanRad, MAX_LEAN_RAD), servePlan.side);\n'
    i=s.index(a); j=s.index('      if (leanRad > 0) serveRig.applyLean(leanRad);\n',i)
    blk=s[i+len(a):j]; assert blk.startswith('      if (!servePlan) {\n        const keysMove') and blk.count('\n')==12, blk
    s=s[:i]+blk+a+s[j:]
else: raise SystemExit('?')
assert len(s)==n0; open(f,'w').write(s)
