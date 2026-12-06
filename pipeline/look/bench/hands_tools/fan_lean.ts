// HOW UPRIGHT THE FAN HELD UP TO LOOK STANDS IN THE SEAT'S PICTURE, RECKONED FOR EVERY CARD (rulings B541, 4: "upright
// within 10 degrees of H5's", and B1286, 6: "Mend the reader so all five cards are read, or say why three cannot be").
//
//   npx tsx pipeline/look/bench/hands_tools/fan_lean.ts [--side left] [--cards 5] [--step 0.33] [--read fan.json] [--json out.json]
//
// WHY THE PICTURE'S OWN READER (fan_measure.py) CANNOT READ EVERY CARD OF A DRAWN FAN: it finds a card's long edge as a
// step of brightness. The long edges of the cards between the first and the last lie on the white face of the card
// behind, and the film tier draws both faces at one brightness (0.60 on both sides of the edge, no step and no line),
// so an edge is found only where a darker thing lies behind it: the first card's (the room behind it), the last
// card's (the same) and any that crosses a court card's picture. H5 is a painted picture with a drawn line round every
// card, so all five of its cards are read.
//
// So the leans of all the cards are reckoned here from what is drawn: the game's own pose of the hand that holds the fan
// up to look (src/hands/poses.ts lookPose), the fan's place in that hand (src/hands/grips.ts), the cards as the table
// places them in a fan (hold_fit.ts cardsAt, held to the table's own fanCardPose by tests/hands.fan-hold.test.ts), and
// the camera of the bench's "fan" view (run_views.ts SEAT_CAM: from the seat's eyes, 2720 x 1530). Each card's two
// long edges are carried through that camera and their lean in the picture is given: degrees from the picture's
// upright, positive leaning to the right, exactly as fan_measure.py gives it. The fan's lean is the mean of the first
// and last cards' leans and its spread the last minus the first, as there.
//
// --read: a fan_measure.py --json file of a picture of that view. Every edge the picture's reader found is set beside
// the reckoned lean of the nearer long edge of the same card, so the reckoning is held to the pixels where they can
// be read.
import { readFileSync, writeFileSync } from "node:fs";
import { config as cfg } from "../../../../src/core/config";
import type { HandSide, Pose, Vec3 } from "../../../../src/core/world";
import { gripFor, heldAs } from "../../../../src/hands/grips";
import { add, cross, dot, norm, qMul, rot, scale, sub } from "../../../../src/hands/math";
import { lookPose } from "../../../../src/hands/poses";
import type { ThingShape } from "../../../../src/hands/port";
import { kindOf } from "../../../../src/scenes/table/index";
import { PLAYER_FAN_STEP, cardsAt } from "./hold_fit";

/** The bench's "fan" view (run_views.ts SEAT_CAM and SEAT_W x SEAT_H). */
export const SEAT_VIEW = { place: [0, cfg.seat.eyeHeightM ?? 1.2, 0.9] as Vec3, aim: [0, 0.86, 0.05] as Vec3, fovDeg: cfg.formats.seatFovDegrees, wide: 2720, high: 1530 };

/** Where a point of the room is in the picture, pixels (x right, y down). */
export const inPicture = (p: Vec3, view = SEAT_VIEW): [number, number] => {
  const ahead = norm(sub(view.aim, view.place)), right = norm(cross(ahead, [0, 1, 0])), up = cross(right, ahead);
  const d = sub(p, view.place), k = view.high / 2 / Math.tan((view.fovDeg * Math.PI) / 360) / dot(d, ahead);
  return [view.wide / 2 + dot(d, right) * k, view.high / 2 - dot(d, up) * k];
};

