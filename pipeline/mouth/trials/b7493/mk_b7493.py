#!/usr/bin/env python3
"""mk_b7493.py (B7493 (4); WORDS_b7493.md pushed first; pushed before it runs). Makes, by content:
- mdraw_b7493.mjs from ../b7430/hdraw_b7430.mjs: every line kept but the tail of the stills, which becomes three stills: the multiply as it stands, its number made 1.0, as it stands again;
- chain_b7493.sh from ../b7430/chain_b7430.sh: the names changed, a stage "line" added, and the draw's check that the ONE line that differs is 1494."""
import hashlib, os
H = os.path.dirname(os.path.abspath(__file__)); sh = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]
src = os.path.join(H, '..', 'b7430', 'hdraw_b7430.mjs'); L = open(src).read().split('\n')
a = [i for i, l in enumerate(L) if l.startswith('  // ---- B7430: ONE cell')]; b = [i for i, l in enumerate(L) if l.startswith('  rec.atTheEnd = await readAt();')]
assert len(a) == 1 and len(b) == 1 and a[0] < b[0], (a, b)
TAIL = r'''  // ---- B7493: ONE cell, three stills: the multiply as it stands (0.11), the multiply's number made 1.0 (the mark __b7493one set, the head's program made again), as it stands again ----
  const save = (name, url) => { const b = pngOf(url); writeFileSync(`${OUT}/${name}`, b); return sha256(b); };
  rec.hook = await page.evaluate(() => { const k = window.__b6374, head = k.head, root = k.root, on = [];
    const hang = (o, what) => { const prev = o.onBeforeRender; o.onBeforeRender = function (r, ...rest) { if (r && r.properties && typeof r.getContext === "function") { k.b7493renderer = r; k.b7493handed = (k.b7493handed || 0) + 1; } return typeof prev === "function" ? prev.call(this, r, ...rest) : undefined; }; on.push(what); };
    hang(head, "the head's own call before it is drawn"); if (root.isScene) hang(root, "the scene's own call before it is drawn");
    return { hungOn: on, rootIsScene: root.isScene === true }; });
  console.log(`[${el()} s] the listeners for the renderer: ${JSON.stringify(rec.hook)}`);
  const prog = (label) => page.evaluate((label) => { const k = window.__b6374, head = k.head, root = k.root, mats = Array.isArray(head.material) ? head.material : [head.material];
    let tagMs = null; root.traverse((o) => { if (o.userData && o.userData.headFeltTagMs !== undefined) tagMs = o.userData.headFeltTagMs; });
    return { label, mark: globalThis.__b7493one === true, headFeltTagMs: tagMs, rendererHanded: k.b7493handed || 0, materialsOfTheHead: mats.length, materials: mats.map((m) => { let key; try { key = String(m.customProgramCacheKey()); } catch (e) { key = `error: ${String(e).slice(0, 120)}`; }
      const o = { name: m.name, type: m.type, version: m.version, ownKey: Object.prototype.hasOwnProperty.call(m, "customProgramCacheKey"), keyLetters: key.length, keyNamesHeadSkinV3Vince: /headSkinV3:vince/.test(key), keyHoldsB7493one: /b7493one/.test(key), key: key.slice(0, 300), ownCompile: Object.prototype.hasOwnProperty.call(m, "onBeforeCompile") };
      const r = k.b7493renderer; if (!r) { o.program = "NOT READ: the page handed the drawer no renderer"; return o; }
      try { const p = r.properties.get(m), cp = p && p.currentProgram, gl = r.getContext(); if (!cp) { o.program = "NOT READ: the material holds no current program"; return o; }
        const fs = gl.getShaderSource(cp.fragmentShader) || "", vs = gl.getShaderSource(cp.vertexShader) || "", mm = fs.match(/float vmScale = mix\(1\.0, ([0-9.]+), step\(0\.99, vMouthInside\)\)/), ck = String(cp.cacheKey);
        o.program = { id: cp.id, usedTimes: cp.usedTimes, programsHeldByTheMaterial: p.programs && typeof p.programs.size === "number" ? p.programs.size : null, programsOfTheRenderer: r.info && r.info.programs ? r.info.programs.length : null,
          cacheKeyLetters: ck.length, cacheKeyNamesHeadSkinV3Vince: /headSkinV3:vince/.test(ck), cacheKeyHoldsB7493one: /b7493one/.test(ck),
          fragmentLetters: fs.length, holdsTheBlocksMark: fs.includes("/* world.lights:headSkinLight */"), holdsVmScale: fs.includes("vmScale"), numberInTheMix: mm ? mm[1] : null, timesVmScaleMultiplies: (fs.match(/\*= vmScale;/g) || []).length,
          holdsLightsFragmentEndsOwnWords: fs.includes("world.lights:headSkinLight"), vertexLetters: vs.length, vertexHoldsThePartsTest: vs.includes("vMouthInside = (_part > 2.5 && _part < 5.5) ? 1.0 : 0.0") }; }
      catch (e) { o.program = `NOT READ: ${String(e).slice(0, 200)}`; }
      return o; }) }; }, label);
  const setOne = (on) => page.evaluate(async (on) => { const k = window.__b6374, head = k.head, mats = Array.isArray(head.material) ? head.material : [head.material]; let gained = 0, back = 0;
    for (const w of k.b7493keys || []) { if (w.own) w.m.customProgramCacheKey = w.fn; else delete w.m.customProgramCacheKey; w.m.needsUpdate = true; back += 1; } k.b7493keys = [];
    globalThis.__b7493one = on === true;
    if (on) for (const m of mats) { const own = Object.prototype.hasOwnProperty.call(m, "customProgramCacheKey"), fn = m.customProgramCacheKey; k.b7493keys.push({ m, own, fn }); m.customProgramCacheKey = function () { return `${fn.call(this)}|b7493one`; }; m.needsUpdate = true; gained += 1; }
    const frame = await window.vrPoker.frame(46); return { mark: on === true, materialsWhoseKeyGainedTheLetters: gained, materialsPutBack: back, frame }; }, on);
  const one = async (key, file) => { const ts = Date.now(), s = save(file, await still(SEAT, 70, null)), p = await prog(key); console.log(`[${el()} s] ${key}: ${((Date.now() - ts) / 1000).toFixed(1)} s; sha256 ${s.slice(0, 16)}; ${JSON.stringify(p)}`);
    rec.cells.push({ key, frame: 46, what: "the seat's own eye (0, 1.20, 0.90), 70 degrees", eye: SEAT, fovDegrees: 70, file: `${OUT}/${file}`, sha256: s, program: p, weights: await readHead(), at: await readAt() }); return s; };
  const s1 = await one("1 the multiply as it stands", `${TIER}_f46_c1_seat.plain.png`);
  rec.one = await setOne(true); console.log(`[${el()} s] the mark set, the head's material's key given the letters, frame 46 asked again: ${JSON.stringify(rec.one)}`);
  const s2 = await one("2 the multiply's number made 1.0", `${TIER}_f46_c1_seat.one.png`);
  rec.back = await setOne(false); console.log(`[${el()} s] the mark unset, the key put back, frame 46 asked again: ${JSON.stringify(rec.back)}`);
  const s3 = await one("3 as it stands again", `${TIER}_f46_c1_seat.plain_again.png`);
  rec.same = { still1AsTheControlOfB7430: s1.slice(0, 16) === "9da0ca59754e210a", still2AsStill1: s2 === s1, still3AsStill1: s3 === s1 }; console.log(`[${el()} s] the bytes: ${JSON.stringify(rec.same)}`);'''.split('\n')
