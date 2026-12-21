// Distinct passes, not a split of the old crown-to-side stroke. The boundary
// here is the settled grip, not a claim about a seated player's reach.
import { expect, it } from "vitest";
import { Vector3 } from "three";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type ShopHair, type Vec3 } from "../../src/core/world";
import { applyHair, hairShown } from "../../src/faces/hair";
import { add, rot } from "../../src/hands/math";
import { makeThing } from "../../src/scenes/table/things";
import steps from "../../src/scenes/sal/built/headsteps.json";
import { placesOf } from "../../src/scenes/sal/built/places.tool";
import { builtPaths, joinFromDisk, repoPath } from "../../src/scenes/sal/built/testing";
import { hairAt } from "../../src/shop/clipzone";
import { shopSystem } from "../../src/shop/system";

const half = steps.halfM as Vec3, mid = steps.middleOwn as Vec3;
const grow = "use.tonic.grow.sal", cut = "use.clippers.newhair.sal", skin = "use.clippers.skin.sal";
const mask = (h: ShopHair & { salNewHairMask?: number }) => h.salNewHairCut ? h.salNewHairMask ?? 1 : 0;
const full = { salBald: false, salSidesCut: false, salNewHairCut: false, donnieMulletCut: false,
  donnieMustacheWhole: true, vinceHairCut: false };

// Compare each actual scalp source point to its direction from the box centre
// in the drawn bone's axes, as in hairmap.tool. No room-X or camera assumption.
async function measure(tier: "rough" | "film") {
  for (const part of ["body", "head"] as const)
    expect(builtPaths(tier)[part]).toBe(repoPath("public", "assets", "men", "sal-" + part + "." + tier + ".glb"));
  const a = await joinFromDisk(tier);
  try {
    placesOf(a, { body: "", head: "" });
    applyHair(a.head, full);
    a.root.updateMatrixWorld(true);
    const mesh = a.head.skins[0]!.mesh;
    const toBone = a.body.head.matrixWorld.clone().invert().multiply(mesh.matrixWorld);
    const shell = hairShown(a.head).grown!;
    const rest = mesh.geometry.getAttribute("position");
    const points = (shell.userData.fromPoints as number[]).map(i => {
      const x = rest.getX(i);
      const b = new Vector3().fromBufferAttribute(rest, i).applyMatrix4(toBone);
      const own: Vec3 = [b.x - mid[0], b.y - mid[1], b.z - mid[2]];
      const r = Math.hypot(...own.map((v,j) => v / half[j]));
      const at = own.map(v => v / r) as Vec3;
      const estimate = (at[0] + mid[0]) / 1.55;
      return { i, x, at, estimate, hair: hairAt("Sal", "grown", at, half) };
    });
    // Outside the feather, the middle and two flanks are unambiguous.
    const label = (x: number) => Math.abs(x) < .023 ? 1 : x < 0 ? 2 : 4;
    const firm = points.filter(p => p.hair && (Math.abs(p.x) <= .016 || Math.abs(p.x) >= .030));
    const wrong = firm.filter(p => label(p.x) !== label(p.estimate));
    const chosen = [0, -.055, .055].map(x => {
      const score = (p: typeof points[number]) => Math.abs(p.x - x) + (half[1] - p.at[1]) * .15;
      return points.filter(p => p.hair && p.at[1] > .12).sort((a,b) => score(a)-score(b))[0]!;
    });
    console.log(JSON.stringify({tier, matrix:toBone.elements, total:points.length, firm:firm.length,
      mismatches:wrong.length, examples:wrong.slice(0,2), chosen}));
    expect(firm.length).toBeGreaterThan(100);
    expect(chosen.map(p => label(p.x))).toEqual([1,2,4]);
    expect(chosen.map(p => label(p.estimate))).toEqual([1,2,4]);
    expect(wrong.length / firm.length).toBeLessThan(.01);
    return chosen.map(p => p.at);
  } finally { a.dispose(); }
}

