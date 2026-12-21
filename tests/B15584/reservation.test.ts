// B15584. One fresh, ordinary live deal. The only input is a poker ante.
// No object purchase, impact, state patch, recorded game or catch activation.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type World } from "../../src/core/world";
import { pokerKeys } from "../../src/hands/shortcuts";
import { gestureFree, handFree } from "../../src/scenes/men/gesture";
import { hasHisCards } from "../../src/scenes/sal/puppet/system";
import { cardsOf, handOf, pathEnd, PATH } from "../../src/scenes/table/cards";
import { CATCH } from "../../src/shop/stuck";
import { readTheList } from "../../src/sound/testing/listread";
import { seatMen } from "../men.reach.helpers";

const hz = config.clock.tickHz, stride = hz / config.clock.puppetStepHz;
const ticks = (s: number) => Math.max(1, Math.round(s * hz));
const span = ticks(CATCH.holdSeconds);
const minimum = ticks(PATH.flyLeastSeconds) + ticks(PATH.slideSeconds);
const look = "look at his cards";

// State visible at the end of input tick t. Men already published T=t+1.
// A scoped lower bound for an uninterrupted normal deal, not a prediction
// that the player cannot quit or interfere. No future event is read here.
function sample(w: World, t: number) {
  const v = w.men.Vince, T = w.tick;
  const start = w.game.happenings.some(e => e.kind === "deal_started");
  const done = w.game.happenings.some(e => e.kind === "deal_done" && e.seatsDealt.includes("Vince"));
  const inbox = v.inbox.some(r => r.action === look && r.must && r.when === "cards" && r.cards === "held");
  const wait = v.awaits.find(r => r.action === look && r.cards === "held");
  const pending = w.things.waitingDeal?.hands.Vince?.length === 5;
  const mine = handOf(w.things,"Vince");
  const live = mine.filter(c => c.data.path && c.data.mvKind === "deal" && c.data.mvSeat === config.game.dealer);
  const end = live.length ? Math.max(...live.map(pathEnd)) : null;
  const full = w.game.view?.seats.Vince.cards.length === 5;
  const ordered = full && (inbox || !!wait);
  // At deal_done the physical deck has not been sent yet. Even an
  // immediate undelayed dealCard path must fly and slide. Once written,
  // count only Vince's stamped paths, never the rest of the table.
  const floor = !ordered ? null : end !== null ? end :
    (done || pending) && !mine.length ? T + minimum : null;
  // Same fail-safe as puppet/system.ts CARDS_WAIT_AT_MOST_SECONDS.
  // No rounding up to the next body pose: conservative at the boundary.
  const limit = wait ? wait.since + ticks(8) : null;
  const through = T + span;
  const covers = floor !== null && floor > through && (limit === null || limit > through);
  return {t,T,stage:w.game.view?.stage,start,done,inbox,wait:wait?.since ?? null,pending,
    action:v.action, until:v.actionUntil, busy:v.busyUntil, queue:v.queue.length,
    left:handFree(v,"L"), right:handFree(v,"R"), free:gestureFree(v,T), cards:v.cards,
    settled:hasHisCards(w,"Vince"), n:mine.length, paths:live.length, end, floor, limit, through, covers,
    others:cardsOf(w.things).filter(c => c.data.path && c.data.seat !== "Vince").length,
    moving:live.filter(c => Number(c.data.pathT0) < t && c.where === "air").length};
}
type Row = ReturnType<typeof sample>;
const first = (rows:Row[], name:string, predicate:(r:Row)=>boolean) => {
  const row = rows.find(predicate);
  if (!row) throw Error("Missing "+name);
  return row;
};