out = L[:a[0]] + TAIL + L[b[0]:]; n0 = sum(1 for l in out if "== the halves' drawer," in l); assert n0 == 1, n0
out = [l.replace("== the halves' drawer,", "== the multiply's drawer,") for l in out]
dst = os.path.join(H, 'mdraw_b7493.mjs'); open(dst, 'w').write('\n'.join(out))
print(f"the source hdraw_b7430.mjs: {len(L)} lines, sha256 {sh(src)}; kept as they stand {a[0] + len(L) - b[0]} lines; the new tail {len(TAIL)} lines")
print(f"written: {dst}, {len(out)} lines, sha256 {sh(dst)}")
# ---- the chain ----
csrc = os.path.join(H, '..', 'b7430', 'chain_b7430.sh'); C = open(csrc).read()
def rep(s, old, new, n=1):
    assert s.count(old) == n, (old, s.count(old)); return s.replace(old, new)
C = C.replace('b7430', 'b7493').replace('B7430', 'B7493').replace('hdraw_', 'mdraw_')
C = rep(C, '<check|tip|draw|back>', '<check|line|tip|draw|back>')
C = rep(C, "# The copy /tmp/b7419 is b7419's own, made there with ONE line of its src/world/lights.ts changed; no copy is made here; it is checked against the clone before the page.",
        "# The copy /tmp/b7419 is b7419's own; no copy is made here. line: its src/world/lights.ts is set to the pair's by number with ONE line changed, 1494 (line_b7493.py); b7419's own file is kept aside. It is checked against the clone before the page.")
