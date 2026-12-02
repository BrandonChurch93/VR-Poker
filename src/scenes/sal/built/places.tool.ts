// `npx tsx src/scenes/sal/built/places.tool.ts`: two measures on the built Sal, read from the files under
// out/work/ (or FACES_BODY_DIR, FACES_HEAD_DIR), printed and nothing written.
//   1. Where the point between his eyes, the cigar's place in his mouth, the cigar's tip and the head's
//      mount are in the room at the home pose with a still face.
//   2. Which performances have a hand low over the table: a step where the hold point of a hand
//      (sal_hold_L, sal_hold_R) is less than NEAR_M above the felt and inside the table's rim on the plan.
//      A measure of height, not a reading of what the hand does. The shoulders' turn (face.shoulders.yaw)
//      is laid on the chest on top of every performance, so on these steps a turn moves the hand off its place.
import * as THREE from "three";
import { config } from "../../../core/config";
import { emptyWorld } from "../../../core/world";
import { faceAt } from "../../../faces/face";
import { seatSal } from "./man";
import { cigarTipNow, cigarTipOf } from "./measure";
import { joinFromDisk } from "./testing";

const NEAR_M = 0.06;

const main = async (): Promise<void> => {
  const man = await joinFromDisk("film");
  seatSal(man, config);
  const world = emptyWorld(config, 1);
  const still = structuredClone(faceAt({ man: "Sal", world, tick: 0, config }));
  still.head = { yaw: 0, pitch: 0, roll: 0 };
  still.shoulders = { yaw: 0 };
  still.breath = { ...still.breath, chest: 0 };
  const at = (o: THREE.Object3D): THREE.Vector3 => o.getWorldPosition(new THREE.Vector3());
  const fix = (v: THREE.Vector3 | readonly number[]): string => (Array.isArray(v) ? v : (v as THREE.Vector3).toArray()).map((n) => n.toFixed(4)).join(", ");
  man.drawAt(world, 0, { face: still });
  const eyes = at(man.head.eyes.left!).add(at(man.head.eyes.right!)).multiplyScalar(0.5);
  const tip = cigarTipOf(man.head);
  console.log("1. AT THE HOME POSE (step 0 of sal.action.idle-at-the-table.1), a still face, seated in the room, metres (x, y, z):");
  console.log(`   the point between his eyes: ${fix(eyes)}`);
  if (man.head.own) console.log(`   the cigar's place in his mouth (its node's own point): ${fix(at(man.head.own.node))}`);
  if (tip) console.log(`   the cigar's tip: ${fix(cigarTipNow(man.head, tip))}`);
  console.log(`   the head's mount: ${fix(at(man.body.mount))}`);
  console.log(`   the hold point of his left hand: ${fix(at(man.body.holds.L))}; of his right: ${fix(at(man.body.holds.R))}`);

  const felt = config.seat.tableHeightM;
  const rim = config.seat.tableDiameterM / 2;
  console.log(`2. A HAND LOW OVER THE TABLE: a hold point less than ${NEAR_M} m above the felt (y ${felt}) and within ${rim} m of the table's middle on the plan.`);
  let some = 0;
  const names = [...man.names];
  for (const name of names) {
    const steps = man.clips.get(name)!.steps;
    const low = { L: 0, R: 0 };
    for (let step = 0; step < steps; step++) {
      man.drawAt(world, 0, { play: { name, step }, face: still });
      for (const side of ["L", "R"] as const) {
        const p = at(man.body.holds[side]);
        if (p.y < felt + NEAR_M && Math.hypot(p.x, p.z) < rim) low[side] += 1;
      }
    }
    if (low.L + low.R === 0) continue;
    some += 1;
    console.log(`   ${name}: left ${low.L} of ${steps} steps, right ${low.R} of ${steps}`);
  }
  console.log(`   ${some} of ${names.length} performances have such a step; ${names.length - some} have none.`);
};

void main();
