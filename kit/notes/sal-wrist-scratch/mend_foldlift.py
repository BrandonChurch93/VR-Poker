# SCRATCH TRIAL (the lead's B4731 (3)), man.ts alone: the left arm's three turns of sal.action.fold.2 and
# sal.action.fold.3 on steps 7 to 11 come from a small table made once (at seating, STAGE=mend; with the scratch
# switches for the search and the timer, STAGE=trial): each step's wrist lifted straight up by a plain number of
# metres, the arm turned at the shoulder in the upright plane through shoulder and wrist, the hand's own turn kept.
# In the lay's branch the wrists' guard is called first and the stored turns laid after it (B4757; see the
# README). NOT committed as code: the lead holds it (B4757 (4)).
# python3 mend_foldlift.py   (env STAGE=trial|mend, FIRST=7|5 the table's first step, LIFTS="0,0.05,0.05,0.05,0.05"
# metres for steps FIRST..11)
import os
p = "src/scenes/sal/built/man.ts"
s = open(p).read()
stage = os.environ.get("STAGE", "trial")
first = os.environ.get("FIRST", "7")
lifts = os.environ.get("LIFTS", "0,0,0,0,0" if first == "7" else "0,0,0,0,0,0,0")
def put(old, new):
    global s
    assert s.count(old) == 1, old
    s = s.replace(old, new)
