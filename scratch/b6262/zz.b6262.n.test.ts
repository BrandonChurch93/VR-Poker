import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
// B6262 (4), scratch: which seeds of night.first after 12 show keys_lost (the engine alone, nothing drawn). Printed only.
it("seeds after 12 that show keys_lost", () => {
  const from = Number(process.env.PN_FROM ?? 13), want = Number(process.env.PN_WANT ?? 4), most = Number(process.env.PN_MOST ?? 60);
  const found: string[] = [], none: number[] = [];
  const list = (process.env.PN_LIST ?? "").split(",").map((x) => Number(x.trim())).filter((x) => x > 0);
  const seeds: number[] = list.length ? list : Array.from({ length: most - from + 1 }, (_, i) => from + i);
  for (const seed of seeds) {
    if (!list.length && found.length >= want) break;
    const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const world = night.engine.world as World;
    let lost = -1;
    for (let i = 0; i < 400_000 && !world.game.over; i++) { night.engine.step(1); if ((world.game.happenings as unknown as { kind: string }[]).some((h) => h.kind === "keys_lost")) { lost = world.tick; break; } }
    let since = -1;
    for (let i = 0; lost > 0 && i < 40 && since < 0; i++) { const sal = world.men.Sal; if (sal && sal.action === "take the keys") since = sal.actionSince; else night.engine.step(1); }
    if (lost > 0 && since > 0) found.push(`${seed} (keys_lost ${lost}, take ${since})`); else none.push(seed);
    console.log(`N seed ${seed}: keys_lost ${lost}, "take the keys" since ${since}, over ${world.game.over}, tick ${world.tick}`);
  }
  console.log(`N FOUND ${found.join("; ")} | not: ${none.join(", ")}`);
}, 600_000);
