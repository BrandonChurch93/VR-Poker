import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { seatEyes } from "../src/core/headset";
import type { Vec3 } from "../src/core/world";
import { handsBench } from "../src/hands/bench";
import { add, dist, sub } from "../src/hands/math";
import { shoulderOf, SLEEVE } from "../src/hands/sleeve";
import { mouseHands } from "../src/hands/sources/mouse";

// Measured seed 7 mouse-table input up to the first return after too_many_cards.
// Record each glide's room point, NOT screen coordinates from an old camera.
// No restored world, injected moves, pre-positioned cards or extra wait for a grip.
for (const side of ["right", "left"] as const) {
  it(`returns the exposed lower discard with the ${side} hand inside reach through the lift and drag`, () => {
    const b = handsBench({ seed: 7, game: true, real: true, config });
    const w = b.world, port = b.table.port;
    w.ui.screen = "seated";
    const m = mouseHands(config, port);
    b.engine.setSource(m);
    let x = 0, y = -0.2;
    const hz = config.clock.tickHz;
    const previous = new Map<string, Vec3>();
    const peaks = {
      input: { arm: 0, wrist: 0, head: 0 },
      solved: { arm: 0, wrist: 0, head: 0 },
    };
    const tick = () => {
      b.tick();
      const input = b.engine.lastInputs!;
      for (const layer of ["input", "solved"] as const) {
        const hands = layer === "input" ? input.hands : w.hands;
        const eye = layer === "input" ? input.head.p : w.hands.head.p;
        const max = peaks[layer];
        for (const key of ["head", "left", "right"] as const) {
          const point = key === "head" ? eye : hands[key].wrist.p;
          const last = previous.get(layer + key);
          const part = key === "head" ? "head" : "wrist";
          if (last) max[part] = Math.max(max[part], dist(last, point) * hz);
          previous.set(layer + key, [...point]);
          if (key !== "head") {
            const shoulder = add(shoulderOf(key, config), sub(eye, seatEyes(config)));
            max.arm = Math.max(max.arm, dist(shoulder, point));
          }
        }
      }
    };
    const until = (t: number) => {
      while (w.tick < t) tick();
      expect(w.tick).toBe(t);
    };
    const button = (t: number, type: "down" | "up") => {
      until(t);
      m.push(t, { type });
      tick();
    };
    const key = (t: number, code: string, down: boolean) => {
      until(t);
      m.push(t, { type: "key", code, down });
      tick();
    };
    const glide = (t: number, n: number, goal: Vec3) => {
      until(t);
      const x0 = x, y0 = y;
      for (let j = 1; j <= n; j++) {
        const at = m.screenOf(goal)!;
        const u = j / n, e = u * u * (3 - 2 * u);
        x = x0 + (at[0] - x0) * e;
        y = y0 + (at[1] - y0) * e;
        m.push(w.tick, { type: "move", x, y });
        tick();
      }
    };

    glide(211, 24, [-0.3302847503129393, 0.785, 0.28601299159331245]);
    button(250, "down");
    glide(302, 42, [0, 0.74, 0.09]);
    button(374, "up");
    glide(390, 24, [0.25, 0.74, 0.45]);
    glide(1244, 24, [-0.3297368872706194, 0.779, 0.2837943616662245]);
    button(1283, "down");
    glide(1335, 42, [0, 0.74, 0.09]);
    button(1407, "up");
    glide(1423, 24, [0.25, 0.74, 0.45]);
    glide(1836, 24, [-0.2701057992400602, 0.779, 0.34565834179660304]);
    button(1875, "down");
    glide(1927, 42, [0, 0.74, 0.09]);
    button(1999, "up");
    glide(2015, 24, [0.25, 0.74, 0.45]);
    glide(2337, 24, [3.469446951953614e-18, 0.74015, 0.46799999999999997]);
    button(2376, "down");
    key(2422, "KeyF", true);
    key(2425, "KeyF", false);
    key(2474, "Tab", true);
    key(2477, "Tab", false);
    button(2478, "up");
    glide(2479, 24, [0.20517404875715975, 0.9939685550607741, 0.48708864167359517]);
    button(2518, "down");
    glide(2582, 42, [-0.07, 0.74, 0.085]);
    button(2654, "up");
    glide(2682, 24, [0.22638597530211774, 1.004922268781095, 0.4809653235675613]);
    button(2721, "down");
    glide(2788, 42, [-0.02500000000000001, 0.74, 0.085]);
    button(2860, "up");
    glide(2888, 24, [0.25010935532215534, 1.0115826682698157, 0.48122055367439953]);
    button(2927, "down");
    glide(2997, 42, [0.01999999999999999, 0.74, 0.085]);
    button(3069, "up");
    glide(3097, 24, [0.273785066435529, 1.0132801634509354, 0.487876967824916]);
    button(3136, "down");
    glide(3209, 42, [0.065, 0.74, 0.085]);
    button(3281, "up");
    glide(3309, 24, [-0.25, 0.74, 0.45]);
    key(3555, "Tab", true);
    key(3558, "Tab", false);
    button(3559, "down");
    glide(3560, 42, [3.469446951953614e-18, 0.74, 0.46799999999999997]);
    button(3632, "up");

    until(3688);
    const past = () => port.pastTheLine(w).cards.map(c => c.id).sort();
    expect(past()).toEqual(["card.19", "card.22", "card.40", "card.6"]);
    const neighbour = () => port.shape(w, "card.40")!.p;
    const [beforeX, , beforeZ] = neighbour();
    if (side === "left") {
      key(3688, "Tab", true);
      key(3691, "Tab", false);
    }
    glide(w.tick, 24, [-0.09877592700108553, 0.7403, 0.11151485398199318]);
    button(side === "right" ? 3727 : 3731, "down");
    until(side === "right" ? 3760 : 3762);
    expect(w.hands[side].holds).toBe("card.22");
    glide(w.tick, 42, [-0.13, 0.74, 0.3]);
    button(side === "right" ? 3832 : 3834, "up");
    until(side === "right" ? 3897 : 3885);
    expect(w.hands[side].holds).toBeNull();
    expect(past()).toEqual(["card.19", "card.40", "card.6"]);
    const [afterX, , afterZ] = neighbour();
    expect([afterX, afterZ]).toEqual([beforeX, beforeZ]);
    for (const [name, max] of Object.entries(peaks)) {
      expect.soft(max.arm, name + " arm").toBeLessThanOrEqual(SLEEVE.upperArmM + SLEEVE.forearmM);
      expect.soft(max.wrist, name + " wrist m/s").toBeLessThanOrEqual(2.2);
      expect.soft(max.head, name + " head m/s").toBeLessThanOrEqual(0.7);
    }
  }, 60_000);
}
