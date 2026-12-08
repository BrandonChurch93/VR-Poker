// the scowl as tests/faces.smile-scowl.test.ts samples it (sampleScowl): the man's face at the top temper step, tick 200
import { config } from "/tmp/w/jn/src/core/config";
import { faceAt } from "/tmp/w/jn/src/faces/face";
import { SEAT, worldWith } from "/tmp/w/jn/tests/faces.helpers";
const man = "Donnie" as const; const world = worldWith(1987, man, null); world.men[man].temper = config.shop.tempers.steps;
const f = faceAt({ man, world, tick: 200, seat: SEAT, body: { smile: 0, brow: 0, puff: 0 }, config });
console.log(JSON.stringify(Object.fromEntries(Object.entries(f.shapes).filter(([, v]) => Math.abs(v as number) > 1e-6).map(([k, v]) => [k, +(v as number).toFixed(4)]))));
