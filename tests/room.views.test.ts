// The room (src/scenes/room): where things are. The framing checks of kit/02 that belong to the room, the three
// named views from the seat, and the solids. Arithmetic only: no browser, no three.js.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { stillInputs, type Vec3 } from "../src/core/world";
import {
  BLOCKING,
  VIEW_NAMES,
  beads,
  differences,
  door,
  eye,
  fan,
  lamp,
  lampPlaces,
  menSeatsFromT,
  middleOf,
  neon,
  places,
  restUnder,
  seatAt,
  seenIn,
  shell,
  stillViews,
  solidAt,
  solidById,
  solids,
  stopAtSolids,
  views,
} from "../src/scenes/room";
import { FITTED, MEASURED_ON, fitView, landmarks, landsAt, leftOver } from "../src/scenes/room/fit";
import { eyesFovDegrees } from "../src/capture/views";

const seat = config.seat;
const tableR = seat.tableDiameterM / 2;

describe("the room's data file", () => {
  it("gives every place an id of its own, a part, a size and how it was read", () => {
    const ids = places.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of places) {
      expect(p.part.startsWith("room."), p.id).toBe(true);
      expect(p.read.length, p.id).toBeGreaterThan(10);
      for (const s of p.size) expect(s, p.id).toBeGreaterThan(0);
    }
    for (const row of [shell, door, lamp, fan, beads, neon]) expect((row as { read: string }).read.length).toBeGreaterThan(10);
    expect(differences.length).toBeGreaterThan(0);
  });
  it("has everything the task names: floor, walls, ceiling, door, beads, neon, shelf, radio, crates, kegs, the outside wall, the lamp, the fan", () => {
    const parts = new Set<string>(places.map((p) => p.part));
    for (const part of ["room.floor", "room.walls", "room.door", "room.beads", "room.shelf", "room.radio", "room.crates", "room.kegs", "room.phone", "room.calendar", "room.dartboard"]) expect(parts.has(part), part).toBe(true);
    for (const id of ["floor", "ceiling", "wall.left", "wall.right", "wall.outside", "beads", "radio"]) expect(places.some((p) => p.id === id), id).toBe(true);
    expect(lamp.pivot[1]).toBe(shell.ceiling); // the lamp hangs from the ceiling
    expect(fan.hub[1]).toBeLessThan(shell.ceiling);
    // M171 pt 10: the lowest point of the blades' sweep, the wobbling blade counted, stands above the tallest man
    // standing (seat.vinceStandingM = 1.8 m). The pull chain and tassel hang lower by design (~1.73 m at bottom).
    const bladeReach = fan.across / 2;
    const bladePitch = (7 * Math.PI) / 180;
    const bladePeakHalfW = 0.045;
    const bladeHalfT = 0.004;
    const lowestBladeSweepY =
      fan.hub[1] - bladeReach * Math.sin(fan.wobble) - bladePeakHalfW * Math.sin(bladePitch) - bladeHalfT * Math.cos(bladePitch);
    const standingHeadMarginM = lowestBladeSweepY - seat.vinceStandingM;
    const tasselBottomY = fan.hub[1] + fan.housing.tasselOffset[1] - fan.housing.tasselHigh / 2;
    console.log(
      `[room.views] lowestBladeSweepY=${lowestBladeSweepY.toFixed(4)} m vs seat.vinceStandingM=${seat.vinceStandingM.toFixed(2)} m (margin +${standingHeadMarginM.toFixed(4)} m); tasselBottomY=${tasselBottomY.toFixed(4)} m (lower by design)`,
    );
    expect(
      lowestBladeSweepY,
      `lowest blade sweep ${lowestBladeSweepY.toFixed(4)} m must clear seat.vinceStandingM ${seat.vinceStandingM} m (margin ${standingHeadMarginM.toFixed(4)} m)`,
    ).toBeGreaterThan(seat.vinceStandingM);
    // M179 pt 6: tasselBottomY < seat.vinceStandingM is a fact of the design (printed above), not a test gate.
  });
  it("keeps everything inside the shell, and the big things out of each other, the table and the seats", () => {
    const eps = 1e-6;
    const big = solids.filter((s) => s.kind === "big");
    expect(big.length).toBeGreaterThan(8);
    for (const s of big) {
      expect(s.min[0], s.id).toBeGreaterThanOrEqual(shell.xLeft - eps);
      expect(s.max[0], s.id).toBeLessThanOrEqual(shell.xRight + eps);
      expect(s.min[2], s.id).toBeGreaterThanOrEqual(shell.zBack - eps);
      expect(s.max[2], s.id).toBeLessThanOrEqual(shell.zOutside + eps);
      expect(s.min[1], s.id).toBeGreaterThanOrEqual(-eps);
      expect(s.max[1], s.id).toBeLessThanOrEqual(shell.ceiling + eps);
      // Clear of the table, of a man's seat with room for his chair, and of the player's.
      const clear = (x: number, z: number) => Math.hypot(Math.max(s.min[0] - x, 0, x - s.max[0]), Math.max(s.min[2] - z, 0, z - s.max[2]));
      expect(clear(0, 0), s.id).toBeGreaterThan(tableR + 0.3);
      // A thing wholly above a seated man's head (the shelf, 1.47 m up on the left wall, 0.44 m from Vince's seat as V1 has it) is in no chair's way.
      if (s.min[1] < 1.4) for (const at of [...Object.values(menSeatsFromT), seatAt]) expect(clear(at[0], at[2]), s.id).toBeGreaterThan(0.4);
    }
    for (let i = 0; i < big.length; i++)
      for (let j = i + 1; j < big.length; j++) {
        const [a, b] = [big[i], big[j]];
        const overlap = [0, 1, 2].every((k) => a.min[k] < b.max[k] - 1e-4 && b.min[k] < a.max[k] - 1e-4);
        expect(overlap, `${a.id} and ${b.id}`).toBe(false);
      }
    // Every big thing stands on the floor or on another big thing (nothing floats), but for what hangs on a wall.
    for (const s of big) {
      const under = restUnder([(s.min[0] + s.max[0]) / 2, s.min[1], (s.min[2] + s.max[2]) / 2]);
      const onWall = Math.min(s.min[0] - shell.xLeft, shell.xRight - s.max[0], s.min[2] - shell.zBack) < 0.02;
      expect(Math.abs(under.y - s.min[1]) < 1e-4 || onWall, `${s.id} floats ${s.min[1] - under.y} m`).toBe(true);
    }
  });
});

