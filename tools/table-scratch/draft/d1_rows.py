p='tests/table.freeplace.test.ts'
s=open(p).read()
a='''  FAN_ID, HAND, LAY_CLEAR_M, ROWS, fanRowOutline, SEAT_NAMES, TABLE, cardOfThing, carry, dealHands, deckCards, footprintOf, freePlaceNear, gapBetween, hasKind, hold, kindOf, moneyOf,
  qLying, release, spotOf, system, thingById, yawOf,
'''
b='''  FAN_ID, HAND, LAY_CLEAR_M, ROWS, fanRowOutline, SEAT_NAMES, TABLE, cardOfThing, carry, dealHands, deckCards, footprintOf, freePlaceNear, gapBetween, hasKind, hold, homeOf, kindOf, moneyOf,
  qLying, release, spotOf, system, thingById, yawOf,
'''
assert s.count(a)==1; s=s.replace(a,b)
s=s.rstrip('\n')+'''

/**
 * THE CALL SAYS WHERE RELEASE LAYS THE FIVE LET-GO THINGS (the lead's B1658 (1), Dec 6, 2026): "for the five
 * let-go things the call answers only a place where the let-go lets the thing stay, and a place asked within
 * 1 mm of home is home." The five: the player's glass, his roll, the keys, the house card, the ranking card
 * (letgo.ts). Before, the call read 5 mm clear of what stands and the let-go read 10 mm clear of every thing,
 * the pot's disc and the card places, so a thing laid at the answer went on to another place.
 */
const LET_GO_IDS = (things: ThingsSlice): { name: string; id: string }[] => [
  { name: "the player's glass", id: "glass.You" },
  { name: "the player's roll", id: things.list.find((t) => t.kind === "roll" && t.owner === "You")!.id },
  { name: "the keys", id: things.list.find((t) => t.kind === "keys")!.id },
  { name: "the house card", id: things.list.find((t) => t.kind === "house_card")!.id },
  { name: "the ranking card", id: things.list.find((t) => t.kind === "ranking_card")!.id },
];
/** Every thing on the table but `t`, in no hand. */
const allBut = (things: ThingsSlice, t: Thing): Thing[] => things.list.filter((g) => g !== t && hasKind(g.kind) && g.where === "table" && g.heldBy === null);
/** Laid at the call's answer for `at`: how far the answer is from `at`, how far the thing lies from the answer in the end, and what else moved (mm). */
const laidAtAnswer = (seed: number, name: string, at: Flat) => {
  const n = makeWorld(seed);
  const id = LET_GO_IDS(n.things).find((g) => g.name === name)!.id;
  const t = thingById(n.things, id)!;
  const answer = freePlaceNear(n.things, id, at);
  expect(answer, `${name} asked for (${at[0]}, ${at[1]}), seed ${seed}: an answer`).not.toBeNull();
  const before = placesOf(allBut(n.things, t));
  layAt(n, id, answer!);
  const moved = mostMoved(allBut(n.things, t), before);
  return { answer: answer!, far: Math.hypot(answer![0] - at[0], answer![1] - at[1]) * 1000, off: Math.hypot(t.p[0] - answer![0], t.p[2] - answer![1]) * 1000, moved, where: t.where };
};
const ASKED: { what: string; name: string; at: Flat }[] = [
  { what: "the player's glass over the middle of his row", name: "the player's glass", at: [ROWS.You.at[0], ROWS.You.at[1]] },
  { what: "the keys at (0.44, 0)", name: "the keys", at: [0.44, 0] },
  { what: "the player's roll at (0.44, 0)", name: "the player's roll", at: [0.44, 0] },
];
describe("the call says where release lays the five let-go things (B1658, 1)", () => {
  for (const c of ASKED) {
    it(`${c.what}: laid at the answer it lies there to 1 mm and no other thing moves`, () => {
      const lines: string[] = [];
      for (const seed of [1987, 2, 5, 9]) {
        const r = laidAtAnswer(seed, c.name, c.at);
        lines.push(`seed ${seed}: answer (${r.answer[0].toFixed(4)}, ${r.answer[1].toFixed(4)}), ${r.far.toFixed(2)} mm from the asked place; laid there it lies ${r.off.toFixed(2)} mm from the answer; the other thing that moved the most moved ${r.moved.mm.toFixed(3)} mm`);
        expect(r.where, `seed ${seed}`).toBe("table");
        expect(r.off, `seed ${seed}: it lies at the answer, to 1 mm`).toBeLessThanOrEqual(1);
        expect(r.moved.mm, `seed ${seed}: ${r.moved.id} moved`).toBe(0);
      }
      console.log(`${c.what}:\\n  ` + lines.join("\\n  "));
    });
  }

  for (const name of ["the player's glass", "the player's roll", "the keys", "the house card", "the ranking card"]) {
    it(`${name} asked for 16 places about the felt: laid at each answer it lies there to 1 mm and no other thing moves`, () => {
      let worst = { off: 0, at: "" };
      let most = { mm: 0, at: "", id: "" };
      let farthest = 0;
      let count = 0;
      for (let i = 0; i < 16; i++) {
        // Two rings of eight: 0.25 m and 0.42 m from the middle.
        const a = (2 * Math.PI * (i >> 1)) / 8 + (i & 1) * 0.3;
        const d = i & 1 ? 0.42 : 0.25;
        const at: Flat = [d * Math.cos(a), d * Math.sin(a)];
        const r = laidAtAnswer(1987, name, at);
        const label = `(${at[0].toFixed(3)}, ${at[1].toFixed(3)})`;
        count++;
        farthest = Math.max(farthest, r.far);
        if (r.off > worst.off) worst = { off: r.off, at: label };
        if (r.moved.mm > most.mm) most = { mm: r.moved.mm, at: label, id: r.moved.id };
        expect(r.where, label).toBe("table");
      }
      console.log(`${name}, ${count} asked places: the answer lies ${farthest.toFixed(2)} mm from the asked place at the most; laid at the answer it lies ${worst.off.toFixed(2)} mm from it at the most${worst.at ? " (asked " + worst.at + ")" : ""}; another thing moved ${most.mm.toFixed(3)} mm at the most${most.id ? " (" + most.id + ", asked " + most.at + ")" : ""}`);
      expect(worst.off, `it lies at the answer, to 1 mm (asked ${worst.at})`).toBeLessThanOrEqual(1);
      expect(most.mm, `${most.id} moved (asked ${most.at})`).toBe(0);
    });
  }

  it("a place asked within 1 mm of home is home: each of the five asked 0.66 mm from its own place is answered its own place, 0 mm off; asked 1.5 mm off it is not", () => {
    const lines: string[] = [];
    for (const seed of [1987, 5]) {
      const n = makeWorld(seed);
      for (const g of LET_GO_IDS(n.things)) {
        const t = thingById(n.things, g.id)!;
        const home = homeOf(n.things, t)!;
        expect(Math.hypot(t.p[0] - home.at[0], t.p[2] - home.at[1]) * 1000, `${g.name} lies at its home`).toBeLessThan(0.1);
        const at: Flat = [home.at[0] + 0.00066 * Math.cos(1), home.at[1] + 0.00066 * Math.sin(1)];
        const answer = freePlaceNear(n.things, g.id, at)!;
        const off = Math.hypot(answer[0] - home.at[0], answer[1] - home.at[1]) * 1000;
        lines.push(`seed ${seed}, ${g.name}: asked 0.66 mm from its place, answered ${off.toFixed(2)} mm from its place`);
        expect(off, `${g.name}, seed ${seed}`).toBe(0);
        if (g.name !== "the ranking card") {
          const beside: Flat = [home.at[0] + 0.0015 * Math.cos(1), home.at[1] + 0.0015 * Math.sin(1)];
          const other = freePlaceNear(n.things, g.id, beside)!;
          expect(Math.hypot(other[0] - home.at[0], other[1] - home.at[1]) * 1000, `${g.name} asked 1.5 mm off, seed ${seed}`).toBeGreaterThan(0);
        }
      }
    }
    console.log("asked within 1 mm of home:\\n  " + lines.join("\\n  "));
  });
});
'''
open(p,'w').write(s)
