// THE TALK'S OWN SYSTEM (slot "talk"), and its join with the game's night.
// Until Dec 2, 2026 this was kept for the talk in src/core/standins/talk.ts; it does the same, tick for tick.
//   - `hook`: the game's night takes it. The talk engine hears each happening inside the game's step,
//     exactly as in the night on paper.
//   - `system`: writes what the talk answered with into world.talk as plain data. The caption, the sound's
//     row (world.sound.events) and the man's acting all follow from world.talk, for every line alike.
//   - `say` / `sayLine`: one line on request (the address's `line`, the review menu). It goes to the talk
//     engine, which says it down the same road as any line (src/talk/engine.ts, "one line on request").
import type { ManName, NightHook } from "../game/events";
import type { Ctx, SpokenLine, System, World } from "../core/world";
import { talkForANight, type NightTalk } from "./adapter";
import type { TalkPicks } from "./engine";
import { isLineId } from "./ids";

/** What the sound gives the talk. Both may be left out: every line then lasts its silent length and is ready. */
export interface TalkJoinOptions {
  /** The measured length of a line's voice file in seconds, or undefined for a line with none (the sound's `lineSeconds`). */
  lineSeconds?: (lineId: string) => number | undefined;
  /**
   * May this line be called now (the sound's `lineReady`: false only while its voice file is on the way)?
   * Never asked in a capture, whatever is given here: a take never depends on loading.
   */
  lineReady?: (lineId: string) => boolean;
  /** For the take of a review piece only (src/talk/engine.ts, TalkPicks). Never given in live play: the hook below drops it outside a capture. */
  picks?: TalkPicks;
}

export interface TalkJoin {
  system: System;
  /** The hook the game's night takes. */
  hook: (world: World, ctx: Ctx) => NightHook | null;
  talk(): NightTalk | null;
  /**
   * One line on request: the row is said by its own speaker from the next step of the talk's system
   * (the tick the world stands at). A line being said on that tick is stopped for it.
   * Returns false, and does nothing, for an id that is no row of script/lines.json.
   */
  sayLine(world: World, lineId: string): boolean;
  /** The same, under the name and shape the stand-in had. `ctx` is not read. */
  say(world: World, ctx: Ctx, lineId: string): boolean;
}

// The join of each world's night, so `sayLine(world, lineId)` can be called with the world alone.
const joins = new WeakMap<World, TalkJoin>();

/**
 * One line on request, for the night this world belongs to (the address's `line`, the review menu).
 * False for an id that is no row of script/lines.json, or for a world no talk system has been started on.
 */
export const sayLine = (world: World, lineId: string): boolean => joins.get(world)?.sayLine(world, lineId) ?? false;

export const talkJoin = (options: TalkJoinOptions = {}): TalkJoin => {
  let talk: NightTalk | null = null;
  // Lines asked for since the last step. They are handed to the talk engine inside the system's own step,
  // after the game has stepped the tick, so the talk's clock is never moved from outside the tick order.
  let wanted: string[] = [];
  const join: TalkJoin = {
    talk: () => talk,
    sayLine: (_world, lineId) => {
      if (!isLineId(lineId)) return false;
      wanted.push(lineId);
      return true;
    },
    say: (world, _ctx, lineId) => join.sayLine(world, lineId),
    hook: (world, ctx) => {
      // The game is made before the talk's own init runs (it steps earlier), so the talk is made here, once a night.
      joins.set(world, join);
      talk = talkForANight({
        seed: world.seed,
        memory: { ...world.talk.memory, heard: [...world.talk.memory.heard] },
        config: ctx.config,
        lineSeconds: options.lineSeconds,
        // In a capture everything a take needs is loaded before a frame is drawn (kit/05-ARCHITECTURE.md),
        // and nothing about loading may decide a line: the question is never asked there.
        lineReady: world.mode === "capture" ? undefined : options.lineReady,
        // The picked rows of a review piece are for a take alone: a live night never has them.
        picks: world.mode === "capture" ? options.picks : undefined,
      });
      return talk;
    },
    system: {
      name: "talk",
      slot: "talk",
      init(world) {
        joins.set(world, join);
        world.talk.started = [];
        world.talk.speaking = [];
        world.talk.coming = [];
        world.talk.said = 0;
      },
      step(world, _inputs, tick) {
        const t = world.talk;
        t.started = [];
        if (!talk) return;
        for (const lineId of wanted) talk.sayLine(lineId, tick);
        wanted = [];
        for (const said of talk.takeSaid()) {
          if (said.what === "stop") {
            // A line being said is cut off: it and its caption end on this tick.
            for (const line of [...t.speaking, ...t.coming]) if (line.speaker === said.speaker && line.cutTick === null && (said.lineId === null || line.lineId === said.lineId)) line.cutTick = said.tick;
            continue;
          }
          if (said.what === "act" || said.lineId === null) continue;
          const line: SpokenLine = { lineId: said.lineId, speaker: said.speaker as ManName, what: said.what, startTick: said.tick, endTick: said.endTick, cutTick: null, momentId: said.moment || null };
          t.coming.push(line);
        }
        // Lines whose tick has come start; lines that are over or cut are no longer being said.
        const still: SpokenLine[] = [];
        for (const line of t.coming) {
          if (line.startTick <= tick && line.cutTick === null) {
            t.started.push(line);
            t.speaking.push(line);
            t.said++;
          } else if (line.cutTick === null) still.push(line);
        }
        t.coming = still;
        t.speaking = t.speaking.filter((line) => (line.cutTick === null || line.cutTick > tick || t.started.includes(line)) && line.endTick > tick);
        if (world.game.view?.nightOver) t.memory = talk.memory();
      },
    },
  };
  return join;
};