describe("the seat and the framing checks of kit/02 that are the room's", () => {
  it("puts the eye where the contract's still player is, seat.eyeHeightM up", () => {
    expect(eye).toEqual(stillInputs(0, config).head.p);
    expect(eye[1]).toBe(seat.eyeHeightM);
    expect(seatAt).toEqual([eye[0], 0, eye[2]]);
    expect(eye[2]).toBeGreaterThan(tableR); // behind the table's edge, on the +z side
    for (const name of VIEW_NAMES) {
      expect(views[name].from).toEqual(eye);
      expect(views[name].fovDegrees).toBe(config.formats.seatFovDegrees);
      expect(views[name].aspect).toBeCloseTo(config.formats.seatStill.width / config.formats.seatStill.height, 9);
      expect(Object.keys(config.keys)).toContain(views[name].key);
      expect(stillViews[`room.${name.toLowerCase()}` as keyof typeof stillViews]).toBe(views[name]);
    }
  });
  it("hangs the lamp's pull chain where picture T has it, seen from above, and inside the player's reach", () => {
    // MEASURED on T (296 px a metre): the pull is 41 px left of the table's centre and 9 px toward the player.
    const onT = { x: -0.14, z: 0.03 };
    const handle = lampPlaces().handle;
    expect(Math.hypot(handle[0] - onT.x, handle[2] - onT.z)).toBeLessThanOrEqual(seat.layoutToleranceM);
    // Amber on T: inside seat.reachM of the player's edge of the table.
    expect(Math.hypot(handle[0] - 0, handle[2] - tableR)).toBeLessThanOrEqual(seat.reachM);
    // And a hand can get to it: above the table, below the eyes' level plus an arm.
    expect(handle[1]).toBeGreaterThan(seat.tableHeightM + 0.2);
    expect(handle[1]).toBeLessThan(seat.eyeHeightM + 0.3);
    // The lamp itself hangs over the table's middle.
    expect(Math.hypot(lamp.pivot[0], lamp.pivot[2])).toBeLessThanOrEqual(seat.layoutToleranceM);
  });
  it("from the seat, straight ahead, leaves each man's eyes above the rail and below the lamp's rim, as in V1", () => {
    const rim = lampPlaces().rim;
    const v1 = views.V1;
    // The lamp's rim, seen from the seat, against a seated man's eyes anywhere from Sal's height to Vince's.
    // The room does not own the men: it checks its own side of the band with eyes at the seat's eye height
    // scaled by the stated heights (seat.heightsRelativeToVince), and reports the band it leaves.
    const rimSeen = seenIn(v1, rim);
    expect(rimSeen.inside).toBe(true);
    const tall = seat.eyeHeightM;
    const short = seat.eyeHeightM * Math.min(...Object.values(seat.heightsRelativeToVince));
    for (const [name, at] of Object.entries(menSeatsFromT)) {
      for (const y of [short, tall]) {
        const eyes = seenIn(v1, [at[0], y, at[2]]);
        expect(eyes.inside, `${name} at ${y}`).toBe(true);
        expect(eyes.y, `${name} below the rim`).toBeLessThan(rimSeen.y);
        // The rail: the near and far edge of the table's top, at the table's height.
        const railFar = seenIn(v1, [0, seat.tableHeightM, -tableR]);
        expect(eyes.y, `${name} above the rail`).toBeGreaterThan(railFar.y);
      }
    }
    // Sal in the middle third, Vince in the left third, Donnie in the right third: the seats the room is built round.
    const third = (p: Vec3) => seenIn(v1, [p[0], short, p[2]]).x;
    expect(Math.abs(third(menSeatsFromT.Sal))).toBeLessThan(1 / 3);
    expect(third(menSeatsFromT.Vince)).toBeLessThan(-1 / 3);
    expect(third(menSeatsFromT.Donnie)).toBeGreaterThan(1 / 3);
    // The lamp's shade does not hide Sal's eyes: its rim is above them as seen from the seat by a clear margin.
    expect(rimSeen.y - seenIn(v1, [0, tall, menSeatsFromT.Sal[2]]).y).toBeGreaterThan(0.1);
  });
});