trial = stage == "trial"
put('''  let sip1UniformReady = false;
''', '''  let sip1UniformReady = false;
  // The two other folds and his standing glass (the lead's B4731 (3)). sal.action.fold.2 and sal.action.fold.3
  // carry his left hand (step 8) and forearm (steps 9 to 11) through the place where his glass stands: the
  // forearm's skin 30.6 mm inside it on film and 32.2 mm on rough at step 11, the fold's last played pose. The
  // guard of the standing glass pushed his arm out on every one of those steps, 25 to 54 mm at the wrist, and
  // the mix that follows a fold began from a pose the guard had made. Here the clip's own pose is laid clear
  // of the glass at its own place: on the steps of FOLD_GLASS_LIFT_M his left wrist stands that much higher,
  // the arm turned at the shoulder in the upright plane through shoulder and wrist, the hand's own turn kept.
  // The three turns are made once, at seating, and laid by name and step (clearSip3HandCross below). No clip
  // file is touched. The guard stays for a glass that stands elsewhere.
  const FOLD_GLASS_CLIPS = ["sal.action.fold.2", "sal.action.fold.3"] as const;
  const FOLD_GLASS_FIRST_STEP = ''' + first + ''';
  const FOLD_GLASS_LIFT_M: readonly number[] = [''' + lifts.replace(",", ", ") + '''];
  const restHandL = options.body.getObjectByName("hand_L") ?? null;
  type ArmLQuats = { u: THREE.Quaternion; f: THREE.Quaternion; h: THREE.Quaternion };
  const foldGlassL = new Map<string, (ArmLQuats | null)[]>();
  const makeFoldGlassL = (): void => {
''' + ('''    const zz = globalThis as unknown as { __zzFoldLift?: number[]; __zzFoldMs?: (ms: number) => void };
    const zzT0 = performance.now();
    const liftsM = zz.__zzFoldLift ?? FOLD_GLASS_LIFT_M;
''' if trial else '''    const liftsM = FOLD_GLASS_LIFT_M;
''') + '''    foldGlassL.clear();
    if (!restUpperArmL || !restForearmL || !restHandL) return;
    const saved = bones.map((b) => ({ p: b.position.clone(), q: b.quaternion.clone(), s: b.scale.clone() }));
    const handTurn = new THREE.Quaternion();
    for (const name of FOLD_GLASS_CLIPS) {
      const clip = clips.get(name);
      if (!clip || clip.steps < FOLD_GLASS_FIRST_STEP + liftsM.length) continue;
      const out: (ArmLQuats | null)[] = [];
      for (let i = 0; i < liftsM.length; i++) {
        const step = FOLD_GLASS_FIRST_STEP + i;
        const lift = liftsM[i]!;
        if (!(lift > 0)) {
          out.push(null);
          continue;
        }
        // The pose as a draw lays it up to here: the clip's keys, his head's fit, his right hand's rest, and
        // the wrist's guard (which may hand a turn of his wrist to his forearm).
        poseRaw(name, step);
        headFit.apply(name, step);
        restRightHandOnRail(name, step);
        wristGuard.apply();
        root.updateMatrixWorld(true);
        {
          restHandL.getWorldQuaternion(handTurn);
          restUpperArmL.getWorldPosition(_a);
          restHandL.getWorldPosition(_b);
          const dx = _b.x - _a.x;
          const dz = _b.z - _a.z;
          const horiz = Math.hypot(dx, dz);
          const high = _b.y - _a.y;
          const reach = Math.hypot(horiz, high);
          if (horiz > 1e-4 && high + lift < reach) {
            // The level axis square to shoulder-to-wrist: a turn about it by a positive angle lifts the wrist.
            _v.set(-dz / horiz, 0, dx / horiz);
            _about.setFromAxisAngle(_v, Math.asin((high + lift) / reach) - Math.atan2(high, horiz));
            restUpperArmL.getWorldQuaternion(_now);
            _want.copy(_about).multiply(_now);
            if (restUpperArmL.parent) restUpperArmL.parent.getWorldQuaternion(_parent);
            else _parent.identity();
            restUpperArmL.quaternion.copy(_parent.invert()).multiply(_want);
            restUpperArmL.updateMatrixWorld(true);
            if (restHandL.parent) restHandL.parent.getWorldQuaternion(_parent);
            else _parent.identity();
            restHandL.quaternion.copy(_parent.invert()).multiply(handTurn);
            wristGuard.apply();
          }
        }
        out.push({ u: restUpperArmL.quaternion.clone(), f: restForearmL.quaternion.clone(), h: restHandL.quaternion.clone() });
      }
      foldGlassL.set(name, out);
    }
    for (let i = 0; i < bones.length; i++) {
      const o = bones[i]!;
      const r = saved[i]!;
      o.position.copy(r.p);
      o.quaternion.copy(r.q);
      o.scale.copy(r.s);
    }
    root.updateMatrixWorld(true);
''' + ('''    zz.__zzFoldMs?.(performance.now() - zzT0);
''' if trial else '') + '''  };
''')
put('''  const clearSip3HandCross = (name: string, step: number): void => {
    if (!restUpperArmR) return;
''', '''  const clearSip3HandCross = (name: string, step: number): void => {
    if (!restUpperArmR) return;
    if (name === "sal.action.fold.2" || name === "sal.action.fold.3") {
''' + ('''      const zz = globalThis as unknown as { __zzFoldRedo?: boolean; __zzFoldOff?: boolean };
      if (zz.__zzFoldOff) return;
      if (zz.__zzFoldRedo) { zz.__zzFoldRedo = false; makeFoldGlassL(); }
''' if trial else '') + '''      const q = foldGlassL.get(name)?.[step - FOLD_GLASS_FIRST_STEP];
      if (q && restUpperArmL && restForearmL && restHandL) {
        // The wrists' guard first, on the pose as the clip has it: what it gives his right forearm hangs on
        // how near his two hands stand, and must not change because his left is laid higher after it. (A mix
        // poses a clip with the guard after this; without this line his right wrist stood 115.5 mm away on
        // the idle's first step after these two folds: tests/scene.sal.plainchange, row 7.)
        wristGuard.apply();
        restUpperArmL.quaternion.copy(q.u);
        restForearmL.quaternion.copy(q.f);
        restHandL.quaternion.copy(q.h);
      }
      return;
    }
''')
put('''  const man: BuiltSal = { root, body, head, names, clips, bones, cigar, stepped: options.stepped !== false, drawAt, pose, dispose };
''', '''  makeFoldGlassL();
  const man: BuiltSal = { root, body, head, names, clips, bones, cigar, stepped: options.stepped !== false, drawAt, pose, dispose };
''')
open(p, "w").write(s)
print("laid", stage, "first step", first, "lifts", lifts)