function rig(turn: number) {
  const w = emptyWorld(config, 1987), system = shopSystem({ config });
  const ctx = { config, random: createRandom(1987), clock: clockNumbers() };
  system.init(w, ctx);
  const e = system.engine(), before = e.availableDollars;
  for (const id of ["tonic", "clippers"] as const) {
    e.buyDirect(id);
    e.advanceTicks(config.clock.tickHz * 10);
  }
  expect(e.availableDollars).toBeLessThan(before);
  w.tick = e.tick;
  e.syncWorld(w);
  expect(w.shop.bought.map(t => t.item)).toEqual(["tonic","clippers"]);
  const shake = () => {
    const use = e.useItem({item:"tonic", kind:"shake_on_man", man:"Sal"});
    expect(use.effect.events.map(v => v.event)).toEqual([grow]);
    e.syncWorld(w);
    expect(w.shop.hair).toStrictEqual(full);
  };
  shake();
  expect(e.onShuffleStart()).toBe(true);
  const id = w.shop.bought[1].uid;
  const tool = makeThing(w.things, "clippers", [0,1,0], {id,owner:"You",data:{bought:id}});
  tool.where = "hand";
  tool.heldBy = "left";
  Object.assign(w.hands.left, {holds:id, tracked:true, gripBlend:1});
  const p: Vec3 = [-.27,1.30,-.25];
  const q: [number,number,number,number] = [0,Math.sin(turn/2),0,Math.cos(turn/2)];
  w.men.Sal.head = p;
  w.men.Sal.headDrawn = { p, q, halfM:half, radiusM:half[0] };
  const step = (at?: Vec3, pinch = 0) => {
    tool.p = at ? add(p,rot(q,at)) : [-.32,.91,.35];
    w.hands.more.left.thing = {p:tool.p,q:tool.q};
    w.hands.more.left.real.p = [...tool.p];
    const input = stillInputs(w.tick,config);
    input.hands.left.tracked = true;
    input.hands.left.pinch = pinch;
    system.step(w,input,w.tick,ctx);
    w.tick++;
  };
  step(); step(undefined,1); step();
  expect(e.recovery.room.clippersRunning).toBe(true);
  const withdraw = () => { for(let n=0;n<95;n++) step(); };
  const events = () => e.raisedEvents.filter(r => r.event.startsWith("use.clippers.")).map(r => r.event);
  const sounds = (name:string) => w.sound.events.filter(r => r.id === name).map(r => r.action);
  return {w,e,step,withdraw,shake,events,sounds};
}

for (const tier of ["rough","film"] as const) {
  it(tier + ": existing scalp coordinates and separate paid-tool passes under two turns", async () => {
    const [centre,negative,positive] = await measure(tier);
    for (const turn of [-1.22,1.22]) {
      const {w,e,step,withdraw,shake,events,sounds} = rig(turn);
      const order = turn < 0 ? [centre,negative,positive] : [positive,negative,centre];
      const snapshots: ShopHair[] = [];
      for (const at of order) {
        step(at);
        snapshots.push(w.shop.hair);
        // Moving laterally without leaving is NOT a second cut.
        step(negative);
        step(at);
        expect(w.shop.hair).toBe(snapshots.at(-1));
        withdraw();
      }
      step(negative);
      withdraw();
      const seen = events(), cuts = sounds("clip.cut"), motor = sounds("clip.buzz");
      const masks = snapshots.map(mask);
      console.log(JSON.stringify({tier,turn,seen,masks,cuts,motor, hair:w.shop.hair, dollars:e.availableDollars}));
      expect.soft(seen).toEqual([cut,cut,cut,skin]);
      expect.soft(masks).toEqual(turn<0 ? [1,3,7] : [4,6,7]);
      expect.soft(cuts).toEqual(["play","stop","play","stop","play","stop"]);
      expect(motor).toEqual(["play"]);
      expect(e.recovery.room.clippersRunning).toBe(true);
      expect(e.recovery.room.clippersCutting).toBe(false);
      shake();
      expect(e.onShuffleStart()).toBe(false);
      step(negative);
      expect.soft(mask(w.shop.hair)).toBe(2);
      expect(events().at(-1)).toBe(cut);
      expect.soft(snapshots.map(mask)).toEqual(masks);
      e.onNewNight();
      e.syncWorld(w);
      expect(w.shop.hair).toStrictEqual({...full,salBald:true});
    }
  }, 24000);
}

it("generic script retains centre semantics without any extra keys", () => {
  const {w,e} = rig(0);
  const clip = () => e.useItem({item:"clippers",kind:"cut",man:"Sal",zone:"newhair"}).effect.events[0].event;
  expect(clip()).toBe(cut);
  e.syncWorld(w);
  expect(w.shop.hair).toStrictEqual({...full,salNewHairCut:true});
  expect(clip()).toBe(skin);
});
