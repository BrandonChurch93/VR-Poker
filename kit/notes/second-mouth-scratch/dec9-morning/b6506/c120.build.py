#!/usr/bin/env python3
# c120.build.py <list of points> <print limit>  -- B6506 (1): the probe, as worded in Mail 486 and ruled YES once.
# The list: "draw:index,index,...;draw:index,..." (a draw's name, or the name of the node it hangs under).
# It makes a scratch copy of the page test of bcbbbe7c (/tmp/l99/mp.base.ts, the test as it stands, to the letter)
# with ONE thing added and named: the probe. At the page's first still (as lit, the laugh's peak, the test's own eye)
# the probe READS and sets nothing: it swaps no material, moves no shape, takes no still, changes no row and no bar.
# It prints, through the first row's print:
#   eye:    where the eye's matrices come from; the still's width and height; the eye used, the aim, the fov;
#           the camera's projectionMatrix and matrixWorld (16 numbers each, columns first).
#           The page's hooks may hold no camera. Then the matrices are MADE from the very arguments the test gave
#           setCamera (a PerspectiveCamera at the eye used, looking at the aim, upright fov) and the line SAYS SO.
#   draw:   for every draw under donnie_head_mount: name, the node over it, point count, bones' count, whether its
#           shapes are relative, the shapes' count, the weights not 0 by name, matrixWorld (16 numbers).
#   points: for each point of the list the page's own px (x, y to 0.01) and depth, the shapes laid on by the page's
#           own sum from its own geometry, through its own matrixWorld and the eye above.
# The print limit caps the probe's lines in the page; the last line says how many were left out.
# Writes /tmp/l99/c120lay/mp.ts only. No row, no bar, no fit key, no paint, no src line, no test of the branch.
import os, sys, json
pts = []
for part in sys.argv[1].split(';'):
    nm, idx = part.split(':')
    for i in idx.split(','): pts.append([nm, int(i)])
lim = int(sys.argv[2])
src = open('/tmp/l99/mp.base.ts').read()
def swap(s, x, y):
    assert s.count(x) == 1, (s.count(x), x[:60])
    return s.replace(x, y)
