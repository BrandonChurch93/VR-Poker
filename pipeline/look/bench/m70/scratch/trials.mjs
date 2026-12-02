// SCRATCH: things tried on the page before a still. Each `on` runs in the page with I (the inner things) and b (the bench).
const t = {};
for (const c of [0, 0.06, 0.08, 0.1, 0.12, 0.15, 0.2, 0.3]) for (const r of [0, 0.065, 0.07, 0.075, 0.08, 0.09, 0.1, 0.12, 0.15]) t[`c${c}r${r}`] = { on: `(I) => { I.point(${c}, ${r}); return [${c}, ${r}]; }` };
const bump = `I.man.root.traverse((o) => { if (!o.isMesh) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (/clay_(eye|iris|pupil)/.test(m.name)) { m.defines = { ...m.defines, W_DBG: String(Math.random()) }; m.needsUpdate = true; } });`;
t.dbgRim = { on: `(I) => { I.point(0.1, 0.2); const C = I.THREE.ShaderChunk; C.lights_fragment_begin = C.lights_fragment_begin.replace("reflectedLight.directDiffuse = wGiven;", "reflectedLight.directDiffuse = wGiven; reflectedLight.directSpecular += vec3( 0.0, 10.0, 0.0 );"); ${bump} return C.lights_fragment_begin.includes("10.0, 0.0 )"); }` };
t.dbgIdx = { on: `(I) => { I.point(0.1, 0.2); const C = I.THREE.ShaderChunk; C.lights_fragment_begin = C.lights_fragment_begin.replace("vec3 wGiven = reflectedLight.directDiffuse;", "vec3 wGiven = reflectedLight.directDiffuse; reflectedLight.directSpecular += vec3( 10.0, 0.0, 0.0 ) * step( 0.95, dot( geometryNormal, wForward ) ) + vec3( 0.0, 0.0, 0.3 );"); ${bump} return C.lights_fragment_begin.includes("10.0, 0.0, 0.0"); }` };
const dbg = (name, glsl) => { t[name] = { on: `(I) => { I.point(0.1, 0.2); const C = I.THREE.ShaderChunk; C.lights_fragment_begin = C.lights_fragment_begin.replace("reflectedLight.directDiffuse = wGiven;", "reflectedLight.directDiffuse = wGiven; reflectedLight.directSpecular = ${glsl};"); ${bump} return 1; }` }; };
dbg("dNH", "vec3( pow( saturate( dot( wCornea, normalize( directLight.direction + geometryViewDir ) ) ), 200.0 ) )");
dbg("dRough", "vec3( wWet.roughness, material.roughness, max( max( wTurn.x, wTurn.y ), wTurn.z ) )");
dbg("dCol", "directLight.color * 0.2");
dbg("dF0", "wWet.specularColorBlended * 10.0 + vec3( 0.0, 0.0, wWet.specularF90 * 0.3 )");

