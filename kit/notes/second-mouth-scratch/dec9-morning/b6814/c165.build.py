#!/usr/bin/env python3
# c165.build.py <print limit>  -- B6814 (c): the scratch copy for the one draw (the head skin's felt lamp at nought).
# It reads my kept copy /tmp/l99/c140lay/mp.ts (sha256 021df223a502..., the copy c140's draw ran: c129's probe with a lamp
# name no light has, so that probe sets nothing) and adds ONE block right after its line "p3 block loop": probe "p4".
# The probe is a trace, read by no row. In the page, after the row's own first still (printed as "p3 block first"):
#   1. every material under donnie_head_mount gets a wrapper round its onBeforeCompile and its customProgramCacheKey (the
#      tree's own way, lights.ts lines 1361 to 1365), so the page compiles the programs anew and the wrapper sees
#      shader.uniforms.uHeadFeltLamp (lights.ts line 1367): the one holder { value: Vector3 } of line 844;
#   2. a still, felt as it stands: "p4 block control" (the control: it should be the first still);
#   3. the holder's value set to 0, 0, 0 and its .set held at nought for ONE still (lights.ts line 1527 writes it by .set
#      each update): "p4 block nought";
#   4. .set put back (delete of the own property), the wrappers taken off again, one more still: "p4 still back".
# No src line, no line of lights.ts, no head file, no test of the branch, no fit key, no paint. Writes
# /tmp/l99/c165lay/mp.ts only. Prints its own count of lines.
import os, sys, hashlib
lim = int(sys.argv[1])
src = open('/tmp/l99/c140lay/mp.ts').read()
h = hashlib.sha256(src.encode()).hexdigest()
assert h.startswith('021df223a502'), h
a = [s for s in src.split('\n') if 'all126.push(`p3 block loop 742 773 524 551: ${s2.join("")}`); } // SCRATCH c140' in s]
assert len(a) == 1 and src.count(a[0] + '\n') == 1
assert src.count('const mount = root.getObjectByName("donnie_head_mount");') == 2 and src.count('p4 ') == 0
I = '            '
n = [
 'try { // SCRATCH c165 (B6814 (c)): the head skin\'s felt lamp at nought for ONE still; a trace, read by no row',
 '  const mats165: any[] = []; mount.traverse((o: any) => { if (o.isMesh) for (const m165 of (Array.isArray(o.material) ? o.material : [o.material])) if (m165 && !mats165.includes(m165)) mats165.push(m165); });',
 '  let holder165: any = null; let calls165 = 0; let withFelt165 = 0; const kept165: [any, any, any, boolean, boolean][] = [];',
 '  try {',
 '    for (const m165 of mats165) {',
 '      const pc165 = m165.onBeforeCompile, pk165 = m165.customProgramCacheKey;',
 '      kept165.push([m165, pc165, pk165, Object.prototype.hasOwnProperty.call(m165, "onBeforeCompile"), Object.prototype.hasOwnProperty.call(m165, "customProgramCacheKey")]);',
 '      m165.onBeforeCompile = (sh: any, rn: any) => { pc165.call(m165, sh, rn); calls165++; if (sh && sh.uniforms && sh.uniforms.uHeadFeltLamp) { withFelt165++; holder165 = sh.uniforms.uHeadFeltLamp; } };',
 '      m165.customProgramCacheKey = () => `${pk165.call(m165)}|probe-c165`;',
 '      m165.needsUpdate = true;',
 '    }',
 '    const picC165 = await pixels(api.still("eyes"));',
 '    all126.push(`p4 materials under donnie_head_mount ${mats165.length}; compiled anew ${calls165}; of them with the felt lamp ${withFelt165}; holder reached ${holder165 !== null}`);',
 '    all126.push(`p4 still control (compiled anew, felt as it stands): ${dif(lamps, picC165)}`); all126.push(`p4 block control: ${blk(picC165)}`);',
 '    if (holder165 && holder165.value && typeof holder165.value.set === "function") {',
 '      const v165 = holder165.value; const before165 = `${v165.x} ${v165.y} ${v165.z}`; let mid165 = "not read";',
 '      try {',
 '        v165.set = function (this: any) { this.x = 0; this.y = 0; this.z = 0; return this; };',
 '        v165.x = 0; v165.y = 0; v165.z = 0;',
 '        const picN165 = await pixels(api.still("eyes"));',
 '        mid165 = `${v165.x} ${v165.y} ${v165.z}`;',
 '        all126.push(`p4 still nought: ${dif(lamps, picN165)}`); all126.push(`p4 block nought: ${blk(picN165)}`);',
 '        all126.push(rect("row 1\'s block, first > nought", lamps, picN165, 774, 905, 518, 558)); all126.push(rect("the mouth\'s box, first > nought", lamps, picN165, 642, 961, 443, 660)); all126.push(rect("the whole still, first > nought", lamps, picN165, 0, 1599, 0, 899));',
 '      } finally { delete v165.set; }',
 '      all126.push(`p4 felt lamp value: before ${before165}; right after the nought still ${mid165}; .set is the shape\'s own again: ${!Object.prototype.hasOwnProperty.call(v165, "set")}`);',
 '    } else all126.push("p4 no nought still: the holder was not reached; nothing set");',
 '  } finally {',
 '    for (const [m165, pc165, pk165, oc165, ok165] of kept165) { if (oc165) m165.onBeforeCompile = pc165; else delete m165.onBeforeCompile; if (ok165) m165.customProgramCacheKey = pk165; else delete m165.customProgramCacheKey; m165.needsUpdate = true; }',
 '  }',
 '  const picB165 = await pixels(api.still("eyes"));',
 '  all126.push(`p4 still back (wrappers off, .set back): ${dif(lamps, picB165)}; felt lamp value now ${holder165 && holder165.value ? `${holder165.value.x} ${holder165.value.y} ${holder165.value.z}` : "not reached"}`);',
 '} catch (e) { all126.push(`p4 the probe failed: ${String(e)}`); }',
]
block = ''.join(I + s + '\n' for s in n)
out = src.replace(a[0] + '\n', a[0] + '\n' + block)
assert out.count('p4 block nought') == 1 and len(out) == len(src) + len(block)
os.makedirs('/tmp/l99/c165lay', exist_ok=True); open('/tmp/l99/c165lay/mp.ts', 'w').write(out)
lines = ['written /tmp/l99/c165lay/mp.ts: %d letters against c140\'s copy\'s %d; %d lines added after the one line "p3 block loop"; sha256 %s' % (len(out), len(src), len(n), hashlib.sha256(out.encode()).hexdigest()[:12]),
         'the copy\'s lines: %d; "probe-c165" stands in it %d time(s); "uHeadFeltLamp" %d time(s); no line of c140\'s copy changed or taken out' % (out.count('\n'), out.count('probe-c165'), out.count('uHeadFeltLamp'))]
for s in lines[:lim]: print(s)
print('(%d lines left out of %d)' % (max(0, len(lines) - lim), len(lines)))
