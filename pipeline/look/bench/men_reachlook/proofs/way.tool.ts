// Scratch: one way in, drawn: npx tsx way.ts <tree> <seed> <from> <to> <man> [tier]
import { join as pjoin } from "node:path";
const tree = process.argv[2]!; const seed = Number(process.argv[3]); const from = Number(process.argv[4]), to = Number(process.argv[5]);
const who = process.argv[6] ?? "Vince"; const tier = process.argv[7] ?? "rough";
const at = (p: string) => pjoin(tree, p);
const main = async () => {
  const THREE = await import(at("node_modules/three/build/three.module.js"));
  const { seatMen } = await import(at("tests/men.reach.helpers.ts"));
  const { readTheList } = await import(at("src/sound/testing/listread.ts"));
  const { startNight } = await import(at("src/capture/worldtake.ts"));
  const seated = await seatMen(tier);
  seated.enter();
  await readTheList();
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const w = () => night.engine.world as any;
  const man = seated.men[who];
  const wrist = man.bones.find((o: any) => o.name === "hand_R");
  const DEG = 180 / Math.PI;
  let was: any = null; const v = new THREE.Vector3();
  while (w().tick < to) {
    night.engine.step(1);
    const T = w().tick; if (T < from) continue;
    const m = w().men[who];
    const shown = man.drawAt(w(), T) as any;
    man.root.updateMatrixWorld(true);
    wrist.getWorldPosition(v);
    const d = was ? v.distanceTo(was) : 0;
    const fr = shown.reached?.from;
    const stacks = w().things.list.filter((t: any) => t && t.data && t.data.mvSeat === who).length;
    console.log(`${T} ${m.action}.${m.variant} since ${m.actionSince} look ${m.lookAt} since ${m.lookSince} | now ${shown.now.name}#${shown.now.step} drawn #${shown.drawn.step} mix ${shown.drawn.mix ?? "-"} | wrist step ${(d * 1000).toFixed(1)} mm | sh yaw ${((shown.face?.shoulders.yaw ?? 0) * DEG).toFixed(2)} breath ${(shown.breathM * 1000).toFixed(2)} | reached ${shown.reached ? `share ${shown.reached.share.toFixed(3)} short ${(shown.reached.shortM * 1000).toFixed(1)} late ${shown.reached.late}${fr ? ` from ${fr.map((x: number) => (x * 1000).toFixed(1)).join(",")}` : ""}` : "-"} | stacks ${stacks} | wrist ${[v.x, v.y, v.z].map((x) => (x * 1000).toFixed(1)).join(",")}`);
    was = v.clone();
  }
  seated.leave();
};
main();
