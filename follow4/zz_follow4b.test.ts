// PROBE (bars L5 to L7 of kit/notes/men_follow_hand_bars4.txt): no file of the game is changed. night.first seed 2,
// rough, both men drawn on every tick to tick 16,400; on every whole step: each man's action, clip and step drawn and
// his right wrist; every stack's drawn place. Written as lines to compare two trees. Removed after the read.
import { writeFileSync } from "node:fs";
import * as THREE from "three";
import { expect, test } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { Thing, World } from "../src/core/world";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";
import { MEN, seatMen } from "./men.reach.helpers";

const OUT = process.env.F4_OUT ?? "/tmp/gen/wr/follow4/dump.txt";
const UNTIL = 16400;

test("the follow's fourth form: the dump for L5 to L7", async () => {
  const seated = await seatMen("rough");
  await readTheList();
  seated.enter();
  const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const hands = Object.fromEntries(MEN.map((m) => [m, seated.men[m].bones.find((o) => o.name === "hand_R")!]));
  const v = new THREE.Vector3();
  const f = (x: number) => (x * 1000).toFixed(4);
  const out: string[] = [];
  while (world.tick < UNTIL && !world.game.over) {
    night.engine.step(1);
    const shown = Object.fromEntries(MEN.map((m) => [m, seated.men[m].drawAt(world, world.tick) as unknown as { now: { name: string; step: number; as: string }; drawn?: { name: string; step: number }; reached?: { share: number } | null }]));
    if (world.tick % 4 !== 0) continue;
    for (const m of MEN) {
      const sl = (world.men as unknown as Record<string, { action: string; variant: number; actionSince: number }>)[m]!;
      seated.men[m].root.updateMatrixWorld(true);
      hands[m]!.getWorldPosition(v);
      const s = shown[m]!;
      out.push(`W\t${world.tick}\t${m}\t${sl.action}.${sl.variant}\t${sl.actionSince}\t${s.now.name}\t${s.now.step}\t${s.now.as}\t${s.drawn ? `${s.drawn.name} ${s.drawn.step}` : "-"}\t${s.reached ? s.reached.share.toFixed(3) : "-"}\t${f(v.x)}\t${f(v.y)}\t${f(v.z)}`);
    }
    for (const t of world.things.list as Thing[]) {
      if (!t || t.kind !== "stack") continue;
      const d = drawnOnMove(world, t, world.tick);
      const p = d ? d.p : t.p;
      out.push(`S\t${world.tick}\t${t.id}\t${d ? d.part : "-"}\t${f(p[0]!)}\t${f(p[1]!)}\t${f(p[2]!)}`);
    }
  }
  seated.leave();
  writeFileSync(OUT, out.join("\n") + "\n");
  expect(out.length).toBeGreaterThan(1000);
}, 600_000);
