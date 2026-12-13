#!/usr/bin/env python3
# mk_b7419.py (B7419 (5); WORDS_b7419.md pushed first; pushed before it runs): writes sdraw_b7419.mjs from cdraw_b7296.mjs BY CONTENT: that drawer's own lines
# kept as they stand down to the lift's line; a new tail of ONE cell and four stills (the control, frame 46 asked again, the shadow, back). It starts nothing.
import os, hashlib
T = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(T, '..', 'b7296', 'cdraw_b7296.mjs'); src = open(S).read(); L = src.split('\n')
i0 = next(i for i, l in enumerate(L) if l.startswith('  const liftStill5 = ')); ih = next(i for i, l in enumerate(L) if l.startswith('// ldraw_b7251.mjs'))
assert ih == 3 and i0 > 90 and any(l.startswith('  const still = ') for l in L[:i0]) and any(l.startswith('  const readHead = ') for l in L[:i0]) and any('const readAt = ' in l for l in L[:i0]), (ih, i0)
head = ["// sdraw_b7419.mjs (B7419 (5); WORDS_b7419.md pushed first; written by mk_b7419.py from cdraw_b7296.mjs by content). ONE page, ONE cell (the seat's own eye), four stills:",
        "// the control; frame 46 asked again; the shadow (the mark __b7419cast set, every head and eyeball mesh made to cast, frame 46 asked again); back (all put back, frame 46 asked again).",
        "// Lays nothing; writes in --out alone. The lines below this one are cdraw_b7296.mjs's own down to the lift's line; the tail is new."]
