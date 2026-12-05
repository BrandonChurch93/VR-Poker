// The eighteen things of the buy menu as kinds of loose thing (kit/13-SHOP.md, section 5: "buy and grab and play
// around with"). The table's list of kinds (src/scenes/table/kinds.ts) holds a row for each bought thing that is
// not a second copy of one of the table's own, and BOUGHT says which kind, and how many, an order is made as.
// The table makes the things (the lead's ruling B357, Dec 4, 2026); the shop only names them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { BOUGHT, KINDS } from "../src/scenes/table/kinds";

const ITEMS = config.shop.items.map((i) => i.id);
/** The bought things that are a second copy of a thing the table already has: the table's model is the one drawn. */
const SECOND_COPIES: Record<string, string> = { lighter: "lighter", whiskey_bottle: "whiskey_bottle", glass: "glass", beer: "beer_bottle", dice: "die", peanuts: "peanut_bowl", darts: "dart" };
/** The kinds the shop's rows add: one for each other thing, and three small ones a thing gives off. */
const OWN = ["ball", "quarters", "camera", "boombox", "hairspray", "flare", "firecrackers", "bottle_rocket", "extinguisher", "clippers", "tonic"];
const GIVEN_OFF: Record<string, string> = { quarter: "quarters", firecracker: "firecrackers", print: "camera" };
const GRIPS = new Set<string>([...config.hands.coreGrips, ...config.hands.genericGrips]);
const PARTS = new Set((JSON.parse(readFileSync(new URL("../parts/PARTS.json", import.meta.url), "utf8")) as { rows: { id: string }[] }).rows.map((r) => r.id));
const partOf = (item: string): string => `shop.item.${item.replace(/_/g, "-")}`;

describe("the bought things as kinds of loose thing", () => {
  it("every thing of the menu is made as a kind that exists, a whole number of them, and nothing else is", () => {
    expect(ITEMS).toHaveLength(18);
    expect(Object.keys(BOUGHT).sort()).toEqual([...ITEMS].sort());
    for (const item of ITEMS) {
      const row = BOUGHT[item];
      expect(Object.prototype.hasOwnProperty.call(KINDS, row.kind), `${item}: ${row.kind}`).toBe(true);
      expect(Number.isInteger(row.count) && row.count >= 1 && row.count <= 3, `${item}: ${row.count}`).toBe(true);
    }
    expect(BOUGHT.darts.count).toBe(config.shop.dartsPerBuy);
    expect(BOUGHT.dice.count).toBe(2);
    for (const item of ITEMS) if (item !== "darts" && item !== "dice") expect(BOUGHT[item].count, item).toBe(1);
  });

  it("seven are second copies of the table's own kinds; each of the other eleven has a row of its own under its own part", () => {
    expect([...Object.keys(SECOND_COPIES), ...OWN].sort()).toEqual([...ITEMS].sort());
    for (const [item, kind] of Object.entries(SECOND_COPIES)) expect(BOUGHT[item].kind, item).toBe(kind);
    for (const item of OWN) {
      expect(BOUGHT[item].kind, item).toBe(item);
      expect(KINDS[item].part, item).toBe(partOf(item));
    }
    for (const [kind, item] of Object.entries(GIVEN_OFF)) expect(KINDS[kind].part, kind).toBe(partOf(item));
    // An order's name is `bought.<n>` (src/shop/buying.ts): no kind may be taken for one.
    for (const name of Object.keys(KINDS)) expect(name === "bought" || name.startsWith("bought."), name).toBe(false);
  });

  it("each of the shop's rows names a part of the register and a grip the hands have, and is a real thing's size and weight", () => {
    for (const name of [...OWN, ...Object.keys(GIVEN_OFF)]) {
      const kind = KINDS[name];
      expect(PARTS.has(kind.part), `${name}: ${kind.part}`).toBe(true);
      expect(GRIPS.has(kind.grip), `${name}: ${kind.grip}`).toBe(true);
      expect(["disc", "box"], name).toContain(kind.shape);
      for (const side of kind.size) expect(side > 0 && side < 0.5, `${name}: ${kind.size}`).toBe(true);
      if (kind.shape === "disc" && !kind.flat && name !== "quarters") expect(kind.size[0], name).toBe(kind.size[2]);
      expect(kind.mass > 0 && kind.mass <= 4, `${name}: ${kind.mass} kg`).toBe(true);
      expect(kind.bounce >= 0 && kind.bounce < 1, name).toBe(true);
      expect(kind.drag > 0 && kind.drag <= 1, name).toBe(true);
    }
    // Paper and coins lie flat; the tall things can be knocked over.
    for (const name of ["quarter", "print"]) expect(KINDS[name].flat, name).toBe(true);
    for (const name of ["hairspray", "extinguisher", "tonic"]) {
      expect(KINDS[name].tips, name).toBe(true);
      expect(KINDS[name].size[1], name).toBeGreaterThan(Math.max(KINDS[name].size[0], KINDS[name].size[2]));
    }
    // The bottle rocket is 0.28 m long and lands on the felt (the lead's ruling B361, point 3, Dec 4, 2026).
    expect(KINDS.bottle_rocket.shape).toBe("box");
    expect(KINDS.bottle_rocket.size).toEqual([0.28, 0.04, 0.04]);
    // The second copies' parts are the table's own (or the dart's, which the table already holds).
    for (const kind of Object.values(SECOND_COPIES)) expect(PARTS.has(KINDS[kind].part), kind).toBe(true);
  });
});