// The lead's three more stills (4:16 PM MT) and the step 4 pair: things set AFTER the man is posed and before he is drawn.
const after = (body) => `(I, b) => { const m = I.man; if (!m.__own) m.__own = m.drawAt; m.drawAt = function (...a) { const r = m.__own.apply(m, a); (${body})(m, I); return r; }; return "set"; }`;
const undo = `(I, b) => { const m = I.man; if (m.__own) m.drawAt = m.__own; if (I.__normals) { for (const [g, arr] of I.__normals) { g.attributes.normal.array.set(arr); g.attributes.normal.needsUpdate = true; } I.__normals = null; } }`;
const shapes = (set) => `(m) => { const S = ${JSON.stringify(set)}; for (const { mesh, at } of m.head.skins) for (const n in S) if (at[n] !== undefined) mesh.morphTargetInfluences[at[n]] = S[n]; }`;
t.smile = { on: after(shapes({ mouthSmileLeft: 1, mouthSmileRight: 1, cheekSquintLeft: 0.9, cheekSquintRight: 0.9 })), off: undo };
t.sm1 = { on: after(shapes({ mouthSmileRight: 1 })), off: undo };
// His eyes alone, 22 degrees (config: eyeComfortDegrees.yaw) to his right, which is the player's left.
t.eyes22 = { on: after(`(m, I) => { const q = new I.THREE.Quaternion().setFromEuler(new I.THREE.Euler(0, -22 * Math.PI / 180, 0, "YXZ")); for (const side of ["left", "right"]) m.head.eyes[side].quaternion.multiply(q); }`), off: undo };
// He looks at Vince's head (the seat to the player's left, src/scenes/table/layout.ts: -0.859, 0).
t.lookVince = { on: `(I, b) => { b.lookAt(-0.859, 1.2, 0); return "lookAt -0.859,1.2,0"; }` };
// mouthSmileRight 1 with the normals made again from the moved points: the file's own normal plus (the normal worked
// out from the moved points less the normal worked out from the rest points), points at one place counted as one.
t.sm1n = { on: `(I, b) => { (${after(shapes({ mouthSmileRight: 1 }))})(I, b); b.picture(); const T = I.THREE; const kept = []; const told = [];
  for (const { mesh } of I.man.head.skins) { const g = mesh.geometry, pos = g.attributes.position, nor = g.attributes.normal, idx = g.index, n = pos.count;
    const morphs = g.morphAttributes.position || [], w = mesh.morphTargetInfluences, rel = g.morphTargetsRelative;
    const rest = new Float64Array(n * 3), moved = new Float64Array(n * 3);
    for (let i = 0; i < n; i++) { rest[3 * i] = pos.getX(i); rest[3 * i + 1] = pos.getY(i); rest[3 * i + 2] = pos.getZ(i); }
    moved.set(rest); let on = 0;
    for (let k = 0; k < morphs.length; k++) { const v = w[k]; if (!v) continue; on++; const a = morphs[k];
      for (let i = 0; i < n; i++) { moved[3 * i] += v * (a.getX(i) - (rel ? 0 : rest[3 * i])); moved[3 * i + 1] += v * (a.getY(i) - (rel ? 0 : rest[3 * i + 1])); moved[3 * i + 2] += v * (a.getZ(i) - (rel ? 0 : rest[3 * i + 2])); } }
    const group = new Int32Array(n), seen = new Map(); let groups = 0;
    for (let i = 0; i < n; i++) { const key = Math.round(rest[3 * i] * 1e5) + "," + Math.round(rest[3 * i + 1] * 1e5) + "," + Math.round(rest[3 * i + 2] * 1e5); let gi = seen.get(key); if (gi === undefined) { gi = groups++; seen.set(key, gi); } group[i] = gi; }
    const made = (P) => { const sum = new Float64Array(groups * 3); const tri = idx ? idx.count : n;
      for (let f = 0; f < tri; f += 3) { const a = idx ? idx.getX(f) : f, bb = idx ? idx.getX(f + 1) : f + 1, c = idx ? idx.getX(f + 2) : f + 2;
        const ux = P[3 * bb] - P[3 * a], uy = P[3 * bb + 1] - P[3 * a + 1], uz = P[3 * bb + 2] - P[3 * a + 2], vx = P[3 * c] - P[3 * a], vy = P[3 * c + 1] - P[3 * a + 1], vz = P[3 * c + 2] - P[3 * a + 2];
        const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
        for (const p of [a, bb, c]) { const gi = group[p]; sum[3 * gi] += x; sum[3 * gi + 1] += y; sum[3 * gi + 2] += z; } }
      for (let gi = 0; gi < groups; gi++) { const l = Math.hypot(sum[3 * gi], sum[3 * gi + 1], sum[3 * gi + 2]) || 1; sum[3 * gi] /= l; sum[3 * gi + 1] /= l; sum[3 * gi + 2] /= l; }
      return sum; };
    const a = made(rest), c = made(moved); kept.push([g, Float32Array.from(nor.array)]); let turned = 0, most = 0;
    for (let i = 0; i < n; i++) { const gi = group[i]; let x = nor.getX(i) + c[3 * gi] - a[3 * gi], y = nor.getY(i) + c[3 * gi + 1] - a[3 * gi + 1], z = nor.getZ(i) + c[3 * gi + 2] - a[3 * gi + 2]; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
      const d = Math.acos(Math.max(-1, Math.min(1, x * nor.getX(i) + y * nor.getY(i) + z * nor.getZ(i)))) * 180 / Math.PI; if (d > 1) turned++; if (d > most) most = d; nor.setXYZ(i, x, y, z); }
    nor.needsUpdate = true; told.push({ mesh: mesh.name, points: n, places: groups, shapesOn: on, relative: rel, normalsTurnedOver1Degree: turned, mostDegrees: Math.round(most * 10) / 10 }); }
  I.__normals = kept; return told; }`, off: undo };
export default t;
