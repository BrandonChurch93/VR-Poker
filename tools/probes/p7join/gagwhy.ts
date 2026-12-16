// scratch: why a gag's presses are not taken / its event not raised (reads the game, writes nothing)
import config from "../../../config/showcase.json";
import { startNight } from "../../../src/capture/worldtake";
import { readTheList } from "../../../src/sound/testing/listread";
import { presetOfGag, SHOP_GAGS } from "../../../src/shop/gags";
import { MOMENT } from "../../../src/talk/data";
const hz = (config as any).clock.tickHz;
const brief = (v: unknown): string => { const s = JSON.stringify(v); return s === undefined ? "undefined" : s.length > 260 ? s.slice(0, 260) + "…" : s; };
const main = async () => {
  await readTheList();
  for (const name of process.argv.slice(2)) {
    const gag = SHOP_GAGS[name];
    const ticks = gag.seconds * hz;
    console.log(`\n=== gag=${name}: ${gag.steps.length} steps, ${gag.seconds} s (${ticks} ticks)`);
    gag.steps.forEach((s, i) => console.log(`  step ${i}: wait ${s.wait} needs ${s.needs ?? "-"} press ${s.press}`));
    const night = startNight({ preset: process.env.OWN ? presetOfGag(name) : "night.first", seed: (config as any).seed, mode: "live" as never, cards: null as never, line: null as never, gag: name, captions: true });
    const w = () => night.engine.world as any;
    console.log(`  preset ${night.preset}, start tick ${night.startTick}, notes ${JSON.stringify(night.notes)}`);
    if (name === process.argv[2]) console.log("  world.shop keys:", Object.keys(w().shop).join(", "));
    const last: Record<string, string> = {};
    const note = (t: number, key: string, v: unknown) => { const s = brief(v); if (last[key] !== s) { console.log(`  t${t} (${(t / hz).toFixed(2)} s) ${key}: ${s}`); last[key] = s; } };
    let seenEv = 0, seenRef = 0;
    for (let t = 0; t < ticks; t++) {
      night.engine.step(1);
      const shop = w().shop, view = w().game.view;
      note(t, "gag", night.set.shop.gag());
      note(t, "stage", `${view?.stage} hand ${view?.handNumber} turn ${view?.turn}`);
      note(t, "you", { dollars: view?.seats.You.dollars, stacks: view?.seats.You.stacks, inPot: view?.seats.You.putInThisHandStacks });
      note(t, "bought", shop.bought);
      const W = w(), sal = W.men.Sal, next = W.game.pending, due = W.game.nextStepTick;
      const lvl1 = W.talk.speaking.filter((l: any) => l.momentId !== null && MOMENT.get(l.momentId)?.level === 1).map((l: any) => `${l.lineId}@${l.momentId}`);
      const owed = (W.things.owed ?? []).filter((r: any) => r.hand === "Sal" && r.stacks > 0 && r.aim !== null).length;
      const waits = next !== null && next.actor === "Sal" && ((next.what !== "start_hand" && next.what !== "end_night") || (typeof due === "number" && W.tick >= due));
      note(t, "SERVE GATE", { level1Talk: lvl1, salDealing: sal.action === "deal" || view?.stage === "deal", salBusy: sal.busyUntil !== null && W.tick < sal.busyUntil, owedToSal: owed, tableWaitsOnSal: waits, pending: next ? `${next.actor}:${next.what}` : null, salAction: sal.action });
      for (const k of Object.keys(shop)) if (!["bought"].includes(k) && /order|queue|serv|spend|menu|card|buy|short|pending|line/i.test(k)) note(t, `shop.${k}`, shop[k]);
      const ev = night.set.shop.dispatchedEvents(); for (; seenEv < ev.length; seenEv++) console.log(`  t${t} EVENT ${brief(ev[seenEv])}`);
      const rf = night.set.shop.refusedPresses(); for (; seenRef < rf.length; seenRef++) console.log(`  t${t} REFUSED ${brief(rf[seenRef])}`);
    }
    console.log(`  END: gag ${brief(night.set.shop.gag())}; events ${night.set.shop.dispatchedEvents().map((e: any) => e.event).join(", ") || "none"}; refused ${night.set.shop.refusedPresses().length}`);
  }
};
main();
