// A NIGHT ON PAPER WITH THE MEN IN IT: the game's night (src/game/night.ts) with the talk as its hook, and
// the three men's systems stepped on every tick exactly as the engine steps them (slot "men": they see
// this tick's happenings and the talk as it stood a tick ago). For the tests and for anybody who wants
// to read what the men did in a kept night. Runs in Node; no wall clock; the same seed, the same night.
import { clockNumbers, config } from "../../../core/config";
import { createRandom } from "../../../core/random";
import { emptyWorld, stillInputs, type Ctx, type SpokenLine, type System, type World } from "../../../core/world";
import type { GameEvent, ManName, NightHookObject, TableView } from "../../../game/events";
import { paceSeconds } from "../../../game/gaps";
import { runNight, type NightResult } from "../../../game/night";
import { talkForANight } from "../../../talk/adapter";
import { LINE } from "../../../talk/data";
import { DONNIE } from "../../donnie/character";
import { isCard } from "../../table/cards";
import { setTable } from "../../table/setup";
import { VINCE } from "../../vince/character";
import { SAL } from "../character";
import { makeManSystem, type ManSystemOptions } from "./system";

export interface MenNightOptions {
  seed: number;
  /** Called after every tick's step with the world at tick + 1 and the happenings the men were given. */
  each?(world: Readonly<World>, happenings: readonly GameEvent[]): void;
  /** Stop the men after this many ticks (the night itself plays to its end). */
  maxTicks?: number;
  /** False: the men's places are not written on their slices (the cheap step). */
  places?: boolean;
}
export interface MenNight {
  night: NightResult;
  world: World;
  ticks: number;
}

/** The three systems, new each call, in the order they step. */
export const menSystems = (options: ManSystemOptions = {}): System[] => [makeManSystem(SAL, options), makeManSystem(VINCE, options), makeManSystem(DONNIE, options)];

export const playMenNight = (options: MenNightOptions): MenNight => {
  const seed = options.seed;
  const talk = talkForANight({ seed });
  const ctx: Ctx = { config, random: createRandom(seed), clock: clockNumbers(config) };
  const world = emptyWorld(config, seed);
  // Give the men the engine's starting props before they step, including their own glasses.
  // Only runNight deals here. Without table physics a second, physical deck would stay
  // stacked and hasHisCards would make the men wait for cards that can never land.
  setTable(world.things, ctx.config.game);
  world.things.list = world.things.list.filter(t => !isCard(t));
  const systems = menSystems({ places: options.places });
  for (const s of systems) s.init(world, ctx);
  world.game.started = true;

  let told: GameEvent[] = [];
  let next = 0;
  // The talk as the men see it: as it stood when the tick before ended.
  let speaking: SpokenLine[] = [];
  const saying = (): SpokenLine[] =>
    talk.talk.saying().map((l) => {
      const kind = LINE.get(l.lineId)?.kind;
      return { lineId: l.lineId, speaker: l.speaker as ManName, what: kind === "sound" || kind === "cue" ? kind : "line", startTick: l.startTick, endTick: l.endTick, cutTick: null, momentId: null };
    });
  const stepTo = (tick: number, view: TableView): void => {
    // Every tick is stepped, also one the night did not call for.
    for (; next <= tick; next++) {
      if (options.maxTicks !== undefined && next >= options.maxTicks) return;
      const happenings = next === tick ? told : [];
      world.game.view = view;
      world.game.happenings = happenings;
      world.talk.speaking = speaking;
      const inputs = stillInputs(next, config);
      for (const s of systems) s.step(world, inputs, next, ctx);
      world.tick = next + 1;
      options.each?.(world, happenings);
    }
    told = [];
    speaking = saying();
  };
  const hook: NightHookObject = {
    tell: (e, v) => {
      // A happening of a tick already stepped is given on the next one, as a late happening would be in the engine.
      told.push(e);
      return talk.tell(e, v);
    },
    step: (tick, v) => {
      const lines = talk.step(tick, v);
      stepTo(Math.max(tick, next), v);
      return lines;
    },
    // As in the engine (src/game/system.ts): a man's step, and a step of the dealer's, waits while he is in
    // the middle of an action of the game. The dealer's deal starts at `deal_done` (ruling B112), so the
    // opening of the round waits on it.
    mayMove: (seat, tick, v) => {
      const man = seat === "You" ? null : world.men[seat];
      if (man && man.busyUntil !== null && tick < man.busyUntil) return false;
      return talk.mayMove(seat, tick, v);
    },
  };
  const night = runNight({ seed, hook });
  if (told.length > 0) stepTo(next, night.view);
  // The room does not go dark on the tick the night ends: the men are stepped on through their good night.
  stepTo(next + Math.round(paceSeconds.goodNight * ctx.clock.tickHz), night.view);
  return { night, world, ticks: next };
};
