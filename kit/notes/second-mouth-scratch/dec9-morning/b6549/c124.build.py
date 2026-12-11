#!/usr/bin/env python3
# c124.build.py <list of points> <print limit>  -- B6549 (2): one film draw, two probes, in a scratch copy of my page test alone.
# The list: "draw:index,index,...;draw:index,..." as c120.build.py took it. The print limit caps the probes' short lines.
# It makes /tmp/l99/c124lay/mp.ts from /tmp/l99/mp.base.ts (the page test of bcbbbe7c, to the letter) with these things added, all named:
# PROBE TWO (my W2). The capture owner's src/capture/gamescene.ts is SERVED to the page with one line added after the line
#   that makes the camera; the line names the camera on window. His file is NOT changed on disk; the page runs it with the line.
#   At the first still the probe READS the page's own camera as it stands (no call on it): projectionMatrix, matrixWorld,
#   matrixWorldInverse, fov, aspect, near, far, view. It prints them as the "eye:" line in c120's own form, so c120r.py scores
#   the lay through them. It also MAKES the eye from setCamera's arguments as c120 did and prints: the largest difference of
#   the 16 numbers of each matrix, and the 24 points' px through each eye with the largest px between them.
# PROBE ONE. A trace, not a mend. After the first still (as lit, the laugh's peak, the test's own take, tick and eye) the head
#   draw's normal is written anew, three times, each followed by ONE still more, then put back to the letter, then one still more:
#     moved1: the lead's words: the normal made from the MOVED skin (file points plus the shapes at the page's weights),
#             points at one place (rest place, to 1 micrometre) sharing one normal, faces weighed by their size.
#     rest1:  the same rule on the REST skin: the control of moved1 (what the rule alone does, with no move in it).
#     turned: the STORED normal of each point turned by the turn that carries rest1's normal onto moved1's: at no move it is
#             the stored normal to the letter, so the first still is its own control.
#   Shapes and weights stand as they are. No material, lamp, shape, weight, row or bar is touched. The four stills are read by
#   no row. The probe prints the px block x 774..905, y 518..558 (rgb hex) of the first still and of each of the four, the count
#   of px of the whole still that differ from the first, and whether the normal's numbers stand as they were at the end.
# Writes /tmp/l99/c124lay/mp.ts only. No src file, no head file, no test of the branch, no fit key, no paint.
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
n1 = r'''          try { // SCRATCH c124, probe two: print lines only, read by no row; it sets nothing on the page's camera
            const f120 = (q: number): string => Number(q).toPrecision(9);
            const pts120: [string, number][] = @PTS@; const lim120 = @LIM@; const all120: string[] = [];
            const cams124: any[] = (win.__CAMS124 ?? []) as any[];
            let cam120: any = null, how120 = "", best124 = Infinity;
            for (const c of cams124) { const dd = Math.hypot(c.position.x - eyeUsed[0], c.position.y - eyeUsed[1], c.position.z - eyeUsed[2]); if (dd < best124) { best124 = dd; cam120 = c; } }
            const made124: any = new T.PerspectiveCamera(a.fov, 1600 / 900, 0.05, 100); made124.position.set(eyeUsed[0], eyeUsed[1], eyeUsed[2]); made124.lookAt(a.aim[0], a.aim[1], a.aim[2]); made124.updateProjectionMatrix(); made124.updateMatrixWorld(true);
            all120.push(`camera: the served line of gamescene.ts ran ${win.__SERVED124 ?? 0} time(s); cameras it named ${cams124.length}; the capture owner's file is not changed on disk; the nearest to the eye used stands ${cam120 ? f120(best124) : "none"} m from it`);
            if (cam120) how120 = "READ off the page's own camera as it stands (named by the served line of gamescene.ts; no call on it)";
            else { cam120 = made124; how120 = "MADE from setCamera's arguments (the served line named no camera)"; }
            all120.push(`eye: ${how120}; still 1600 x 900; front ${a.front}; eye used ${eyeUsed.map(f120).join(" ")}; aim ${a.aim.map(f120).join(" ")}; fov ${a.fov}; projectionMatrix ${cam120.projectionMatrix.elements.map(f120).join(" ")}; matrixWorld ${cam120.matrixWorld.elements.map(f120).join(" ")}`);
            const big124 = (p: number[], q: number[]): number => { let m = 0; for (let k = 0; k < 16; k++) m = Math.max(m, Math.abs(p[k] - q[k])); return m; };
            all120.push(`camera-own: fov ${cam120.fov}; aspect ${f120(cam120.aspect)}; near ${cam120.near}; far ${cam120.far}; view ${JSON.stringify(cam120.view ?? null)}; position ${[cam120.position.x, cam120.position.y, cam120.position.z].map(f120).join(" ")}; matrixWorldInverse ${cam120.matrixWorldInverse.elements.map(f120).join(" ")}`);
            all120.push(`made-eye: MADE from setCamera's arguments (near 0.05, far 100, aspect 1600 / 900); projectionMatrix ${made124.projectionMatrix.elements.map(f120).join(" ")}; matrixWorld ${made124.matrixWorld.elements.map(f120).join(" ")}; the largest difference of the 16 numbers, the page's against the made: projectionMatrix ${f120(big124(cam120.projectionMatrix.elements, made124.projectionMatrix.elements))}, matrixWorld ${f120(big124(cam120.matrixWorld.elements, made124.matrixWorld.elements))}, matrixWorldInverse ${f120(big124(cam120.matrixWorldInverse.elements, made124.matrixWorldInverse.elements))}`);
            const draws120: any[] = []; mount.traverse((o: any) => { if (o.isMesh) draws120.push(o); });
            for (const o of draws120) {
              o.updateWorldMatrix(true, false); const d = o.morphTargetDictionary as Record<string, number> | undefined; const inf = o.morphTargetInfluences ?? [];
              all120.push(`draw: ${o.name}; under ${o.parent?.name}; points ${o.geometry.attributes.position.count}; bones ${o.isSkinnedMesh ? o.skeleton.bones.length : 0}; relative ${!!o.geometry.morphTargetsRelative}; shapes ${d ? Object.keys(d).length : 0}; weights not 0: ${d ? Object.entries(d).filter(([, i]) => inf[i]).map(([k, i]) => `${k}=${f120(inf[i])}`).join(",") : ""}; matrixWorld ${o.matrixWorld.elements.map(f120).join(" ")}`);
            }
            const v120 = new T.Vector3(), d120 = new T.Vector3(), b120 = new T.Vector3(), m120 = new T.Vector3(); let part120: string[] = [], part124: string[] = []; let far124 = 0;
            for (const [nm, i] of pts120) {
              const o = draws120.find((q) => q.name === nm) ?? draws120.find((q) => q.parent?.name === nm);
              if (!o || i >= o.geometry.attributes.position.count) { part120.push(`${nm},${i}:none`); continue; }
              const g = o.geometry; v120.fromBufferAttribute(g.attributes.position, i); b120.copy(v120);
              const mp = g.morphAttributes?.position, inf = o.morphTargetInfluences;
              if (mp && inf) for (let k = 0; k < mp.length; k++) { const w = inf[k]; if (!w) continue; d120.fromBufferAttribute(mp[k], i); if (!g.morphTargetsRelative) d120.sub(b120); v120.addScaledVector(d120, w); }
              if (o.isSkinnedMesh) o.applyBoneTransform(i, v120);
              v120.applyMatrix4(o.matrixWorld); m120.copy(v120).project(made124); v120.project(cam120);
              part120.push(`${nm},${i}:${((v120.x + 1) * 800).toFixed(2)},${((1 - v120.y) * 450).toFixed(2)},${v120.z.toFixed(6)}`);
              part124.push(`${nm},${i}:${((m120.x + 1) * 800).toFixed(2)},${((1 - m120.y) * 450).toFixed(2)}`);
              far124 = Math.max(far124, Math.hypot((v120.x - m120.x) * 800, (v120.y - m120.y) * 450));
              if (part120.length === 8) { all120.push(`points: ${part120.join(" ")}`); part120 = []; }
            }
            if (part120.length) all120.push(`points: ${part120.join(" ")}`);
            all120.push(`made-points: the ${part124.length} points through the made eye: ${part124.join(" ")}; the largest px between the two eyes on a point: ${far124.toFixed(4)}`);
            probe120.push(...all120.slice(0, lim120)); probe120.push(`lines left out: ${Math.max(0, all120.length - lim120)} of ${all120.length}; limit ${lim120}`);
          } catch (e) { probe120.push(`the probe failed: ${String(e)}`); }
          try { // SCRATCH c124, probe one: a trace, read by no row; the head draw's normal written anew three times, each with one still, then put back to the letter
            const hd124: any = mount.getObjectByName("head"); const g = hd124.geometry, pos = g.attributes.position, nrm = g.attributes.normal; const n: number = pos.count;
            const inf = hd124.morphTargetInfluences, mp: any[] = g.morphAttributes?.position ?? [];
            const rest = new Float64Array(3 * n), mov = new Float64Array(3 * n), n0 = new Float64Array(3 * n); const v = new T.Vector3(), d = new T.Vector3(), u = new T.Vector3(); const q124 = new T.Quaternion();
            for (let i = 0; i < n; i++) { v.fromBufferAttribute(pos, i); rest[3 * i] = mov[3 * i] = v.x; rest[3 * i + 1] = mov[3 * i + 1] = v.y; rest[3 * i + 2] = mov[3 * i + 2] = v.z; v.fromBufferAttribute(nrm, i).normalize(); n0[3 * i] = v.x; n0[3 * i + 1] = v.y; n0[3 * i + 2] = v.z; }
            let shapesOn = 0; const rel = !!g.morphTargetsRelative;
            for (let k = 0; k < mp.length; k++) { const w = inf[k]; if (!w) continue; shapesOn++; for (let i = 0; i < n; i++) { d.fromBufferAttribute(mp[k], i); mov[3 * i] += w * (d.x - (rel ? 0 : rest[3 * i])); mov[3 * i + 1] += w * (d.y - (rel ? 0 : rest[3 * i + 1])); mov[3 * i + 2] += w * (d.z - (rel ? 0 : rest[3 * i + 2])); } }
            const key = new Map<string, number>(); const grp = new Int32Array(n);
            for (let i = 0; i < n; i++) { const s = `${rest[3 * i].toFixed(6)},${rest[3 * i + 1].toFixed(6)},${rest[3 * i + 2].toFixed(6)}`; let q = key.get(s); if (q === undefined) { q = key.size; key.set(s, q); } grp[i] = q; }
            const ix = g.index; const tri = Math.floor((ix ? ix.count : n) / 3); const at = (t: number): number => (ix ? ix.getX(t) : t);
            const smooth = (P: Float64Array): Float64Array => {
              const acc = new Float64Array(3 * key.size);
              for (let t = 0; t < tri; t++) {
                const pa = at(3 * t), pb = at(3 * t + 1), pc = at(3 * t + 2);
                const ux = P[3 * pb] - P[3 * pa], uy = P[3 * pb + 1] - P[3 * pa + 1], uz = P[3 * pb + 2] - P[3 * pa + 2], wx = P[3 * pc] - P[3 * pa], wy = P[3 * pc + 1] - P[3 * pa + 1], wz = P[3 * pc + 2] - P[3 * pa + 2];
                const fx = uy * wz - uz * wy, fy = uz * wx - ux * wz, fz = ux * wy - uy * wx;
                for (const p of [pa, pb, pc]) { const q = 3 * grp[p]; acc[q] += fx; acc[q + 1] += fy; acc[q + 2] += fz; }
              }
              const o = new Float64Array(3 * n);
              for (let i = 0; i < n; i++) { const q = 3 * grp[i]; const l = Math.hypot(acc[q], acc[q + 1], acc[q + 2]) || 1; o[3 * i] = acc[q] / l; o[3 * i + 1] = acc[q + 1] / l; o[3 * i + 2] = acc[q + 2] / l; }
              return o;
            };
            const sRest = smooth(rest), sMov = smooth(mov), turned = new Float64Array(3 * n);
            const ang = (A: Float64Array, B: Float64Array, i: number): number => (Math.acos(Math.max(-1, Math.min(1, A[3 * i] * B[3 * i] + A[3 * i + 1] * B[3 * i + 1] + A[3 * i + 2] * B[3 * i + 2]))) * 180) / Math.PI;
            let sR = 0, sM = 0, sT = 0, over1 = 0;
            for (let i = 0; i < n; i++) {
              v.set(sRest[3 * i], sRest[3 * i + 1], sRest[3 * i + 2]); u.set(sMov[3 * i], sMov[3 * i + 1], sMov[3 * i + 2]); q124.setFromUnitVectors(v, u);
              d.set(n0[3 * i], n0[3 * i + 1], n0[3 * i + 2]).applyQuaternion(q124); turned[3 * i] = d.x; turned[3 * i + 1] = d.y; turned[3 * i + 2] = d.z;
              sR += ang(n0, sRest, i); sM += ang(n0, sMov, i); const tt = ang(n0, turned, i); sT += tt; if (tt > 1) over1++;
            }
            const holder: any = nrm.isInterleavedBufferAttribute ? nrm.data : nrm; const keptN = holder.array.slice();
            const put = (N: Float64Array): void => { for (let i = 0; i < n; i++) nrm.setXYZ(i, N[3 * i], N[3 * i + 1], N[3 * i + 2]); holder.needsUpdate = true; };
            const hx = (q: number): string => (q < 16 ? "0" : "") + q.toString(16);
            const blk = (px: Uint8ClampedArray): string => { const s: string[] = []; for (let y = 518; y <= 558; y++) for (let x = 774; x <= 905; x++) { const o = 4 * (y * 1600 + x); s.push(hx(px[o]) + hx(px[o + 1]) + hx(px[o + 2])); } return s.join(""); };
            const dif = (p: Uint8ClampedArray, q: Uint8ClampedArray): string => { let c = 0, m = 0; for (let o = 0; o < p.length; o += 4) { const e = Math.abs(p[o] - q[o]) + Math.abs(p[o + 1] - q[o + 1]) + Math.abs(p[o + 2] - q[o + 2]); if (e) { c++; if (e > m) m = e; } } return `${c} px of the whole still differ from the first (the largest sum of the three colours' steps ${m})`; };
            probe120.push(`p1 head: points ${n}; places ${key.size}; triangles ${tri}; shapes on ${shapesOn}; relative ${rel}; the normal is a ${holder.array.constructor.name}, normalized ${!!nrm.normalized}, interleaved ${!!nrm.isInterleavedBufferAttribute}; angle of the stored normal, mean over all points, against rest1 ${(sR / n).toFixed(2)}, against moved1 ${(sM / n).toFixed(2)}, against turned ${(sT / n).toFixed(2)} degrees; points turned over 1 degree ${over1}`);
            probe120.push(`p1 block first: ${blk(lamps)}`);
            try {
              for (const [nm, N] of [["moved1", sMov], ["rest1", sRest], ["turned", turned]] as [string, Float64Array][]) { put(N); const pic = await pixels(api.still("eyes")); probe120.push(`p1 still ${nm}: ${dif(lamps, pic)}`); probe120.push(`p1 block ${nm}: ${blk(pic)}`); }
            } finally { holder.array.set(keptN); holder.needsUpdate = true; }
            let same = true; for (let k = 0; k < keptN.length; k++) if (holder.array[k] !== keptN[k]) { same = false; break; }
            const picB = await pixels(api.still("eyes")); probe120.push(`p1 still back: the normal's numbers stand as they were: ${same}; ${dif(lamps, picB)}`); probe120.push(`p1 block back: ${blk(picB)}`);
          } catch (e) { probe120.push(`p1 the probe failed: ${String(e)}`); }
'''
a0 = '        let lamps: Uint8ClampedArray, paint: Uint8ClampedArray; let meshesSwapped = 0;\n'
n0 = '        const probe120: string[] = []; // SCRATCH c124\n'
a2 = 'columns: cols.length, first, last, outlinePx,'
n2 = 'probe120, /* SCRATCH c124 */ '
a3 = "      console.log(`Donnie ${tier}, the page's still (${head}), laugh's peak, close: upper row ${r.columns} columns"
n3 = "      for (const s120 of ((r as unknown as { probe120?: string[] }).probe120 ?? [])) console.log(`[mouthpage SCRATCH c120] ${tier} probe ${s120}`); // SCRATCH c124 (the tag stays c120's so c120r.py reads the lines)\n"
n4 = r'''      // SCRATCH c124, probe two (B6549, my W2): the capture owner's src/capture/gamescene.ts is served to the page with one line added that names the camera on window; his file is not changed on disk
      await page.route("**/src/capture/gamescene.ts*", async (route: { fetch: () => Promise<{ text: () => Promise<string> }>; fulfill: (opts: unknown) => Promise<void> }) => {
        const resp = await route.fetch();
        const body = (await resp.text()).replace(/(const camera = new [\w$.]*PerspectiveCamera\([^;]*\);)/, "$1 (window.__CAMS124 = window.__CAMS124 || []).push(camera); window.__SERVED124 = (window.__SERVED124 || 0) + 1;");
        return route.fulfill({ response: resp, body });
      });
'''
n1 = n1.replace('@PTS@', json.dumps(pts)).replace('@LIM@', str(lim))
out = swap(src, a0, a0 + n0); out = swap(out, a1, a1 + n1); out = swap(out, a2, n2 + a2); out = swap(out, a3, n3 + a3)
at = out.index(a1); a4 = '      const trial = tier === "rough" ? process.env.DONNIE_MOUTHPAGE_ROUGH : process.env.DONNIE_MOUTHPAGE_FILM;\n'; k = out.rfind(a4, 0, at); assert k > 0
out = out[:k] + n4 + out[k:]
os.makedirs('/tmp/l99/c124lay', exist_ok=True)
open('/tmp/l99/c124lay/mp.ts', 'w').write(out)
added = (n0 + n1 + n3 + n4).count('\n')
print('written /tmp/l99/c124lay/mp.ts: %d letters against the base\'s %d; lines added %d; points %d; limit %d; the served-line block stands %d letters before the first still' % (len(out), len(src), added, len(pts), lim, at - k))
print('(0 lines left out of 2)')
