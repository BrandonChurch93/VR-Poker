import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, stillInputs, type Inputs, type Vec3 } from "../../src/core/world";
import { tablePort } from "../../src/hands/table-port";
import { pathEnd } from "../../src/scenes/table/cards";
import { cashWhatOf } from "../../src/scenes/table/cashkept";
import { qAxis } from "../../src/scenes/table/kinds";
import { moneyOf, worthOf } from "../../src/scenes/table/money";
import { oweOf } from "../../src/scenes/table/owed";
import { bringBackStrays, homeOf } from "../../src/scenes/table/queries";
import { layAt, makeThing } from "../../src/scenes/table/things";

// Geometry and claim fixtures only; see seat.test for the unscripted game decisions.
function fixture(at: Vec3 = [-.4,.003,1.64]) {
  const w = emptyWorld(config,1987,"live");
  const t = makeThing(w.things,"stack",at,{ owner:"You",where:"floor",data:{spot:"pile",pile:0,stackExit:0} });
  const home = homeOf(w.things,t)!;
  const input: Inputs & { desktopFovXDegrees?: number } = stillInputs(100,config);
  const look = (yaw: number) => {
    input.head = { p:[0,1.2,.9], q:qAxis([0,1,0],yaw) };
    w.hands.head = structuredClone(input.head);
  };
  look(-Math.PI/2);
  const sweep = (tick=100) => {
    w.things.happened = [];
    return bringBackStrays(w.things,tick,clockNumbers(),"floor",w,input);
  };
  return {w,t,home,input,sweep,look};
}

it("keeps a near-floor path, its named man and original first-exit deadline", () => {
  const {w,t,sweep} = fixture([-.98,.003,.38]);
  expect(sweep()).toEqual([t.id]);
  expect(t.where).toBe("man");
  expect(w.things.happened.map(e => [e.what,e.on])).toEqual([["came_back","Vince"]]);
  expect(pathEnd(t)).toBe(Math.round(config.shop.returnSeconds*config.clock.tickHz));
});

it("without projection waits for both readings to clear both whole pieces; an XR common field is not an exclusion bound", () => {
  const {w,t,sweep,input,look} = fixture();
  look(-.65);
  expect(sweep()).toEqual([]);
  input.desktopFovYDegrees = 145;
  input.desktopFovXDegrees = NaN;
  expect(sweep()).toEqual([]);
  input.desktopFovXDegrees = 75;
  input.headsetField = { fovXDegrees:75,fovYDegrees:90,minDepthM:.05 };
  expect(sweep()).toEqual([]);
  look(-Math.PI/2);
  w.hands.head.q = [0,0,0,0];
  expect(sweep()).toEqual([]);
  look(-Math.PI/2);
  input.head.q = [NaN,0,0,1];
  expect(sweep()).toEqual([]);
  look(-Math.PI/2);
  w.hands.head.q = qAxis([0,1,0],-.2);
  expect(sweep()).toEqual([]);
  look(-Math.PI/2);
  expect(sweep()).toEqual([t.id]);
  expect(w.things.happened.map(e => e.what)).toEqual(["landed"]);
});

it("a look at the origin is not a safe gap even if home is behind the eyes", () => {
  const {sweep,look,t} = fixture();
  look(Math.PI-.5);
  expect(sweep(600)).toEqual([]);
  expect(t.where).toBe("floor");
  look(-Math.PI/2);
  expect(sweep(601)).toEqual([t.id]);
});

it.each(["awake","held","path","pending","command","grip","gift","potWait","take","price","fine","moving","refund"] as const)(
  "leaves the same stack alone during %s", reason => {
    const {sweep,w,input,t} = fixture();
    switch (reason) {
      case "awake": t.asleep=false; break;
      case "held": t.heldBy="left"; break;
      case "path": t.data.path=true; break;
      case "pending": input.hands.right.pendingPickup=t.id; break;
      case "command": input.hands.right.holds=t.id; break;
      case "grip": w.hands.left.holds=t.id; break;
      case "gift": w.shop.spends.push({what:cashWhatOf(t.id),to:"Sal",stacks:1}); break;
      case "potWait": t.data.potWait="Sal"; break;
      case "take": t.data.takeSince=12; break;
      case "price": case "fine": {
        const row=oweOf(w.things,{what:"cash",to:reason==="price"?"house":"Vince",stacks:1},1)!;
        if (reason==="price") row.aim={thing:t.id,at:[...t.p],of:1};
        else row.take={since:1,touch:110,letGo:130,hold:[...t.p],things:[t.id]};
        break;
      }
      case "moving": t.data.mvUntil=120; break;
      case "refund": t.data.path=true; t.data.owedBack=98; break;
    }
    const before=structuredClone(t.p);
    expect(sweep()).toEqual([]);
    expect(t.where).toBe("floor");
    expect(t.p).toEqual(before);
    expect(w.things.happened).toEqual([]);
  });

it("a past gift is not a claim on money later won back, but a new pending gift still is", () => {
  const {w,t,sweep} = fixture();
  const receipt = { keptBy:"Vince", keptTick:3, keptLeaves:25 };
  Object.assign(t.data, receipt);
  w.shop.spends.push({what:cashWhatOf(t.id),to:"Sal",stacks:1});
  expect(sweep()).toEqual([]);
  expect(t.where).toBe("floor");
  w.shop.spends.pop();
  expect(sweep(101)).toEqual([t.id]);
  expect(t.where).toBe("table");
  expect(t.data).toMatchObject(receipt);
  expect(t.owner).toBe("You");
  expect(w.things.happened.map(e=>e.what)).toEqual(["landed"]);
});

it("can clear the side with a known desktop field, but not an unknown width or partial exit", () => {
  const {sweep,input,look,t} = fixture();
  look(-.65);
  input.desktopFovYDegrees=145;
  expect(sweep()).toEqual([]);
  input.desktopFovXDegrees=150;
  expect(sweep()).toEqual([]);
  input.desktopFovXDegrees=75;
  expect(sweep()).toEqual([t.id]);
});

it("does not pop into a bottle; lands once above other stacks; old change stamps do not pay a key", () => {
  const {w,sweep,t,home} = fixture();
  const [x,z] = home.at;
  const other = makeThing(w.things,"stack",[x,.743,z],{owner:"You",data:{spot:"pile",pile:0}});
  const bottle = makeThing(w.things,"whiskey_bottle",[x,.88,z]);
  Object.assign(t.data,{ mvKind:"change_out",mvSeat:"Sal",mvFirst:1,stackHeldTicks:4,stackHeldUntil:7 });
  expect(sweep()).toEqual([]);
  expect(tablePort.keyPaymentAway!(w,1)).toBe(false);
  expect(tablePort.keyPaymentAway!(w,2)).toBe(true);
  layAt(w.things,bottle,.32,.15,bottle.q);
  expect(sweep(101)).toEqual([t.id]);
  expect(t.p[1]).toBeCloseTo(other.p[1]+.006,8);
  expect(t.data.mvKind).toBeUndefined();
  expect(t.data.stackHeldTicks).toBeUndefined();
  expect(t.data.stackHeldUntil).toBeUndefined();
  expect(tablePort.keyPaymentAway!(w,2)).toBe(true);
  expect(sweep(102)).toEqual([]);
  expect(tablePort.keyPaymentAway!(w,2)).toBe(false);
  expect(worthOf(moneyOf(w.things,"You"))).toBe(2);
});