describe("the three named views from the seat", () => {
  it("hold the things each picture shows: each thing's centre inside the view", () => {
    for (const name of VIEW_NAMES) {
      const view = views[name];
      expect(view.holds.length, name).toBeGreaterThan(3);
      for (const id of view.holds) {
        const seen = seenIn(view, middleOf(id));
        expect(seen.inside, `${name} holds ${id} (at ${seen.x.toFixed(2)}, ${seen.y.toFixed(2)})`).toBe(true);
      }
    }
  });
  it("show each thing on the side of the picture the approved picture has it", () => {
    const v1 = (id: string) => seenIn(views.V1, middleOf(id));
    // V1: shelf, calendar and fan to the left; door, beads, neon and phone to the right; the lamp top middle; the radio left of the door.
    for (const id of ["shelf.board", "calendar", "fan", "radio", "dartboard"]) expect(v1(id).x, id).toBeLessThan(0);
    for (const id of ["door.head", "beads", "neon", "phone", "kegs.right.1"]) expect(v1(id).x, id).toBeGreaterThan(0);
    expect(Math.abs(v1("lamp").x)).toBeLessThan(0.1);
    expect(v1("lamp").y).toBeGreaterThan(0.3);
    expect(v1("fan").y).toBeGreaterThan(0.5);
    expect(v1("neon").x).toBeGreaterThan(v1("dartboard").x);
    expect(v1("calendar").y).toBeLessThan(v1("shelf.board").y);
    // How big the door is in V1 fixes how far the back wall is: its opening is 13.3 percent of the approved picture's width.
    const doorShare = (seenIn(views.V1, [door.x + door.width / 2, eye[1], shell.zBack]).x - seenIn(views.V1, [door.x - door.width / 2, eye[1], shell.zBack]).x) / 2;
    expect(doorShare).toBeGreaterThan(0.123);
    expect(doorShare).toBeLessThan(0.143);
    // V2 looks right and V3 left: the wall each faces is ahead of it, the other behind.
    expect(seenIn(views.V2, middleOf("wall.right")).depth).toBeGreaterThan(0);
    expect(seenIn(views.V2, middleOf("wall.left")).depth).toBeLessThan(0);
    expect(seenIn(views.V3, middleOf("wall.left")).depth).toBeGreaterThan(0);
    expect(seenIn(views.V3, middleOf("wall.right")).depth).toBeLessThan(0);
    // The table's middle is in the lower half of all three, and nothing of the room is between the eye and it.
    for (const name of VIEW_NAMES) expect(seenIn(views[name], [0, seat.tableHeightM, 0]).y, name).toBeLessThan(0);
  });
  it("has a clear line from the eye to each thing a view holds: no wall or big thing of the room in front of its middle", () => {
    for (const name of VIEW_NAMES) {
      for (const id of views[name].holds) {
        const to = middleOf(id);
        const own = solids.find((s) => s.id === id);
        for (let i = 1; i < 200; i++) {
          const t = i / 200;
          const p: Vec3 = [eye[0] + (to[0] - eye[0]) * t, eye[1] + (to[1] - eye[1]) * t, eye[2] + (to[2] - eye[2]) * t];
          const hit = solidAt(p);
          if (!hit || hit === own) continue;
          // A stack's own neighbours and what it sits on may cover the very last of the way to its middle.
          expect(t, `${name}: ${hit.id} is in front of ${id}`).toBeGreaterThan(0.9);
        }
      }
    }
  });
});