C = rep(C, 'four stills, ended from outside', 'three stills, ended from outside')
LINE = r'''line) pushed || { echo "STOPPED: the tools are not as pushed"; exit 3; }; [ -e $S/lights.ts.b7419_kept ] && { echo "STOPPED: the line has been set already"; exit 6; }
  cp -p $K/src/world/lights.ts $S/lights.ts.b7419_kept; echo "kept aside: $S/lights.ts.b7419_kept, sha256 $(sha $S/lights.ts.b7419_kept | cut -c1-16), $(wc -l < $S/lights.ts.b7419_kept) lines (b7419's own file, its line 1068 changed)"
  git -C $C show $TIP:src/world/lights.ts > $S/lights_pair.ts; [ "$(git -C $C hash-object $S/lights_pair.ts)" = $LB ] || { echo "STOPPED: the pair's lights.ts is not blob $LB"; exit 3; }; echo "the pair's lights.ts by number: blob $LB, $(wc -l < $S/lights_pair.ts) lines"
  python3 $T/line_b7493.py $S/lights_pair.ts $K/src/world/lights.ts; e=$?; echo "line_b7493.py: exit $e"; echo "the copy's lights.ts against the pair's (cut at 420):"; diff $S/lights_pair.ts $K/src/world/lights.ts | cut -c1-420
  echo "lines that differ: $(diff $S/lights_pair.ts $K/src/world/lights.ts | grep -c '^>'); at: $(diff $S/lights_pair.ts $K/src/world/lights.ts | grep -E '^[0-9]' | tr '\n' ' ')"; exit $e;;
'''
C = rep(C, 'tip|back) bash $W/pipeline', LINE + 'tip|back) bash $W/pipeline')
C = rep(C, ' || { echo "STOPPED: the copy differs from the pair by other than the ONE line"; exit 4; }',
        ' && [ "$(diff $C/src/world/lights.ts $K/src/world/lights.ts | grep -c \'^1494c1494$\')" = 1 ] || { echo "STOPPED: the copy differs from the pair by other than the ONE line 1494"; exit 4; }')
C = rep(C, 'case "${1:-}" in check|tip|draw|back) stage', 'case "${1:-}" in check|line|tip|draw|back) stage')
cdst = os.path.join(H, 'chain_b7493.sh'); open(cdst, 'w').write(C)
print(f"the source chain_b7430.sh: {len(open(csrc).read().splitlines())} lines, sha256 {sh(csrc)}; written: {cdst}, {len(C.splitlines())} lines, sha256 {sh(cdst)}")
