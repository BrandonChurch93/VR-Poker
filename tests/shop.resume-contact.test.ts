import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { headsetSource, noHeadsetHand } from "../src/core/headset";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type Vec3 } from "../src/core/world";
import { lerp3, sub } from "../src/hands/math";
import { GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { tablePort } from "../src/hands/table-port";

// Simulated controller poses through the live input source. No game state is patched.
it.each(["closed", "open", "same-open", "two", "fresh-fist", "fresh-open"])("Vince: %s", mode => {
  const set = makeSystems({ playerByHands: true });
  const e = createEngine({ seed: 2, mode: "live", systems: set.systems });
  const first = stillInputs(0, config);
  let p: Vec3 = [-.45, 1.17, .54], active = true, squeeze = 0;
  e.setSource(headsetSource(() => ({
    head: { ...first.head, p: [-.31, 1.2, .57] },
    left: active ? { ...noHeadsetHand(), grip: { p: sub(p, GRIP_TO_WRIST), q: [0, 0, 0, 1] }, squeeze } : noHeadsetHand(),
    right: noHeadsetHand(),
  }), first));
  const w = e.step(35), eyes = tablePort.layout(w).menEyes.Vince;
  const face = lerp3(eyes, p, .20), away = p;
  const go = (to: Vec3, n: number) => {
    const from = p;
    for (let i = 1; i <= n; i++) { p = lerp3(from, to, i / n); e.step(); }
  };
  const heard = () => set.shop.heardByHands().filter(x => x.by === "touch");
  squeeze = 1;
  go(lerp3(away, face, .3), 15);
  expect(heard()).toEqual([]);
  if (mode === "same-open") { go(face, 70); e.step(20); }
  const before = heard().length;
  expect(before).toBe(mode === "same-open" ? 1 : 0);
  active = false; e.step(mode === "two" ? 2 : 90);
  expect(w.hands.left.tracked).toBe(false);
  active = true;
  if (!mode.startsWith("fresh")) p = face;
  if (mode !== "closed" && mode !== "two") squeeze = 0;
  e.step(30);
  expect(!!w.hands.more.left.awaitingOpen).toBe(squeeze === 1);
  squeeze = 0;
  e.step(75);
  expect(heard().slice(before)).toEqual([]);
  if (!mode.startsWith("fresh")) { go(away, 60); e.step(45); }
  const fast = mode === "fresh-fist";
  if (fast) squeeze = 1;
  go(face, fast ? 7 : 95); e.step(20);
  expect(heard().slice(before).map(x => x.what)).toEqual([fast ? "fist.Vince" : "pat.Vince"]);
});
