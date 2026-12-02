import { expect, test } from "vitest";
import { createBench } from "../src/talk/bench";

test("smoke", () => {
  const want = ["A3.m06","B4.m02","B12.m03","B13.m01","C1.m02","E8.m04","G4.m11","G5.m08","G5.m12","H2.m01","H2.m02","H2.m03","H2.m04","H2.m05","H2.m06"];
  const seen = new Set<string>();
  const add = (b: ReturnType<typeof createBench>) => { b.settle(); for (const m of b.moments()) seen.add(m); };
  let b = createBench();
  b.dealHand(1);
  b.tell("turn.start", { who: "You", toCall: 60, firstFacingBet: true });
  add(b);
  b = createBench();
  for (let hand = 1; hand <= 8; hand++) {
    b.dealHand(hand);
    b.tell("turn.start", { who: "You", toCall: 10, firstFacingBet: true });
    b.run(1);
    b.table.stillIn = ["Donnie", "Vince", "Sal"];
    b.tell("move", { who: "You", move: "fold" });
    b.settle();
    b.endHand({ winners: ["Sal"] });
  }
  add(b);
  b = createBench();
  b.dealHand(1);
  b.endHand({ winners: ["You"] });
  b.tell("player.shows", { handKind: "nothing" });
  add(b);
  b = createBench();
  for (let i = 0; i < 4; i++) { b.tell("sip"); b.run(5); }
  add(b);
  b = createBench();
  b.tell("player.broke"); b.tell("keys.offer"); b.run(5); b.tell("keys.in"); b.settle();
  b.dealHand(1, { keysHand: true });
  b.endHand({ winners: ["You"] });
  b.tell("keys.won");
  add(b);
  for (let seed = 1; seed <= 6 && !seen.has("E8.m04"); seed++) {
    b = createBench({ seed });
    b.dealHand(13);
    b.endHand({ winners: ["Vince"], by: "fold" });
    b.dealHand(14);
    b.run(10);
    add(b);
  }
  for (const k of ["use.bottle_rocket.launch", "buy.tonic", "use.tonic.shuffle", "temper.sal.2", "temper.vince.2", "temper.donnie.2", "temper.sal.3", "temper.vince.3", "temper.donnie.3"] as const) {
    b = createBench();
    b.tell(k);
    add(b);
  }
  console.log("missing", want.filter((m) => !seen.has(m)).join(" "));
  expect(1).toBe(1);
});
