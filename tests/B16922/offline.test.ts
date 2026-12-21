import { createHash } from "node:crypto";
import { readFileSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { expect, it, vi } from "vitest";
import { config } from "../../src/core/config";
import { makeWorldTake, worldAt, type WorldTake } from "../../src/capture/worldtake";
import { readTheList } from "../../src/sound/testing/listread";
import { recordedVetoes } from "../../src/sound/wordless-reservation";
import { liveGestures, type Acceptance } from "../../src/sound/wordless";
import { headDrawnAt } from "../../src/scenes/donnie/built/headdrawn";
import { actFileOf, forgetActFiles, giveActFile } from "../../src/faces/acts";
import { readPerformance } from "../../src/faces/performance";
import { readManifest } from "../../src/sound/manifest";
// @ts-expect-error command module
import { mixTake } from "../../tools/mix.mjs";

// Inject one private fixture only in this test process. Stock allowlist,
// byte checks, mixer, reader and the native B1.11 file stay unchanged.
const stage = vi.hoisted(() => ({ selected: undefined as Acceptance[] | undefined }));
vi.mock("../../src/sound/gesture-approval", async original => {
  const real = await original<typeof import("../../src/sound/gesture-approval")>();
  return { ...real, allowedGestures: (...[list, selected]: Parameters<typeof real.allowedGestures>) =>
    real.allowedGestures(list, selected ?? stage.selected) };
});

it.skipIf(!process.env.B16922_ROOT)("live reader and stock offline walker agree on real private F1.43", async () => {
  const base = realpathSync(process.env.B16922_ROOT!);
  expect(base.startsWith(realpathSync("out/work") + "/")).toBe(true);
  const receipt = readFileSync(join(base, "receipt.json"));
  expect(createHash("sha256").update(receipt).digest("hex"))
    .toBe("a73228d5d1e6109c0f36112b593794d7e7b04a1a79eca411111fc53e6f804ed1");
  const { proposal } = JSON.parse(receipt.toString());
  const read = (name: string) => JSON.parse(readFileSync(join(base, name), "utf8"));
  const { manifest } = readManifest(read("public/audio/manifest.json"));
  await readTheList();
  const take = makeWorldTake({ preset: "night.later", seed: 3, autoplay: false, ticks: 1380,
    recordSpeechReservations: true, script: [
      { tick: 290, moves: [{ do: "push_stacks", stacks: 1 }] },
      { tick: 1312, moves: [{ do: "push_stacks", stacks: 2 }] },
    ] });
  const mix = (input: WorldTake) => mixTake(input, config, { base, shipped: true, reverb: false });
  const control = mix(take);
  expect(control.played.map((r: { id: string }) => r.id)).toEqual(["B1.11"]);
  const original = JSON.stringify(take.sound), saved = actFileOf("F1.43");
  try {
    stage.selected = [proposal];
    giveActFile(readPerformance(read("public/faces/F1.43.json"))!);
    for (const [owner, due, veto] of [["B1.11", 1314, false], ["A6.54", 1316, true],
      ["A6.54", 1317, false], ["B1.11", 1324, false]] as const) {
      // Controlled negatives replace only the evidence, not talk, events or files.
      const test: WorldTake = { ...take, speechReservations: take.speechReservations!.map(([a, b, lines]) =>
        [a, b, a === 1313 ? [{ lineId: owner, due }] : lines]) };
      const vetoes = recordedVetoes(test, config)!;
      expect(vetoes.legacy).toBe(false);
      const w = worldAt(test, 1312), log = w.sound.events;
      w.mode = "live";
      const reader = liveGestures(manifest, config, () => true)!;
      reader.read(w, true, vetoes.at(1312));
      const now = worldAt(test, 1313);
      Object.assign(w, now, { mode: "live", men: { ...now.men }, sound: { events: log } });
      w.men.Donnie = { ...now.men.Donnie, headDrawn: headDrawnAt(now, now.tick, config) };
      const row = reader.read(w, true, vetoes.at(1313));
      expect(row?.id).toBe(veto ? undefined : "F1.43");
      const result = mix(test);
      expect(result.played.some((r: { id: string }) => r.id === "F1.43")).toBe(!!row);
      expect(result.played.find((r: { id: string }) => r.id === "B1.11")).toEqual(control.played[0]);
      if (veto) {
        for (const side of ["left", "right"]) {
          expect(Buffer.from(result[side].buffer).equals(Buffer.from(control[side].buffer))).toBe(true);
        }
      }
    }
    expect(mix({ ...take, speechReservations: [] }).played).toEqual(control.played);
    expect(JSON.stringify(take.sound)).toBe(original);
  } finally {
    stage.selected = undefined;
    forgetActFiles();
    if (saved) giveActFile(saved);
  }
}, 90000);
