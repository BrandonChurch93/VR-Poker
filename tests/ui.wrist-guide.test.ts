import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { scriptedSource } from "../src/core/inputs";
import { stillInputs } from "../src/core/world";
import { watchPose } from "../src/hands/poses";
import { readTheList } from "../src/sound/testing/listread";
import { helpFoldTicks, helpOnWrist, helpRectForView, helpSheetAt } from "../src/ui/help";
import { eyesView, inside, overlaps, rectOfPlacement, turnedTo, viewRect, type SeatView } from "../src/ui/placer";
import { captionsForView } from "../src/ui/system";
// @ts-expect-error JavaScript plan shared with the actual night sheet.
import { scriptOf } from "../tools/lib/nightsheet-plan.mjs";

it("keeps Sal's line off the watch guide in the seat and the night-sheet reading view", async () => {
  await readTheList();
  const night = startNight({ preset: "night.first", seed: 1987, captions: true, mode: "capture", autoplay: true });
  const w = night.engine.world;
  const still = stillInputs(0, config);
  const raised = watchPose(config, still.head.p);
  const up = { wrist: { p: raised.p, q: raised.q }, pinch: raised.pinch, curl: raised.curl };
  const rows = scriptOf({ every: 240, settle: 120, helpFrame: 30, watch: { up, down: still.hands.left } });
  const foldTicks = helpFoldTicks(config);
  const reopen = rows[1].tick + foldTicks + 2;
  night.setSource(scriptedSource([...rows, { tick: reopen, left: up, presses: ["watch.help"] }], config));
  const advance = (to: number) => night.engine.step(to - w.tick);
  advance(7320);
  expect(w.ui).not.toHaveProperty("helpFold");
  expect(helpSheetAt(w, config)).toBeNull();
  advance(7440);
  expect(w.ui.helpOpen).toBe(true);
  expect(w.ui.captions.map((cap) => cap.speaker)).toEqual(["Sal"]);
  const eye = w.hands.head.p;
  const [x, y, z] = w.hands.left.wrist.p;
  const { width, height } = config.formats.preview;
  const view: SeatView = {
    eye, q: turnedTo(eye, [x, y + 0.06, z]), fovYDegrees: 30,
    fovXDegrees: 360 / Math.PI * Math.atan(Math.tan(Math.PI / 12) * width / height),
  };
  const check = (v: SeatView, live = false) => {
    const guide = helpRectForView(w, v, config);
    expect(guide).not.toBeNull();
    const caps = live ? w.ui.captions : captionsForView(w, v, config);
    expect(caps).toHaveLength(1);
    const plate = rectOfPlacement(v, caps[0].place!)!;
    expect(inside(plate, viewRect(v))).toBe(true);
    expect(overlaps(plate, guide!)).toBe(false);
  };
  check(eyesView(w.hands.head, config), true);
  check(view);
  expect(helpSheetAt(w, config)!.heightM).toBeCloseTo(helpOnWrist(config).heightM, 10);
  advance(rows[1].tick + Math.floor(foldTicks / 4));
  expect(w.ui.helpOpen).toBe(false);
  expect(w.ui.helpFold).toBeDefined();
  const t = (w.tick - w.ui.helpSince) / foldTicks;
  const amount = 1 - t;
  const sheet = helpSheetAt(w, config)!;
  expect(sheet.heightM).toBeCloseTo(helpOnWrist(config).heightM * (1 - t) * (1 - 0.78 * amount ** 2 * (3 - 2 * amount)), 10);
  expect(helpSheetAt({ ...w, ui: JSON.parse(JSON.stringify(w.ui)) }, config)).toEqual(sheet);
  check(view);
  advance(rows[1].tick + foldTicks);
  expect(w.ui).not.toHaveProperty("helpFold");
  expect(helpRectForView(w, view, config)).toBeNull();
  advance(reopen + foldTicks);
  expect(w.ui.helpOpen).toBe(true);
  expect(w.ui.helpFold?.foldSince).toBe(reopen);
  check(view);
}, 60000);
