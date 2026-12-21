// Admission controls, not paid flights. A request is not a confirmed catch.
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld, type Vec3 } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { TABLE } from "../../src/scenes/table/layout";
import { askBallCatch, BALL_CATCH, ballStep, newBallMemory } from "../../src/shop/ballback";
import { askCatch, CATCH, newStickMemory } from "../../src/shop/stuck";
import { vinceBallBlockedByDart, vinceDartReserved } from "../../src/shop/system";

const L: Vec3 = [-.50,.865,0], R: Vec3 = [-.55,.79,.169];
const hz = config.clock.tickHz, since = 101;
const fixture = () => {
  const world = emptyWorld(config,1060), balls = newBallMemory(), darts = newStickMemory();
  world.men.Vince.handL = [...L];
  world.men.Vince.handR = [...R];
  const noDart = (tick:number) => vinceDartReserved(world,tick,hz,darts,balls);
  const noBall = (tick:number, hand=R) => vinceBallBlockedByDart(world,hand,tick,darts);
  return { world, balls, darts, noDart, noBall };
};

it("same hit tick: first request reserves R in either order, not L or Donnie", () => {
  const a = fixture();
  askBallCatch(a.balls,"other","Donnie",R);
  askBallCatch(a.balls,"left","Vince",L);
  expect(a.noDart(since)).toBe(false);
  askBallCatch(a.balls,"right","Vince",R);
  expect(a.noDart(since)).toBe(true);
  expect(a.balls.held).toEqual([]);
  const b = fixture();
  askCatch(b.darts,"dealer","Sal");
  expect(b.noBall(since)).toBe(false);
  askCatch(b.darts,"dart","Vince");
  expect(b.noBall(since)).toBe(true);
  expect(b.noBall(since,L)).toBe(false);
  expect(b.darts.held).toEqual([]);
  b.darts.catching.push(...b.darts.toCatch.splice(0));
  expect(b.noBall(since+1)).toBe(true);
  b.darts.catching.length=0;
  const throwTick = since + Math.round(CATCH.holdSeconds*hz);
  b.darts.held.push({id:"dart",man:"Vince",from:R,q:[0,0,0,1],since,throwTick});
  expect(b.noBall(throwTick-1)).toBe(true);
  expect(b.noBall(throwTick)).toBe(false);
});

it("ball request, table acknowledgement, hold and actual ballStep release boundary", () => {
  const {world,balls,noDart} = fixture();
  const t = makeThing(world.things,"ball",R,{id:"bought.1",where:"air",data:{bought:"bought.1"}});
  const step = (tick:number) => ballStep(world,tick,hz,balls,TABLE.feltY,TABLE.feltRadius);
  askBallCatch(balls,t.id,"Vince",R);
  expect(step(since-1).ask).toEqual([t.id]);
  expect(balls.held).toEqual([]);
  t.where="away"; // supplied table acknowledgement for this unit control only
  expect(noDart(since+1)).toBe(true);
  expect(step(since).caught.map(b=>b.id)).toEqual([t.id]);
  const release = since + Math.round(BALL_CATCH.holdSeconds*hz);
  for (let tick=since+1;tick<release;tick++) {
    expect(noDart(tick)).toBe(true);
    expect(step(tick).back).toEqual([]);
  }
  expect(balls.held[0].carry?.side).toBe("handR");
  expect(noDart(release)).toBe(false);
  expect(step(release).back.map(b=>b.id)).toEqual([t.id]);
  expect(balls.held[0].backTick).toBe(release);
  expect(noDart(release+1)).toBe(false);
});
