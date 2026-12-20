import { config } from "../../src/core/config";
import type { ManName } from "../../src/game/events";
import { MEN_NAMES, SHOP_ITEM_BY_ID, type ShopItemId } from "../../src/shop/catalog";
import type { ItemUseAction } from "../../src/shop/items";

// No retest of the older clipper trial. The torch and plain spray are two
// uses of ONE item. A room event is never multiplied by the three seats.
export const cases = [
  "lighter", "whiskey_bottle", "glass", "beer", "dice", "peanuts",
  "darts", "ball", "quarters", "camera", "hairspray", "firecrackers",
  "extinguisher", "tonic", "fire", "boombox", "flare", "bottle_rocket",
] as const;
export type Scenario = typeof cases[number];
export const price = (id: ShopItemId) => SHOP_ITEM_BY_ID.get(id)!.price;
export const hz = config.clock.tickHz;

export function basket(id: ShopItemId) {
  // At the player's first ante leave one stack. Fill the order using
  // distinct items so giveUse cannot have a second order of the same kind.
  const last: ShopItemId = id === "dice" ? "beer" : "dice";
  const choices: ShopItemId[] = ["boombox", "camera", "extinguisher", "tonic", "clippers", "hairspray", "lighter"];
  const orders = [id];
  let left = config.game.startMoney - price(id) - price(last);
  for (const item of choices) {
    if (item === id || price(item) > left) continue;
    orders.push(item);
    left -= price(item);
  }
  if (left !== 0) throw Error("basket not funded");
  return { orders, last } as const;
}

export type Input = { offset: number; action: ItemUseAction; event?: string; man: ManName | null };
export function plan(row: Scenario) {
  const steps: Input[] = [];
  const add = (offset: number, action: ItemUseAction, event?: string, man: ManName | null = null) =>
    steps.push({ offset, action, event, man });
  const item = row === "fire" ? "hairspray" : row;
  if (item === "boombox") {
    add(hz, { item, kind: "play" }, "use.boombox.play");
    add(9 * hz, { item, kind: "stop" }, "use.boombox.stop");
  } else if (item === "flare") add(hz, { item, kind: "strike" }, "use.flare.strike");
  else if (item === "bottle_rocket") add(hz, { item, kind: "launch" }, "use.bottle_rocket.launch");
  else {
    if (item === "extinguisher") add(hz, { item, kind: "pull_pin" });
    if (item === "tonic") add(hz, { item, kind: "open" });
    if (item === "quarters") add(hz, { item, kind: "crack_roll" });
    if (row === "fire" || item === "lighter") add(hz, { item: "lighter", kind: "flick" });
    for (const [i, man] of MEN_NAMES.entries()) {
      const m = man.toLowerCase();
      const t = (3 + i * (config.shop.cameraRechargeSeconds + 1)) * hz;
      const hit = (action: ItemUseAction, name: string) => add(t, action, name + "." + m, man);
      switch (item) {
        case "lighter": hit({ item, kind: "flame_at_man", man }, "use.lighter.flame"); break;
        case "whiskey_bottle": case "beer": hit({ item, kind: "pour_on_man", man }, "hands.drink"); break;
        case "glass": hit({ item, kind: "throw_drink_at_man", man }, "hands.drink"); break;
        case "dice": hit({ item, kind: "throw_at_man", man }, "hands.throw"); break;
        case "peanuts": hit({ item, kind: "throw_at_man", man }, "hands.peanut"); break;
        case "ball": case "darts": case "quarters": hit({ item, kind: "throw_at_man", man }, "use." + item + ".hit"); break;
        case "camera": hit({ item, kind: "snap", centerMan: man }, "use.camera.shot"); break;
        case "hairspray":
          if (row === "fire") hit({ item, kind: "spray_through_flame", men: [man] }, "use.hairspray.fire");
          else hit({ item, kind: "spray", men: [man] }, "use.hairspray.spray");
          break;
        case "firecrackers":
          add(t - hz, { item, kind: "pull_single" });
          hit({ item, kind: "throw_single", man }, "use.firecrackers.single");
          break;
        case "extinguisher":
          hit({ item, kind: "blast", men: [man] }, "use.extinguisher.blast");
          add(t + hz, { item, kind: "release" });
          break;
        case "tonic": hit({ item, kind: "shake_on_man", man }, man === "Sal" ? "use.tonic.grow" : "use.tonic.nothing"); break;
      }
    }
  }
  return { item, steps };
}
