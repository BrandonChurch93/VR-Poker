// THE HEIGHT A DRAW CARD IS CARRIED AT IN SAL'S DEAL OF THE DRAW (the lead's word of Dec 16, 2026, 6:35 AM MT:
// "coordinate the 6 mm draw height with table_builder_twentyone, preserving grip"; B8636: "cap at draw").
// src/scenes/sal/built/drawheight.ts has the cap, src/scenes/sal/built/handsteps.ts (the draw's `holdAt`) reads it.
//
// WHY: tests/table.fanaim asks the seated player's eyes to stand 0.3 m or more behind the plane of every card
// not turned up. MEASURED by this test before the cap (hand.deal, seed 3, rough): each card dealt to Donnie was
// carried and let go with its middle 166.0 mm over the felt, the eyes (460 mm over it) 294.0 mm over it.
// WHAT IS READ: the preset hand.deal by the engine alone, the list read, the men seated from the shipped rough
// body files with Sal's givers registered. On every tick of his "deal the draw" and "dealer draws" each card that
// rides his hand is read where the table DRAWS it (`drawnOnMove`) and where the hand's steps carry it
// (`placeOnMove`). Ticks are counted; nothing waits on wall time.
// A WITNESS that the cap is live: on one riding tick or more the carrying place stands AT the cap (it would
// stand higher without it).
// PRINTED, NO BAR (it stands as it stood before this and is not cured here): his DRAWN right hold moves on his
// body's steps only and the card is carried on the table's own line on every tick, so the card is not at his
// fingers: how far beside and under his drawn hold it is at each let go.
// Env: SEED (3: Donnie draws one), MOST_TICKS. A headset: UNKNOWN.
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, World } from "../src/core/world";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { DRAW_CARRY_OVER_FELT_MOST_M, capDrawHold, drawCarryOver } from "../src/scenes/sal/built/drawheight";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { placeOnMove } from "../src/scenes/table/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 900_000 });
const K = config.clock.tickHz / config.clock.puppetStepHz;
const SEED = Number(process.env.SEED ?? 3);
const MOST_TICKS = Number(process.env.MOST_TICKS ?? 7000);
const FELT = config.seat.tableHeightM;
/** tests/table.fanaim's own: the eyes stand this far or more behind an unshown card's plane, m. */
const LEAN_M = 0.3;
/** So a level card's middle stands no higher over the felt than this, mm. */
const CARD_MOST_MM = (config.seat.eyeAboveTableM - LEAN_M) * 1000;
const CAP_MM = DRAW_CARRY_OVER_FELT_MOST_M * 1000;

interface CardRead {
  id: string;
  action: string;
  args: string;
  since: number;
  touch: number;
  letGo: number;
  /** The last tick it was drawn riding. */
  lastRode: number;
  ticks: number;
  /** Over the felt, mm: where the table draws its middle, where the hand's steps carry it; the greatest. */
  drawnMost: number;
  drawnMostAt: number;
  carriedMost: number;
  atCap: number;
  /** At the let go, against his DRAWN right hold, mm. */
  besideAtLetGo: number;
  underAtLetGo: number;
  drawnAtLetGo: number;
}

const read = async (): Promise<CardRead[]> => {
  await readTheList();
  const seated = await seatThree("rough");
  const off = registerSalHandSteps(seated.men.Sal as never, config);
  const engine = startNight({ preset: "hand.deal", seed: SEED, mode: "capture", autoplay: true } as never).engine;
  const world = engine.world as World;
  const sal = seated.men.Sal as unknown as { drawAt(w: unknown, t: number): unknown; root: THREE.Object3D; body: { holds: { R: THREE.Object3D } } };
  const cards = new Map<string, CardRead>();
  const hold = new THREE.Vector3();
  for (let n = 0; n < MOST_TICKS; n++) {
    engine.step(1);
    const me = world.men.Sal;
    if (me.action !== "deal the draw" && me.action !== "dealer draws") continue;
    const tick = world.tick;
    const list = world.things.list as Thing[];
    let drawn = false;
    for (const t of list) {
      if (!t || t.kind !== "card" || (t.data as { mvSeat?: string } | undefined)?.mvSeat !== "Sal") continue;
      const sm = stepsOnMove(list, t);
      if (!sm || sm.alone) continue;
      const d = drawnOnMove(world, t, tick);
      if (!d || d.part !== "rides") continue;
      const key = `${t.id}@${me.actionSince}`;
      const c = cards.get(key) ?? { id: t.id, action: me.action, args: JSON.stringify(me.args ?? []), since: me.actionSince, touch: sm.steps.touch, letGo: sm.steps.letGo, lastRode: tick, ticks: 0, drawnMost: -Infinity, drawnMostAt: tick, carriedMost: -Infinity, atCap: 0, besideAtLetGo: NaN, underAtLetGo: NaN, drawnAtLetGo: NaN };
      cards.set(key, c);
      c.ticks++;
      c.lastRode = tick;
      const drawnMm = (d.p[1] - FELT) * 1000;
      if (drawnMm > c.drawnMost) {
        c.drawnMost = drawnMm;
        c.drawnMostAt = tick;
      }
      const carriedMm = (placeOnMove(sm.move, sm.steps, tick, config.clock.tickHz).p[1] - FELT) * 1000;
      c.carriedMost = Math.max(c.carriedMost, carriedMm);
      if (Math.abs(carriedMm - CAP_MM) < 1e-6) c.atCap++;
      if (tick === sm.steps.letGo) {
        if (!drawn) {
          sal.drawAt(world, tick);
          sal.root.updateMatrixWorld(true);
          sal.body.holds.R.getWorldPosition(hold);
          drawn = true;
        }
        c.besideAtLetGo = Math.hypot(d.p[0] - hold.x, d.p[2] - hold.z) * 1000;
        c.underAtLetGo = (hold.y - d.p[1]) * 1000;
        c.drawnAtLetGo = drawnMm;
      }
    }
  }
  off();
  seated.leave();
  return [...cards.values()];
};

