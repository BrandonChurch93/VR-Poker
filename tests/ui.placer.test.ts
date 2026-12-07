// The caption placer (kit/05-ARCHITECTURE.md, Tests, "The page"; kit/11-TALK.md, section 6): over a
// few thousand seeded cases a caption is never over a man's face or the player's cards, never outside
// the view, and its letters are never smaller than captions.textHeightDegrees. The view is
// THE VIEW THAT IS DRAWN (Decision B29: 70 degrees upright, 102.4 wide at 16:9). The checks here do not
// use the placer's own arithmetic: the view is a three.js camera and "over" is a ray from the eyes.
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { Quat, Vec3 } from "../src/core/world";
import { LINES } from "../src/talk/data";
import { captionParts } from "../src/talk/captions";
import { captionSize } from "../src/ui/cards";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { capDegreesAtMiddle, eyesView, placeCaption, seatView, stillGood, stillInView, type Box, type PlacerInput, type Placement } from "../src/ui/placer";
import { ui } from "../src/ui/tuning";

const CASES = 4000;
const spokenLines = LINES.filter((row) => row.kind === "line");

/** One seeded case: a head somewhere at the seat, turned somewhere; the three faces; the cards or none; a caption of the script. */
const makeCase = (seed: number): PlacerInput => {
  const r = createRandom(seed).stream("test.placer");
  const out = config.seat.tableDiameterM / 2;
  const eye: Vec3 = [r.range(-0.2, 0.2), config.seat.eyeHeightM + r.range(-0.15, 0.15), out + r.range(0.1, 0.5)];
  const yaw = THREE.MathUtils.degToRad(r.range(-80, 80));
  const pitch = THREE.MathUtils.degToRad(r.range(-35, 25));
  const roll = THREE.MathUtils.degToRad(r.range(-12, 12));
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, roll, "YXZ"));
  const head = (x: number, z: number): Box => {
    const half = r.range(0.09, 0.14);
    const mid: Vec3 = [x + r.range(-0.12, 0.12), config.seat.tableHeightM + r.range(0.3, 0.6), z + r.range(-0.12, 0.12)];
    return { min: [mid[0] - half, mid[1] - half, mid[2] - half], max: [mid[0] + half, mid[1] + half, mid[2] + half] };
  };
  const away = out + 0.3;
  const faces = [head(0, -away), head(-away, 0), head(away, 0)];
  const cards: Box | null = r.chance(0.7)
    ? (() => {
        const mid: Vec3 = [eye[0] + r.range(-0.2, 0.2), config.seat.tableHeightM + r.range(0, 0.3), eye[2] - r.range(0.25, 0.5)];
        const half: Vec3 = [r.range(0.06, 0.14), r.range(0.03, 0.07), r.range(0.02, 0.07)];
        return { min: [mid[0] - half[0], mid[1] - half[1], mid[2] - half[2]], max: [mid[0] + half[0], mid[1] + half[1], mid[2] + half[2]] };
      })()
    : null;
  const line = r.pick(spokenLines);
  const part = r.pick(captionParts(line.id, 0, 600));
  const rows = part.rows.map(([from, to]) => line.spoken.slice(from, to));
  return { view: seatView(eye, [q.x, q.y, q.z, q.w] as Quat), speaker: r.pick(faces), faces, cards, ...captionSize(rows) };
};

