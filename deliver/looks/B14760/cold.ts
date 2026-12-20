// Run with node --import tsx deliver/looks/B14760/cold.ts on the proof branch.
// The optional parent loader in parent.mjs substitutes only the pre-change man.ts.
import { Vector3, SkinnedMesh } from "three";
import { seatSal, type BuiltSal } from "../../../src/scenes/sal/built/man";
import { joinFromDisk } from "../../../src/scenes/sal/built/testing";
import type { World } from "../../../src/core/world";
import { startNight } from "../../../src/capture/worldtake";
import { config } from "../../../src/core/config";
import { stillInputs } from "../../../src/core/world";
import { SHOP_ITEMS } from "../../../src/shop/catalog";
import { readTheList } from "../../../src/sound/testing/listread";

async function replay() {
  const timing = await readTheList();
  const night = startNight({ preset: "night.later", seed: 2, autoplay: true });
  night.setSource({
    name: "scripted",
    at(tick) {
      const out = stillInputs(tick, config);
      const now = tick - night.startTick;
      const t = now % 704;
      const yaw = t < 600 ? 0 : t < 622 ? Math.min(170, (t-599)*8) : t < 682 ? 170 : Math.max(0, 170-(t-681)*8);
      const y = yaw * Math.PI / 360, p = -35 * (1-yaw/170) * Math.PI / 360;
      out.head = {
        p: [0, config.seat.eyeHeightM, config.seat.tableDiameterM/2+0.3],
        q: [Math.cos(y)*Math.sin(p), Math.sin(y)*Math.cos(p), -Math.sin(y)*Math.sin(p), Math.cos(y)*Math.cos(p)],
      };
      const n = (now-30)/300;
      if (Number.isInteger(n) && n >= 0) out.presses.push("shop.buy:" + SHOP_ITEMS[(n+2)%SHOP_ITEMS.length].id);
      return out;
    },
  });
  return { timing, night };
}


const { night } = await replay();
const frames: World[] = [];
while (night.engine.world.tick < 6340) {
  night.engine.step(1);
  if (night.engine.world.tick >= 6278) frames.push(structuredClone(night.engine.world));
}
const sample = (man: BuiltSal, world: World) => {
  const shown = man.drawAt(world, world.tick);
  man.root.updateMatrixWorld(true);
  const skin: number[] = [], p = new Vector3();
  man.root.traverse(m => {
    if (!(m instanceof SkinnedMesh)) return;
    for (let i = 0; i < m.geometry.attributes.position.count; i++) {
      m.getVertexPosition(i, p).applyMatrix4(m.matrixWorld);
      skin.push(p.x, p.y, p.z);
    }
  });
  return { order: shown.order.join("/"), local: man.bones.map(b => b.matrix.toArray()),
    global: man.bones.map(b => b.matrixWorld.toArray()), skin: new Float64Array(skin) };
};
function peak(a: ArrayLike<number>, b: ArrayLike<number>, stride: number, offset: number) {
  let mm = 0;
  for (let i = offset; i < a.length; i += stride)
    mm = Math.max(mm, 1000 * Math.hypot(a[i]-b[i], a[i+1]-b[i+1], a[i+2]-b[i+2]));
  return mm;
}
for (const tier of ["rough","film"] as const) {
  if (process.env.TRACE_CUT && tier !== "film") continue;
  const seated = async () => {
    const man = await joinFromDisk(tier);
    seatSal(man,config);
    return man;
  };
  const forward = await seated();
  if (process.env.TRACE_CUT) {
    for (const w of frames.filter(w => w.tick <= 6284)) {
      console.log("forward",w.tick);
      sample(forward,w);
    }
    forward.dispose();
    const fresh = await seated();
    console.log("cold",6284);
    sample(fresh,frames.find(w => w.tick === 6284)!);
    fresh.dispose();
    continue;
  }
  const reference = frames.map(w => sample(forward,w));
  console.log(tier, "6280 draw order", reference[2].order);
  forward.dispose();
  for (const w of frames.filter(w => w.tick >= 6279 && w.tick <= 6296)) {
    const cold = await seated();
    const a = reference[w.tick-6278], b = sample(cold,w);
    const changed = (key: "local"|"global") => cold.bones.filter((bone,i) =>
      a[key][i].some((v,j) => !Object.is(v,b[key][i][j]))).map(bone => bone.name).join(",") || "-";
    console.log(tier,w.tick, "orderEqual", a.order === b.order, "local", changed("local"),
      "world", changed("global"), "jointMm",peak(a.global.flat(),b.global.flat(),16,12).toFixed(6),
      "skinMm",peak(a.skin,b.skin,3,0).toFixed(6));
    cold.dispose();
  }
}
