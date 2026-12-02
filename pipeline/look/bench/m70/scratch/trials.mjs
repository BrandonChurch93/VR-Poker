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
export default t;
