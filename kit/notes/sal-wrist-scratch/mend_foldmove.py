# SCRATCH TRIAL (the lead's B4807 (3), the fourth way), man.ts alone, laid AFTER mend_foldlift.py: the table
# carries, beside each step's lift, a move of his left wrist in the felt's plane (x, z, metres), its height kept.
# The arm is solved by its two bones about the shoulder with the elbow kept on its own side of the line from
# shoulder to wrist; the hand's own turn kept. NOT committed as code.
# python3 mend_foldmove.py   (env STAGE=trial|mend as mend_foldlift.py had it; MOVES="x,z;x,z;..." metres for
# steps FIRST..11, as many pairs as LIFTS had numbers)
import os
p = "src/scenes/sal/built/man.ts"
s = open(p).read()
stage = os.environ.get("STAGE", "trial")
moves = os.environ["MOVES"]
trial = stage == "trial"
def put(old, new):
    global s
    assert s.count(old) == 1, old
    s = s.replace(old, new)
pairs = ", ".join("[" + ", ".join(x.strip() for x in m.split(",")) + "]" for m in moves.split(";"))
put('''  const restHandL = options.body.getObjectByName("hand_L") ?? null;
  type ArmLQuats''', '''  // The same steps' move of his wrist in the felt's plane (x, z), metres, its height kept: away from the glass's
  // axis on the step where the mix read at its half stood inside the glass's side (the lead's B4807 (3)).
  const FOLD_GLASS_MOVE_M: readonly (readonly [number, number])[] = [''' + pairs + '''];
  const restHandL = options.body.getObjectByName("hand_L") ?? null;
  type ArmLQuats''')
if trial:
    put('''    const liftsM = zz.__zzFoldLift ?? FOLD_GLASS_LIFT_M;
''', '''    const liftsM = zz.__zzFoldLift ?? FOLD_GLASS_LIFT_M;
    const movesM = (globalThis as unknown as { __zzFoldMove?: readonly (readonly [number, number])[] }).__zzFoldMove ?? FOLD_GLASS_MOVE_M;
''')
else:
    put('''    const liftsM = FOLD_GLASS_LIFT_M;
''', '''    const liftsM = FOLD_GLASS_LIFT_M;
    const movesM = FOLD_GLASS_MOVE_M;
''')
put('''        out.push({ u: restUpperArmL.quaternion.clone(), f: restForearmL.quaternion.clone(), h: restHandL.quaternion.clone() });
''', '''        const mv = movesM[i];
        if (mv && (mv[0] !== 0 || mv[1] !== 0)) {
          // The move in the felt's plane: his wrist carried by (x, z) at its height, the arm solved by its two
          // bones about the shoulder, the elbow kept on its own side of the line from shoulder to wrist.
          root.updateMatrixWorld(true);
          const sh = restUpperArmL.getWorldPosition(new THREE.Vector3());
          const el = restForearmL.getWorldPosition(new THREE.Vector3());
          const wr = restHandL.getWorldPosition(new THREE.Vector3());
          const l1 = sh.distanceTo(el);
          const l2 = el.distanceTo(wr);
          const to = wr.clone();
          to.x += mv[0];
          to.z += mv[1];
          const along = to.clone().sub(sh);
          const far = Math.min(Math.max(along.length(), Math.abs(l1 - l2) + 0.01), (l1 + l2) * 0.996);
          along.normalize();
          const side = el.clone().sub(sh);
          side.addScaledVector(along, -side.dot(along));
          if (l1 > 1e-4 && l2 > 1e-4 && side.length() > 1e-5) {
            side.normalize();
            const cosA = Math.max(-1, Math.min(1, (l1 * l1 + far * far - l2 * l2) / (2 * l1 * far)));
            const wantEl = sh.clone().addScaledVector(along, l1 * cosA).addScaledVector(side, l1 * Math.sqrt(1 - cosA * cosA));
            _about.setFromUnitVectors(el.clone().sub(sh).normalize(), wantEl.clone().sub(sh).normalize());
            restUpperArmL.getWorldQuaternion(_now);
            _want.copy(_about).multiply(_now);
            if (restUpperArmL.parent) restUpperArmL.parent.getWorldQuaternion(_parent);
            else _parent.identity();
            restUpperArmL.quaternion.copy(_parent.invert()).multiply(_want);
            restUpperArmL.updateMatrixWorld(true);
            restForearmL.getWorldPosition(el);
            restHandL.getWorldPosition(wr);
            _about.setFromUnitVectors(wr.sub(el).normalize(), to.clone().sub(el).normalize());
            restForearmL.getWorldQuaternion(_now);
            _want.copy(_about).multiply(_now);
            if (restForearmL.parent) restForearmL.parent.getWorldQuaternion(_parent);
            else _parent.identity();
            restForearmL.quaternion.copy(_parent.invert()).multiply(_want);
            restForearmL.updateMatrixWorld(true);
            if (restHandL.parent) restHandL.parent.getWorldQuaternion(_parent);
            else _parent.identity();
            restHandL.quaternion.copy(_parent.invert()).multiply(handTurn);
            wristGuard.apply();
          }
        }
        out.push({ u: restUpperArmL.quaternion.clone(), f: restForearmL.quaternion.clone(), h: restHandL.quaternion.clone() });
''')
open(p, "w").write(s)
print("laid move", stage, moves)
