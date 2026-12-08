# TRIAL (the lead's B3811 (3), B3892): in mixPoses (src/scenes/sal/built/man.ts) a pose posed and guarded once
# in a draw is copied back where the same pose (name, step, as) is asked again in that draw: the bones' place,
# turn and size and every object's two matrices under Sal's root, as the first posing left them.
# Undo: git checkout -- src/scenes/sal/built/man.ts
p='src/scenes/sal/built/man.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a))
    s=s.replace(a,b)
rep('''  const fromScale = bones.map(() => new THREE.Vector3());
''','''  const fromScale = bones.map(() => new THREE.Vector3());
  // Room for the poses a draw's mixes pose more than once (see `posed`). Only room: a draw begins with none kept.
  const keptPoses: { name: string; step: number; as: string; n: Float64Array }[] = [];
  const keptObjs: THREE.Object3D[] = [];
''')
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
''','''      // A draw's mixes ask the same pose more than once (the half, the steps back and on, the mix as drawn).
      // The pose and its guards read the pose's name and step and the world of this draw and nothing else, so
      // the first posing is kept for the draw and copied back: his bones' place, turn and size and the two
      // matrices of every object under his root, as that posing left them. Nothing is kept from draw to draw.
      let keptN = 0;
      keptObjs.length = 0;
      const posed = (p: Now): void => {
        for (let k = 0; k < keptN; k++) {
          const e = keptPoses[k]!;
          if (e.name !== p.name || e.step !== p.step || e.as !== p.as) continue;
          const n = e.n;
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
          return;
        }
        poseRaw(p.name, p.step);
        headFit.apply(p.name, p.step);
        restRightHandOnRail(p.name, p.step);
        clearSip3HandCross(p.name, p.step);
        sipRig.applySipGrip(p.name, p.step);
        wristGuard.apply();
        root.updateMatrixWorld(true);
        sipRig.apply(safeWorld, p);
        outOfGlass(p);
        if (keptObjs.length === 0) root.traverse((o) => void keptObjs.push(o));
        const size = bones.length * 10 + keptObjs.length * 32;
        let e = keptPoses[keptN];
        if (!e || e.n.length !== size) e = keptPoses[keptN] = { name: "", step: 0, as: "", n: new Float64Array(size) };
        keptN++;
        e.name = p.name;
        e.step = p.step;
        e.as = p.as;
        const n = e.n;
        let j = 0;
        for (let i = 0; i < bones.length; i++) {
          const o = bones[i]!;
          n[j] = o.position.x; n[j + 1] = o.position.y; n[j + 2] = o.position.z;
          n[j + 3] = o.quaternion.x; n[j + 4] = o.quaternion.y; n[j + 5] = o.quaternion.z; n[j + 6] = o.quaternion.w;
          n[j + 7] = o.scale.x; n[j + 8] = o.scale.y; n[j + 9] = o.scale.z;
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
      /** Writes the mix of the chain's poses. `newest`: the newest pose is laid on at that share, whatever its own. */
      const mixPoses = (newest: number | null): void => {
        posed(base);
''')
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
print('copy-back trial laid')
