// Scratch read, no source changed. Words: kit/notes/sal2/WORDS.b6058-endhand.md (pushed before this ran). Env EH_SEED.
import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { seatSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";
const seed = Number(process.env.EH_SEED ?? 3);
it.skipIf(!builtOnDisk("rough"))(`what holds end_hand, seed ${seed}`, async () => {
  await readTheList();
  const man = await joinFromDisk("rough");
  seatSal(man, config);
  const off = registerSalHandSteps(man, config);
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const hs = () => world.game.happenings as unknown as { kind: string; tick?: number }[];
  let from = -1;
  for (let i = 0; i < 400_000 && !world.game.over; i++) { night.engine.step(1); if (hs().some((h) => h.kind === "keys_lost")) { from = hs().find((h) => h.kind === "keys_lost")?.tick ?? world.tick; break; } }
  console.log(`EH seed ${seed} keys_lost at tick ${from}, the world's tick then ${world.tick}`);
  let wasSal = "", wasTalk = "", ended = -1, lastSeen = -1;
  const held = { salBusy: 0, salSpeaks: 0, otherLine: 0, neither: 0 };
  const heldRuns: string[] = []; let run = "", runFrom = 0;
  for (let i = 0; i < 900; i++) {
    const t = world.tick, plus = t - from;
    const s = world.men.Sal! as unknown as { action: string; actionSince: number; actionUntil: number; busyUntil: number | null };
    const sal = `${s.action} ${s.actionSince - from} to ${s.actionUntil - from}, busyUntil ${s.busyUntil === null ? "null" : s.busyUntil - from}`;
    if (sal !== wasSal) { console.log(`EH seed ${seed} +${plus}: Sal ${sal}`); wasSal = sal; }
    const sp = world.talk.speaking.map((l) => `${l.speaker} ${l.what} ${l.lineId} ${l.startTick - from} to ${l.endTick - from}${l.cutTick !== null ? ` cut ${l.cutTick - from}` : ""}`).join(" | ");
    if (sp !== wasTalk) { console.log(`EH seed ${seed} +${plus}: speaking: ${sp || "nobody"}`); wasTalk = sp; }
    if (t !== lastSeen) for (const h of hs()) { const ht = h.tick ?? t; console.log(`EH seed ${seed} +${plus}: the game says ${h.kind} (its tick +${ht - from})`); if (h.kind === "hand_ended" && ended < 0) ended = ht; }
    lastSeen = t;
    if (plus >= 120 && ended < 0) {
      const busy = s.busyUntil !== null && t < s.busyUntil;
      const salSpeaks = world.talk.speaking.some((l) => l.speaker === "Sal" && l.cutTick === null && t < l.endTick);
      const other = world.talk.speaking.some((l) => l.speaker !== "Sal" && l.cutTick === null && t < l.endTick);
      const why = busy ? "salBusy" : salSpeaks ? "salSpeaks" : other ? "otherLine" : "neither";
      held[why as keyof typeof held]++;
      if (why !== run) { if (run) heldRuns.push(`${run} +${runFrom} to +${plus - 1}`); run = why; runFrom = plus; }
    }
    if (world.game.over) { console.log(`EH seed ${seed} +${plus}: the night is over`); break; }
    night.engine.step(1);
  }
  if (run) heldRuns.push(`${run} +${runFrom} to +${(ended < 0 ? world.tick : ended) - from - 1}`);
  console.log(`EH seed ${seed} hand_ended said at ${ended < 0 ? "NOT WITHIN THE READ" : `+${ended - from}`}; the read ended at +${world.tick - from}, the night over ${String(world.game.over)}`);
  console.log(`EH seed ${seed} from +120 until hand_ended, ticks by what holds: Sal busy ${held.salBusy}, Sal saying a line ${held.salSpeaks}, another man's line live ${held.otherLine}, neither (the talk's own, not seen from the world) ${held.neither}`);
  console.log(`EH seed ${seed} the runs: ${heldRuns.join("; ")}`);
  off();
}, 300_000);
