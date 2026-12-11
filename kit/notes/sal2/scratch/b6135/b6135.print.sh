#!/bin/bash
# B6135 (2): the one print, on the unmended join (rows' commit 6a6963ec + keysend.ts of 7ed25e2f in the working tree alone), with four
# reading lines put into built/man.ts in the working tree alone. All put back after. Logs and prints at /dev/shm/b6135.
cd /home/user/workspace/vr; D=/dev/shm/b6135; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
C=6a6963ecfea45e8015421272cfe96a7a4118fc6a; H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; M=src/scenes/sal/built/man.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -z "$(git status --short)" ] || { st "B6135-print TREE NOT EMPTY, stopped"; exit 1; }
[ "$(disk)" -lt 1400 ] && { st "B6135-print STOP: disk under 1,400"; exit 1; }
git checkout -q --detach $C; git show $H:$F > $F
python3 - <<'PY' || { git checkout -q -- $F $M; git checkout -q agent/sal2-wrist-trial; echo "B6135-print PATCH FAILED" >> /tmp/k/b6013/state; exit 1; }
p='src/scenes/sal/built/man.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, (s.count(a), a)
    s=s.replace(a,b)
G='(globalThis as any).__b6135'
rep('        const angle = Math.min(0.35, Math.atan2(maxDip, horiz) * 1.15);\n',
    '        const angle = Math.min(0.35, Math.atan2(maxDip, horiz) * 1.15);\n        { const G = %s; if (G) G.lifts.push({ call: G.call, side, iter, angle, maxDip, x: worstX, y: worstY, z: worstZ }); }\n' % G)
rep('        liftBlendClearance(servePlan.side);\n      }\n      order.push("serve");',
    '        { const G = %s; if (G && isKeysPlan) G.call = "keys"; }\n        liftBlendClearance(servePlan.side);\n        { const G = %s; if (G) G.call = ""; }\n      }\n      order.push("serve");' % (G,G))
rep('          const keysPlan = keysPlanAt(keysMove, keysTick, serveRig.measureRestShoulders(), [restHoldV.x, restHoldV.y, restHoldV.z], serveRig.palmReachM);\n',
    '          const b6135Sh = serveRig.measureRestShoulders();\n          const keysPlan = keysPlanAt(keysMove, keysTick, b6135Sh, [restHoldV.x, restHoldV.y, restHoldV.z], serveRig.palmReachM);\n          { const G = %s; if (G) G.keys = { restSh: [...b6135Sh.R], restHold: [restHoldV.x, restHoldV.y, restHoldV.z], plan: keysPlan ? { target: [...keysPlan.target], armWeight: keysPlan.armWeight, leanRad: keysPlan.leanRad } : null, palmReach: serveRig.palmReachM }; }\n' % G)
rep('      if (leanRad > 0) serveRig.applyLean(leanRad);\n    }\n',
    '      if (leanRad > 0) serveRig.applyLean(leanRad);\n      { const G = %s; if (G) G.lean = leanRad; }\n    }\n' % G)
rep('    yawOnTop(chest, face.shoulders.yaw + takeYaw);\n    order.push("shoulders");',
    '    { const G = %s; if (G) G.yaw = { face: face.shoulders.yaw, take: takeYaw }; }\n    yawOnTop(chest, face.shoulders.yaw + takeYaw);\n    order.push("shoulders");' % G)
open(p,'w').write(s)
PY
cp $D/zz.b6135.print.test.ts tests/; st "B6135-print START on $(git rev-parse HEAD), unmended join, man.ts with reading lines"
for s in 3 7; do [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; break; }; b=$(disk); PL_SEED=$s npx vitest run tests/zz.b6135.print.test.ts --project unit > $D/pr$s.log 2>&1; st "print $s EXIT $? disk before $b"; sed 's/\x1b\[[0-9;]*m//g' $D/pr$s.log | grep "^PR " > $D/print.seed$s.txt; done
rm -f tests/zz.b6135.print.test.ts; git checkout -q -- $F $M; git checkout -q agent/sal2-wrist-trial; st "B6135-print DONE tree $(git rev-parse --short=8 HEAD)"