const cameraOf = (input: PlacerInput): THREE.PerspectiveCamera => {
  const { view } = input;
  const camera = new THREE.PerspectiveCamera(view.fovYDegrees, Math.tan(THREE.MathUtils.degToRad(view.fovXDegrees) / 2) / Math.tan(THREE.MathUtils.degToRad(view.fovYDegrees) / 2), 0.01, 100);
  camera.position.set(...view.eye);
  camera.quaternion.set(...view.q);
  camera.updateMatrixWorld(true);
  camera.updateProjectionMatrix();
  return camera;
};
/** Points over the whole card, edge to edge, in room space. */
const pointsOf = (placed: Pick<Placement, "p" | "q" | "widthM" | "heightM">, across = 33, down = 13): THREE.Vector3[] => {
  const q = new THREE.Quaternion(...placed.q);
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(q);
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
  const out: THREE.Vector3[] = [];
  for (let i = 0; i < across; i++) for (let j = 0; j < down; j++) {
    const u = (i / (across - 1) - 0.5) * placed.widthM;
    const v = (j / (down - 1) - 0.5) * placed.heightM;
    out.push(new THREE.Vector3(...placed.p).addScaledVector(right, u).addScaledVector(up, v));
  }
  return out;
};
/** What is wrong with a placement, found without the placer's own arithmetic; "" when nothing is. */
const fault = (input: PlacerInput, placed: Placement): string => {
  const camera = cameraOf(input);
  const eye = new THREE.Vector3(...input.view.eye);
  const points = pointsOf(placed);
  for (const point of points) {
    const ndc = point.clone().project(camera);
    const ahead = point.clone().applyMatrix4(camera.matrixWorldInverse).z < 0;
    if (!ahead || Math.abs(ndc.x) > 1 || Math.abs(ndc.y) > 1) return "outside the view";
  }
  const boxes: [string, Box][] = [...input.faces.map((face): [string, Box] => ["over a face", face]), ...(input.cards ? [["over the cards", input.cards] as [string, Box]] : [])];
  for (const [what, box] of boxes) {
    const b = new THREE.Box3(new THREE.Vector3(...box.min), new THREE.Vector3(...box.max));
    // From the eyes through each point of the card: does the line of sight meet the box, before or behind the card?
    for (const point of points) if (new THREE.Ray(eye, point.clone().sub(eye).normalize()).intersectsBox(b)) return what;
    // And the other way: a corner of the box seen through the card.
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 0, 1).applyQuaternion(new THREE.Quaternion(...placed.q)), new THREE.Vector3(...placed.p));
    const inverse = new THREE.Quaternion(...placed.q).invert();
    for (const x of [box.min[0], box.max[0]]) for (const y of [box.min[1], box.max[1]]) for (const z of [box.min[2], box.max[2]]) {
      const hit = new THREE.Ray(eye, new THREE.Vector3(x, y, z).sub(eye).normalize()).intersectPlane(plane, new THREE.Vector3());
      if (!hit) continue;
      const local = hit.sub(new THREE.Vector3(...placed.p)).applyQuaternion(inverse);
      if (Math.abs(local.x) <= placed.widthM / 2 && Math.abs(local.y) <= placed.heightM / 2) return what;
    }
  }
  return "";
};
/**
 * The height, in degrees as the eyes see it, of the capital letter that looks smallest on the card:
 * the one in a far corner. Measured from the card's place, turn and size alone.
 */
const capDegreesSeen = (input: PlacerInput, placed: Placement): number => {
  const capM = placed.heightM / input.heightCaps;
  const q = new THREE.Quaternion(...placed.q);
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(q);
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
  const eye = new THREE.Vector3(...input.view.eye);
  let smallest = Infinity;
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const corner = new THREE.Vector3(...placed.p).addScaledVector(right, (sx * placed.widthM) / 2).addScaledVector(up, (sy * placed.heightM) / 2);
    const inward = corner.clone().addScaledVector(up, -sy * capM);
    smallest = Math.min(smallest, THREE.MathUtils.radToDeg(corner.sub(eye).angleTo(inward.sub(eye))));
  }
  return smallest;
};
/** And the capital in the middle of the card. */
const capDegreesMiddle = (input: PlacerInput, placed: Placement): number => {
  const capM = placed.heightM / input.heightCaps;
  const d = new THREE.Vector3(...placed.p).distanceTo(new THREE.Vector3(...input.view.eye));
  return THREE.MathUtils.radToDeg(2 * Math.atan(capM / 2 / d));
};

