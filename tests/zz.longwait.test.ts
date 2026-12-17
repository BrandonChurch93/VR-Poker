// SCRATCH PROBE, NOT FOR JOINING (for the talk, B9416): a still player, live seed 1, five things pressed on 200 to 204, tick by tick
// from a price's debit to its reach: his action, the rows owed, what the game waits for.
import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type InputSource, type World } from "../src/core/world";
import { computeServeGate } from "../src/shop/system";

it("the long paid wait", () => {
  const FROM = Number(process.env.LW_FROM ?? 2970);
  const TO = Number(process.env.LW_TO ?? 4640);
  const presses: Record<number, string> = JSON.parse(process.env.LW_PRESSES ?? '{"200":"shop.buy:boombox","201":"shop.buy:camera","202":"shop.buy:extinguisher","203":"shop.buy:clippers","204":"shop.buy:tonic","1598":"shop.buy:lighter"}');
  const night = startNight({ mode: "live", seed: 1, byHands: true });
  const w: World = night.engine.world;
  const waiting: string[] = [];
  const source: InputSource = { name: "keys", at: (tick) => ({ ...stillInputs(tick, config), presses: waiting.splice(0) }) };
  night.setSource(source);
  let was = "";
  const tally: Record<string, number> = {};
  while (w.tick < TO && !w.game.over) {
    if (presses[w.tick]) waiting.push(presses[w.tick]);
    night.engine.step(1);
    if (w.tick < FROM) continue;
    const sal = w.men.Sal as unknown as { action: string; args: unknown[]; from: unknown[] };
    const owed = ((w.things as unknown as { owed?: { n: number; hand: string; kind: string; what: string; stacks: number; take?: unknown; since?: number; pendingOrder?: unknown }[] }).owed ?? []).map((r) => `${r.n}:${r.hand}/${r.kind}/${r.what}/${r.stacks}${r.take ? "/take" : ""}${r.pendingOrder !== undefined ? "/pend" : ""}`).join(",");
    const pending = w.game.pending as { actor?: string; what?: string } | null;
    const serve = w.shop.serve ? `${w.shop.serve.uid}/${w.shop.serve.phase}` : "-";
    const due = (w.shop as unknown as { priceDue?: unknown }).priceDue;
    const g = computeServeGate(w, config) as unknown as Record<string, unknown>;
    const ht = g.handTakes as Record<string, unknown> | undefined;
    const gate = `L1 ${g.level1TalkActive ? 1 : 0} deal ${g.salDealing ? 1 : 0} takes ${g.salTakesMoney ? 1 : 0} tableWaits ${g.tableWaitsOnSal ? 1 : 0} serves ${String(g.salServes)} dueIn ${g.gameStepDueInTicks === null ? "-" : "n"} ht ${ht ? `${ht.owed ? 1 : 0}${ht.room ? 1 : 0}${ht.priceOwed ? 1 : 0}` : "-"}`;
    const speak = w.talk.speaking.map((l) => `${l.speaker}:${l.lineId}`).join(",");
    const q = night.set.shop.engine().buying.queue.map((o) => `${o.uid}/${o.phase}${o.paid ? "/paid" : ""}`).join(",");
    const due2 = `next ${String(w.game.nextStepTick)} since ${String(w.game.waitingSince)} busy ${String((sal as unknown as { busyUntil: unknown }).busyUntil)}`;
    const now = `sal ${sal.action}(${String(sal.args?.[0] ?? "")}) | owed [${owed}] | game ${pending ? `${pending.actor}:${pending.what}` : "-"} stage ${w.game.view?.stage} | serve ${serve} due ${String(due ?? "-")} | ${gate} | talk [${speak}] | q [${q}]`;
    void due2;
    const key = `sal ${sal.action}(${String(sal.args?.[0] ?? "")}) / game ${pending ? `${pending.actor}:${pending.what}` : "-"}`;
    tally[key] = (tally[key] ?? 0) + 1;
    const hap = w.game.happenings.filter((h) => h.kind !== "line_said").map((h) => h.kind + ("seat" in h ? `(${String((h as { seat?: unknown }).seat)})` : "")).join(",");
    if (now !== was || hap) console.log(`LW ${w.tick} ${now}${hap ? ` || ${hap}` : ""}`);
    was = now;
  }
  console.log(`LW TALLY ${FROM}..${TO}: ${Object.entries(tally).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${v} ${k}`).join("; ")}`);
}, 120_000);