it("bounds Vince's mandatory first card wait without borrowing other cards or future action clocks", async () => {
  await readTheList();
  const seated = await seatMen("rough");
  try {
    const n = startNight({preset:"night.later",mode:"live",seed:1987,byHands:true,autoplay:false});
    const e = n.engine, w = e.world, keys = pokerKeys();
    const inputs: [number,string][] = [];
    n.setSource({name:"keys",at(t,world) {
      const input = stillInputs(t,config);
      if (!inputs.length && world.game.pending?.what === "ante" && world.game.pending.actor === "You") {
        const press = keys.press(world,"a");
        if (press) { input.presses.push(press); inputs.push([t,press]); }
      }
      return input;
    }});
    const rows:Row[] = [], changes:Row[] = [];
    const scheduled:{t:number;id:string;slot?:number;leave?:number;rest?:number}[] = [];
    const landed:{t:number;id:string}[] = [];
    let signature = "", seenLook = false, quiet = 0;
    for (let i=0;i<120*hz && !w.game.over;i++) {
      const t = w.tick;
      e.step(1);
      if (w.shop.spends.length || w.things.list.some(x => x.kind === "dart") ||
          w.game.happenings.some(h => h.kind === "move_refused" || h.kind === "money_spent"))
        throw Error("Unexpected input or inventory at "+t);
      const r = sample(w,t);
      rows.push(r);
      for (const h of w.things.happened) {
        if (h.what === "dealt" && h.seat === "Vince" && !h.draw)
          scheduled.push({t,id:h.id,slot:h.slot,leave:h.leaveTick,rest:h.restTick});
        if (h.what === "landed" && scheduled.some(c => c.id === h.id) && !landed.some(c => c.id === h.id))
          landed.push({t,id:h.id});
      }
      const key = JSON.stringify([r.stage,r.start,r.done,r.inbox,r.wait,r.pending,r.action,
        r.free,r.left,r.right,r.settled,r.paths,r.covers]);
      if (key !== signature) { changes.push(r); signature = key; }
      seenLook ||= r.action === look;
      quiet = seenLook && r.cards === "held" && !r.left && r.right && r.free && !r.inbox &&
        r.wait === null && !r.covers ? quiet+1 : 0;
      if (quiet >= span+stride+1) break;
    }
    console.log("B15584 chronology",JSON.stringify({seed:w.seed,hz,stride,span,minimum,inputs,
      scheduled,landed,changes,end:rows.at(-1),quiet}));
    expect(inputs).toHaveLength(1);
    expect(w.shop.bought).toHaveLength(0);
    expect(n.set.shop.heardByHands().filter(h => h.by === "throw")).toEqual([]);
    const pre = first(rows,"precommit",r=>r.start);
    const commit = first(rows,"commit",r=>r.done);
    const clean = (r:Row)=>r.free && r.right && !r.inbox && r.wait===null && !r.covers;
    const before = rows.filter(r => r.t < commit.t && clean(r)).at(-1)!;
    // Retrospective controls only. A free single state does not promise
    // freedom through the next 24 ticks. These rows never feed sample().
    const windows = rows.filter((r,i)=>i+span<rows.length && rows.slice(i,i+span+1).every(clean));
    const lastClear = windows.filter(r=>r.through<commit.T).at(-1);
    const movingUnreserved = rows.find(r=>r.others>0 && !r.covers && r.t>=commit.t);
    const awaitRow = first(rows,"mandatory wait",r=>r.wait !== null);
    const launch = first(rows,"table paths",r=>r.paths===5);
    const moving = first(rows,"moving table",r=>r.moving>0 && r.others>0 && r.covers);
    const covered = rows.filter(r=>r.covers);
    const last = covered.at(-1)!;
    const late = first(rows,"expiring own path",r=>r.t>last.t && r.paths>0 && r.wait!==null && !r.covers);
    const orderedLook = first(rows,"mandatory look",r=>r.action===look);
    const free = first(rows,"first free after look",r=>r.t>orderedLook.t && r.free);
    const leftOnly = first(rows,"left cards only",r=>r.t>=free.t && r.cards==="held" && !r.left && r.right && r.free);
    const heldSamples = rows.filter(r=>r.T%stride===0 && r.T>=commit.T && r.T<commit.through);
    const quietFrom = rows[rows.length-quiet]!;
    const mismatches = covered.filter(r=>rows.some(q=>q.T>=r.T && q.T<=r.through && q.T%stride===0 && q.free));
    const firstClear = windows.find(r=>r.t>=free.t);
    console.log("B15584 boundaries",JSON.stringify({pre,lastClear,before,commit,awaitRow,launch,moving,
      movingUnreserved,firstClear,
      count:covered.length,last,late,orderedLook,free,leftOnly,quietFrom,
      heldSamples:heldSamples.map(r=>[r.T,r.free]),falseFull:mismatches.map(r=>r.t)}));

    expect(pre.t).toBeLessThan(commit.t);
    expect(pre.covers).toBe(false);
    expect(lastClear).toBeDefined();
    expect(before.t).toBeLessThan(commit.t);
    expect(rows.filter(r=>r.t<commit.t && r.covers)).toEqual([]);
    expect(commit.T).toBe(commit.t+1);
    expect(commit.inbox || commit.wait!==null).toBe(true);
    expect(commit.pending).toBe(false);
    expect(commit.paths).toBe(0);
    expect(covered[0]?.t).toBe(commit.t);
    expect(awaitRow.T).toBe(Math.ceil(commit.T/stride)*stride);
    expect(awaitRow.free).toBe(false);
    expect(launch.t).toBeGreaterThan(commit.t);
    expect(scheduled).toHaveLength(5);
    expect(landed).toHaveLength(5);
    for (const c of scheduled) expect(landed.find(x=>x.id===c.id)?.t).toBe(c.rest);
    const finalRest = Math.max(...landed.map(c=>c.t));
    expect(launch.end).toBe(finalRest);
    expect(moving.end).toBe(finalRest);
    expect(last.through).toBe(finalRest-1);
    expect(late.through).toBe(finalRest);
    expect(late.free).toBe(false); // Expiring evidence is not free-hand evidence.
    expect(covered.length).toBe(last.t-commit.t+1);
    expect(mismatches).toEqual([]);
    expect(heldSamples.length).toBe(span/stride);
    expect(orderedLook.settled).toBe(true);
    expect(orderedLook.T).toBeGreaterThanOrEqual(finalRest+1);
    expect(orderedLook.free).toBe(false);
    expect(free.T).toBeGreaterThan(orderedLook.T);
    expect(leftOnly.covers).toBe(false);
    expect(firstClear).toBeDefined();
    expect(quiet).toBeGreaterThan(span);
    expect(quietFrom.T).toBeGreaterThanOrEqual(leftOnly.T);
    expect(rows.slice(-quiet).every(r=>!r.covers && r.free && r.right && !r.left)).toBe(true);
  } finally { seated.leave(); }
}, 80_000);
