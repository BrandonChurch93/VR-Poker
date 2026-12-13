// B7522 3: a check of my two texts BY FILE, no start, no browser: each expression is found in lights.ts AS IT LIES
// (not as served) and each replacement is parsed and run once on stand-ins. usage: node b7522_texts_check.mjs <tree>
import fs from "node:fs";
const src = fs.readFileSync(process.argv[2] + "/src/world/lights.ts", "utf8");
for (const R of ["X", "Y"]) {
  const re = new RegExp(process.env["RUN_" + R + "_RE"], "g"), to = process.env["RUN_" + R + "_TO"];
  const found = (src.match(re) || []).length, out = {};
  for (const seat of ["sal", "vince", "donnie"]) {
    const spot = { p: null, t: null, intensity: 0, position: { set: (...a) => (spot.p = a) }, target: { position: { set: (...a) => (spot.t = a) } } };
    const place = (s, spec, x, y, z, ux, uz, scale) => { s.position.set(9, 9, 9); s.target.position.set(8, 8, 8); s.intensity = 1.88 * scale; };
    new Function("placeMenSpot", "men", "menCfg", "restX", "restY", "restZ", "ux", "uz", "seatScale", "seat", to + ";")(place, { [seat]: { fill: spot } }, { fill: 0 }, 0, 0, 0, 1, 0, 1, seat);
    out[seat] = { place: spot.p, aim: spot.t, strength: spot.intensity };
  }
  console.log(R, "found in the file as it lies:", found, JSON.stringify(out));
}
