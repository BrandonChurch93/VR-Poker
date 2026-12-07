// Sal's head's turn per puppet step over a night (silent lengths, as tests/scene.sal.b707-sip-look.test.ts): with the laugh laid over and without.
import { join as pjoin } from "node:path";
const tree = process.argv[2]!;
const seed = Number(process.argv[3]);
const imp = (p: string) => import(pjoin(tree, p));
const main = async () => {
  const THREE = await import(pjoin(tree, "node_modules/three/build/three.module.js"));
  const { config, clockNumbers } = await imp("src/core/config.ts");
  const { startNight } = await imp("src/capture/worldtake.ts");
  const { seatSal } = await imp("src/scenes/sal/built/man.ts");
  const { joinFromDisk } = await imp("src/scenes/sal/built/testing.ts");
  const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
  const mk = async () => { const m = await joinFromDisk("rough"); seatSal(m, config); return m; };
  const A: any = await mk(), B: any = await mk();
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world;
  const pa = new THREE.Quaternion(), pb = new THREE.Quaternion(), ca = new THREE.Quaternion(), cb = new THREE.Quaternion();
  let has = false, ma = 0, mb = 0;
  const rows: string[] = [];
  let was = "";
  while (!world.game.over && world.tick < 400000) {
    night.engine.step(k);
    const s: any = world.men.Sal;
    const sa = A.drawAt(world, world.tick); A.root.updateMatrixWorld(true); A.head.root.getWorldQuaternion(ca);
    B.drawAt(world, world.tick, { laughOver: false }); B.root.updateMatrixWorld(true); B.head.root.getWorldQuaternion(cb);
    if (has) {
      const a = pa.angleTo(ca), b = pb.angleTo(cb);
      ma = Math.max(ma, a); mb = Math.max(mb, b);
      if (a > 0.3 || b > 0.3) rows.push(`tick ${world.tick}: with ${a.toFixed(4)} without ${b.toFixed(4)}; action ${s.action}.${s.variant} since ${s.actionSince} until ${s.actionUntil}; line ${s.lineId} since ${s.lineSince}; before ${s.before?.action} (was ${was}); order ${sa.order?.join(",")}; look ${s.lookAt} since ${s.lookSince}`);
    }
    was = `${s.action} since ${s.actionSince}`;
    pa.copy(ca); pb.copy(cb); has = true;
  }
  console.log(`seed ${seed} (silent lengths), tree ${tree}: ticks ${world.tick}; the head's largest turn in one puppet step: with the laugh laid over ${ma.toFixed(4)} rad, without ${mb.toFixed(4)} rad; steps over 0.30: ${rows.length}`);
  for (const r of rows) console.log("  " + r);
};
void main();
