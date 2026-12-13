#!/usr/bin/env python3
"""mk_b7430.py (B7430 (4); WORDS_b7430.md pushed first; pushed before it runs). Makes hdraw_b7430.mjs from ../b7419/sdraw_b7419.mjs by content: every line kept but the tail
of the four stills, which becomes: the control, half A (heads and eyeballs cast, the mark unset), half B (the mark set, heads as they stand), the control again."""
import hashlib, os
H = os.path.dirname(os.path.abspath(__file__)); src = os.path.join(H, '..', 'b7419', 'sdraw_b7419.mjs'); L = open(src).read().split('\n')
a = [i for i, l in enumerate(L) if l.startswith('  // ---- B7419: ONE cell')]; b = [i for i, l in enumerate(L) if l.startswith('  rec.atTheEnd = await readAt();')]
assert len(a) == 1 and len(b) == 1 and a[0] < b[0], (a, b)
TAIL = r'''  // ---- B7430: ONE cell, four stills: the control, half A (heads and eyeballs cast), half B (the top lights cast), the control again ----
  const save = (name, url) => { const b = pngOf(url); writeFileSync(`${OUT}/${name}`, b); return sha256(b); };
  const lights = () => page.evaluate(() => { const root = window.__b6374.root, n4 = (v) => (typeof v === "number" ? Number(v.toFixed(6)) : null), rd = (n) => { const l = root.getObjectByName(n); if (!l) return { name: n, error: "not in the scene" }; const s = l.shadow;
      return { name: n, casts: l.castShadow, strength: Number(l.intensity.toFixed(4)), mapDrawn: Boolean(s && s.map), shadow: s ? { mapSize: [s.mapSize.x, s.mapSize.y], mapHeld: s.map ? [s.map.width, s.map.height] : null, bias: n4(s.bias), normalBias: n4(s.normalBias), radius: n4(s.radius), strength: n4(s.intensity), near: n4(s.camera.near), far: n4(s.camera.far) } : null }; };
    const cast = {}; root.traverse((o) => { if (o.isMesh && (o.name === "head" || /^eyeball_[LR](_\d+)?$/.test(o.name))) { const k = `${o.name} casts ${o.castShadow}, its own word ${JSON.stringify(o.userData.castShadow)}`; cast[k] = (cast[k] || 0) + 1; } });
    return { mark: globalThis.__b7419cast === true, lights: ["world.light.lamp", "world.light.man-top-sal", "world.light.man-top-vince", "world.light.man-top-donnie"].map(rd), headsAndEyeballs: cast }; });
  const setHalf = (heads, tops) => page.evaluate(async ([heads, tops]) => { const k = window.__b6374, root = k.root; let n = 0, back = 0;
    for (const m of k.b7430 || []) { m.o.castShadow = m.cast; if (m.had) m.o.userData.castShadow = m.word; back += 1; } k.b7430 = [];
    if (heads) root.traverse((o) => { if (o.isMesh && (o.name === "head" || /^eyeball_[LR](_\d+)?$/.test(o.name))) { k.b7430.push({ o, cast: o.castShadow, had: Object.prototype.hasOwnProperty.call(o.userData, "castShadow"), word: o.userData.castShadow }); o.castShadow = true; delete o.userData.castShadow; n += 1; } });
    globalThis.__b7419cast = tops === true;
    const frame = await window.vrPoker.frame(46); return { meshesPutBack: back, meshesMadeToCast: n, mark: tops === true, frame }; }, [heads, tops]);
  const one = async (key, file) => { const ts = Date.now(), s = save(file, await still(SEAT, 70, null)), l = await lights(); console.log(`[${el()} s] ${key}: ${((Date.now() - ts) / 1000).toFixed(1)} s; sha256 ${s.slice(0, 16)}; ${JSON.stringify(l)}`);
    rec.cells.push({ key, frame: 46, what: "the seat's own eye (0, 1.20, 0.90), 70 degrees", eye: SEAT, fovDegrees: 70, file: `${OUT}/${file}`, sha256: s, after: l, weights: await readHead(), at: await readAt() }); return s; };
  const s1 = await one("1 the control", `${TIER}_f46_c1_seat.plain.png`);
  rec.halfA = await setHalf(true, false); console.log(`[${el()} s] half A: the heads and eyeballs made to cast, the mark unset, frame 46 asked again: ${JSON.stringify(rec.halfA)}`);
  const s2 = await one("2 half A, heads and eyeballs cast", `${TIER}_f46_c1_seat.heads.png`);
  rec.halfB = await setHalf(false, true); console.log(`[${el()} s] half B: the heads and eyeballs put back, the mark set, frame 46 asked again: ${JSON.stringify(rec.halfB)}`);
  const s3 = await one("3 half B, top lights cast", `${TIER}_f46_c1_seat.tops.png`);
  rec.back = await setHalf(false, false); console.log(`[${el()} s] both put back, frame 46 asked again: ${JSON.stringify(rec.back)}`);
  const s4 = await one("4 the control again", `${TIER}_f46_c1_seat.plain_again.png`);
  rec.same = { still2AsStill1: s2 === s1, still3AsStill1: s3 === s1, still4AsStill1: s4 === s1 }; console.log(`[${el()} s] the bytes: ${JSON.stringify(rec.same)}`);'''.split('\n')
out = L[:a[0]] + TAIL + L[b[0]:]; out = [l.replace("== the shadow's drawer,", "== the halves' drawer,") for l in out]
dst = os.path.join(H, 'hdraw_b7430.mjs'); open(dst, 'w').write('\n'.join(out)); sh = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]
print(f"the source sdraw_b7419.mjs: {len(L)} lines, sha256 {sh(src)}; kept as they stand {a[0] + len(L) - b[0]} lines; the new tail {len(TAIL)} lines")
print(f"written: {dst}, {len(out)} lines, sha256 {sh(dst)}")
