# The edit that became the copy-back's mend (the lead's B3811 (3), B3892, B3926): in mixPoses
# (src/scenes/sal/built/man.ts) a pose posed and guarded once in a draw is copied back where the same pose
# (name, step, as) is asked again in that draw; with posedCheck.on the copy checks itself.
# env DROP_STEP=1: the scratch that leaves the step out of the key (never committed), to see the row red.
import os
p='src/scenes/sal/built/man.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a))
    s=s.replace(a,b)
rep('''import { makeHeadFit } from "./headfit";
''','''import { makeHeadFit } from "./headfit";
import { posedCheck } from "./posedcheck";
''')
rep('''  const fromScale = bones.map(() => new THREE.Vector3());
''','''  const fromScale = bones.map(() => new THREE.Vector3());
  // Room for the poses a draw's mixes ask more than once (see `posed`). Only room: a draw begins with none kept
  // and reads no number an earlier draw wrote.
  const keptPoses: { name: string; step: number; as: string; n: Float64Array }[] = [];
  const keptObjs: THREE.Object3D[] = [];
''')
key = 'e.name !== p.name || e.as !== p.as' if os.environ.get('DROP_STEP') else 'e.name !== p.name || e.step !== p.step || e.as !== p.as'
rep('''      /** Writes the mix of the chain's poses. `newest`: the newest pose is laid on at that share, whatever its own. */
      const mixPoses = (newest: number | null): void => {
        poseRaw(base.name, base.step);
        headFit.apply(base.name, base.step);
        restRightHandOnRail(base.name, base.step);
        clearSip3HandCross(base.name, base.step);
        sipRig.applySipGrip(base.name, base.step);
        wristGuard.apply();
        root.updateMatrixWorld(true);
        sipRig.apply(safeWorld, base);
        outOfGlass(base);
''','''      // A draw's mixes ask the same pose more than once: the half, the steps back and on, the mix as drawn (51
      // in 100 posings of seed 2's dearest 1,000 draws were of a pose already posed in that draw). The pose and
      // its guards read the pose's name, step and kind and this draw's world, so the first posing is kept for
      // the draw and copied back: his bones' place, turn and size and both matrices of every object under his
      // root, as that posing left them (a posing ends on updates of parts of the tree, and what runs next may
      // read a matrix as it was left). Nothing is kept from draw to draw. MEASURED before (48e18ea0, film, the
      // list read, the whole nights of seeds 2, 1987 and 3): 129,936 second posings, every one the first's
      // number for number. tests/scene.sal.draw-cost makes the copy check itself over a whole night.
      const posePosed = (p: Now): void => {
        poseRaw(p.name, p.step);
        headFit.apply(p.name, p.step);
        restRightHandOnRail(p.name, p.step);
        clearSip3HandCross(p.name, p.step);
        sipRig.applySipGrip(p.name, p.step);
        wristGuard.apply();
        root.updateMatrixWorld(true);
        sipRig.apply(safeWorld, p);
        outOfGlass(p);
      };
      const readPosed = (n: Float64Array): void => {
        let j = 0;
        for (let i = 0; i < bones.length; i++) {
          const o = bones[i]!;
          n[j] = o.position.x;
          n[j + 1] = o.position.y;
          n[j + 2] = o.position.z;
          n[j + 3] = o.quaternion.x;
          n[j + 4] = o.quaternion.y;
          n[j + 5] = o.quaternion.z;
          n[j + 6] = o.quaternion.w;
          n[j + 7] = o.scale.x;
          n[j + 8] = o.scale.y;
          n[j + 9] = o.scale.z;
          j += 10;
        }
        for (let i = 0; i < keptObjs.length; i++) {
          const o = keptObjs[i]!;
          const m = o.matrix.elements;
          const mw = o.matrixWorld.elements;
          for (let q = 0; q < 16; q++) n[j++] = m[q]!;
          for (let q = 0; q < 16; q++) n[j++] = mw[q]!;
        }
      };
      const writePosed = (n: Float64Array): void => {
        let j = 0;
        for (let i = 0; i < bones.length; i++) {
          const o = bones[i]!;
          o.position.set(n[j]!, n[j + 1]!, n[j + 2]!);
          o.quaternion.set(n[j + 3]!, n[j + 4]!, n[j + 5]!, n[j + 6]!);
          o.scale.set(n[j + 7]!, n[j + 8]!, n[j + 9]!);
          j += 10;
        }
        for (let i = 0; i < keptObjs.length; i++) {
          const o = keptObjs[i]!;
          const m = o.matrix.elements;
          const mw = o.matrixWorld.elements;
          for (let q = 0; q < 16; q++) m[q] = n[j++]!;
          for (let q = 0; q < 16; q++) mw[q] = n[j++]!;
        }
      };
      let keptN = 0;
      keptObjs.length = 0;
      /** Poses `p` with its guards, as the mix takes it: made once in a draw and copied back after that. */
      const posed = (p: Now): void => {
        for (let k = 0; k < keptN; k++) {
          const e = keptPoses[k]!;
          if (KEY_DIFFERS) continue;
          writePosed(e.n);
          if (posedCheck.on) {
            const copy = new Float64Array(e.n.length);
            const again = new Float64Array(e.n.length);
            readPosed(copy);
            posePosed(p);
            readPosed(again);
            let differ = 0;
            for (let i = 0; i < copy.length; i++) if (!Object.is(copy[i], again[i])) differ++;
            posedCheck.copied++;
            if (differ > 0) {
              if (posedCheck.differ === 0) posedCheck.first = `${p.name} step ${p.step} ${p.as}: ${differ} of ${copy.length} numbers`;
              posedCheck.differ++;
            }
          }
          return;
        }
        posePosed(p);
        if (keptObjs.length === 0) root.traverse((o) => void keptObjs.push(o));
        const size = bones.length * 10 + keptObjs.length * 32;
        let e = keptPoses[keptN];
        if (!e || e.n.length !== size) e = keptPoses[keptN] = { name: "", step: 0, as: "", n: new Float64Array(size) };
        keptN++;
        e.name = p.name;
        e.step = p.step;
        e.as = p.as;
        readPosed(e.n);
      };
      /** Writes the mix of the chain's poses. `newest`: the newest pose is laid on at that share, whatever its own. */
      const mixPoses = (newest: number | null): void => {
        posed(base);
'''.replace('KEY_DIFFERS', key))
rep('''          poseRaw(seg.pose.name, seg.pose.step);
          headFit.apply(seg.pose.name, seg.pose.step);
          restRightHandOnRail(seg.pose.name, seg.pose.step);
          clearSip3HandCross(seg.pose.name, seg.pose.step);
          sipRig.applySipGrip(seg.pose.name, seg.pose.step);
          wristGuard.apply();
          root.updateMatrixWorld(true);
          sipRig.apply(safeWorld, seg.pose);
          outOfGlass(seg.pose);
          const w = newest''','''          posed(seg.pose);
          const w = newest''')
open(p,'w').write(s)
print('copy-back mend laid' + (' WITH THE STEP LEFT OUT OF THE KEY' if os.environ.get('DROP_STEP') else ''))
