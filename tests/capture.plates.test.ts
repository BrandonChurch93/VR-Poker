import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { plateBoxesIn, platesIn } from "../src/capture/plates";

// The record of a clip says which frames hold a plate of the page's words (the lead's B1730 (1), B1735 (4)).
// MEASURED before this row: Sal, D2.10, frames 76 to 104 were drawn with a plate's lower edge across the top
// while the record said captions: false. info().plates is this count, read from the scene after a capture frame.
const sheet = (name: string, visible: boolean) => {
  const o = new THREE.Object3D();
  o.name = name;
  o.visible = visible;
  return o;
};

describe("platesIn: the plates of the page's words that a scene is drawn with", () => {
  it("counts the caption sheets that are seen, by their names ui.caption.<man>", () => {
    const root = new THREE.Group();
    const ui = new THREE.Group();
    root.add(ui);
    ui.add(sheet("ui.caption.Sal", true), sheet("ui.caption.Vince", false), sheet("ui.caption.Donnie", true));
    expect(platesIn(root)).toBe(2);
  });
  it("a plate's body, the hand's name and every other sheet are not plates", () => {
    const root = new THREE.Group();
    root.add(sheet("ui.caption.Sal.body", true), sheet("ui.handName", true), sheet("ui.captionX", true), sheet("", true));
    expect(platesIn(root)).toBe(0);
  });
  it("a sheet under a group that is not seen is not drawn, so it is not counted", () => {
    const root = new THREE.Group();
    const ui = new THREE.Group();
    ui.visible = false;
    root.add(ui);
    ui.add(sheet("ui.caption.Sal", true));
    expect(platesIn(root)).toBe(0);
    ui.visible = true;
    expect(platesIn(root)).toBe(1);
  });
  it("no scene: null, which says it was not read (never 0)", () => {
    expect(platesIn(null)).toBeNull();
  });
});

// The lead's B1856 (2): a record said captions true while no plate was in the picture (Test Talk 21, the seat at
// 3x). info().plateBoxes is each seen plate's box in the frame in px and the share of its area inside the frame.
describe("plateBoxesIn: where each plate lies in the frame, and how much of it is inside", () => {
  const camera = () => {
    const c = new THREE.PerspectiveCamera(90, 1280 / 720, 0.1, 100);
    c.position.set(0, 0, 0);
    c.lookAt(0, 0, -1);
    c.updateMatrixWorld(true);
    return c;
  };
  const plate = (man: string, at: [number, number, number], w: number, h: number) => {
    const o = sheet(`ui.caption.${man}`, true);
    o.position.set(...at);
    o.scale.set(w, h, 1);
    return o;
  };
  const scene = (...plates: THREE.Object3D[]) => {
    const root = new THREE.Group();
    if (plates.length) root.add(...plates);
    root.updateMatrixWorld(true);
    return root;
  };
  it("a plate in the middle of the picture: its box in px, all of it seen", () => {
    // At 90 degrees upright the picture is 2 m high at 1 m: 360 px a metre. A plate 1 m by 0.5 m is 360 by 180 px.
    const [b] = plateBoxesIn(scene(plate("Sal", [0, 0, -1], 1, 0.5)), camera(), 1280, 720)!;
    expect(b.sheet).toBe("ui.caption.Sal");
    expect(b.box).toEqual([460, 270, 820, 450]);
    expect(b.seen).toBe(1);
  });
  it("a plate whose lower eighth alone is inside the top edge: an eighth seen, the box runs above the frame", () => {
    // Middle 1.1875 m up: it spans 0.9375 to 1.4375 m; the frame's top is at 1 m.
    const [b] = plateBoxesIn(scene(plate("Sal", [0, 1.1875, -1], 1, 0.5)), camera(), 1280, 720)!;
    expect(b.box![1]).toBeLessThan(0);
    expect(b.seen).toBe(0.125);
  });
  it("a plate wholly above the frame: none of it seen", () => {
    const [b] = plateBoxesIn(scene(plate("Vince", [0, 2, -1], 1, 0.5)), camera(), 1280, 720)!;
    expect(b.seen).toBe(0);
  });
  it("a plate behind the camera: no box, none seen", () => {
    expect(plateBoxesIn(scene(plate("Donnie", [0, 0, 1], 1, 0.5)), camera(), 1280, 720)).toEqual([{ sheet: "ui.caption.Donnie", box: null, seen: 0 }]);
  });
  it("a sheet that is not seen, a plate's body and other sheets give no box; no scene or no camera: null", () => {
    const hidden = plate("Sal", [0, 0, -1], 1, 0.5);
    hidden.visible = false;
    const body = plate("Sal.body", [0, 0, -1], 1, 0.5);
    expect(plateBoxesIn(scene(hidden, body), camera(), 1280, 720)).toEqual([]);
    expect(plateBoxesIn(null, camera(), 1280, 720)).toBeNull();
    expect(plateBoxesIn(scene(), null, 1280, 720)).toBeNull();
  });
});
