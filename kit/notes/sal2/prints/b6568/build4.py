L=open('/dev/shm/b6568/draw3.mjs').read().split('\n')
head=L[3:34]
calc=L[54:68]
assert head[0].startswith('import fs') and head[-1].startswith('console.log(`${tier} ready'), (head[0][:20], head[-1][:30])
assert calc[0].lstrip().startswith('const mm =') and calc[-1].lstrip().startswith('return { auto'), (calc[0][:30], calc[-1][:30])
calc[-1]=calc[-1].replace('return { auto, lines, cells, stills, W, H, ms: performance.now() - t,','return { auto: D.auto, lines, cells, W, H,')
assert 'stills' not in calc[-1] and 'performance' not in calc[-1], calc[-1]
new = r'''
// SCRATCH B6568 (3a), the film row, second way: ONE page; only the ten ticks the five whole steps need are drawn (FIRST-9, -8, -5, -4, -1, 0,
// +3, +4, +7, +8), each in its own call, its time printed as it ends and its still written at once, so a kill keeps what was drawn.
// The reckoning below is draw3.mjs lines 55 to 68, copied; the ticks between are not drawn here. No pose is changed, no file of the tree is written.
const sec = () => ((Date.now() - t0) / 1000).toFixed(1);
const set = await page.evaluate(({ FIRST }) => {
  const v = window.vrPoker; const auto = v.setAutoplay(true);
  const start = FIRST - 9; v.step(start - v.state().tick);
  const hold = window.__gs.scene.getObjectByName("sal_hold_R");
  window.__D = { auto, rows: [], hold };
  return { auto, at: v.state().tick, hold: !!hold };
}, { FIRST });
console.log(`T stepped to ${set.at} at ${sec()} s; autoplay ${set.auto}; hold ${set.hold}`);
if (!set.hold) { console.log("STOPPED: sal_hold_R not found"); await browser.close(); stop(); process.exit(2); }
for (const d of [-9, -8, -5, -4, -1, 0, 3, 4, 7, 8]) {
  const tick = FIRST + d; const t1 = Date.now();
  const r = await page.evaluate(({ tick, keep }) => {
    const v = window.vrPoker, T = window.__THREE, s = window.__gs, renderer = window.__rr, W = renderer.domElement.width, H = renderer.domElement.height, D = window.__D, hold = D.hold;
    if (v.state().tick < tick) v.step(tick - v.state().tick);
    const url = v.still("eyes");
    const chain = []; for (let o = hold; o; o = o.parent) chain.unshift({ n: o.name, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() });
    s.scene.updateMatrixWorld(true); s.camera.updateMatrixWorld(true);
    const wpos = hold.getWorldPosition(new T.Vector3()); const pr = wpos.clone().project(s.camera);
    const sal = v.state().men.Sal;
    D.rows.push({ tick, at: v.state().tick, act: sal.action, since: sal.actionSince, chain, w: wpos, px: [((pr.x + 1) / 2) * W, ((1 - pr.y) / 2) * H] });
    return { at: v.state().tick, url: keep ? url : null };
  }, { tick, keep: d % 4 === 0 });
  if (r.url) fs.writeFileSync(path.join(out, `S.${tier}.n${SEED}.age${d}.png`), Buffer.from(r.url.split(",")[1], "base64"));
  console.log(`T tick ${tick} (age ${d}, page at ${r.at}) drawn in ${((Date.now() - t1) / 1000).toFixed(1)} s, at ${sec()} s`);
}
const got = await page.evaluate(({ FIRST }) => {
  const T = window.__THREE, s = window.__gs, renderer = window.__rr, W = renderer.domElement.width, H = renderer.domElement.height, D = window.__D, rows = D.rows;
  const _l = new T.Matrix4();
  const fk = (c) => { const m = new T.Matrix4(); for (const l of c) m.multiply(_l.compose(l.p, l.q, l.s)); return new T.Vector3().setFromMatrixPosition(m); };
'''.strip('\n').split('\n')
tail = r'''
}, { FIRST });
fs.writeFileSync(path.join(out, `cells.${tier}.n${SEED}.json`), JSON.stringify({ tier, SEED, FIRST, cells: got.cells, W: got.W, H: got.H, cam: got.cam, way: "draw4, ten draws" }));
console.log(`DRAW4 ${tier} night ${SEED} first tick ${FIRST}: autoplay ${got.auto}; ended at ${sec()} s; eye ${got.cam.at.map((x) => (x * 1000).toFixed(0)).join(",")} fov ${got.cam.fov}; chain ${got.chainNames}`);
for (const l of got.lines) console.log(`P ${tier} night ${SEED}: ${l}`);
for (const l of consoleLines.filter((l) => /error/i.test(l)).slice(0, 6)) console.log("page: " + l.slice(0, 300));
await browser.close();
stop();
process.exit(0);
'''.strip('\n').split('\n')
open('/dev/shm/b6568/draw4.mjs','w').write('\n'.join(head+new+calc+tail)+'\n')