tail = r'''  // ---- B7419: ONE cell, four stills: the control, frame 46 asked again, the shadow, back ----
  const save = (name, url) => { const b = pngOf(url); writeFileSync(`${OUT}/${name}`, b); return sha256(b); };
  const lights = () => page.evaluate(() => { const root = window.__b6374.root, rd = (n) => { const l = root.getObjectByName(n); return l ? { name: n, casts: l.castShadow, strength: Number(l.intensity.toFixed(4)), mapDrawn: Boolean(l.shadow && l.shadow.map) } : { name: n, error: "not in the scene" }; };
    const cast = {}; root.traverse((o) => { if (o.isMesh && (o.name === "head" || /^eyeball_[LR](_\d+)?$/.test(o.name))) { const k = `${o.name} casts ${o.castShadow}, its own word ${JSON.stringify(o.userData.castShadow)}`; cast[k] = (cast[k] || 0) + 1; } });
    return { mark: globalThis.__b7419cast === true, lights: ["world.light.lamp", "world.light.man-top-sal", "world.light.man-top-vince", "world.light.man-top-donnie"].map(rd), headsAndEyeballs: cast }; });
  const setShadow = (on) => page.evaluate(async (on) => { const k = window.__b6374, root = k.root; let n = 0;
    if (on) { k.b7419 = []; root.traverse((o) => { if (o.isMesh && (o.name === "head" || /^eyeball_[LR](_\d+)?$/.test(o.name))) { k.b7419.push({ o, cast: o.castShadow, had: Object.prototype.hasOwnProperty.call(o.userData, "castShadow"), word: o.userData.castShadow }); o.castShadow = true; delete o.userData.castShadow; n += 1; } }); globalThis.__b7419cast = true; }
    else { globalThis.__b7419cast = false; for (const m of k.b7419 || []) { m.o.castShadow = m.cast; if (m.had) m.o.userData.castShadow = m.word; n += 1; } k.b7419 = []; }
    const frame = await window.vrPoker.frame(46); return { meshes: n, frame }; }, on);
  const one = async (key, file) => { const ts = Date.now(), s = save(file, await still(SEAT, 70, null)), l = await lights(); console.log(`[${el()} s] ${key}: ${((Date.now() - ts) / 1000).toFixed(1)} s; sha256 ${s.slice(0, 16)}; ${JSON.stringify(l)}`);
    rec.cells.push({ key, frame: 46, what: "the seat's own eye (0, 1.20, 0.90), 70 degrees", eye: SEAT, fovDegrees: 70, file: `${OUT}/${file}`, sha256: s, after: l, weights: await readHead(), at: await readAt() }); return s; };
  const s1 = await one("1 the control", `${TIER}_f46_c1_seat.plain.png`);
  rec.reask = await page.evaluate(() => window.vrPoker.frame(46)); console.log(`[${el()} s] frame 46 asked again, nothing changed: ${JSON.stringify(rec.reask)}`);
  const s2 = await one("2 frame 46 asked again", `${TIER}_f46_c1_seat.reask.png`);
  rec.shadowOn = await setShadow(true); console.log(`[${el()} s] the mark set, the heads and eyeballs made to cast, frame 46 asked again: ${JSON.stringify(rec.shadowOn)}; ${JSON.stringify(await lights())}`);
  const s3 = await one("3 the shadow", `${TIER}_f46_c1_seat.shadow.png`);
  rec.shadowOff = await setShadow(false); console.log(`[${el()} s] the mark and the casting put back, frame 46 asked again: ${JSON.stringify(rec.shadowOff)}; ${JSON.stringify(await lights())}`);
  const s4 = await one("4 back", `${TIER}_f46_c1_seat.plain_again.png`);
  rec.same = { still2AsStill1: s2 === s1, still3AsStill1: s3 === s1, still4AsStill1: s4 === s1 }; console.log(`[${el()} s] the bytes: ${JSON.stringify(rec.same)}`);
  rec.atTheEnd = await readAt();
} catch (e) { code = 7; rec.error = String(e && e.stack ? e.stack : e).slice(0, 1500); }
finally { if (opened) { try { await opened.close(); } catch (e) { rec.closeError = String(e).slice(0, 200); } } }
rec.headAsks = heads; rec.sound = sound; rec.notes = notes; rec.seconds = Math.round((Date.now() - t0) / 1000);
rec.checks = { headAsks: heads.length, headSha256: rec.asked.headGiven.sha256.slice(0, 16), cells: rec.cells.length, same: rec.same || null, soundAsks: sound.length, soundWithTheTipsBytes: sound.filter((s) => s.answered.startsWith("the tip's")).length, notesThatAreErrors: notes.filter((n) => n.startsWith("error")).length };
writeFileSync(`${OUT}/print_${TIER}.json`, JSON.stringify(rec, null, 1) + "\n");
if (rec.error) console.log(`THE PAGE FAILED: ${rec.error}`);
console.log(`== the shadow's drawer, ${TIER}: ${rec.seconds} s; cells ${rec.cells.length}; the head given by route ${JSON.stringify(rec.asked.headGiven)}`);
console.log(`  the site built: ${JSON.stringify(opened && opened.site ? { dir: opened.site.dir, sha256: opened.site.sha256, files: opened.site.files, bytes: opened.site.bytes, seconds: opened.site.seconds } : null)}`);
console.log(`  the take: ${JSON.stringify(rec.take)}`);
console.log(`  the head: ${JSON.stringify(rec.head)}`);
console.log(`  frame given ${JSON.stringify(rec.frame)}; at the frame: ${JSON.stringify(rec.at)}; jawOpen ${rec.jawAt46}; at the end: ${JSON.stringify(rec.atTheEnd)}`);
console.log(`  the aim: ${JSON.stringify(rec.setup && rec.setup.aim)}; rows a part: ${JSON.stringify(rec.setup && rec.setup.rowsAPart)}`);
console.log(`  the cells: ${JSON.stringify(rec.cells.map((c) => ({ key: c.key, sha256: c.sha256.slice(0, 16) })))}`);
console.log(`  checks: ${JSON.stringify(rec.checks)}`);
console.log(`  sound asks not answered with the tip's bytes: ${JSON.stringify(sound.filter((s) => !s.answered.startsWith("the tip's")).map((s) => s.path))}`);
console.log(`  the page's notes (${notes.length}): ${JSON.stringify(notes.slice(0, 8))}`);
console.log(`the print: ${OUT}/print_${TIER}.json`);
process.exit(code);
'''.split('\n')
out = head + L[ih:i0] + tail; text = '\n'.join(out); assert 'liftStill5' not in text and 'COLOURS' not in text and text.count('__b7419cast') >= 4
O = os.path.join(T, 'sdraw_b7419.mjs'); assert not os.path.exists(O), 'the drawer is there already'
open(O, 'w').write(text); print(f"the source cdraw_b7296.mjs: {len(L)} lines, sha256 {hashlib.sha256(src.encode()).hexdigest()[:16]}; kept as they stand {i0 - ih} lines; the new tail {len(tail)} lines")
print(f"written: {O}, {len(out)} lines, sha256 {hashlib.sha256(text.encode()).hexdigest()[:16]}")
