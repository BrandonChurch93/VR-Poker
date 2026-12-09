# SCRATCH, never committed: the red of B4541's row. On every tick a stack or his roll is on a way, his right
# upper arm is turned about the line from his shoulder to his right hold by 0.01 rad, one way on even ticks and
# the other on odd ones: his elbow moves, his hold does not.
p = "src/scenes/sal/built/man.ts"
s = open(p).read()
a = "    // Smooth cigar hand-to-mouth return glide when a hand-held cigar clip is cut mid-action.\n"
assert s.count(a) == 1
s = s.replace(a, '''    {
      const up = reachArms[1]!.upper;
      if (up && moneyWay.some((m) => m.id === "roll.Sal.0" || m.kind === "stack")) {
        root.updateMatrixWorld(true);
        const sh = up.getWorldPosition(new THREE.Vector3());
        const axis = body.holds.R.getWorldPosition(new THREE.Vector3()).sub(sh).normalize();
        const turn = new THREE.Quaternion().setFromAxisAngle(axis, (safeTick % 2 === 0 ? 1 : -1) * 0.01);
        const pw = up.parent!.getWorldQuaternion(new THREE.Quaternion());
        const uw = up.getWorldQuaternion(new THREE.Quaternion());
        up.quaternion.copy(pw.invert().multiply(turn).multiply(uw));
        root.updateMatrixWorld(true);
      }
    }
''' + a)
open(p, "w").write(s)
