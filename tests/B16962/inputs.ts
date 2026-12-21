import { type ShopItemId } from "../../src/shop/catalog";
import { playNight, PLATE_TICKS, MADE_EAR_TICKS, type Tally, type NightCues } from "../shop.nomoney-nights";

// Separate players alongside the original, uninterrupted rotating menu.
// Keys are input ticks, not the following observation step.
export function playCue(seed: number, end: number, changed = true, inspect?: NightCues["after"]) {
  const tally: Tally = { served: [], byTheGuard: -1, lastTick: -1, over: false, shortTicks: [], noOrder: [],
    replies: [], farewell: [], bill: { offers: [], debits: [], antes: [], deliveries: [] } };
  const slides: [number,string,string,boolean,boolean][] = [];
  const signals: [number,string,number][] = [];
  const taps: [number,string,number,number,number][] = [];
  const shifts: Record<number, [number, ShopItemId]> = {};
  let cash = 200, free = 200, standing = 0;
  const move = (from: number, item: ShopItemId, to: number) => {
    if (shifts[from]) throw new Error("repeated cue " + from);
    shifts[from] = [to, item];
  };
  const after: NightCues["after"] = (tick, w, shop) => {
    inspect?.(tick, w, shop);
    cash = w.game.view?.seats.You.dollars ?? -1;
    free = shop.availableDollars;
    standing = shop.buying.queue.length;
    for (const h of w.game.happenings) {
      if (h.kind === "move" && h.seat === "You") {
        signals.push([tick, h.move, h.dollars]);
        if (seed === 18 && h.move === "call" && h.dollars === 20 && tick > 5000 && tick < 5700)
          move(5430, "lighter", tick + 1);
      }
      if (h.kind === "pot_pushed" && h.to.includes("You")) {
        signals.push([tick, "pot", cash]);
        if (seed === 22 && tick > 7000 && tick < 7800) {
          move(7230, "boombox", tick + 1);
          move(7530, "hairspray", tick + 16);
        }
      }
      if (seed === 30 && h.kind === "money_spent" && h.to === "house" && h.what === "glass" && tick > 9000 && tick < 9700) {
        move(9030, "darts", tick + 47);
        move(9630, "quarters", tick + 257);
      }
    }
    const head = shop.buying.queue[0];
    if (head?.phase === "sliding" && slides.at(-1)?.[2] !== head.uid) {
      slides.push([tick,head.itemId,head.uid,!!head.paid,w.men.Sal.action === "serve" && w.men.Sal.args[0] === head.uid]);
      if (seed === 166 && head.itemId === "extinguisher" && tick > 21000 && tick < 22230)
        move(22230, "darts", tick + 70);
    }
  };
  const buy: NightCues["buy"] = (now, rotating) => {
    if (seed === 51 && now === 5730 && rotating === "clippers") move(6030, "tonic", now + 30);
    if (seed === 22 && now === 18330 && rotating === "hairspray") move(18930, "firecrackers", now + 90);
    const replace = seed === 18 && now === 5430 || seed === 30 && [9030,9630].includes(now) ||
      seed === 22 && [7230,7530,18930].includes(now) || seed === 51 && now === 6030 || seed === 166 && now === 22230;
    const moved = Object.values(shifts).filter(([tick]) => tick === now);
    if (moved.length > 1 || (moved.length && rotating && !replace)) throw new Error("double input " + now);
    const item = moved[0]?.[1] ?? (replace ? undefined : rotating);
    if (item) taps.push([now,item,cash,standing,free]);
    return item;
  };
  const rows = playNight(seed, [35,22,7].includes(seed), end, undefined, seed === 166 ? MADE_EAR_TICKS : PLATE_TICKS,
    tally, "B16962", { after, buy: changed ? buy : undefined });
  return {seed, rows, tally, taps, signals, slides, shifts};
}
