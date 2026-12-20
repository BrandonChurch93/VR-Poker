// Offline comparison of the unmodified test's own output. No replay.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const read = tag => {
  const text = readFileSync(new URL("./contact" + tag + ".log", import.meta.url), "utf8");
  const records = text.split("CONTACT ").slice(1).map(s => JSON.parse(s.split("\n")[0]));
  assert.equal(records.length, 2);
  return Object.fromEntries(records.map(s => [s.side, {
    ...s, held: JSON.parse(text.split("HELD " + s.side + " ")[1].split("\n")[0]),
  }]));
};
const before = read("red"), first = read("green"), after = read("final");
for (const side of ["left", "right"]) {
  const b = before[side], a = after[side];
  assert.deepEqual(a, first[side]);
  for (const field of ["raw","lamp","paid","paidAt","stop","clicks","toggles","releases","actions"])
    assert.deepEqual(a[field], b[field], field);
  assert.deepEqual(a.clicks, a.toggles);
  assert.equal(a.clicks.length, 2);
  assert.deepEqual(a.paid,[10]);
  assert.equal(a.held.length, 58);
  assert.equal(a.held.length,b.held.length);
  for (let i=0; i<a.held.length; i++) {
    const x=a.held[i], y=b.held[i];
    for (const field of ["tick","raw","handle","pull","shown"]) assert.deepEqual(x[field],y[field]);
    if (x.shown) assert.deepEqual(x.built,y.built);
    assert(x.grip.error < .0005 && x.grip.depth < .0005);
  }
  for (let i=0; i<2; i++) {
    const x=a.strokes[i], y=b.strokes[i];
    for(const field of ["take","toggle","release","held","closed","mm","shown","catchAt","catchDepth"])
      assert.equal(x[field],y[field]);
    assert.equal(x.outside.length,0);
  }
  assert.equal(b.strokes[1].outside.length,14);
  console.log(side,{raw:a.raw,lamp:a.lamp,clicks:a.clicks,releases:a.releases,paidAt:a.paidAt,
    heldRows:a.held.length,oldErrorMm:1000*b.strokes[1].error,newErrorMm:1000*a.strokes[1].error,
    oldJumpMm:1000*b.jump,newJumpMm:1000*a.jump,
    separateCatchMm:1000*a.strokes[1].catchDepth,catchAt:a.strokes[1].catchAt});
}