describe("the height a draw card is carried at in Sal's deal of the draw (6:35 AM Dec 16, 2026; B8636)", () => {
  it("the cap brings a carrying place straight down to it and moves nothing at or under it", () => {
    const at = FELT + DRAW_CARRY_OVER_FELT_MOST_M;
    expect(capDrawHold([0.1, at + 0.0093, -0.3], FELT)).toEqual([0.1, at, -0.3]);
    const low: [number, number, number] = [0.1, at - 0.02, -0.3];
    expect(capDrawHold(low, FELT)).toBe(low);
    expect(capDrawHold([0.1, at, -0.3], FELT)[1]).toBeCloseTo(at, 12);
    // A hold written without the card's own start: the place it carries the card at is what is capped.
    expect(capDrawHold([0, at, 0], FELT, 0.004)[1]).toBeCloseTo(at - 0.004, 12);
    expect(capDrawHold([0, at - 0.01, 0], FELT, 0.004)[1]).toBe(at - 0.01);
    expect(drawCarryOver(at - 1, FELT)).toBe(0);
    // The bar it is for: a level card carried at the cap leaves the seated eyes 0.3 m or more over its middle.
    expect(CAP_MM).toBeLessThanOrEqual(CARD_MOST_MM);
  });

  it(`rough, seed ${SEED}: every card riding his hand in a deal of the draw is carried no higher than the cap and drawn no higher than ${CARD_MOST_MM.toFixed(0)} mm over the felt; the cap is live; each is let go on its own tick, a step of his body`, async () => {
    const cards = await read();
    for (const c of cards) {
      console.log(
        `MEASURED draw height, rough, seed ${SEED}, ${c.action} ${c.args} since ${c.since}, ${c.id}: touch +${c.touch - c.since}, let go +${c.letGo - c.since}, rode ${c.ticks} ticks; carried at most ${c.carriedMost.toFixed(1)} mm over the felt (at the cap on ${c.atCap} ticks), drawn at most ${c.drawnMost.toFixed(1)} mm (tick +${c.drawnMostAt - c.since}), at the let go ${c.drawnAtLetGo.toFixed(1)} mm; against his DRAWN right hold at the let go (a print, no bar): ${c.besideAtLetGo.toFixed(1)} mm beside, ${c.underAtLetGo.toFixed(1)} mm under`,
      );
    }
    expect(cards.length, "cards that rode his hand in a deal of the draw").toBeGreaterThan(0);
    for (const c of cards) {
      const who = `${c.id} of ${c.action} ${c.args} since ${c.since}`;
      expect(c.carriedMost, `${who}: carried over the felt, mm`).toBeLessThanOrEqual(CAP_MM + 1e-6);
      expect(c.drawnMost, `${who}: its drawn middle over the felt, mm (tick +${c.drawnMostAt - c.since})`).toBeLessThanOrEqual(CARD_MOST_MM);
      expect(c.lastRode, `${who}: the last tick it rode is its let go`).toBe(c.letGo);
      expect((c.letGo - c.since) % K, `${who}: its let go is on a step of his body`).toBe(0);
      expect(c.touch, `${who}: touched before it is let go`).toBeLessThan(c.letGo);
    }
    // The witness: without the cap no tick would stand at it.
    expect(cards.reduce((n, c) => n + c.atCap, 0), "riding ticks carried AT the cap").toBeGreaterThan(0);
  });
});
