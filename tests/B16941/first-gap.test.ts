import {beforeAll, expect, it} from "vitest";
import {readTheList} from "../../src/sound/testing/listread";
import {LOCKOUT_TICKS, PLATE_TICKS} from "../shop.nomoney-nights";
import {gap} from "./gap";

beforeAll(async () => { expect((await readTheList()).said).toContain("THE LIST READ"); });

// Matched hairspray pair, the last $10, and a refusal with $40 remaining.
// No autoplayed night, scripted speech, price override or wallet writes.
for (const [target,prime,price] of [
  ["hairspray",true,20],["hairspray",false,20],["lighter",true,10],["boombox",false,50],
] as const) {
  it(`B16941 live ${target} ${prime?"inside":"outside"} G1.02 lockout, first gap after the wager`,()=>{
    const r=gap(target,prime);
    console.log("GAP",JSON.stringify(r));
    const expected=target==="boombox"
      ? [["camera",40],["camera",40],["tonic",30],["clippers",30]]
      : [["camera",40],["camera",40],["boombox",50],["extinguisher",40],...(target==="lighter"?[["ball",10]]:[])];
    expect(r.receipt).toEqual(expected);
    expect(r.debits).toEqual(expected);
    expect(r.beforeAnte).toBe(price+10);
    expect(r.antes).toEqual([[r.antePress+1,10]]);
    expect([r.start,r.price,r.orderTick]).toEqual([price,price,r.pressed]);
    expect(r.reserved).toEqual([price,0,r.pot,0]);
    expect(r.bets).toEqual([[r.pressed+2,10]]);
    expect(r.pressed+2).toBeLessThan(r.end);
    expect(r.wager).toEqual([price-10,r.pot+10,"queued",true]);
    expect(r.occupied).toEqual(expect.arrayContaining(["E2.m02","B1.m02"]));
    expect(r.preAges).toEqual([0]);
    expect(r.age).toBe(1);
    expect(r.left).toBe(r.pressed+r.behind+1);
    expect(r.queued).toBe(r.behind);
    expect(r.priorWords).toEqual(["ORDERED"]);
    expect([r.atExit[0],r.atExit[1],r.atExit[3]]).toEqual([price-10,price-10,false]);
    expect(r.dropped).toEqual([[target,r.left,true,true]]);
    expect([r.full,r.refunds]).toEqual([0,0]);
    expect(r.shorts).toEqual(prime?[r.tap,r.left]:[r.left]);
    // The queued short is stamped as the shop advances to T, dispatched
    // on simulation step T-1, then read by the game on step T.
    expect(r.dispatch).toEqual([...(prime?[[r.tap,r.tap,r.tap!+1]]:[]),[r.left,r.left-1,r.left]]);
    expect(r.events).toEqual([...(prime?[{event:r.tap!+1,seen:r.tap!+2}]:[]),{event:r.left,seen:r.left+1}]);
    expect(PLATE_TICKS).toBe(180);
    expect(r.tail).toEqual([[0,"NO MONEY"],[180,"BUY"]]);
    expect(r.apart).toBe(0);
    expect(r.finish).toBe(r.left+1200);
    expect(LOCKOUT_TICKS).toBe(9000);
    expect(r.lines).toHaveLength(1);
    const line=r.lines[0];
    expect(line.id).toBe("G1.02");
    expect(line.seen).toBe(line.began+1);
    if (prime) {
      expect(line.raised).toBe(r.tap);
      expect(line.began).toBeLessThan(r.antePress);
      expect(r.left-line.began).toBeLessThan(LOCKOUT_TICKS);
      expect(r.coming).toBe(0);
    } else {
      expect(line.raised).toBe(r.left-1);
      expect(line.began).toBeGreaterThanOrEqual(r.left);
      expect(line.began).toBeLessThan(r.finish);
    }
  },60_000);
}
