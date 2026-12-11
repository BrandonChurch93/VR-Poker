// B6042 (7), scratch read, no source changed: what Sal is named as doing from keys_lost on, and who the pot went to.
import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
const seed = Number(process.env.SH_SEED ?? 11);
it(`short action, seed ${seed}`, () => {
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const hs = () => world.game.happenings as unknown as { kind: string; tick?: number; to?: string[] }[];
  let lost = -1;
  for (let i = 0; i < 400_000 && !world.game.over; i++) { night.engine.step(1); if (hs().some((h) => h.kind === "keys_lost")) { lost = world.tick; break; } }
  const near = hs().filter((h) => h.kind === "pot_pushed" || h.kind === "keys_lost" || h.kind === "pot_ended").slice(-4);
  console.log(`SH seed ${seed} keys_lost shown at tick ${lost}; the last happenings of those kinds: ${JSON.stringify(near)}`);
  let was = "";
  for (let i = 0; i < 140; i++) {
    const s = world.men.Sal! as unknown as { action: string; actionSince: number; actionUntil: number; queue?: { action: string; ticks?: number }[] };
    const now = `${s.action} ${s.actionSince} to ${s.actionUntil} (${s.actionUntil - s.actionSince} ticks), queue ${JSON.stringify((s.queue ?? []).map((q) => `${q.action} ${q.ticks}`))}`;
    if (now !== was) { console.log(`SH seed ${seed} tick ${world.tick}: Sal ${now}`); was = now; }
    night.engine.step(1);
  }
}, 300_000);
