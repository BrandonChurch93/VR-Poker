// SCRATCH, NOT COMMITTED TO THE LINE (the lead's B5162 (6)): ONE PRINT, no bar. The NOT MET line "UNKNOWN, NOT
// BUILT: a print dropped by the camera on the tick an order is asked". The whole night through every system
// (startNight, preset night.later): the camera bought and at rest, shot until its prints kept are full, then the
// shot that drops the oldest print (its thing sent away, a new one made) set against the press of each listed
// order: on the tick before the press, on it, after it, and the same three about the tick the order's thing is
// made (the serve's slide begins); and a night with the order pressed long after, the prints at rest.
// No src line is changed; this file is copied into tests/, run and taken out.
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing } from "../src/core/world";
import { servePlacesOf } from "../src/scenes/table";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";
import { SHOP_ITEMS, type ShopItemId } from "../src/shop/catalog";
import { plateFromWorld } from "../src/shop/plate";

const HZ = config.clock.tickHz;
const use = (action: Record<string, unknown>): string => `shop.use:${JSON.stringify(action)}`;
const SNAP = use({ item: "camera", kind: "snap", centerMan: null });
const EVERY = Math.round(config.shop.cameraRechargeSeconds * HZ) + 30;
const KEPT = config.shop.printsKept;
/** The tick of the shot that drops the oldest print. */
const DROP = 600 + KEPT * EVERY;
const REST = 900;
const LISTED: ShopItemId[] = SHOP_ITEMS.map((i) => i.id).filter((id) => servePlacesOf(id).length > 0);
const ONLY = process.env.PRINTDROP_ONLY ? process.env.PRINTDROP_ONLY.split(",") : null;

interface Read {
  second: string; how: string; press: number; drop: number;
  madeTicks: number[]; goneTicks: { tick: number; ids: string[] }[];
  phases: Record<string, number>; servedTick: number | null; servedTimes: number;
  words: string[]; wordAtEnd: string; paid: { tick: number; stacks: number; to: string; what: string }[];
  prints: { id: string; where: string; p: number[] }[]; order: { id: string; where: string; p: number[] }[]; camera: string;
  still: boolean; touching: string[]; leastGapMm: number | null; leastOf: string; inRoom: number; ticks: number; startTick: number;
}

const inRoom = (list: Thing[]): Thing[] => list.filter((t) => !!t && t.where !== "away");
const stands = (t: Thing): string => [t.where, ...t.p.map((n) => n.toFixed(5))].join(" ");

