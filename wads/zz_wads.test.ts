// PROBE (the lead's B5519 (3), Dec 9, 2026): a read, no build, no file of the game changed. night.first seed 2, rough,
// to tick 3,608; on every tick from 3,556: the two ante wads' drawn place and turn, Vince's right wrist, every glass.
// Removed after the read.
import { writeFileSync } from "node:fs";
import * as THREE from "three";
import { expect, test } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { Thing, World } from "../src/core/world";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";
import { MEN, seatMen } from "./men.reach.helpers";

const OUT = process.env.WADS_OUT ?? "/tmp/gen/wr/wads/out.txt";
const FROM = 3556;
const UNTIL = 3608;
const IDS = ["stack.Vince.14", "stack.Donnie.14"];

test("the strip's three: the wads and the glass", async () => {
  const seated = await seatMen("rough");
  await readTheList();
  seated.enter();
  const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const hand = seated.men.Vince.bones.find((o) => o.name === "hand_R")!;
  const v = new THREE.Vector3();
  const f = (x: number) => (x * 1000).toFixed(3);
  const out: string[] = [];
  while (world.tick < UNTIL && !world.game.over) {
    night.engine.step(1);
    for (const m of MEN) seated.men[m].drawAt(world, world.tick);
    if (world.tick < FROM) continue;
    seated.men.Vince.root.updateMatrixWorld(true);
    hand.getWorldPosition(v);
    out.push(`H\t${world.tick}\t${f(v.x)}\t${f(v.y)}\t${f(v.z)}`);
    for (const t of world.things.list as Thing[]) {
      if (!t) continue;
      if (IDS.includes(t.id)) {
        const d = drawnOnMove(world, t, world.tick);
        const p = d ? d.p : t.p;
        const q = d ? d.q : t.q;
        out.push(`S\t${world.tick}\t${t.id}\t${d ? d.part : "-"}\t${d ? d.hidden : "-"}\t${t.where}\t${f(p[0]!)}\t${f(p[1]!)}\t${f(p[2]!)}\t${q.map((x) => x.toFixed(5)).join(" ")}\t${f(t.p[0]!)}\t${f(t.p[1]!)}\t${f(t.p[2]!)}\t${t.q.map((x) => x.toFixed(5)).join(" ")}`);
      }
      if (t.kind === "glass" && (world.tick === FROM || world.tick === 3572 || world.tick === 3576 || world.tick === 3580)) {
        const d = drawnOnMove(world, t, world.tick);
        const p = d ? d.p : t.p;
        out.push(`G\t${world.tick}\t${t.id}\t${t.owner}\t${t.where}\t${d ? d.part : "-"}\t${f(p[0]!)}\t${f(p[1]!)}\t${f(p[2]!)}\t${t.q.map((x) => x.toFixed(5)).join(" ")}`);
      }
    }
  }
  seated.leave();
  writeFileSync(OUT, out.join("\n") + "\n");
  expect(out.length).toBeGreaterThan(50);
}, 300_000);
