# SCRATCH (the lead's B3811 (3), B3860 (3)): in mixPoses (src/scenes/sal/built/man.ts), every pose as it stands
# after its guards (after outOfGlass) is kept for the draw under name|step|as; a later posing of the same key in
# the same draw is compared with the first: every object under Sal's root, local place, turn and size, bit for
# bit (Object.is). Counts on globalThis.__zzT, read by zz.twice. Undo: git checkout -- src/scenes/sal/built/man.ts
p='src/scenes/sal/built/man.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a))
    s=s.replace(a,b)
rep('''      const base = blendBase;
      const straight = !!cutSipEase && Number.isFinite(homingCutAt);
''','''      const base = blendBase;
      const straight = !!cutSipEase && Number.isFinite(homingCutAt);
      const zzG = globalThis as any;
      const zzT = (zzG.__zzT ??= {});
      for (const k of ["draws", "posed", "first", "same", "diff", "wDraws", "wPosed", "wFirst", "wSame", "wDiff", "maxMm", "maxRad", "drawsSecond"]) zzT[k] ??= 0;
      zzT.keys ??= {};
      const zzObjs: THREE.Object3D[] = ((root as any).__zzObjs ??= (() => { const a: THREE.Object3D[] = []; root.traverse((o) => void a.push(o)); return a; })());
      const zzSeen = new Map<string, Float64Array>();
      const zzW = !!zzG.__zzWin;
      zzT.draws++; if (zzW) zzT.wDraws++;
      let zzAnySecond = false;
      const zzSnap = (q: { name: string; step: number }): void => {
        zzT.posed++; if (zzW) zzT.wPosed++;
        const key = `${q.name}|${q.step}|${(q as any).as}`;
        const a = new Float64Array(zzObjs.length * 10);
        let j = 0;
        for (const o of zzObjs) {
          a[j++] = o.position.x; a[j++] = o.position.y; a[j++] = o.position.z;
          a[j++] = o.quaternion.x; a[j++] = o.quaternion.y; a[j++] = o.quaternion.z; a[j++] = o.quaternion.w;
          a[j++] = o.scale.x; a[j++] = o.scale.y; a[j++] = o.scale.z;
        }
        const b = zzSeen.get(key);
        if (!b) { zzSeen.set(key, a); zzT.first++; if (zzW) zzT.wFirst++; return; }
        if (!zzAnySecond) { zzAnySecond = true; zzT.drawsSecond++; }
        let same = true;
        for (let i = 0; i < a.length; i++) if (!Object.is(a[i], b[i])) { same = false; break; }
        if (same) { zzT.same++; if (zzW) zzT.wSame++; return; }
        zzT.diff++; if (zzW) zzT.wDiff++;
        zzT.keys[q.name] = (zzT.keys[q.name] ?? 0) + 1;
        for (let i = 0; i < zzObjs.length; i++) {
          const k = i * 10;
          const mm = Math.hypot(a[k]! - b[k]!, a[k + 1]! - b[k + 1]!, a[k + 2]! - b[k + 2]!) * 1000;
          const dot = Math.min(1, Math.abs(a[k + 3]! * b[k + 3]! + a[k + 4]! * b[k + 4]! + a[k + 5]! * b[k + 5]! + a[k + 6]! * b[k + 6]!));
          const rad = 2 * Math.acos(dot);
          if (mm > zzT.maxMm) { zzT.maxMm = mm; zzT.maxMmAt = `${zzObjs[i]!.name} ${key}`; }
          if (rad > zzT.maxRad) { zzT.maxRad = rad; zzT.maxRadAt = `${zzObjs[i]!.name} ${key}`; }
        }
      };
''')
rep('''        sipRig.apply(safeWorld, base);
        outOfGlass(base);
''','''        sipRig.apply(safeWorld, base);
        outOfGlass(base);
        zzSnap(base);
''')
rep('''          sipRig.apply(safeWorld, seg.pose);
          outOfGlass(seg.pose);
''','''          sipRig.apply(safeWorld, seg.pose);
          outOfGlass(seg.pose);
          zzSnap(seg.pose);
''')
open(p,'w').write(s)
print('twice hook laid')
