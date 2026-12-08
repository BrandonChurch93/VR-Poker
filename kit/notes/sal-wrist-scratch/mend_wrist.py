# The mend of sampleHand in src/scenes/sal/built/wrist.ts (named in Report 147). Run from the repo's root.
p='src/scenes/sal/built/wrist.ts'; s=open(p).read()
a='''  const sampleHand = (bones: THREE.Object3D[], tips: THREE.Object3D[], pts: THREE.Vector3[], box: THREE.Box3): void => {
    box.makeEmpty();
    let k = 0;
    for (let i = 0; i < bones.length; i++) {
      const p = pts[k++]!;
      bones[i]!.getWorldPosition(p);
      box.expandByPoint(p);
    }
'''
assert s.count(a)==1
b='''  // The parent of each hand bone where that parent is a hand bone read before it (the hand's own entry: null).
  // `collectHandBones` walks parent before child, so by the time such a bone is read its parent's world matrix
  // has been made current in this same reading.
  const parentsRead = (bones: THREE.Object3D[]): (THREE.Object3D | null)[] =>
    bones.map((b, i) => {
      const at = b.parent ? bones.indexOf(b.parent) : -1;
      return at >= 0 && at < i ? b.parent : null;
    });
  const readR = parentsRead(bonesR);
  const readL = parentsRead(bonesL);

  const sampleHand = (bones: THREE.Object3D[], read: (THREE.Object3D | null)[], tips: THREE.Object3D[], pts: THREE.Vector3[], box: THREE.Box3): void => {
    box.makeEmpty();
    let k = 0;
    for (let i = 0; i < bones.length; i++) {
      const p = pts[k++]!;
      const b = bones[i]!;
      // `getWorldPosition` walks up every parent to the top and builds each one's matrix again before it builds
      // the bone's own: for the 20-odd bones of a hand that is the same walk 20-odd times, and this reading is
      // made up to 17 times in one call of the guard (the lead's B3371, B3712: 0.887 of the guard's 1.104 ms a
      // draw in the dearest 1,000 ticks of seed 2's night). The hand itself is still read that way, which makes
      // its parents current. A bone whose parent was read before it in this reading builds its own matrix from
      // that parent's alone: the same arithmetic on the same numbers, once. Nothing is kept from one reading
      // to the next.
      if (read[i] !== null && b.parent === read[i]) {
        b.updateWorldMatrix(false, false);
        p.setFromMatrixPosition(b.matrixWorld);
      } else {
        b.getWorldPosition(p);
      }
      box.expandByPoint(p);
    }
'''
s=s.replace(a,b)
a='''    sampleHand(bonesR, tipsR, ptsR, boxR);
    sampleHand(bonesL, tipsL, ptsL, boxL);
'''
assert s.count(a)==1
s=s.replace(a,'''    sampleHand(bonesR, readR, tipsR, ptsR, boxR);
    sampleHand(bonesL, readL, tipsL, ptsL, boxL);
''')
open(p,'w').write(s)
print('wrist mend laid')
