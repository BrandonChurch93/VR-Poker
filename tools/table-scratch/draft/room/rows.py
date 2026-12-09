import sys
root = sys.argv[1]
p = f'{root}/tests/table.freeplace.test.ts'
s = open(p).read()
a = '''  qLying, release, spotOf, system, thingById, yawOf,
} from "../src/scenes/table";'''
assert s.count(a) == 1
s = s.replace(a, '''  qLying, release, restOfLetGo, spotOf, system, thingById, yawOf,
} from "../src/scenes/table";''')
s += r'''
/**
 * A PLACE WITH ROOM ABOUT IT, FOR A THING THAT WILL BE SENT (the lead's B1711 (1) and (2), Dec 6, 2026): "A thing
 * that will be SENT is given a place with room about it; a place under 6 mm long on the stroke's line is no
 * place to send to." "Row first in your own tests: a place answered with a margin m is one where the thing
 * stays at the place and at 8 points on the circle of radius m about it, by restOf, on seeds 2 and 1987, for
 * the keys beside Donnie's piles and for one more thing of your choice."
 * The other thing is the player's roll asked for a place at the bottle: on the player's side of his line, where
 * the let-go's own 10 mm count, as the keys beside Donnie's piles lie past it.
 * "Stays": let go there with no speed 1 mm over the felt, played ahead by the table's own call (ahead.ts,
 * restOfLetGo), it is at rest on the table within 1 mm of where it was let go.
 */
describe("a place with room about it for a thing that will be sent (B1711, 2)", () => {
  const ROOM_M = 0.01;
  const SENT: { what: string; id: string; at: Flat }[] = [
    { what: "the keys beside Donnie's piles", id: "keys", at: [0.44, 0] },
    { what: "the player's roll at the bottle", id: "roll.You.0", at: [0.3, 0.2] },
  ];
  /** How far from each of the place and the 8 points on the circle of `m` about it the thing lies at rest, let go there with no speed, in mm; -1 where it is not at rest on the table. */
  const offAbout = (n: ReturnType<typeof makeWorld>, id: string, at: Flat, m: number): number[] => {
    const t = thingById(n.things, id)!;
    const y = TABLE.feltY + kindOf(t.kind).size[1] / 2 + 0.001;
    const points: Flat[] = [at, ...[0, 1, 2, 3, 4, 5, 6, 7].map((k): Flat => [at[0] + m * Math.cos((k * Math.PI) / 4), at[1] + m * Math.sin((k * Math.PI) / 4)])];
    return points.map((p) => {
      const r = restOfLetGo(n.things, id, [p[0], y, p[1]], [0, 0, 0])!;
      return r.atRest && r.where === "table" ? Math.hypot(r.at[0] - p[0], r.at[2] - p[1]) * 1000 : -1;
    });
  };
  for (const c of SENT) {
    for (const seed of [2, 1987]) {
      it(`${c.what}, seed ${seed}: asked for (${c.at[0]}, ${c.at[1]}) with a margin of 10 mm it is answered a place where it stays, and stays at 8 points on the circle of 10 mm about it`, () => {
        const n = makeWorld(seed, true);
        takeUp(n, c.id, [0.1, 0.25]);
        const before = placesOf(n.things.list);
        const bare = freePlaceNear(n.things, c.id, c.at)!;
        const answer = freePlaceNear(n.things, c.id, c.at, ROOM_M)!;
        expect(bare, "an answer with no margin").not.toBeNull();
        expect(answer, "an answer with the margin").not.toBeNull();
        const offBare = offAbout(n, c.id, bare, ROOM_M);
        const off = offAbout(n, c.id, answer, ROOM_M);
        const far = (p: Flat): number => Math.hypot(p[0] - c.at[0], p[1] - c.at[1]) * 1000;
        const went = (o: number[]): number => o.filter((mm) => mm < 0 || mm > 1).length;
        console.log(
          `${c.what}, seed ${seed}, asked (${c.at[0]}, ${c.at[1]}), MEASURED:\n` +
            `  with no margin: answer (${bare[0].toFixed(4)}, ${bare[1].toFixed(4)}), ${far(bare).toFixed(2)} mm from the asked place; let go at it and at 8 points 10 mm about it, it lies ${offBare.map((mm) => mm.toFixed(1)).join(", ")} mm from where it was let go (${went(offBare)} of 9 do not stay)\n` +
            `  with 10 mm: answer (${answer[0].toFixed(4)}, ${answer[1].toFixed(4)}), ${far(answer).toFixed(2)} mm from the asked place; it lies ${off.map((mm) => mm.toFixed(3)).join(", ")} mm from where it was let go (${went(off)} of 9 do not stay)`,
        );
        expect(Math.min(...off), "at rest on the table at each of the 9").toBeGreaterThanOrEqual(0);
        expect(Math.max(...off), "it stays at the answer and at the 8 points about it, to 1 mm").toBeLessThanOrEqual(1);
        expect(far(answer), "the answer with room is no nearer the asked place than the answer without").toBeGreaterThanOrEqual(far(bare) - 1e-6);
        expect(freePlaceNear(n.things, c.id, answer, ROOM_M), "asked again for the answer with the same margin, the answer is itself").toEqual(answer);
        expect(mostMoved(n.things.list, before).mm, "asking moves nothing").toBe(0);
      });
    }
  }
});
'''
open(p, 'w').write(s)
print('rows added')
