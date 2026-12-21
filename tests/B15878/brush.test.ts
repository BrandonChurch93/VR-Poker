import { beforeAll, expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { makeSystems } from "../../src/core/systems";
import { stillInputs, type Pose, type System, type Vec3 } from "../../src/core/world";
import { dist, lerp3, qAxis, qSlerp, toLocal, toRoom } from "../../src/hands/math";
import { headDrawnNextAt } from "../../src/scenes/donnie/built/headdrawn";
import { carriedGlassOf, GLASS_ID, mayCarryOn } from "../../src/scenes/table/glasshold";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });
const enter = 93, last = enter + 3, exit = last + 1;
const crown = .05, margin = .085;
type Head = Pose & { halfM: Vec3 };
function point(head: Head, wrist: Vec3) {
  const local = toLocal(head, wrist);
  const radius = Math.hypot(...local.map((v,i) => v / (head.halfM[i] + margin)));
  return { head, wrist, local, radius };
}
// Wrist and center interpolate in room coordinates. Rotate by the moving
// head's interpolated orientation before testing distance and crown height.
function crossing(a: ReturnType<typeof point>, b: ReturnType<typeof point>) {
  const at = (u: number) => point({
    p: lerp3(a.head.p,b.head.p,u), q: qSlerp(a.head.q,b.head.q,u),
    halfM: lerp3(a.head.halfM,b.head.halfM,u),
  },lerp3(a.wrist,b.wrist,u));
  let lo = 0, hi = 1;
  let previous = a.radius;
  for (let i=1;i<=32;i++) {
    const r = at(i/32).radius;
    expect(r).toBeGreaterThan(previous);
    previous = r;
  }
  for (let i=0;i<45;i++) {
    const u = (lo+hi)/2;
    if (at(u).radius <= 1) lo = u;
    else hi = u;
  }
  return { fraction: hi, ...at(hi) };
}

// Initial zone, final zone in contact, first zone clear. Both changes
// within contact ensure that remembering the first landing is not enough.
for (const [initial,inside,outside] of [
  [.080,.059,.041], [.020,.041,.059],
  [.020,.059,.078], [.080,.041,.022],
] as const) it("moving Donnie brush mm " + [initial,inside,outside].map(y => y*1000).join(" → "), () => {
  const set = makeSystems({ playerByHands:true, config });
  expect(set.standIns).toEqual([]);
  const trace: (ReturnType<typeof point> & {
    tick:number; speed:number; blocked:string|null; clear:boolean; open:boolean; glass:boolean;
  })[] = [];
  const observer: System = {
    name:"brush-witness", slot:"shop", init(){},
    step(w,input,tick) {
      if (tick < enter-8) return;
      const more = w.hands.more.right, real = more.real.p, hand = w.hands.right;
      const h = w.men.Donnie.headDrawn!;
      const glass = (["Donnie","Vince","Sal"] as const).some(man => {
        if (!mayCarryOn(w,man,tick)) return false;
        const t = w.things.list.find(t => t.id===GLASS_ID[man] && t.where!=="away");
        const pose = t && carriedGlassOf(w,t,tick);
        return !!pose && dist(real,pose.p)<=.2;
      });
      trace.push({ tick, ...point({p:[...h.p],q:[...h.q],halfM:[...h.halfM]},[...real]),
        speed:Math.hypot(...more.v), blocked:more.blockedBy?.man ?? null, glass,
        clear:hand.tracked && !more.awaitingOpen && hand.holds===null &&
          !(more.letGoAt>=0 && tick-more.letGoAt < config.clock.tickHz),
        open:input.hands.right.pinch===0 && input.hands.right.curl.every(v=>v===0),
      });
    },
  };
  // Same live systems and clock as a night, plus a read-only witness
  // just before shop. No world writes, scripted actions, or forced poses.
  const engine = createEngine({ seed:2, mode:"live", preset:"night.first", autoplay:false,
    systems:[observer,...set.systems],
    source:{name:"scripted",at(tick,w) {
      const input = stillInputs(tick,config);
      if (tick<20) return input;
      const hand = input.hands.right;
      const h = headDrawnNextAt(w,tick-1,config);
      const [A,B,C] = h.halfM.map(v=>v+margin);
      const toward = toLocal(h,input.head.p);
      const theta = Math.atan2(toward[2]/C,toward[0]/A);
      const d = tick-enter;
      const y = d<0 ? initial : d<=3 ? initial+(inside-initial)*d/3 : outside;
      const gap = d<0 ? Math.min(.54,-.025-.048*d) :
        d<=3 ? [-.025,-.057,-.046,-.016][d] : .052+.05*(d-4);
      const r = Math.sqrt(1-(y/B)**2)+gap;
      const target = toRoom(h,[A*r*Math.cos(theta),y,C*r*Math.sin(theta)]);
      const u = Math.min(1,(tick-20)/60);
      hand.wrist = {p:lerp3(hand.wrist.p,target,u), q:qAxis([1,0,0],u*Math.PI/2)};
      return input;
    }},
  });
  const w = engine.step(exit+7);
  const sensed = set.shop.heardByHands().filter(e=>e.by==="touch").map(e=>[e.tick,e.what]);
  const events = set.shop.dispatchedEvents().filter(e=>e.event.startsWith("hands."))
    .map(e=>[e.dispatchedTick,e.givenTick,e.event]);
  const sounds = w.sound.events.filter(e=>e.source==="Donnie" && /^(hit\.|hair\.ruffle)/.test(e.id))
    .map(e=>[e.tick,e.id]);
  const a = trace.find(s=>s.tick===last)!, b = trace.find(s=>s.tick===exit)!;
  console.log(JSON.stringify({initial,inside,outside,sensed,events,sounds,a,b,
    path:trace.map(p=>[p.tick,p.local[1],p.radius,p.speed,p.blocked,p.clear,p.open,p.glass])}));
  expect(trace.filter(s=>s.radius<=1).map(s=>s.tick)).toEqual([enter,enter+1,enter+2,last]);
  expect(a.radius).toBeLessThan(1);
  expect(b.radius).toBeGreaterThan(1);
  expect(trace.every(s=>s.clear && s.open && !s.blocked && !s.glass)).toBe(true);
  const moving = trace.filter(s=>s.tick>=enter-1 && s.tick<=exit);
  expect(moving.every(s=>s.speed>.1 && s.speed<2)).toBe(true);
  const cut = crossing(a,b);
  console.log(JSON.stringify({inside,cut}));
  expect(cut.radius).toBeCloseTo(1,10);
  expect(trace.find(s=>s.tick===enter)!.local[1]>=crown).toBe(initial>=crown);
  expect(a.local[1]>=crown).toBe(inside>=crown);
  expect(b.local[1]>=crown).toBe(outside>=crown);
  expect(cut.local[1]>=crown).toBe(inside>=crown);
  const hair = inside>=crown;
  expect({sensed,events,sounds}).toEqual({
    sensed:[[exit,hair?"hair_ruffle.Donnie":"pat.Donnie"]],
    events:[[exit,exit+1,hair?"hands.hair.donnie":"hands.pat.donnie"]],
    sounds:[[exit,hair?"hair.ruffle":"hit.pat"]],
  });
});
