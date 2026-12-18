import { expect, it } from "vitest";
import { sessionInputs } from "../src/capture/headset";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import { headsetSource, noHeadsetHand, type HeadsetFrame, type HeadsetHand } from "../src/core/headset";
import { stillInputs, type HandSide, type Pose } from "../src/core/world";
import { rot, sub } from "../src/hands/math";
import { moreOf } from "../src/hands/system";
import { jointsOf } from "../src/hands/skeleton";
import { GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

it("first closed grip, independent hands, deliberate regrip and desktop pointer fallback", async () => {
  await readTheList();
  const rest = stillInputs(0, config);
  const wrists: Record<HandSide, Pose> = {
    left: { p: [-0.33668521, 0.81175239, 0.39855173], q: [0.0745206, 0.1040629, -0.0078194, 0.99174414] },
    right: { p: [0.32092479, 0.94968433, 0.60618671], q: [-0.27439457, 0.08011943, -0.87338126, 0.39432686] },
  };
  const seeds = { seed: 3199234265, mode: "live" as const, byHands: true, autoplay: false };
  const view = gameViews["room.v1"], aspect = 16 / 9;
  for (const mode of ["joint", "trigger", "squeeze", "controller", "otherOpen", "onlyTargetOpen", "desktopFirst", "relaxed", "mouse", "push"] as const) {
    const night = startNight(seeds), { engine } = night, w = engine.world;
    const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, aspect), aspect, ahead: sub(view.aim, view.from) });
    const input = (s: HandSide, x: number): HeadsetHand => {
      const h = wrists[s];
      if (mode === "controller" || mode === "trigger" || mode === "squeeze" || mode === "relaxed")
        return { joints: null, grip: { p: sub(h.p, rot(h.q, GRIP_TO_WRIST)), q: h.q },
          trigger: mode === "squeeze" ? 0 : x, squeeze: mode === "trigger" ? 0 : x };
      return { ...noHeadsetHand(), joints: jointsOf(s, h, x, [x, x, x, x, x]) };
    };
    let frame: HeadsetFrame | null = null;
    const xr = headsetSource(() => frame, rest);
    const live = sessionInputs({ get name() { return frame ? xr.name : mouse.name; },
      at: (t, world) => frame ? xr.at(t, world) : mouse.at(t, world) }, () => frame);
    live.endSession(null);
    night.setSource(live);
    // Record the actual pile, not just its value. A line of sight to .14 can
    // still return the wrong stack if the catching-up wrist shoved .14 aside.
    const pile = () => w.things.list.filter(c => c.id.startsWith("stack.You."))
      .map(c => [c.id, ...c.p, c.heldBy, c.where]);
    const atRest = pile();
    expect(atRest.some(row => row[0] === "stack.You.14")).toBe(true);
    const run = (phase: string, left: number | null, right: number, want: boolean) => {
      frame = left === null ? null : { head: { p: [0, 1.2, 0.9], q: [-0.234057, 0, 0, 0.9722229] }, left: input("left", left), right: input("right", right) };
      let n = 0, other = 0;
      const actions: string[] = [];
      for (let j = 0; j < 96; j++) {
        engine.step(1);
        if (!want && phase !== "up") {
          expect(pile(), mode + "/" + phase + " at tick " + w.tick).toEqual(atRest);
        }
        if (phase === "initial" && j === 0) {
          expect(w.hands.left.tracked, mode).toBe(left !== 1);
          expect(w.hands.right.tracked, mode).toBe(right !== 1);
        }
        const g = w.game.view!, cards = w.things.list.filter(c => c.kind === "card");
        if (w.hands.autoplay || cards.length !== 52 || new Set(cards.map(c => c.data.index)).size !== 52 ||
            Object.values(g.seats).reduce((sum,s) => sum + s.dollars, g.potDollars) !== 800 || g.seats.You.dollars !== 200)
          throw Error(mode + " " + phase + " " + w.tick);
        if (w.hands.left.holds === "stack.You.14") n++;
        if (w.hands.right.holds || (w.hands.left.holds && w.hands.left.holds !== "stack.You.14")) other++;
        actions.push(...w.hands.presses, ...w.hands.moves.filter(m => m.do !== "thing").map(m => m.do));
      }
      const label = mode + "/" + phase;
      expect({ other, actions }, label).toEqual({ other: 0, actions: [] });
      if (phase === "intentional") expect(n, label).toBe(96);
      else if (phase !== "up") expect(n > 0, label).toBe(want);
      if (phase === "initial") expect(moreOf(w).left.recoveryStep, label).toBeUndefined();
    };
    if (mode === "mouse") {
      run("before", 0, 0, false);
      live.endSession(engine.lastInputs);
      const p = tablePort.shape(w, "stack.You.14")!.p;
      const xy = mouse.screenOf([p[0], p[1], p[2]])!;
      expect(xy.every(x => Math.abs(x) <= 1)).toBe(true);
      mouse.push(w.tick, { type: "move", x: xy[0], y: xy[1] });
      run("hover", null, 0, false);
      mouse.push(w.tick, { type: "down" });
      run("down", null, 0, true);
      mouse.push(w.tick, { type: "up" });
      run("up", null, 0, false); // allow the ordinary put-down transition; check the settled state
      expect(w.hands.left.holds).toBeNull();
    } else if (mode === "push") {
      run("initial", 1, 1, false);
      live.endSession(engine.lastInputs);
      run("resume", 1, 1, false);
      run("targetOpen", 0, 1, false);
      // The correction is over. A measured sweep of the flat of the hand
      // must still shove the top ten forward, without grabbing it or betting.
      const id = "stack.You.14";
      const z0 = tablePort.shape(w, id)!.p[2];
      const { p, q } = wrists.left;
      for (let i = 1; i <= 12; i++) {
        const wrist: Pose = { p: [p[0], p[1], p[2] - 0.005 * i], q };
        frame = {
          head: { p: [0, 1.2, 0.9], q: [-0.234057, 0, 0, 0.9722229] },
          left: { ...noHeadsetHand(), joints: jointsOf("left", wrist, 0, [0, 0, 0, 0, 0]) },
          right: input("right", 1),
        };
        engine.step(1);
        expect(moreOf(w).left.recoveryStep).toBeUndefined();
        expect([w.hands.left.holds, w.hands.right.holds]).toEqual([null, null]);
        expect(w.hands.presses).toEqual([]);
        expect(w.hands.moves.filter(m => m.do !== "thing")).toEqual([]);
        expect(w.game.view!.seats.You.dollars).toBe(200);
      }
      const dz = z0 - tablePort.shape(w, id)!.p[2];
      expect(dz, "deliberate shove after recovery").toBeGreaterThan(0.01);
    } else if (mode === "relaxed") {
      // Both controls sit between their release and grab thresholds. A real
      // close from that position must not require an extra open-close cycle.
      run("initial", 0.5, 0.5, false);
      run("intentional", 1, 0.5, true);
    } else {
      if (mode === "desktopFirst") run("desktop", null, 0, false);
      const r = mode === "onlyTargetOpen" ? 1 : 0;
      run("initial", mode === "onlyTargetOpen" ? 0 : 1, mode === "otherOpen" ? 0 : 1, false);
      if (mode === "joint") run("otherOnlyOpened", 1, 0, false);
      run("targetOpen", 0, r, false);
      run("intentional", 1, r, true);
    }
  }
}, 60000);
