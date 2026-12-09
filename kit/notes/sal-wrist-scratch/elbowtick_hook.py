# A reading tool, never committed (the lead's B4620): his right elbow by part of the draw on the ticks of a window,
# and the clear's numbers there. Lays a print into src/scenes/sal/built/man.ts and makes tests/zz.elbowtick.test.ts
# from tests/scene.sal.body-wholestep.test.ts with a print of the night's own reading on the same ticks.
# Window: env LO, HI (ticks). Undo: git checkout -- src/scenes/sal/built/man.ts; rm tests/zz.elbowtick.test.ts
man = "src/scenes/sal/built/man.ts"
s = open(man).read()
def put(old, new, n=1):
    global s
    assert s.count(old) == n, (old, s.count(old))
    s = s.replace(old, new)
put('''    // B1344 (3): keep Sal's right forearm, cuff, and hand clear of standing roll.Sal.0 and stack.Sal.* on the felt,
''', '''    const zz = (tag: string, more = ""): void => {
      const g = globalThis as any;
      if (g.__zzLo === undefined || safeTick < g.__zzLo || safeTick > g.__zzHi) return;
      root.updateMatrixWorld(true);
      const v = new THREE.Vector3();
      root.getObjectByName("forearm_R")!.getWorldPosition(v);
      const h = new THREE.Vector3();
      (body.holds.R as THREE.Object3D).getWorldPosition(h);
      const was = (g.__zzWas ??= {})[tag];
      g.__zzWas[tag] = [v, h];
      console.log(`ZZPART ${safeTick} ${tag}: elbow ${was ? (v.distanceTo(was[0]) * 1000).toFixed(2) : "-"} mm, hold ${was ? (h.distanceTo(was[1]) * 1000).toFixed(2) : "-"} mm ${more}`);
    };
    zz("before the clear");
    // B1344 (3): keep Sal's right forearm, cuff, and hand clear of standing roll.Sal.0 and stack.Sal.* on the felt,
''')
put('''        if (sipRig.clearRightStandingProps(safeWorld)) {
          wristGuard.apply();
          sipRig.clearRightStandingProps(safeWorld);
          liftBlendClearance("R");
        }
''', '''        _clearDid.pl = -9; _clearDid.lift = -9;
        if (sipRig.clearRightStandingProps(safeWorld, undefined, _clearDid)) {
          const a = `${_clearDid.pl.toFixed(4)} ${_clearDid.lift.toFixed(4)}`;
          wristGuard.apply();
          _clearDid.pl = -9; _clearDid.lift = -9;
          const two = sipRig.clearRightStandingProps(safeWorld, undefined, _clearDid);
          liftBlendClearance("R");
          zz("the clear, nothing on a way", `first asking swivel lift ${a}; second ${two} ${_clearDid.pl.toFixed(4)} ${_clearDid.lift.toFixed(4)}`);
        } else zz("the clear, nothing on a way", "the clear did nothing");
''')
put('''        // Lays six numbers on the pose as it came; the last word is whether his arm then stands in a standing thing.
''', '''        zz("the clear's numbers", `last step ${lastStep}; way [${way.map((m) => `${m.id} ${m.coming ? "coming" : "leaving"} share ${m.share.toFixed(3)} path ${m.t0}-${m.end}`).join("; ")}]; first ${watch.first}; mix ${_clearMix.map((x) => x.toFixed(4)).join(" ")}; whole ${_clearWas.map((x) => x.toFixed(4)).join(" ")}`);
        // Lays six numbers on the pose as it came; the last word is whether his arm then stands in a standing thing.
''')
put('''    // Smooth cigar hand-to-mouth return glide when a hand-held cigar clip is cut mid-action.
''', '''    zz("after the clear");
    // Smooth cigar hand-to-mouth return glide when a hand-held cigar clip is cut mid-action.
''')
put('''        if (lay(_clearMix, 0)) {
          let lo = 0;
          let hi = 1;
''', '''        const zzIn = lay(_clearMix, 0);
        const zzPen = _clearSeen.pen;
        let zzT = 0;
        if (zzIn) {
          let lo = 0;
          let hi = 1;
''')
put('''          lay(_clearMix, hi);
        }
''', '''          lay(_clearMix, hi);
          zzT = hi;
        }
        zz("the mix's guard", `the mix laid as it is stands in a standing thing's box: ${zzIn} (deepest ${(zzPen * 1000).toFixed(2)} mm against ${(CLEAR_GUARD_M * 1000).toFixed(2)}); taken ${zzT.toFixed(4)} of the way to the whole answer; deepest then ${(_clearSeen.pen * 1000).toFixed(2)} mm`);
''')
open(man, "w").write(s)

t = open("tests/scene.sal.body-wholestep.test.ts").read()
old = '''    const clears = sets.length > 0 || clearWay > 0 || clearWayWas > 0;
'''
assert t.count(old) == 1
t = t.replace(old, old + '''    if (world.tick >= ZZ_LO && world.tick <= ZZ_HI) {
      const st = world.things.list.filter((x) => x && (x.id === "roll.Sal.0" || x.kind === "stack")).map((x) => `${x!.id}@${x!.where}`).join(" ");
      console.log(`ZZNIGHT ${where}: off-step ${offStep}; top ${(top * 1000).toFixed(2)} mm (${topMm.toFixed(2)}); way [${way.map((m) => `${m.id} ${m.kind} ${m.coming ? "coming" : "leaving"} share ${m.share.toFixed(3)} path ${m.t0}-${m.end}`).join("; ")}]; set changed [${sets.join("; ")}]; the money's ${topMm !== 0 || clears}; hold ${(at.distanceTo(wasR) * 1000).toFixed(2)} mm, elbow ${elbowMm.toFixed(2)} mm; speaking ${JSON.stringify(world.talk.speaking)}; stacks ${st}`);
    }
''')
old = "const nightOf = (seed: number): Promise<NightRead> => {\n"
assert t.count(old) == 1
t = t.replace(old, '''const ZZ_LO = Number(process.env.LO ?? 0), ZZ_HI = Number(process.env.HI ?? -1);
(globalThis as any).__zzLo = ZZ_LO;
(globalThis as any).__zzHi = ZZ_HI;
''' + old)
open("tests/zz.elbowtick.test.ts", "w").write(t)
