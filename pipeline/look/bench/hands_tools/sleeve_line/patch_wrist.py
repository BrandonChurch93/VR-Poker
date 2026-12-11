p='/tmp/wp/fo50/placescloth.wrist.print.mts'; s=open(p).read(); n=0
def rep(a,b):
    global s,n
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b); n+=1
rep('import { armAimDrawn, type ArmPose } from','import { armAimDrawn, elbowFor, shoulderOf, type ArmPose } from')
rep('            poseClayHand(c.rig, side, wrist, gp.pinch, gp.curl, gp.around, undefined, before);\n',
    '            const sh = shoulderOf(side);\n            const wristWay = Math.hypot(wrist.p[0] - sh[0], wrist.p[1] - sh[1], wrist.p[2] - sh[2]);\n            const liftedNow = elbowFor(side, wrist).lifted;\n            if (pastTick < 0 && wristWay >= 0.56) pastTick = i;\n            poseClayHand(c.rig, side, wrist, gp.pinch, gp.curl, gp.around, undefined, before);\n')
rep('if (!r) { r = { ticks: 0, first: i, last: i, most: 0, deep: 0, deepTick: 0, deepRest: 0 }; rows.set(o.id, r); }',
    'if (!r) { r = { ticks: 0, first: i, last: i, most: 0, deep: 0, deepTick: 0, deepRest: 0, firstWay: wristWay, firstLifted: liftedNow }; rows.set(o.id, r); }')
rep('the most samples ${r.most}`).join("; ");','the most samples ${r.most}, at its first tick the wrist ${mm(r.firstWay)} mm from the shoulder (lifted ${r.firstLifted.toFixed(3)}; ${r.firstWay >= 0.56 ? "PAST" : r.firstWay >= 0.5 ? "IN THE TURN" : "ON THE CIRCLE"})`).join("; ");')
open(p,'w').write(s); print('replaced',n)
