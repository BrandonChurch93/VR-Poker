// B3683 (b): the count of rows by tick, made again for the take whose two lines were moved (the rule is proven on the take as made).
import fs from "node:fs";
const f = "/tmp/look/mend/b3654/takes/gag.rocket.g418at470.take.json";
const g = JSON.parse(fs.readFileSync(f, "utf8"));
const o = JSON.parse(fs.readFileSync("/tmp/look/mend/b3654/takes/gag.rocket.take.json", "utf8"));
const mk = (rows, ticks) => {
  const sc = [[0, 4]];
  for (let t = 1; t <= ticks; t++) {
    const n = Math.max(4, rows.filter((r) => r.tick < t).length);
    if (sc[sc.length - 1][1] !== n) sc.push([t, n]);
  }
  return sc;
};
console.log("the rule makes the count of the take as made again:", JSON.stringify(mk(o.sound, o.ticks)) === JSON.stringify(o.soundCount));
g.soundCount = mk(g.sound, g.ticks);
fs.writeFileSync(f, JSON.stringify(g));
console.log("lines:", g.sound.filter((r) => r.kind === "line").map((r) => r.tick + " " + r.id).join(", "));