describe("the caption placer", () => {
  it(`over ${CASES} seeded cases: always a place, inside the view, never over a face or the cards unless forced, letters at least captions.textHeightDegrees high`, () => {
    const faults: string[] = [];
    let forced = 0;
    let atEdge = 0;
    let smallest = Infinity;
    let tallest = 0;
    for (let seed = 1; seed <= CASES; seed++) {
      const input = makeCase(seed);
      const placed = placeCaption(input);
      if (!placed) {
        faults.push(`seed ${seed}: no place`);
        continue;
      }
      if (placed.atEdge) atEdge++;
      if (placed.forced) {
        // No free place: the one that covers least, still wholly in the view.
        forced++;
        if (!stillInView(input.view, placed)) faults.push(`seed ${seed}: a forced place outside the view`);
      } else {
        const wrong = fault(input, placed);
        if (wrong) faults.push(`seed ${seed}: ${wrong}`);
        if (!stillGood(input, placed)) faults.push(`seed ${seed}: the placer does not call its own place good`);
      }
      const degrees = capDegreesSeen(input, placed);
      const middle = capDegreesMiddle(input, placed);
      smallest = Math.min(smallest, degrees);
      tallest = Math.max(tallest, middle);
      if (degrees < config.captions.textHeightDegrees - 1e-6) faults.push(`seed ${seed}: letters ${degrees.toFixed(3)} degrees high`);
      if (Math.abs(placed.capDegrees - degrees) > 1e-6) faults.push(`seed ${seed}: says ${placed.capDegrees} degrees, is ${degrees}`);
      if (Math.abs(capDegreesAtMiddle(placed.distanceM, placed.capM) - middle) > 1e-6) faults.push(`seed ${seed}: the middle is ${middle} degrees, the placer says another`);
    }
    console.log(`caption placer: ${CASES} cases, ${forced} forced for want of a free place (${((100 * forced) / CASES).toFixed(2)} percent), ${atEdge} at the edge of view, smallest letters ${smallest.toFixed(4)} degrees (a capital in a far corner of the card), tallest ${tallest.toFixed(4)} degrees (in the middle)`);
    expect(faults).toEqual([]);
    expect(smallest).toBeGreaterThanOrEqual(config.captions.textHeightDegrees - 1e-6);
    // B690 (2)(e): Image-plane-aligned cards keep circular face pictures 1:1 round everywhere in the frame;
    // at the far edge of a 102°×70° view, foreshortening requires up to ~1.35× center size so the far corner
    // still clears textHeightDegrees.
    expect(tallest).toBeLessThan(config.captions.textHeightDegrees * 1.4);
    // No free place is rare.
    expect(forced / CASES).toBeLessThan(0.05);
    expect(atEdge).toBeGreaterThan(0);
  }, 120000);

  it("the checks of this test do find a bad place: a card laid over a face, over the cards, or out of the view", () => {
    let overFace = 0;
    let overCards = 0;
    let outside = 0;
    let tried = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const input = makeCase(seed);
      const placed = placeCaption(input);
      if (!placed) continue;
      tried++;
      const eye = new THREE.Vector3(...input.view.eye);
      const toward = (box: Box): Placement => {
        const mid = new THREE.Vector3(...box.min).add(new THREE.Vector3(...box.max)).multiplyScalar(0.5);
        const p = eye.clone().add(mid.sub(eye).normalize().multiplyScalar(placed.distanceM));
        return { ...placed, p: [p.x, p.y, p.z] };
      };
      // Laid in the line of sight of a face in view: found, as over a face or as outside the view.
      if (/face|outside/.test(fault(input, toward(input.faces[0])))) overFace++;
      if (input.cards && fault(input, toward(input.cards)) !== "") overCards++;
      else if (!input.cards) overCards++;
      // Hung behind the eyes.
      const behind = eye.clone().multiplyScalar(2).sub(new THREE.Vector3(...placed.p));
      if (fault(input, { ...placed, p: [behind.x, behind.y, behind.z] }) === "outside the view") outside++;
    }
    expect(tried).toBeGreaterThan(250);
    expect(overFace).toBe(tried);
    expect(overCards).toBe(tried);
    expect(outside).toBe(tried);
  });

  it("gives the same place for the same case, whatever was asked before", () => {
    const a = placeCaption(makeCase(7));
    placeCaption(makeCase(8));
    expect(placeCaption(makeCase(7))).toEqual(a);
  });

  it("hangs the caption just under the speaker's face when he is in view and the place is free", () => {
    const eye: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
    const box = (mid: Vec3): Box => ({ min: [mid[0] - 0.11, mid[1] - 0.11, mid[2] - 0.11], max: [mid[0] + 0.11, mid[1] + 0.11, mid[2] + 0.11] });
    const sal = box([0, 1.25, -0.9]);
    const faces = [sal, box([-0.9, 1.2, 0]), box([0.9, 1.2, 0])];
    const input: PlacerInput = { view: seatView(eye, [0, 0, 0, 1]), speaker: sal, faces, cards: null, ...captionSize(["Ante up."]) };
    const placed = placeCaption(input)!;
    expect(placed.atEdge).toBe(false);
    expect(fault(input, placed)).toBe("");
    // Under his face, in line with it, and nearer than he is.
    expect(placed.p[1]).toBeLessThan(sal.min[1]);
    expect(Math.abs(placed.p[0])).toBeLessThan(0.02);
    expect(placed.distanceM).toBeLessThan(new THREE.Vector3(...eye).distanceTo(new THREE.Vector3(0, 1.25, -0.9)));
    expect(placed.distanceM).toBeGreaterThanOrEqual(ui.caption.nearM);
    // The card sits parallel to the camera image plane (B690 (2)(e)) so circular portraits project 1:1 round.
    const facing = new THREE.Vector3(0, 0, 1).applyQuaternion(new THREE.Quaternion(...placed.q));
    expect(facing.dot(new THREE.Vector3(0, 0, 1))).toBeGreaterThan(0.999);
    // Project a unit circle on the placed plate onto the 16:9 viewport and verify width === height (within 1%).
    const cam = cameraOf(input);
    const center = new THREE.Vector3(...placed.p);
    const q = new THREE.Quaternion(...placed.q);
    const rM = placed.heightM * 0.35;
    const pRight = center.clone().add(new THREE.Vector3(rM, 0, 0).applyQuaternion(q)).project(cam);
    const pLeft = center.clone().add(new THREE.Vector3(-rM, 0, 0).applyQuaternion(q)).project(cam);
    const pTop = center.clone().add(new THREE.Vector3(0, rM, 0).applyQuaternion(q)).project(cam);
    const pBot = center.clone().add(new THREE.Vector3(0, -rM, 0).applyQuaternion(q)).project(cam);
    const screenW = Math.abs(pRight.x - pLeft.x) * (1280 / 2);
    const screenH = Math.abs(pTop.y - pBot.y) * (720 / 2);
    expect(Math.abs(screenW / screenH - 1), `portrait screen aspect ${(screenW / screenH).toFixed(4)}`).toBeLessThan(0.01);
  });

  it("puts the caption at the edge of view on the speaker's side when he is out of view", () => {
    const eye: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
    const box = (mid: Vec3): Box => ({ min: [mid[0] - 0.11, mid[1] - 0.11, mid[2] - 0.11], max: [mid[0] + 0.11, mid[1] + 0.11, mid[2] + 0.11] });
    const faces = [box([0, 1.25, -0.9]), box([-0.9, 1.2, 0]), box([0.9, 1.2, 0])];
    // The player looks hard right, at Donnie: Vince, on the left, is behind his shoulder.
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, THREE.MathUtils.degToRad(-60), 0, "YXZ"));
    const view = seatView(eye, [q.x, q.y, q.z, q.w]);
    for (const [speaker, side] of [[faces[1], -1], [faces[0], -1]] as [Box, number][]) {
      const input: PlacerInput = { view, speaker, faces, cards: null, ...captionSize(["Ante up."]) };
      const placed = placeCaption(input)!;
      expect(placed.atEdge).toBe(true);
      expect(fault(input, placed)).toBe("");
      const seen = new THREE.Vector3(...placed.p).applyMatrix4(cameraOf(input).matrixWorldInverse);
      expect(Math.sign(seen.x)).toBe(side);
    }
  });

  it("a hung caption is held: hung captions.heldDegrees inside the edge of view, it keeps its place while the eyes turn less than that", () => {
    const eye: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
    const box = (mid: Vec3): Box => ({ min: [mid[0] - 0.11, mid[1] - 0.11, mid[2] - 0.11], max: [mid[0] + 0.11, mid[1] + 0.11, mid[2] + 0.11] });
    const faces = [box([0, 1.25, -0.9]), box([-0.9, 1.2, 0]), box([0.9, 1.2, 0])];
    const turned = (yawDegrees: number) => {
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, THREE.MathUtils.degToRad(yawDegrees), 0, "YXZ"));
      return seatView(eye, [q.x, q.y, q.z, q.w]);
    };
    // The player looks hard right; Vince, on the left, is out of view: his caption hangs at the left edge.
    const input: PlacerInput = { view: turned(-60), speaker: faces[1], faces, cards: null, ...captionSize(["Ante up."]) };
    const placed = placeCaption(input);
    expect(placed.atEdge).toBe(true);
    expect(placed.forced).toBe(false);
    expect(config.captions.heldDegrees).toBeGreaterThanOrEqual(4);
    // Turning further right moves the caption toward the left edge and past it. Short of the held angle it stays.
    for (const more of [1, 2, 3, config.captions.heldDegrees - 1.5]) expect(stillGood({ ...input, view: turned(-60 - more) }, placed), `${more} degrees more`).toBe(true);
    expect(stillGood({ ...input, view: turned(-60 - config.captions.heldDegrees - 2) }, placed)).toBe(false);
    // And hung again there, it is held again.
    const again = placeCaption({ ...input, view: turned(-60 - config.captions.heldDegrees - 2) });
    expect(stillGood({ ...input, view: turned(-60 - 2 * config.captions.heldDegrees) }, again)).toBe(true);
  });

  it("always gives a place: with no free one, the place that covers least, marked forced and inside the view", () => {
    const eye: Vec3 = [0, 1.2, 0.9];
    // A face as big as a wall: no place is free.
    const wall: Box = { min: [-5, -5, -1], max: [5, 5, -0.9] };
    const view = seatView(eye, [0, 0, 0, 1]);
    const input: PlacerInput = { view, speaker: wall, faces: [wall], cards: null, ...captionSize(["Ante up."]) };
    const placed = placeCaption(input);
    expect(placed.forced).toBe(true);
    expect(stillInView(view, placed)).toBe(true);
    expect(placeCaption(input)).toEqual(placed);
    // The player's cards fill the middle and the low half of the view, and the speaker's face the top: the cards are covered before the face.
    const box = (mid: Vec3, half: Vec3): Box => ({ min: [mid[0] - half[0], mid[1] - half[1], mid[2] - half[2]], max: [mid[0] + half[0], mid[1] + half[1], mid[2] + half[2]] });
    const face = box([0, 2.2, -1], [4, 0.8, 0.05]);
    const cards = box([0, 0.4, -1], [4, 1, 0.05]);
    const tight: PlacerInput = { view, speaker: face, faces: [face], cards, ...captionSize(["You gonna bet, or you waiting for the", "cards to change?"]) };
    const low = placeCaption(tight);
    expect(low.forced).toBe(true);
    expect(stillInView(view, low)).toBe(true);
    expect(fault(tight, low)).toBe("over the cards");
    // A free place, when there is one, is never called forced.
    expect(placeCaption({ ...tight, cards: null }).forced).toBe(false);
  });

  it("the seat's view is the view that is drawn: eyesFovDegrees upright (formats.seatFovDegrees, Decision B29), as wide as the preview frame makes it", () => {
    const view = seatView([0, 1, 0], [0, 0, 0, 1]);
    const aspect = config.formats.preview.width / config.formats.preview.height;
    expect(view.fovYDegrees).toBe(eyesFovDegrees(config, aspect));
    expect(view.fovYDegrees).toBe(config.formats.seatFovDegrees);
    expect(view.fovXDegrees).toBeCloseTo(102.448, 3);
    const camera = cameraOf({ view } as PlacerInput);
    expect(camera.aspect).toBeCloseTo(aspect, 9);
    expect(camera.fov).toBe(70);
    // A head that is not turned looks the way of room.v1, as the capture's camera does; a turned head looks its own way.
    const v1 = gameViews["room.v1"];
    const straight = eyesView({ p: v1.from, q: [0, 0, 0, 1] });
    const drawn = new THREE.PerspectiveCamera(70, aspect, 0.01, 100);
    drawn.position.set(...v1.from);
    drawn.lookAt(...v1.aim);
    const same = new THREE.Quaternion(...straight.q).angleTo(drawn.quaternion);
    expect(same).toBeLessThan(1e-6);
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.2, 0.5, 0, "YXZ"));
    expect(eyesView({ p: [0, 1.2, 0.9], q: [q.x, q.y, q.z, q.w] }).q).toEqual([q.x, q.y, q.z, q.w]);
  });

  it("B690 (2)(e): a circular portrait on any placed caption projects 1:1 round in screen pixels", () => {
    const W = config.formats.preview.width;
    const H = config.formats.preview.height;
    for (const seed of [1, 7, 19, 44, 108, 250, 999]) {
      const input = makeCase(seed);
      const placed = placeCaption(input);
      const camera = cameraOf(input);
      const q = new THREE.Quaternion(...placed.q);
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(q);
      const up = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
      // Sample a portrait disc of radius rM near the left side of the plate (where the face picture sits).
      const rM = placed.heightM * 0.35;
      const center = new THREE.Vector3(...placed.p).addScaledVector(right, -placed.widthM * 0.35);
      const projPx = (v: THREE.Vector3) => {
        const ndc = v.clone().project(camera);
        return { x: ((ndc.x + 1) * 0.5) * W, y: ((1 - ndc.y) * 0.5) * H };
      };
      const leftPx = projPx(center.clone().addScaledVector(right, -rM));
      const rightPx = projPx(center.clone().addScaledVector(right, rM));
      const topPx = projPx(center.clone().addScaledVector(up, rM));
      const botPx = projPx(center.clone().addScaledVector(up, -rM));
      const screenW = Math.hypot(rightPx.x - leftPx.x, rightPx.y - leftPx.y);
      const screenH = Math.hypot(botPx.x - topPx.x, botPx.y - topPx.y);
      expect(Math.abs(screenW / screenH - 1), `seed ${seed}: ${screenW.toFixed(2)}×${screenH.toFixed(2)} px`).toBeLessThan(0.005);
    }
  });

  it("B2071 (2): when the low strip is closed, the plate stands above the speaker's own head and not another man's", () => {
    const eye: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
    const view = seatView(eye, [0, 0, 0, 1]);
    const box = (mid: Vec3): Box => ({ min: [mid[0] - 0.11, mid[1] - 0.11, mid[2] - 0.11], max: [mid[0] + 0.11, mid[1] + 0.11, mid[2] + 0.11] });
    const men: Array<{ name: string; head: Box }> = [
      { name: "Sal", head: box([0, 1.25, -0.9]) },
      { name: "Vince", head: box([-0.75, 1.22, -0.6]) },
      { name: "Donnie", head: box([0.75, 1.22, -0.6]) },
    ];
    const faces = men.map((m) => m.head);
    // Hands / cards closing the entire low strip over the felt below the three faces.
    const lowStrip: Box = { min: [-1.4, 0.55, -0.25], max: [1.4, 1.12, 0.35] };
    const cam = cameraOf({ view } as PlacerInput);
    const ndcOf = (p: Vec3) => new THREE.Vector3(...p).project(cam);
    for (const speaker of men) {
      const input: PlacerInput = {
        view,
        speaker: speaker.head,
        faces,
        cards: lowStrip,
        ...captionSize(["Ante up, boys."]),
      };
      const placed = placeCaption(input);
      expect(placed.forced, speaker.name).toBe(false);
      expect(placed.atEdge, speaker.name).toBe(false);
      expect(fault(input, placed), speaker.name).toBe("");
      const plateNdc = ndcOf(placed.p);
      const ownMid: Vec3 = [
        (speaker.head.min[0] + speaker.head.max[0]) / 2,
        speaker.head.max[1],
        (speaker.head.min[2] + speaker.head.max[2]) / 2,
      ];
      const ownNdc = ndcOf(ownMid);
      // Above the speaker's own head.
      expect(plateNdc.y, `${speaker.name}: plate above own head`).toBeGreaterThan(ownNdc.y);
      const ownDx = Math.abs(plateNdc.x - ownNdc.x);
      for (const other of men) {
        if (other.name === speaker.name) continue;
        const otherMid: Vec3 = [
          (other.head.min[0] + other.head.max[0]) / 2,
          other.head.max[1],
          (other.head.min[2] + other.head.max[2]) / 2,
        ];
        const otherDx = Math.abs(plateNdc.x - ndcOf(otherMid).x);
        expect(ownDx, `${speaker.name}: closer to own head than ${other.name}'s`).toBeLessThan(otherDx);
      }
    }
  });
});