describe("the solids", () => {
  it("are the floor, the walls, the ceiling and the big things, with the beads and the lamp's shade as their own kinds", () => {
    expect(solidById("floor")!.kind).toBe("floor");
    expect(solidById("wall.outside")!.kind).toBe("wall");
    expect(solidById("ceiling")!.kind).toBe("ceiling");
    expect(solidById("beads")!.kind).toBe("curtain");
    expect(solidById("lamp.shade")!.kind).toBe("hanging");
    expect(BLOCKING).not.toContain("curtain");
    expect(BLOCKING).not.toContain("hanging");
    for (const s of solids) for (let k = 0; k < 3; k++) expect(s.max[k], s.id).toBeGreaterThan(s.min[k]);
  });
  it("stop a hand at a wall, the floor and the ceiling", () => {
    const r = 0.05;
    const left = stopAtSolids([shell.xLeft - 0.3, 1.2, 0.5], r);
    expect(left.p[0]).toBeCloseTo(shell.xLeft + r, 6);
    expect(left.normal).toEqual([1, 0, 0]);
    expect(left.hit).toContain("wall.left");
    const outside = stopAtSolids([0, 1.0, shell.zOutside + 0.05], r);
    expect(outside.p[2]).toBeCloseTo(shell.zOutside - r, 6);
    expect(stopAtSolids([0.5, -0.4, 0.5], r).p[1]).toBeCloseTo(r, 6);
    expect(stopAtSolids([0.5, shell.ceiling + 0.1, 0.5], r).p[1]).toBeCloseTo(shell.ceiling - r, 6);
    // A hand in the open air is left where it is.
    const free = stopAtSolids([0.2, 1.0, 0.4], r);
    expect(free).toEqual({ p: [0.2, 1.0, 0.4], hit: [], normal: null });
    // A corner: out of both walls at once.
    const corner = stopAtSolids([shell.xRight + 0.1, 1.0, shell.zOutside + 0.1], r);
    expect(corner.p[0]).toBeLessThanOrEqual(shell.xRight - r + 1e-6);
    expect(corner.p[2]).toBeLessThanOrEqual(shell.zOutside - r + 1e-6);
  });
  it("land a thing that leaves the table on the floor or on a big thing, and keep it there", () => {
    // Off the table's edge toward the player's right: it falls to the floor.
    expect(restUnder([0.9, seat.tableHeightM, 0.9])).toEqual({ y: 0, on: "floor" });
    // Thrown onto the crates by the right wall: it rests on the top one.
    const crate = solidById("crates.right.1.2")!;
    const over: Vec3 = [(crate.min[0] + crate.max[0]) / 2, crate.max[1] + 0.5, (crate.min[2] + crate.max[2]) / 2];
    expect(restUnder(over)).toEqual({ y: crate.max[1], on: "crates.right.1.2" });
    // A falling ball, stepped: it comes to rest on the floor and stays (the same place every later step).
    const r = 0.012;
    let p: Vec3 = [1.1, seat.tableHeightM, 1.0];
    let vy = 0;
    for (let i = 0; i < 240; i++) {
      vy -= 9.81 / 60;
      const stop = stopAtSolids([p[0], p[1] + vy / 60, p[2]], r);
      if (stop.normal && stop.normal[1] > 0.5) vy = 0;
      p = stop.p;
    }
    expect(p[1]).toBeCloseTo(r, 6);
    expect(solidAt(p)).toBeNull();
    // Thrown at the back wall: it stops at the wall, not behind it.
    const thrown = stopAtSolids([-1.0, 1.9, shell.zBack - 0.15], r);
    expect(thrown.p[2]).toBeCloseTo(shell.zBack + r, 6);
  });
  it("let a thing through the beads into the alcove, where the alcove's walls stop it", () => {
    const b = solidById("beads")!;
    const mid: Vec3 = [(b.min[0] + b.max[0]) / 2, 1.0, (b.min[2] + b.max[2]) / 2];
    expect(solidAt(mid)).toBeNull();
    expect(solidAt(mid, ["curtain"])!.id).toBe("beads");
    expect(stopAtSolids(mid, 0.02).hit).toEqual([]);
    const deep = stopAtSolids([mid[0], 1.0, shell.zBack - door.alcoveDepth - 0.3], 0.02);
    expect(deep.hit.length).toBeGreaterThan(0);
    expect(deep.hit).toEqual(["alcove.back"]);
    expect(deep.p[2]).toBeCloseTo(solidById("alcove.back")!.max[2] + 0.02, 6);
    // The neon is in the alcove, behind the beads, and not inside a wall.
    expect(neon.at[2]).toBeLessThan(b.min[2]);
    expect(neon.at[2]).toBeGreaterThan(solidById("alcove.back")!.max[2]);
    expect(solidAt([neon.at[0], neon.at[1], neon.at[2]])).toBeNull();
    // V1: the neon runs on behind the right of the frame, so the alcove is wider than the door there; both ends of the tube are in its air,
    // and the wall the frame stands on is still a wall.
    for (const end of [-1, 1]) expect(solidAt([neon.at[0] + (end * neon.size[0]) / 2, neon.at[1], neon.at[2]])).toBeNull();
    expect(neon.at[0] + neon.size[0] / 2).toBeGreaterThan(door.x + door.width / 2);
    expect(solidAt([door.x + door.width / 2 + 0.1, 1.0, shell.zBack - shell.wallThick / 2])).not.toBeNull();
  });
});

