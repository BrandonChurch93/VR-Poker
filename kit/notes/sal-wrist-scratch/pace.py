import sys
p='src/scenes/sal/built/man.ts'
s=open(p).read()
a='''  const _clearMix = [0, 0, 0, 0, 0, 0];
'''
b=a+'''  // SCRATCH (the lead's B3224 (3)): the swivel's change paced per tick. Not for a commit as it stands.
  const _zzEnv = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
  const ZZ_PACE = _zzEnv.ZZ_PACE ?? "";
  const ZZ_CAP = Number(_zzEnv.ZZ_CAP ?? 0.01);
  const _paceCur = { tick: Number.NaN, sw1: 0, sw2: 0, t1: 0, t2: 0 };
  const _pacePrev = { tick: Number.NaN, sw1: 0, sw2: 0, t1: 0, t2: 0 };
'''
assert s.count(a)==1; s=s.replace(a,b)
i=s.index('''      if (way.length === 0 || clearBones.length === 0) {
        if (sipRig.clearRightStandingProps(safeWorld)) {''')
j=s.index('''        if (Math.max(_clearMix[0]!, _clearWas[0]!) > 0) {
          liftBlendClearance("R");''')
jend=s.index('''      }
    }
''', j)
old=s[i:jend]
new=old
a='''      if (way.length === 0 || clearBones.length === 0) {'''
assert new.count(a)==1
new=new.replace(a,'''      const zzPaced = ZZ_PACE !== "" && clearBones.length > 0;
      if (zzPaced) {
        if (safeTick === _paceCur.tick + 1) Object.assign(_pacePrev, _paceCur);
        else if (safeTick !== _paceCur.tick) _pacePrev.tick = Number.NaN;
        _paceCur.tick = safeTick;
        _paceCur.sw1 = 0; _paceCur.sw2 = 0; _paceCur.t1 = 0; _paceCur.t2 = 0;
      }
      if ((way.length === 0 && !zzPaced) || clearBones.length === 0) {''')
a='''        // Lays six numbers on the pose as it came; the last word is whether his arm then stands in a standing thing.
'''
assert new.count(a)==1
new=new.replace(a,'''        // SCRATCH: the pace. The unpaced numbers are the target; the swivels laid go from the tick before's by ZZ_CAP
        // at the most on an off-step tick. "cap": on a whole step they follow the target's change and close the
        // rest by ZZ_CAP; "step": on a whole step they are the target's.
        let zzPacing = false;
        if (zzPaced) {
          const t1 = _clearMix[0]! > 0 ? _clearMix[1]! : 0;
          const t2 = _clearMix[3]! > 0 ? _clearMix[4]! : 0;
          _paceCur.t1 = t1; _paceCur.t2 = t2;
          if (_pacePrev.tick === safeTick - 1) {
            const off = sinceBodyStep(safeTick, s.actionSince, k) > 0;
            const pace = (want: number, last: number, lastWant: number): number => {
              if (off) return Math.min(last + ZZ_CAP, Math.max(last - ZZ_CAP, want));
              if (ZZ_PACE === "step") return want;
              const follow = last + (want - lastWant);
              return Math.min(1, Math.max(0, Math.min(follow + ZZ_CAP, Math.max(follow - ZZ_CAP, want))));
            };
            const g1 = pace(t1, _pacePrev.sw1, _pacePrev.t1);
            const g2 = pace(t2, _pacePrev.sw2, _pacePrev.t2);
            if (Math.abs(g1 - t1) > 1e-12 || Math.abs(g2 - t2) > 1e-12) {
              zzPacing = true;
              // a clear that was laid the tick before and is asked no more is kept while its swivel goes back
              if (!(_clearMix[0]! > 0) && g1 > 0) { _clearMix[0] = 1; _clearMix[2] = 0; }
              if (!(_clearMix[3]! > 0) && g2 > 0) { _clearMix[3] = 1; _clearMix[5] = 0; }
              _clearMix[1] = g1;
              _clearMix[4] = g2;
              for (let kk = 0; kk < 6; kk++) _clearWas[kk] = _clearMix[kk]!;
            }
          }
          _paceCur.sw1 = _clearMix[0]! > 0 ? _clearMix[1]! : 0;
          _paceCur.sw2 = _clearMix[3]! > 0 ? _clearMix[4]! : 0;
        }
'''+a)
a='''        if (lay(_clearMix, 0)) {'''
assert new.count(a)==1
new=new.replace(a,'''        const zzIn = lay(_clearMix, 0);
        if (zzIn && !zzPacing) {''')
a='''          lay(_clearMix, hi);
        }
'''
assert new.count(a)==1
new=new.replace(a,'''          lay(_clearMix, hi);
          if (zzPaced) {
            _paceCur.sw1 = _clearMix[0]! > 0 || _clearWas[0]! > 0 ? Math.min(1, Math.max(0, _clearMix[1]! + (_clearWas[1]! - _clearMix[1]!) * hi)) : 0;
            _paceCur.sw2 = _clearMix[3]! > 0 || _clearWas[3]! > 0 ? Math.min(1, Math.max(0, _clearMix[4]! + (_clearWas[4]! - _clearMix[4]!) * hi)) : 0;
          }
        }
''')
a='''        // Lays six numbers on the pose as it came; the last word is whether his arm then stands in a standing thing.
'''
assert new.count(a)==1
new=new.replace(a,'''        if (way.length === 0 && !zzPacing) {
          if (_clearWas[0]! > 0) liftBlendClearance("R");
        } else {
'''+a)
new=new+'''        }
'''
assert s.count(old)==1
s=s.replace(old,new)
open(p,'w').write(s)
print("ok")