export interface CardLean { card: number; leftEdgeDeg: number; rightEdgeDeg: number; leanDeg: number }
/** The lean in the picture of every card of a fan of `n` held up to look by `side`, back card first. */
export const fanLeans = (side: HandSide, n: number, step: number): CardLean[] => {
  const shape: ThingShape = { id: "fan", kind: "fan", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.06, halfHeight: 0.002, flat: true, where: "hand", count: n, step };
  const grip = gripFor(side, shape);
  const wrist = lookPose(side, cfg, grip, SEAT_VIEW.place);
  const plate = heldAs(grip, wrist.q).thingInHand;
  const [wideM, , longM] = kindOf("card").size;
  return cardsAt(plate, n, step).map((c, i) => {
    const inRoom: Pose = { p: add(wrist.p, rot(wrist.q, c.p)), q: qMul(wrist.q, c.q) };
    // a card's own z is its lower edge: the top end of a long edge is at -z
    const edge = (x: number) => {
      const top = inPicture(add(inRoom.p, rot(inRoom.q, [x, 0, -longM / 2]))), low = inPicture(add(inRoom.p, rot(inRoom.q, [x, 0, longM / 2])));
      return (Math.atan2(top[0] - low[0], -(top[1] - low[1])) * 180) / Math.PI;
    };
    const a = edge(-wideM / 2), b = edge(wideM / 2);
    // which of the two is to the left in the picture
    const ax = inPicture(add(inRoom.p, rot(inRoom.q, [-wideM / 2, 0, 0])))[0], bx = inPicture(add(inRoom.p, rot(inRoom.q, [wideM / 2, 0, 0])))[0];
    const [l, r] = ax < bx ? [a, b] : [b, a];
    return { card: i + 1, leftEdgeDeg: l, rightEdgeDeg: r, leanDeg: (l + r) / 2 };
  });
};

const main = () => {
  const flag = (name: string, d: string) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1]! : d; };
  const side = flag("side", "left") as HandSide, n = Number(flag("cards", "5")), step = Number(flag("step", String(PLAYER_FAN_STEP)));
  const cards = fanLeans(side, n, step);
  const r2 = (x: number) => Number(x.toFixed(2));
  const first = cards[0]!, last = cards[cards.length - 1]!;
  const out: Record<string, unknown> = {
    side, cards: n, stepRad: step, view: SEAT_VIEW,
    leans: cards.map((c) => ({ card: c.card, leanDeg: r2(c.leanDeg), leftEdgeDeg: r2(c.leftEdgeDeg), rightEdgeDeg: r2(c.rightEdgeDeg) })),
    fanLeanDeg: r2((first.leanDeg + last.leanDeg) / 2), fanSpreadDeg: r2(last.leanDeg - first.leanDeg),
    stepsDeg: cards.slice(1).map((c, i) => r2(c.leanDeg - cards[i]!.leanDeg)),
  };
  const read = flag("read", "");
  if (read) {
    const pic = JSON.parse(readFileSync(read, "utf8")) as { cards: { card: number; found: boolean; leanDeg?: number }[]; fanLeanDeg?: number; fanSpreadDeg?: number };
    const beside = pic.cards.filter((c) => c.found).map((c) => {
      const mine = cards[c.card - 1]!;
      const near = Math.abs(mine.leftEdgeDeg - c.leanDeg!) < Math.abs(mine.rightEdgeDeg - c.leanDeg!) ? mine.leftEdgeDeg : mine.rightEdgeDeg;
      return { card: c.card, readFromThePictureDeg: r2(c.leanDeg!), reckonedEdgeDeg: r2(near), apartDeg: r2(Math.abs(near - c.leanDeg!)) };
    });
    out.heldToThePicture = { file: read, cardsReadFromThePicture: beside.length, of: pic.cards.length, edges: beside, mostApartDeg: Math.max(...beside.map((b) => b.apartDeg)), pictureFanLeanDeg: pic.fanLeanDeg === undefined ? null : r2(pic.fanLeanDeg), pictureFanSpreadDeg: pic.fanSpreadDeg === undefined ? null : r2(pic.fanSpreadDeg) };
  }
  console.log(JSON.stringify(out, null, 1));
  const json = flag("json", "");
  if (json) writeFileSync(json, JSON.stringify(out, null, 1) + "\n");
};
if (process.argv[1] && /fan_lean\.ts$/.test(process.argv[1])) main();
