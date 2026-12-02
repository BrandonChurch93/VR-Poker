// THE JOIN WITH THE TALK, kept here until src/talk exports a system of its own (slot "talk").
// The talk engine itself is the real one, used as it is and not changed: src/talk/adapter.ts, talkForANight.
// It hears each happening as the night's hook (inside the game's step, exactly as in the night on paper);
// this system then writes what it answered with into world.talk as plain data.
import type { ManName, NightHook } from "../../game/events";
import { sound } from "../../sound";
import { silentSeconds, talkForANight, type NightTalk } from "../../talk";
import { LINE } from "../../talk/data";
import type { Ctx, SpokenLine, System, World } from "../world";

export interface TalkJoin {
  system: System;
  /** The hook the game's night takes. */
  hook: (world: World, ctx: Ctx) => NightHook | null;
  talk(): NightTalk | null;
  /**
   * STAND-IN for the review menu's `line`: has a row of the script said from the next tick, by its own speaker,
   * for as long as it lasts with no voice file. The talk engine is not told, so it may talk over it; a real
   * way to ask for a line belongs in src/talk. Returns false for a row that is not in the script.
   */
  say(world: World, ctx: Ctx, lineId: string): boolean;
}

export const talkJoin = (): TalkJoin => {
  let talk: NightTalk | null = null;
  return {
    talk: () => talk,
    say: (world, ctx, lineId) => {
      const row = LINE.get(lineId);
      if (!row || !(row.speaker in world.men)) return false;
      const what = row.kind === "line" || row.kind === "sound" || row.kind === "cue" ? row.kind : "line";
      const length = Math.max(1, Math.round(silentSeconds(lineId, ctx.config) * ctx.clock.tickHz));
      world.talk.coming.push({ lineId, speaker: row.speaker as ManName, what, startTick: world.tick, endTick: world.tick + length, cutTick: null, momentId: null });
      return true;
    },
    hook: (world, ctx) => {
      // The game is made before the talk's own init runs (it steps earlier), so the talk is made here, once a night.
      // A line lasts what its voice file lasts, once the sound folder has read the list of sounds (the page
      // reads it before the night starts, in capture too); with no list a line is timed by its words.
      talk = talkForANight({ seed: world.seed, memory: { ...world.talk.memory, heard: [...world.talk.memory.heard] }, config: ctx.config, lineSeconds: (lineId) => sound.lineSeconds(lineId) });
      return talk;
    },
    system: {
      name: "talk",
      slot: "talk",
      init(world) {
        world.talk.started = [];
        world.talk.speaking = [];
        world.talk.coming = [];
        world.talk.said = 0;
      },
      step(world, _inputs, tick) {
        const t = world.talk;
        t.started = [];
        if (!talk) return;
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
};
