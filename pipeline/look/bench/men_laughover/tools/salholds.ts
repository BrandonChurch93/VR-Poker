import { join as pjoin } from "node:path";
const tree = process.argv[2]!;
const seed = Number(process.argv[3]);
const imp = (p: string) => import(pjoin(tree, p));
const main = async () => {
  const THREE = await import(pjoin(tree, "node_modules/three/build/three.module.js"));
  const { config } = await imp("src/core/config.ts");
  const { startNight } = await imp("src/capture/worldtake.ts");
  const { readTheList } = await imp("src/sound/testing/listread.ts");
  const { frameOf } = await imp("src/scenes/sal/puppet/pose.ts");
  const { joinFromDisk } = await imp("src/scenes/sal/built/testing.ts");
  let laidSizeOf: any = () => 0; try { ({ laidSizeOf } = await imp("src/scenes/men/laughover.ts")); } catch { /* none */ }
  await readTheList();
  const mk = async () => { const sal = await joinFromDisk("rough"); const fr = frameOf("Sal", config); sal.root.position.set(fr.seat[0], fr.seat[1], fr.seat[2]); sal.root.rotation.set(0, Math.atan2(fr.f[0], fr.f[2]), 0); sal.root.scale.set(1, 1, 1); sal.root.updateMatrixWorld(true); return sal; };
  const A: any = await mk(), B: any = await mk();
  const n = startNight({ preset: "hand.whole", seed, mode: "capture", autoplay: true });
  const world = n.engine.world;
  const hold = (s: any) => { s.root.updateMatrixWorld(true); return { L: s.body.holds.L.getWorldPosition(new THREE.Vector3()), R: s.body.holds.R.getWorldPosition(new THREE.Vector3()) }; };
  let pa: any = null, pb: any = null, pact = "", psince = -1;
  let overA = 0, overB = 0;
  for (let t = 0; t < 5400; t++) {
    n.engine.step(1);
    const s: any = world.men.Sal;
    const sa = A.drawAt(world, world.tick); const a = hold(A); const size = laidSizeOf(A.root);
    B.drawAt(world, world.tick, { laughOver: false }); const b = hold(B);
    if (pa && ["sip", "look at his cards", "show his cards"].includes(s.action) && s.action === pact && s.actionSince === psince) {
      const da = Math.max(pa.L.distanceTo(a.L), pa.R.distanceTo(a.R)) * 1000, db = Math.max(pb.L.distanceTo(b.L), pb.R.distanceTo(b.R)) * 1000;
      if (da > 60) overA++; if (db > 60) overB++;
      if (world.tick >= 6676 && world.tick <= 6700 && world.tick % 4 === 0) console.log(`tick ${world.tick}: hold step with ${da.toFixed(1)} mm, alone ${db.toFixed(1)} mm; laid ${size.toFixed(3)}; ${s.action}.${s.variant} since ${s.actionSince} until ${s.actionUntil}; line ${s.lineId} ${s.lineSince}..${s.lineUntil}; before ${s.before?.action} since ${s.before?.since}; look ${s.lookAt} since ${s.lookSince} from ${s.lookFrom}; shoulders yaw ${((sa.face?.shoulders?.yaw ?? NaN) * 180 / Math.PI).toFixed(2)} deg; V ${world.men.Vince.action} since ${world.men.Vince.actionSince}; D ${world.men.Donnie.action} since ${world.men.Donnie.actionSince}; talk ${world.talk.speaking.map((l: any) => l.lineId + ":" + l.speaker).join(",")}`);
    }
    pact = s.action; psince = s.actionSince; pa = a; pb = b;
  }
  console.log(`seed ${seed} hand.whole (list read), tree ${tree}: hold steps over 60 mm with the laugh laid over ${overA}, with the action alone ${overB}`);
};
void main();
