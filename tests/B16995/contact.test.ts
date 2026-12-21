import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import type { Quat, Vec3 } from "../../src/core/world";
import { qConj, rot, sub } from "../../src/hands/math";
import { cell, routes, stroke } from "./routes";

type Run = ReturnType<typeof stroke>;
type Frame = Run["rows"][number];
const history = readFileSync(new URL("./base.log",import.meta.url),"utf8")
  .split("\n").filter(s => s.startsWith("PATH "))
  .map(s => JSON.parse(s.slice(5)) as Pick<Run,"events"|"sound"> & {route:string; frames: Frame[]});
const zone = (grip: Frame, head: Frame) => cell(
  rot(qConj(head.q as Quat),sub(grip.grip as Vec3,head.p as Vec3)),head.half as Vec3);
const metal = (r: Frame) => r.gate <= 1 && r.tableGate <= 1 && r.casing > 1 && r.painted > 0;

for (const route of routes) it("seed 1987 right down/up 30: "+route, () => {
  const {events,sound,rows} = stroke(route);
  const old = history.find(h => h.route === route)!;
  const at = (t: number) => rows.find(r => r.t === t)!;
  const prior = (t: number) => old.frames.find(r => r.t === t)!;
  const start = route==="down" ? 1367 : 1249;
  const stop = route==="down" ? 1414 : route==="up" ? 1284 : 1271;
  expect(sound).toEqual([["play",start],["stop",stop]]);
  expect(rows.filter(r => r.cut !== (r.t>=start) || r.mask !== (r.t>=start ? 4 : 0))).toEqual([]);
  if (route !== "wrist") {
    // Exact before/after includes contacts, raw source, grip, head, tool,
    // bitmap cells, effective blade gate, visible patch and both loop edges.
    expect(events).toEqual(old.events);
    expect(sound).toEqual(old.sound);
    expect(old.frames.map(r => at(r.t))).toEqual(old.frames);
    expect(rows.filter(r => r.t>=start && r.t<stop && !metal(r))).toEqual([]);
    expect(metal(at(start-1))).toBe(false);
    expect(metal(at(stop))).toBe(false);
    if (route==="down") {
      expect(at(1355)).toMatchObject({skin:6,painted:0,cut:false,mask:0});
      expect(events).toContainEqual(["use.clippers.skin.sal",1355]);
      expect(at(1366)).toMatchObject({painted:0,skin:19,cut:false});
      expect(at(1367)).toMatchObject({surface:{u:9,a:20,grey:false},skin:15,painted:2,
        cells:["-1:-1:9:18","-1:0:9:18"],cut:true,mask:4});
      expect(events).toContainEqual(["use.clippers.sides.sal",1367]);
      expect(at(1414).painted).toBe(3);
      expect(at(1414).gate).toBeGreaterThan(1);
    } else {
      expect(at(1248).gate).toBeGreaterThan(1);
      expect(at(1248).painted).toBe(11);
      expect(at(1263).painted).toBe(12);
      expect(at(1271)).toMatchObject({surface:{grey:false},painted:11});
      expect(at(1283).painted).toBe(2);
      expect(at(1284)).toMatchObject({skin:11,painted:0});
      expect(events).toContainEqual(["use.clippers.skin.sal",1284]);
    }
    return;
  }

  // Incoherent wrist: only the centre speaks. Replay both head frames
  // against the SAME new grip to isolate pose from wrist and tool travel.
  expect(old.sound).toEqual([["play",1249],["stop",1263]]);
  expect(old.events).toContainEqual(["temper.sal.2",1263]);
  expect(events).toEqual([["use.clippers.sides.sal",1249],["use.clippers.skin.sal",1271],
    ["temper.sal.2",1271],["use.clippers.bald.sal",1315]]);
  expect(old.frames.every(r => JSON.stringify(r.wrist)===JSON.stringify(at(r.t).wrist))).toBe(true);
  const firstChange = (field: keyof Frame) => old.frames
    .find(r => JSON.stringify(r[field])!==JSON.stringify(at(r.t)[field]))?.t;
  expect([firstChange("p"),firstChange("q"),firstChange("grip"),firstChange("surface")])
    .toEqual([1267,1267,1268,1269]);
  expect(prior(1268).surface.grey).toBe(true);
  expect(prior(1269).surface.grey).toBe(false);
  for (let t=1249; t<1271; t++) {
    expect(at(t).jointGap).toBeGreaterThan(1);
    expect(at(t).gate).toBeLessThanOrEqual(1);
    expect(at(t).surface.grey).toBe(true);
  }
  for (const t of [1269,1270]) {
    expect(zone(at(t),prior(t))).toMatchObject({u:9,a:20,grey:false});
    expect(zone(at(t),at(t))).toMatchObject({u:9,a:19,grey:true});
    expect(metal(at(t))).toBe(true);
  }
  expect(at(1271).surface).toMatchObject({u:9,a:20,grey:false,bald:false});
  expect(at(1271).gate).toBeLessThanOrEqual(1);
},30000);
