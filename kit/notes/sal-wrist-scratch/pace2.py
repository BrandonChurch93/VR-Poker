p='src/scenes/sal/built/man.ts'
s=open(p).read()
a='''  const _clearMix = [0, 0, 0, 0, 0, 0];
'''
b=a+'''  // SCRATCH (the lead's B3224 (3)): his right elbow's move paced per tick. Not for a commit as it stands.
  const _zzEnv = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
  const ZZ_PACE = _zzEnv.ZZ_PACE ?? "";
  const ZZ_CAP_M = Number(_zzEnv.ZZ_CAP_MM ?? 4.5) / 1000;
  const _zzCur = { tick: Number.NaN, el: new THREE.Vector3(), lag: 0 };
  const _zzPrev = { tick: Number.NaN, el: new THREE.Vector3(), lag: 0 };
  const _zzSh = new THREE.Vector3(), _zzEl = new THREE.Vector3(), _zzHd = new THREE.Vector3(), _zzAx = new THREE.Vector3();
  const _zzA = new THREE.Vector3(), _zzB = new THREE.Vector3(), _zzC = new THREE.Vector3();
  const _zzQ = new THREE.Quaternion(), _zzQp = new THREE.Quaternion(), _zzQu = new THREE.Quaternion(), _zzQh = new THREE.Quaternion();
'''
assert s.count(a)==1; s=s.replace(a,b)
a='''    // Smooth cigar hand-to-mouth return glide when a hand-held cigar clip is cut mid-action.
'''
b='''    // SCRATCH: the pace. The clear's answer is the target; on an off-step tick his elbow goes from where it was laid
    // the tick before no further than ZZ_CAP_M toward it (swivelled back about the line from shoulder to hand, his
    // hand kept), the rest carried: "step": gone on his body's next whole step; "cap": closed by ZZ_CAP_M a tick.
    if (ZZ_PACE !== "" && !servePlan) {
      const arm = reachArms[1]!;
      if (arm.upper && arm.fore && arm.hand) {
        if (safeTick === _zzCur.tick + 1) {
          _zzPrev.tick = _zzCur.tick;
          _zzPrev.el.copy(_zzCur.el);
          _zzPrev.lag = _zzCur.lag;
        } else if (safeTick !== _zzCur.tick) _zzPrev.tick = Number.NaN;
        arm.upper.updateMatrixWorld(true);
        arm.upper.getWorldPosition(_zzSh);
        arm.fore.getWorldPosition(_zzEl);
        arm.hand.getWorldPosition(_zzHd);
        arm.hand.getWorldQuaternion(_zzQh);
        _zzAx.subVectors(_zzHd, _zzSh);
        let lag = 0;
        if (_zzPrev.tick === safeTick - 1 && _zzAx.lengthSq() > 1e-8) {
          _zzAx.normalize();
          _zzA.subVectors(_zzEl, _zzSh);
          _zzA.addScaledVector(_zzAx, -_zzA.dot(_zzAx));
          const r = _zzA.length();
          const off = sinceBodyStep(safeTick, s.actionSince, k) > 0;
          if (off) {
            const dist = _zzEl.distanceTo(_zzPrev.el);
            _zzB.subVectors(_zzPrev.el, _zzSh);
            _zzB.addScaledVector(_zzAx, -_zzB.dot(_zzAx));
            if (dist > ZZ_CAP_M && r > 1e-4 && _zzB.lengthSq() > 1e-8) {
              const theta = Math.atan2(_zzAx.dot(_zzC.crossVectors(_zzA, _zzB)), _zzA.dot(_zzB));
              lag = theta * (1 - ZZ_CAP_M / dist);
            }
          } else if (ZZ_PACE === "cap" && r > 1e-4) {
            const step = ZZ_CAP_M / r;
            lag = Math.sign(_zzPrev.lag) * Math.max(0, Math.abs(_zzPrev.lag) - step);
          }
          if (Math.abs(lag) > 1e-9) {
            _zzQ.setFromAxisAngle(_zzAx, lag);
            arm.upper.parent!.getWorldQuaternion(_zzQp);
            arm.upper.getWorldQuaternion(_zzQu);
            arm.upper.quaternion.copy(_zzQp).invert().multiply(_zzQ).multiply(_zzQu);
            arm.upper.updateMatrixWorld(true);
            arm.hand.parent!.getWorldQuaternion(_zzQp);
            arm.hand.quaternion.copy(_zzQp).invert().multiply(_zzQh);
            arm.upper.updateMatrixWorld(true);
            arm.fore.getWorldPosition(_zzEl);
          }
        }
        _zzCur.tick = safeTick;
        _zzCur.el.copy(_zzEl);
        _zzCur.lag = lag;
      }
    }
'''+a
assert s.count(a)==1; s=s.replace(a,b)
open(p,'w').write(s)
print("ok")
