import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import type { SpokenLine } from "../../src/core/world";
import { readPerformance } from "../../src/faces/performance";
import { nextLineTick, sayLine, talkJoin } from "../../src/talk/system";
import { bookedWindow, probe, windowFit } from "./gesture-window";
// @ts-expect-error Offline bake JS has no type declarations.
import { loadAll, makeRow } from "../../pipeline/faces/faces.mjs";
// @ts-expect-error Offline bake JS has no type declarations.
import { readWav } from "../../pipeline/faces/lib/wav.mjs";
// @ts-expect-error Offline bake JS has no type declarations.
import { voicedAttack } from "../../pipeline/sound/lib/voiced-attack.mjs";

const all = loadAll({ needDict: false });
const cuts = {
  "F1.07": "5f2aa93077b04da938dda4e2c5e02eca4977349cf7aa815b19015214bbdae19d",
  "F1.11": "687a4dd09695c97758ba9f453f922f8fff5bccde5e9c2b8da3d88f86a4339002",
  "F1.14": "80a0c96e8025f6c64797e49f66929972c426d75bec13c188b49fe9afd43fcb83",
  "F1.38": "d1e589c1167d1797fe06aa78aab68f30e5740c092823a0bf1ee28bd449aaab33",
};
function pulse(id: keyof typeof cuts) {
  const cut = cuts[id], man = id === "F1.38" ? "Donnie" : "Sal";
  const file = resolve(process.env.B16905_ROOT ?? ".", "audio/voice/cuts", id + ".wav");
  expect(createHash("sha256").update(readFileSync(file)).digest("hex")).toBe(cut);
  const v = readWav(file), row = all.rows.find((r: {id: string}) => r.id === id);
  const made = makeRow(all, row, { voice: { ...v, wavSeconds: v.seconds, soundSha: cut.slice(0,16),
    characters: [], wordTimes: [] } });
  const p = readPerformance({ ...voicedAttack(made.file, made.voice), id: id + "." + cut })!;
  const a = { id, cut, man, role: "wordless" } as const;
  return { a, p, motion: probe(a, p, config)! };
}

// Recorded AFTER the fact by B16894 8968f040 (windows.ndjson). Not bookings.
it.each([
  ["F1.07", 16847, 12, "A6.54", 8, 8, "both fit"],
  ["F1.11", 17232, 3, "B1.09", 3, 4, "neither fits"],
  ["F1.14", 4528, 72, "clock:sip", 11, 12, "both fit"],
  ["F1.14", 8924, 8, "clock:take a fold", 11, 12, "neither fits"],
] as const)("%s at %i +%i until %s", (id, _tick, width, _reason, smooth, stepped, fit) => {
  const { motion } = pulse(id);
  expect([motion.smooth, motion.stepped[0]]).toEqual([smooth, stepped]);
  expect(windowFit(motion, width)).toBe(fit);
  expect(bookedWindow(motion, _tick, [])).toBe("unknown");
  expect(motion.stepped).toEqual({
    "F1.07": [8,7,6,9], "F1.11": [4,3,2,1], "F1.14": [12,11,10,9],
  }[id]);
});

it("counts the whistle pucker, not an earlier lip hold or an invented jaw", () => {
  const { p, motion } = pulse("F1.38");
  expect(p.curves.jawOpen).toBeUndefined();
  expect((p.curves.mouthPressLeft as Uint8Array).findIndex(Boolean)).toBe(18);
  expect([motion.shape, motion.smooth, motion.stepped[0]]).toEqual(["mouthPucker", 21, 20]);
  expect([20,21,22].map(n => windowFit(motion, n))).toEqual(["neither fits","mode dependent","both fit"]);
  expect(motion.stepped).toEqual([20,19,22,21]);
});

it("keeps the phase-zero grid at every start tick; a mask can hide a file opportunity", () => {
  const { a, p, motion } = pulse("F1.11");
  for (const tick of [20,21,22,23]) expect(bookedWindow(motion, tick, [booking(tick + 3)])).toBe("mode dependent");
  const covered = probe(a, p, config, () => 1);
  expect(windowFit(covered, 72)).toBe("neither fits");
  expect(probe(a, { ...p, man: "Donnie" }, config)).toBeUndefined();
  expect(probe(a, { ...p, id: a.id }, config)).toBeUndefined();
  expect(probe(a, { ...p, silent: true }, config)).toBeUndefined();
  expect(windowFit(probe(a, { ...p, steps: { ...p.steps, picks: [] } }, config), 3)).toBe("unknown");
});

function booking(startTick: number): SpokenLine {
  return { lineId: "B1.09", what: "line", speaker: "Sal", startTick, endTick: startTick + 60,
    momentId: null, cutTick: null };
}
it("dates are exclusive at publication; ignore cancelled and stale reservations", () => {
  const { motion } = pulse("F1.11");
  const at = 17232;
  const rows = [booking(at + 4), { ...booking(at), cutTick: at }, booking(at - 1)];
  expect(bookedWindow(motion, at, rows)).toBe("both fit");
  expect(bookedWindow(motion, at, [...rows, booking(at + 2)])).toBe("neither fits");
  expect(bookedWindow(motion, at, rows.slice(1))).toBe("unknown");
  expect(bookedWindow(motion, at, [{ ...booking(at + 2), what: "cue" }])).toBe("unknown");
  expect(bookedWindow(pulse("F1.07").motion, 16847,
    [{ ...booking(16858), lineId: "A6.54", speaker: "Donnie" }])).toBe("both fit");
});

it("a genuine request can interrupt without any advance reservation", () => {
  const join = talkJoin();
  const engine = createEngine({ seed: 1987, mode: "live", systems: [join.system] });
  const w = engine.world;
  join.hook(w, engine.ctx);
  engine.step(2);
  expect(sayLine(w, "B1.09")).toBe(true);
  expect(w.talk.coming).toEqual([]);
  expect(nextLineTick(w)).toBeNull();
  expect(bookedWindow(pulse("F1.11").motion, w.tick, w.talk.coming)).toBe("unknown");
  engine.step();
  expect(w.tick).toBe(3);
  expect(w.talk.started).toMatchObject([{ lineId: "B1.09", startTick: 2 }]);
  expect(w.talk.coming).toEqual([]);
});
