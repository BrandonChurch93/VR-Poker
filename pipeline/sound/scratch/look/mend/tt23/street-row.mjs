import fs from "node:fs";
const f = "tests/livesound.played.test.ts";
let t = fs.readFileSync(f, "utf8");
const once = (a, b) => { if (t.split(a).length !== 2) throw new Error("not once: " + a.slice(0, 60)); t = t.replace(a, () => b); };
once(`it("B234, the file: all 69 entries are RULED, 68 by B234 and peanut.head by B267 (the manager's call M60), the three of the street are the room's in Phase 4, and the counts in PLAYED.md are the tool's", () => {`,
     `it("B234, the file: all 66 entries are RULED, 65 by B234 and peanut.head by B267 (the manager's call M60), the three of the street have no entry because the room's street plays them (B2291 (2), B2309 (2)), and the counts in PLAYED.md are the tool's", () => {`);
once(`    expect(plan.entries.length).toBe(69);`,
     `    // The lead's rulings B2291 (2) and B2309 (2), Dec 7, 2026: the room's street (src/scenes/room/street.ts) plays street.car_pass,\n    // street.horn_far and street.siren_pass, so the three entries B234 gave to the room are out of the plan: 69 less 3.\n    expect(plan.entries.length).toBe(66);`);
once(`      expect(at(id)).toMatchObject({ unit: "room", phase: 4, holds: "walls", says: "the street beyond the wall" });
      expect(holdsWhere("walls", "room", plan)).toMatchObject({ from: "kit" });
      expect(tableRows.find((r) => r[0] === id)![3]).toBe("room, Phase 4 (RULED B234)");`,
     `      expect(at(id), id).toBeUndefined();
      const row = tableRows.find((r) => r[0] === id)!;
      expect(row[3], id).toBe("plays today");
      expect(row[2], id).toMatch(/^src\\/scenes\\/room\\/street\\.ts:\\d+ \\(\`addSound\`\\)/);`);
once(`    // The lead's own words stand in the ten entries he gave words for, and in each one's cell.`,
     `    // The lead's own words stand in the seven entries that are left of the ten he gave words for, and in each one's cell.`);
once(`"peanut.crunch", "peanut.head", "street.car_pass", "street.horn_far", "street.siren_pass"]);`, `"peanut.crunch", "peanut.head"]);`);
once(`    expect(c).toMatchObject({ entries: 69, ruled: 69, proposed: 0, unknown: 0 });`, `    expect(c).toMatchObject({ entries: 66, ruled: 66, proposed: 0, unknown: 0 });`);
once(`+ n, 0)).toBe(69);`, `+ n, 0)).toBe(66);`);
once("Rows played today: ${t.played.length}. Rows planned: 69.`", "Rows played today: ${t.played.length}. Rows planned: 66.`");
fs.writeFileSync(f, t);