a1 = '          lamps = await pixels(api.still("eyes"));\n'
n1 = r'''          try { // SCRATCH c120, the probe: print lines only, read by no row; it sets nothing, swaps nothing, takes no still
            const f120 = (q: number): string => Number(q).toPrecision(9);
            const pts120: [string, number][] = @PTS@; const lim120 = @LIM@; const all120: string[] = [];
            let cam120: any = null, how120 = "";
            root.traverse((o: any) => { if (!cam120 && o.isCamera) { cam120 = o; how120 = "READ off a camera under the root"; } });
            if (!cam120) for (const [nm, src120] of [["window", win], ["vrPoker", api]] as [string, any][]) for (const k of Object.keys(src120)) { let v: any = null; try { v = src120[k]; } catch { v = null; } if (!cam120 && v && typeof v === "object" && v.isCamera) { cam120 = v; how120 = `READ off ${nm}.${k}`; } }
            if (!cam120) { cam120 = new T.PerspectiveCamera(a.fov, 1600 / 900, 0.05, 100); cam120.position.set(eyeUsed[0], eyeUsed[1], eyeUsed[2]); cam120.lookAt(a.aim[0], a.aim[1], a.aim[2]); cam120.updateProjectionMatrix(); how120 = "MADE from setCamera's arguments (no camera on the page's hooks)"; }
            cam120.updateMatrixWorld(true);
            all120.push(`eye: ${how120}; still 1600 x 900; front ${a.front}; eye used ${eyeUsed.map(f120).join(" ")}; aim ${a.aim.map(f120).join(" ")}; fov ${a.fov}; projectionMatrix ${cam120.projectionMatrix.elements.map(f120).join(" ")}; matrixWorld ${cam120.matrixWorld.elements.map(f120).join(" ")}`);
            const draws120: any[] = []; mount.traverse((o: any) => { if (o.isMesh) draws120.push(o); });
            for (const o of draws120) {
              o.updateWorldMatrix(true, false); const d = o.morphTargetDictionary as Record<string, number> | undefined; const inf = o.morphTargetInfluences ?? [];
              all120.push(`draw: ${o.name}; under ${o.parent?.name}; points ${o.geometry.attributes.position.count}; bones ${o.isSkinnedMesh ? o.skeleton.bones.length : 0}; relative ${!!o.geometry.morphTargetsRelative}; shapes ${d ? Object.keys(d).length : 0}; weights not 0: ${d ? Object.entries(d).filter(([, i]) => inf[i]).map(([k, i]) => `${k}=${f120(inf[i])}`).join(",") : ""}; matrixWorld ${o.matrixWorld.elements.map(f120).join(" ")}`);
            }
            const v120 = new T.Vector3(), d120 = new T.Vector3(), b120 = new T.Vector3(); let part120: string[] = [];
            for (const [nm, i] of pts120) {
              const o = draws120.find((q) => q.name === nm) ?? draws120.find((q) => q.parent?.name === nm);
              if (!o || i >= o.geometry.attributes.position.count) { part120.push(`${nm},${i}:none`); continue; }
              const g = o.geometry; v120.fromBufferAttribute(g.attributes.position, i); b120.copy(v120);
              const mp = g.morphAttributes?.position, inf = o.morphTargetInfluences;
              if (mp && inf) for (let k = 0; k < mp.length; k++) { const w = inf[k]; if (!w) continue; d120.fromBufferAttribute(mp[k], i); if (!g.morphTargetsRelative) d120.sub(b120); v120.addScaledVector(d120, w); }
              if (o.isSkinnedMesh) o.applyBoneTransform(i, v120);
              v120.applyMatrix4(o.matrixWorld).project(cam120);
              part120.push(`${nm},${i}:${((v120.x + 1) * 800).toFixed(2)},${((1 - v120.y) * 450).toFixed(2)},${v120.z.toFixed(6)}`);
              if (part120.length === 8) { all120.push(`points: ${part120.join(" ")}`); part120 = []; }
            }
            if (part120.length) all120.push(`points: ${part120.join(" ")}`);
            probe120.push(...all120.slice(0, lim120)); probe120.push(`lines left out: ${Math.max(0, all120.length - lim120)} of ${all120.length}; limit ${lim120}`);
          } catch (e) { probe120.push(`the probe failed: ${String(e)}`); }
'''
a0 = '        let lamps: Uint8ClampedArray, paint: Uint8ClampedArray; let meshesSwapped = 0;\n'
n0 = '        const probe120: string[] = []; // SCRATCH c120\n'
a2 = 'columns: cols.length, first, last, outlinePx,'
n2 = 'probe120, /* SCRATCH c120 */ '
a3 = "      console.log(`Donnie ${tier}, the page's still (${head}), laugh's peak, close: upper row ${r.columns} columns"
n3 = "      for (const s120 of ((r as unknown as { probe120?: string[] }).probe120 ?? [])) console.log(`[mouthpage SCRATCH c120] ${tier} probe ${s120}`); // SCRATCH c120\n"
n1 = n1.replace('@PTS@', json.dumps(pts)).replace('@LIM@', str(lim))
out = swap(src, a0, a0 + n0); out = swap(out, a1, a1 + n1); out = swap(out, a2, n2 + a2); out = swap(out, a3, n3 + a3)
os.makedirs('/tmp/l99/c120lay', exist_ok=True)
open('/tmp/l99/c120lay/mp.ts', 'w').write(out)
added = (n0 + n1 + n3).count('\n')
print('written /tmp/l99/c120lay/mp.ts: %d letters against the base\'s %d; lines added %d; points %d; limit %d' % (len(out), len(src), added, len(pts), lim))
print('(0 lines left out of 2)')