const night = (second: ShopItemId, press: number, how: string): Read => {
  const script: { tick: number; presses: string[] }[] = [{ tick: 30, presses: ["shop.buy:camera"] }];
  for (let i = 0; i <= KEPT; i++) script.push({ tick: 600 + i * EVERY, presses: [SNAP] });
  const at = script.find((s) => s.tick === press);
  if (at) at.presses.push(`shop.buy:${second}`);
  else script.push({ tick: press, presses: [`shop.buy:${second}`] });
  script.sort((a, b) => a.tick - b.tick);
  const n = startNight({ preset: "night.later", script });
  const w = n.engine.world;
  const start = n.startTick;
  const end = Math.max(press, DROP) + REST;
  const madeTicks: number[] = []; const goneTicks: { tick: number; ids: string[] }[] = [];
  const phases: Record<string, number> = {}; const words: string[] = []; const paid: Read["paid"] = [];
  let servedTick: number | null = null; let uid: string | null = null; let before = "";
  const boughtBefore = () => w.shop.bought.filter((b) => b.item === second);
  let had = 0;
  while (w.tick < end) {
    if (w.tick === press - 1) had = boughtBefore().length;
    before = inRoom(w.things.list).map(stands).join("|");
    n.engine.step(1);
    const t = w.tick;
    if (w.shop.made.some((m) => m.kind === "print")) madeTicks.push(t);
    if (w.shop.gone.length > 0) goneTicks.push({ tick: t, ids: [...w.shop.gone] });
    if (t >= press) {
      const mine = w.shop.orders.filter((o) => o.item === second);
      if (uid === null && w.shop.serve && w.shop.serve.item === second) uid = w.shop.serve.uid;
      if (w.shop.serve && w.shop.serve.uid === uid && phases[w.shop.serve.phase] === undefined) phases[w.shop.serve.phase] = t;
      if (servedTick === null && boughtBefore().length > had) servedTick = t;
      for (const s of w.shop.spends) paid.push({ tick: t, stacks: s.stacks, to: s.to, what: s.what });
      const p = plateFromWorld(w.shop, second);
      const word = `${p.word} ${p.orders}`;
      if (words[words.length - 1] !== word && (mine.length > 0 || w.shop.serve?.item === second || words.length > 0)) words.push(word);
    }
  }
  const list = inRoom(w.things.list);
  const prints = list.filter((t) => typeof t.data?.made === "string" && t.kind === "print");
  const order = uid === null ? [] : list.filter((t) => t.data?.bought === uid);
  const camera = list.find((t) => t.data?.item === "camera");
  const touching: string[] = []; let least = Infinity; let leastOf = "";
  // The order's things and the prints, each against every other thing lying where it lies (the table's own measure).
  for (const t of [...order, ...prints]) {
    for (const o of list) {
      if (o === t || o.where !== t.where) continue;
      if (order.includes(t) && order.includes(o)) continue;
      if (prints.includes(t) && order.includes(o)) continue; // read once, from the order's side
      const gap = gapBetween(footprintOf(t), footprintOf(o));
      if (!(gap > 0)) touching.push(`${t.id} (${t.kind}) and ${o.id} (${o.kind})`);
      if (gap < least) { least = gap; leastOf = `${t.id} (${t.kind}) and ${o.id} (${o.kind})`; }
    }
  }
  const p = plateFromWorld(w.shop, second);
  return {
    second, how, press, drop: DROP, madeTicks, goneTicks, phases, servedTick,
    servedTimes: boughtBefore().length - had, words, wordAtEnd: `${p.word} ${p.orders}`, paid,
    prints: prints.map((t) => ({ id: t.id, where: t.where, p: t.p.map((x) => Number(x.toFixed(4))) })),
    order: order.map((t) => ({ id: t.id, where: t.where, p: t.p.map((x) => Number(x.toFixed(4))) })),
    camera: camera ? stands(camera) : "(no camera in the room)",
    still: inRoom(w.things.list).map(stands).join("|") === before,
    touching, leastGapMm: Number.isFinite(least) ? Number((least * 1000).toFixed(2)) : null, leastOf, inRoom: list.length, ticks: w.tick, startTick: start,
  };
};

describe("SCRATCH PRINT, NO BAR: a print dropped by the camera about the tick an order is asked", () => {
  it(`each of the ${LISTED.length} listed orders, seven nights each (prints kept ${KEPT}, a shot every ${EVERY} ticks, the dropping shot at tick ${DROP})`, () => {
    const out: Read[] = [];
    const t0 = Date.now();
    for (const second of LISTED) {
      if (ONLY && !ONLY.includes(second)) continue;
      // The night that finds when the order's thing is made: the press on the dropping shot's own tick.
      const on = night(second, DROP, "the press on the dropping shot's tick");
      out.push(on);
      out.push(night(second, DROP + 1, "the press the tick after the shot"));
      out.push(night(second, DROP - 1, "the press the tick before the shot"));
      const slide = on.phases.sliding !== undefined ? on.phases.sliding - on.press : null;
      if (slide !== null) {
        for (const e of [-1, 0, 1]) out.push(night(second, DROP - slide + e, `the slide begun ${e === 0 ? "on" : e < 0 ? "the tick after" : "the tick before"} the dropping shot's tick (press ${slide - e} ticks before the shot)`));
      }
      out.push(night(second, DROP + 600, "the press 600 ticks after the shot, the prints at rest"));
      console.log(`PRINT ${second}: ${out.filter((r) => r.second === second).map((r) => `[${r.how}: made ${r.madeTicks.length}, sent away ${r.goneTicks.map((g) => `${g.ids.join("+")}@${g.tick}`).join(",") || "none"}, phases ${JSON.stringify(r.phases)}, served ${r.servedTimes} at ${r.servedTick}, words ${r.words.join(" > ")}, paid ${r.paid.map((s) => `${s.stacks} to ${s.to} (${s.what})`).join("; ") || "nothing"}, prints ${r.prints.map((x) => x.where).join(",")}, order ${r.order.map((x) => x.where).join(",")}, still ${r.still}, touching ${r.touching.length ? r.touching.join("; ") : "none"}, least gap ${r.leastGapMm} mm (${r.leastOf})]`).join("\n   ")}`);
    }
    writeFileSync(process.env.PRINTDROP_OUT ?? "/tmp/fg/printdrop.json", JSON.stringify({ kept: KEPT, every: EVERY, drop: DROP, seconds: (Date.now() - t0) / 1000, reads: out }, null, 1));
    expect(out.length).toBeGreaterThan(0);
  }, 3_600_000);
});