describe("the three views fitted to the approved pictures (src/scenes/room/fit.ts)", () => {
  const fov = eyesFovDegrees(config, MEASURED_ON.width / MEASURED_ON.height);
  it("use the one angle of the capture camera (decision B29), not a copy of it, and the contract's eye", () => {
    for (const name of VIEW_NAMES) {
      expect(views[name].fovDegrees, name).toBe(fov);
      expect(views[name].from, name).toEqual(eye);
    }
  });
  it("look where the fit says: FITTED is the smallest cost over its landmarks, to a tenth of a degree", () => {
    for (const name of VIEW_NAMES) {
      const again = fitView(name, eye, fov);
      expect(Math.abs(again.yaw - FITTED[name].yaw), `${name} yaw ${again.yaw}`).toBeLessThanOrEqual(0.1 + 1e-9);
      expect(Math.abs(again.pitch - FITTED[name].pitch), `${name} pitch ${again.pitch}`).toBeLessThanOrEqual(0.1 + 1e-9);
      // The named view of layout.ts is that direction.
      const v = views[name];
      const d = [v.to[0] - v.from[0], v.to[1] - v.from[1], v.to[2] - v.from[2]];
      const yaw = (Math.atan2(d[0], -d[2]) * 180) / Math.PI;
      const pitch = (Math.atan2(d[1], Math.hypot(d[0], d[2])) * 180) / Math.PI;
      expect(Math.abs(yaw - FITTED[name].yaw), name).toBeLessThan(0.02);
      expect(Math.abs(pitch - FITTED[name].pitch), name).toBeLessThan(0.02);
    }
  });
  it("land every measured landmark within its stated number of pixels of where the picture draws it (2720 by 1530)", () => {
    for (const name of VIEW_NAMES) {
      const rows = leftOver(name, eye, fov);
      expect(rows.length, name).toBeGreaterThanOrEqual(8);
      rows.forEach((row, i) => {
        const mark = landmarks[name][i];
        expect(row.offPx, `${name} ${row.name}: lands at ${row.lands.map(Math.round)} for ${mark.pixel}`).toBeLessThanOrEqual(mark.withinPx);
        // The stated number is what is left over, not a loose bound: within 15 px of it.
        expect(mark.withinPx - row.offPx, `${name} ${row.name}`).toBeLessThanOrEqual(15);
      });
    }
    // The stated numbers, by view: the largest left over among the men's eyes and the table's own marks of V1, and the man each side view looks at.
    const off = (name: "V1" | "V2" | "V3", mark: string) => leftOver(name, eye, fov).find((r) => r.name === mark)!.offPx;
    for (const mark of ["Sal's eyes", "cards.You middle", "pot", "far rail", "Donnie's eyes"]) expect(off("V1", mark), mark).toBeLessThanOrEqual(120);
    expect(off("V1", "Vince's eyes")).toBeLessThanOrEqual(200);
    expect(off("V2", "Donnie's eyes")).toBeLessThanOrEqual(220);
    expect(off("V3", "Vince's eyes")).toBeLessThanOrEqual(200);
  });
  it("agrees with seenIn, the room's own arithmetic of a camera", () => {
    for (const name of VIEW_NAMES)
      for (const mark of landmarks[name]) {
        const seen = seenIn(views[name], mark.at);
        const p = landsAt(mark.at, eye, fov, FITTED[name].yaw, FITTED[name].pitch);
        expect(Math.abs(((seen.x + 1) / 2) * MEASURED_ON.width - p[0]), mark.name).toBeLessThan(1.5);
        expect(Math.abs(((1 - seen.y) / 2) * MEASURED_ON.height - p[1]), mark.name).toBeLessThan(1.5);
      }
  });
});
