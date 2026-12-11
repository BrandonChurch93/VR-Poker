// Scratch read, no source changed. Words: kit/notes/sal2/WORDS.b6052-next-must.md (pushed before this ran). Env NM_SEED.
import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { seatSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { readTheList } from "../src/sound/testing/listread";
const seed = Number(process.env.NM_SEED ?? 11);
it.skipIf(!builtOnDisk("rough"))(`Sal's next must, seed ${seed}`, async () => {
  await readTheList();
  const man = await joinFromDisk("rough");
  seatSal(man, config);
  const off = registerSalHandSteps(man, config);
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const hs = () => world.game.happenings as unknown as { kind: string; tick?: number; to?: string[]; hand?: number }[];
  let lost = -1;
  for (let i = 0; i < 400_000 && !world.game.over; i++) { night.engine.step(1); if (hs().some((h) => h.kind === "keys_lost")) { lost = world.tick; break; } }
  const from = hs().find((h) => h.kind === "keys_lost")?.tick ?? lost;
  console.log(`NM seed ${seed} keys_lost at tick ${from}, shown ${lost}; pot_pushed: ${JSON.stringify(hs().filter((h) => h.kind === "pot_pushed").slice(-1))}`);
  let was = ""; let seen = hs().length;
  const kindOfAction = (a: string): string => (ACTIONS as unknown as Record<string, { kind?: string }>)[a]?.kind ?? "?";
  for (let i = 0; i < 420 && !world.game.over; i++) {
    const s = world.men.Sal! as unknown as { action: string; actionSince: number; actionUntil: number; queue?: { action: string; ticks?: number }[] };
    const now = `${s.action} [${kindOfAction(s.action)}] ${s.actionSince} to ${s.actionUntil} (${s.actionUntil - s.actionSince} ticks; begins ${s.actionSince - from} after keys_lost), queue ${JSON.stringify((s.queue ?? []).map((q) => `${q.action} ${q.ticks}`))}`;
    if (now !== was) { console.log(`NM seed ${seed} tick ${world.tick} (+${world.tick - from}): Sal ${now}`); was = now; }
    const h = hs();
    for (; seen < h.length; seen++) console.log(`NM seed ${seed} tick ${world.tick} (+${world.tick - from}): the game: ${JSON.stringify(h[seen]).slice(0, 160)}`);
    night.engine.step(1);
  }
  // Added 10:58 PM MT after the first run printed no end: the read's last tick, whether the night was over, and how many happenings the list held.
  console.log(`NM seed ${seed} THE READ ENDED at tick ${world.tick} (+${world.tick - from}); the night over: ${String(world.game.over)}; happenings in the list at the end ${hs().length}, the last: ${JSON.stringify(hs().slice(-3)).slice(0, 300)}`);
  off();
}, 300_000);
