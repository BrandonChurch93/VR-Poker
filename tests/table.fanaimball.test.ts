// A REAL BALL HITS SAL WHILE HE HOLDS HIS FAN: THE PORT'S PLACE OF EACH CARD AGAINST THE DRAWN ONE (the lead's
// B8789: "test the real ball hit if straightforward").
//
// Sal's answer to the player's ball (sal.answer.use.ball.hit.sal.1) is posed by his body between its keys on
// six of its steps (src/scenes/sal/built/man.ts). The port's table of his left hold (fanhold.sal.json) had not
// been made again after that, and for those steps the port told a reaching hand a place up to 45 mm from the
// drawn cards. No autoplayed night has a ball thrown, so no other test saw it.
//
// What it plays: hand.deal, seed 1987, rough, Sal's built body and the table drawn. The ball is bought by the
// card's own press, Sal serves it and takes its price, the left hand takes it by the hands' own take and
// tosses it at his eyes by the hands' own toss (as tests/men.salballtake.test.ts and tests/shop.ballback.test.ts
// do). By then his five cards are dealt and in his left hand.
// One row: the ball hits him; he plays his answer with his fan in his hand on every tick of it; on every one of
// those ticks every card of his fan is drawn within 28 mm of the port's place of it (tests/table.fanaim.test.ts,
// BARS.Sal.p99, held here on every card tick).
//
// The shop's drawer is not on this stage. The stage's root is marked the way that drawer marks it
// (`userData.shopDrawsBought`, src/shop/draw3d.ts) so that the table leaves the bought ball to it; no card is
// drawn otherwise for that. NOT HERE: where the ball goes, his money, the film tier, how it looks.
// MEASURED in Node; nothing here is read in a headset (Headset: UNKNOWN).
import * as THREE from "three";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Inputs, InputSource, Stage, Vec3, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { builtSal, builtState as builtSalState } from "../src/scenes/sal/built";
import { joinFromDisk as joinSalFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { system as tableSystem } from "../src/scenes/table";
import { spotOf } from "../src/scenes/table/cards";
import { fanAimIn } from "../src/scenes/table/fanhold";
import { readTheList } from "../src/sound/testing/listread";

const SEED = 1987;
const PER_STEP = clockNumbers().tickHz / clockNumbers().puppetStepHz;
/** tests/table.fanaim.test.ts, BARS.Sal.p99: millimetres. Held here on every card tick of a show, not on 99 in 100. */
const BAR_M = 0.028;
/** The ball is bought by the card's own press on this tick of the night (tests/men.salballtake.test.ts). */
const BUY = 30;
/** Ticks the ball lies still before the left hand takes it. */
const WAIT = 120;
const TICKS_MOST = 9000;

let sal: { draw: (world: World, f: FrameInfo) => void; dispose?: () => void };
let root: THREE.Group;
let mesh: THREE.InstancedMesh;
beforeAll(async () => {
  await readTheList();
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  root = new THREE.Group();
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
  stage.scene.add(root);
  sal = (await builtSal({
    standIn: (): never => {
      throw new Error("a stand-in was asked for: the built files did not load");
    },
    load: () => joinSalFromDisk("rough"),
  })(SAL, stage, ctx)) as never;
  expect(builtSalState().drawn, "Sal is built").toBe("built");
  await tableSystem.build!(stage, ctx);
  root.traverse((o) => {
    if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") mesh = o as THREE.InstancedMesh;
  });
  expect(mesh, "the table's one mesh of cards").toBeTruthy();
}, 300_000);
afterAll(() => sal?.dispose?.());

const drawnAt = (id: string): Vec3 => {
  const rows = mesh.userData.rows as string[];
  const place = (mesh.userData.place as (row: number) => number[])(rows.indexOf(id));
  return [place[12]!, place[13]!, place[14]!];
};
const far = (a: Readonly<Vec3>, b: Readonly<Vec3>): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mm = (m: number): string => (m * 1000).toFixed(1);

describe("a real ball thrown at Sal while he holds his fan", () => {
  it("on every tick of his answer each card of his fan is within 28 mm of the port's place of it", () => {
    root.userData.shopDrawsBought = true;
    const night = startNight({ preset: "hand.deal", seed: SEED });
    const world = night.engine.world as World;
    const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
    let asked = 0;
    night.setSource({
      name: "scripted",
      gripBlend: 1,
      at(tick: number, w: Readonly<World>): Inputs {
        const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
        if (asked++ === BUY) inputs.presses.push("shop.buy:ball");
        return inputs;
      },
    } as unknown as InputSource);
    const before = new Set(world.things.list.map((t) => t.id));
    let id: string | null = null;
    let asleepAt = -1;
    let tossAsked = -1;
    const hits: number[] = [];
    let since = -1;
    let until = -1;
    let answerTicks = 0;
    let withFan = 0;
    let cardTicks = 0;
    let over = 0;
    let most = 0;
    let mostAt = "";
    const byStep = new Map<number, number>();
    while (world.tick < TICKS_MOST && until < 0) {
      night.engine.step(1);
      const tick = world.tick;
      if (id === null) {
        const t = world.things.list.find((x) => !before.has(x.id) && x.kind === "ball");
        if (t && t.asleep) { id = t.id; asleepAt = tick; }
      } else if (tossAsked < 0 && tick >= asleepAt + WAIT) {
        const eyes = tablePort.layout(world).menEyes.Sal;
        hands.add([{ do: "take", hand: "left", thing: id }, { do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "left" }]);
        tossAsked = tick;
      }
      for (const h of world.things.happened as unknown as { what: string; id: string; on?: string }[]) if (h.id === id && h.what === "hit" && h.on === "Sal") hits.push(tick);
      const s = world.men.Sal;
      const answering = s.action === "answer" && s.args[0] === "use.ball.hit.sal";
      if (!answering) {
        if (since >= 0) until = tick;
        continue;
      }
      if (since < 0) since = s.actionSince;
      answerTicks += 1;
      const cards = world.things.list.filter((t) => t.kind === "card" && t.data.seat === "Sal");
      const fan = cards.filter((t) => spotOf(t) === "fan" && !t.data.path);
      if (fan.length !== 5) continue;
      withFan += 1;
      const f: FrameInfo = { tick, shutter: 0, next: null, frame: 0, seed: SEED, tier: "rough", diagnostic: "none", captions: false };
      sal.draw(world, f);
      tableSystem.draw!(world, f);
      root.updateMatrixWorld(true);
      const aim = fanAimIn(world, tick);
      for (const t of fan) {
        const port = aim(t);
        expect(port, `tick ${tick} ${t.id}: the port has a place for it`).not.toBeNull();
        const off = far(port!, drawnAt(t.id));
        cardTicks += 1;
        if (off > BAR_M) over += 1;
        const step = Math.floor((tick - s.actionSince) / PER_STEP);
        byStep.set(step, Math.max(byStep.get(step) ?? 0, off));
        if (off > most) { most = off; mostAt = `tick ${tick}, ${t.id}, step ${step}`; }
      }
    }
    console.log(`MEASURED seed ${SEED}, rough, hand.deal, the ball bought on tick ${BUY}: it lies still at ${asleepAt}, the toss asked at ${tossAsked}, it hits Sal at ${hits.join(", ") || "no tick"}; his answer from ${since} to ${until}: ${answerTicks} ticks, his five cards in his hand on ${withFan}; ${cardTicks} card ticks, drawn card to the port's place most ${mm(most)} mm (${mostAt}), over 28 mm ${over}; the most by step, mm: ${[...byStep.entries()].sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k}: ${mm(v)}`).join(", ")}`);
    expect(hits.length, "the ball hits Sal").toBeGreaterThanOrEqual(1);
    expect(since, "he plays his answer to it").toBeGreaterThan(hits[0]!);
    expect(answerTicks, "ticks of his answer").toBeGreaterThanOrEqual(100);
    expect(withFan, "his five cards are in his hand on every tick of it").toBe(answerTicks);
    expect(over, `card ticks over ${mm(BAR_M)} mm; the most ${mm(most)} mm (${mostAt})`).toBe(0);
  }, 300_000);
});
