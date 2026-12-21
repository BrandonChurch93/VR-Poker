import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type SpokenLine, type SoundEvent } from "../../src/core/world";
import { handsPress } from "../../src/shop/gags";
import { sound } from "../../src/sound";
import { readTheList } from "../../src/sound/testing/listread";
import { TUNING } from "../../src/sound/tuning";

export const prepare = () => readTheList({ root: process.cwd() });

// No requests, forced picks, special memory, rewritten rows or elapsed-time skips.
// Stop on actual world ticks. A timeout or an absent precondition is not a pass.
export function trace(r: Record<string, any>) {
  const { id, speaker, action, horizon, marked } = r.spec;
  const hz = config.clock.tickHz, fresh = "C14.07", event = "hands.jacket.vince";
  const key = "line:" + speaker;
  const start = performance.now();
  const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
  const world = night.engine.world;
  Object.assign(r, { hz, seed: night.seed, preset: night.preset, mode: world.mode, autoplay: night.autoplay,
    notes: night.notes, from: night.startTick, encounters: [], presses: [], happenings: [], rows: [],
    timing: { [id]: sound.lineSeconds(id), [fresh]: sound.lineSeconds(fresh) } });
  const require = (ok: unknown, reason: string) => { if (!ok) r.faults.push(reason); };
  const press = handsPress({ kind: "grab", man: "Vince", thing: "jacket" });
  let target: SpokenLine | undefined;
  let index = 0;
  const log: { i: number; row: SoundEvent }[] = [];
  night.setSource({ name: "scripted", at(tick) {
    const input = stillInputs(tick, config);
    if (target && tick === target.startTick + action) {
      input.presses.push(press);
      r.presses.push({ tick, press });
    }
    return input;
  } });
  while (!world.game.over && world.tick < 60000) {
    if (target && world.tick >= target.startTick + horizon) break;
    if ((world.tick & 255) === 0 && performance.now() - start > 12500) { r.faults.push("route time bound"); break; }
    if (!target && (world.game.view?.handNumber ?? 0) > config.game.phases.middleHands[0]) break;
    night.engine.step(1);
    for (const e of world.game.happenings) if (e.kind === "thing_done") r.happenings.push(e);
    for (const line of world.talk.started) {
      if (line.momentId?.startsWith("D1.") || line.lineId === fresh)
        r.encounters.push({ hand: world.game.view?.handNumber, line });
      if (!target && line.momentId === "D1.m04" && line.lineId === id && !line.notLoaded) {
        target = line;
        r.target = line;
        r.hand = world.game.view?.handNumber;
      }
    }
    const rows = world.sound.events;
    if (index > rows.length) throw Error("writer log changed");
    for (; index < rows.length; index++) {
      const row = rows[index];
      if (row.kind === "line" || row.key === key) log.push({ i: index, row });
    }
  }
  r.tick = world.tick;
  r.ended = world.game.over;
  r.lastHand = world.game.view?.handNumber;
  r.refused = night.set.shop.refusedPresses();
  r.dispatched = night.set.shop.dispatchedEvents().filter(x => x.event === event);
  require(r.seed === 2 && hz === 60 && !night.notes.length, "provenance");
  if (!target) { r.faults.push("missing shipped target in early phase"); return; }
  const t = target.startTick;
  const selected = log.filter(x => x.row.tick >= t);
  r.rows = selected;
  const first = selected.find(x => x.row.id === id && x.row.action === "play" && x.row.tick === t);
  const stops = selected.filter(x => x.row.key === key && x.row.action === "stop" && x.row.id === id);
  const stop = stops[0]?.row;
  const vince = selected.filter(x => x.row.id === fresh && x.row.action === "play");
  const answer = vince[0]?.row;
  r.stop = stop;
  r.lastUse = log.filter(x => x.row.tick < t && x.row.key === key).at(-1);
  r.reuse = selected.filter(x => x.row.key === key && x.row.action === "play" && x !== first);
  r.gameAgesAtHorizon = { old: world.tick - t - 1, cut: stop && world.tick - stop.tick - 1,
    answer: answer && world.tick - answer.tick - 1 };
  require(r.tick === t + horizon && target.speaker === speaker && target.what === (marked ? "line" : "cue") &&
    target.endTick - t === Math.round(hz * r.timing[id]), "identity, natural duration or horizon");
  require(r.presses.length === 1 && !r.refused.length && r.dispatched.length === 1 &&
    r.dispatched[0].dispatchedTick === t + action && r.dispatched[0].givenTick === t + action + 1 &&
    r.happenings.some((e: {name:string}) => e.name === event), "action did not reach game on schedule");
  require(first && first.row.key === key && !first.row.silent && first.row.rate === 1 &&
    !first.row.loop && !first.row.offsetTicks && !r.reuse.length, "original voice identity or key reuse");
  require(stop && stops.length === 1 && stop.tick < target.endTick && stop.tick === target.cutTick &&
    (marked ? stop.atWord === true : !("atWord" in stop)) &&
    stop.fadeTicks === Math.round(hz * TUNING.lineCutFadeSeconds), "matching cut or word marker");
  require(answer && vince.length === 1 && !answer.silent && answer.key === "line:Vince" && stop &&
    answer.tick === stop.tick && stops[0].i < vince[0].i, "missing ordered Vince answer");
  require(stop && answer && r.gameAgesAtHorizon.old / hz >= r.timing[id] &&
    r.gameAgesAtHorizon.cut / hz >= Math.max(stop.fadeTicks / hz, TUNING.stopFadeSeconds) &&
    r.gameAgesAtHorizon.answer / hz < r.timing[fresh], "both old deadlines past with Vince still current");
}
