// B14756. Same public inputs as shop.takeoff-table, seed 2. No scene loaded while stepping.
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs } from "../../src/core/world";
import { SHOP_ITEMS } from "../../src/shop/catalog";
import { readTheList } from "../../src/sound/testing/listread";

export async function replay() {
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
