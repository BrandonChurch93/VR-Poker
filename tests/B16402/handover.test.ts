// A real night; only the buy press is supplied directly. Controller trajectories
// are synthetic, not an XR session. Mouse events enter mouseHands, not the DOM.
// No injected holds, shop uses, table edits, timers or sound mocks.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { gameViews, eyesFovDegrees } from "../../src/capture/views";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { createRandom } from "../../src/core/random";
import { HAND_SIDES, stillInputs, type HandSide, type Vec3 } from "../../src/core/world";
import { clearances, handsBench, skinDepth, thumbFromSeat, underFelt } from "../../src/hands/bench";
import { fingerDepthInBody } from "../../src/hands/grips";
import { add, dist, rot, sub } from "../../src/hands/math";
import { shownCurls } from "../../src/hands/skeleton";
import { shoulderOf } from "../../src/hands/sleeve";
import { mouseHands, mouseKeys, type MouseDo } from "../../src/hands/sources/mouse";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { moreOf } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { handsTuning as T } from "../../src/hands/tuning";
import { secondsToTicks } from "../../src/shop/catalog";
import { SPRAY_EMIT_SECONDS } from "../../src/shop/stream";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";
import { extinguisherSkin } from "../helpers/extinguisher-skin";
import { leaningHead } from "../lean-input";

beforeAll(async () => { console.log((await readTheList()).said); });
const mesh = extinguisherSkin(false);
const seed = 16402;
const limits = config.hands.checks;
const hz = config.clock.tickHz;
const delay = secondsToTicks(SPRAY_EMIT_SECONDS, config);
const { table } = handsBench({ seed, real: true }); // real port for stock geometry readers only

for (const item of ["hairspray", "extinguisher"] as const)
  for (const first of HAND_SIDES)
    for (const desktop of [false, true])
      it(`${item} from ${first}, ${desktop ? "mouse latch" : "controller + unilateral loss"}`, () => {
        const second = first === "left" ? "right" : "left";
        const tank = item === "extinguisher";
        const loop = tank ? "ext.blast" : "spray.stream";
        const n = startNight({ preset: "night.later", seed, byHands: true, autoplay: false });
        const w = n.engine.world;
        expect(n.seed).toBe(seed);
        const initial = stillInputs(0, config);
        const head = leaningHead();
        const script = scriptedHands(config, tablePort, createRandom(seed), [], { fingersOnly: true });
        let trigger: HandSide | null = null, loss = false, returnedClosed = false;
        const xr = headsetSource((tick, world) => {
          const a = script.at(tick, world);
          const frame = (side: HandSide) => {
            const c = emulatedController(a.hands[side]);
            if (trigger === side) c.trigger = 1;
            if (returnedClosed && side === second) c.squeeze = 1;
            if (phase === "reopen" && side === second) c.squeeze = c.trigger = 0;
            return { ...c, joints: null, grip: loss && side === second ? null : c.grip };
          };
          return { head: head(a), left: frame("left"), right: frame("right") };
        }, initial);
        const v = gameViews["room.v1"];
        const mouse = mouseHands(config, tablePort, {
          aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9),
          ahead: [v.aim[0]-v.from[0], v.aim[1]-v.from[1], v.aim[2]-v.from[2]],
        });
        let calls = 0;
        n.setSource({
          name: desktop ? mouse.name : "controllers",
          at(t, world) {
            const i = (desktop ? mouse : xr).at(t, world);
            if (calls++ === 30) i.presses.push("shop.buy:" + item);
            return i;
          },
        });
        let uid = "", cursor = 0, playing = false, owner: HandSide | null = null;
        let phase = "buy", latch = 0, closed = 0, live = 0, checks = 0;
        const transfers: [number, HandSide | null, string][] = [];
        const openings: [number, HandSide, number, number][] = [];
        let buttonUp = -1, openAt = -1, opening: HandSide = first;
        const sounds: [number, string, string, string | null, number][] = [];
        const charges: [number, number][] = [];
        const bad: Record<string, number> = {};
        const check = (ok: boolean, why: string) => { if (!ok) bad[why] ??= w.tick; };
        const held = { left: 0, right: 0 }, full = { left: 0, right: 0 };
        const mm = { skin: -Infinity, thumb: 0, fingers: Array(5).fill(-Infinity) as number[],
          hands: Infinity, head: Infinity, felt: -Infinity, arm: 0, jointError: 0,
          leverDown: 0, leverUp: Infinity, opposition: -Infinity };
        const extrema = (s: HandSide) => {
          const h = w.hands[s], m = moreOf(w)[s];
          const pose = m.thingInHand!, sh = tablePort.shape(w, uid)!;
          const curl = shownCurls(h.pinch, h.curl);
          held[s]++;
          const err = dist(add(h.wrist.p, rot(h.wrist.q, pose.p)), m.thing!.p) * 1000;
          mm.jointError = Math.max(mm.jointError, err);
          check(err < 0.01, "wrist attachment");
          const depth = 1000 * skinDepth(w, s, table);
          mm.skin = Math.max(mm.skin, depth);
          check(depth <= limits.skinDeepMm, "skin");
          const ext = tank ? mesh(s, curl, pose) : null;
          for (let f = 0; f < 5; f++) {
            const d = 1000 * (ext ? -ext.pads[f].gap : fingerDepthInBody(s, f, curl[f], pose, sh));
            mm.fingers[f] = Math.max(mm.fingers[f], d);
            check(d <= limits.skinDeepMm, "finger " + f);
          }
          if (h.gripBlend < 1) return;
          full[s]++;
          const gap = 1000 * (thumbFromSeat(w, s, table) ?? Infinity);
          mm.thumb = Math.max(mm.thumb, gap);
          check(gap <= limits.thumbSeatMm, "thumb seat");
          if (!ext) return;
          const dot = ext.pads[0].n.dot(ext.pads[2].n);
          mm.opposition = Math.max(mm.opposition, dot);
          check(dot < -0.5 && ext.deepest <= 0.0001, "settled lever grip");
          const raw = n.engine.lastInputs!.hands[s].pinch;
          const lever = 1000 * ext.pads[1].lever;
          if (raw >= T.grabPinch) {
            mm.leverDown = Math.max(mm.leverDown, lever);
            check(lever < 1, "lever down");
          } else if (raw <= T.releasePinch) {
            mm.leverUp = Math.min(mm.leverUp, lever);
            check(lever > 4, "lever up");
          }
        };
        const thing = () => w.things.list.find(x => x.id === uid);
        const step = (ticks = 1) => {
          for (let k = 0; k < ticks; k++) {
            n.engine.step(1);
            for (const e of w.game.happenings) if (e.kind === "money_spent") charges.push([w.tick, e.dollars]);
            const input = n.engine.lastInputs!;
            const recordOpen = (side: HandSide) => {
              const i = input.hands[side];
              const fist = (i.curl[2] + i.curl[3] + i.curl[4]) / 3;
              openings.push([w.tick, side, i.pinch, fist]);
              check(i.tracked && i.pinch <= T.releasePinch && fist <= T.releaseFist, "not open");
            };
            if (openAt === w.tick) recordOpen(opening);
            if (!desktop) for (const s of HAND_SIDES) check(input.hands[s].holds === undefined, "direct hold");
            if (w.shop.bought.length) {
              uid ||= w.shop.bought[0].uid;
              check(w.shop.bought.length === 1 && w.shop.bought[0].uid === uid, "purchase");
            }
            for (; cursor < w.sound.events.length; cursor++) {
              const e = w.sound.events[cursor];
              if (!/^(ext\.(pin|start|blast|end)|spray\.(burst|stream))$/.test(e.id)) continue;
              check(e.source === "thing:" + uid, "cue identity " + e.id);
              if (e.action === "set") {
                check(playing && e.id === loop, "stale movement");
                continue;
              }
              sounds.push([e.tick, e.id, e.action, e.source, e.fadeTicks]);
              if (e.id !== loop) continue;
              check(e.key === loop && (playing ? e.action === "stop" && e.fadeTicks > 0 :
                e.action === "play" && !!e.loop), "loop sequence");
              playing = e.action === "play";
            }
            if (!uid || !thing()) {
              check(!checks && !playing, "vanished");
              continue;
            }
            checks++;
            const t = thing()!;
            check(t.kind === item && t.data.bought === uid &&
              w.things.list.filter(x => x.data.bought === uid).length === 1, "duplicate prop");
            const holders = HAND_SIDES.filter(s => w.hands[s].holds === uid);
            const now = holders[0] ?? null;
            check(holders.length <= 1 && t.heldBy === now && (t.where === "hand") === !!now, "ownership");
            if (owner !== now) {
              transfers.push([w.tick, now, phase]);
              if (!now && owner && !loss) {
                if (desktop) {
                  // mouse.ts starts the open-hand animation on the named
                  // release tick. It is not a controller squeeze threshold.
                  check(buttonUp >= 0 && buttonUp < w.tick && input.hands[owner].holds === null, "button release");
                  opening = owner;
                  openAt = w.tick + Math.round(0.1 * hz) - 1;
                } else recordOpen(owner);
              }
              owner = now;
            }
            const space = clearances(w);
            mm.hands = Math.min(mm.hands, space.hands * 1000);
            mm.head = Math.min(mm.head, space.head * 1000);
            mm.felt = Math.max(mm.felt, underFelt(w, table) * 1000);
            check(space.head > 0 && space.hands > 0 && mm.felt <= 0.001, "clearance");
            for (const s of HAND_SIDES) {
              const shoulder = add(shoulderOf(s), sub(w.hands.head.p, initial.head.p));
              mm.arm = Math.max(mm.arm, 1000 * dist(w.hands[s].wrist.p, shoulder));
            }
            if (now) extrema(now);
            const sources = tank ? (w.shop.blastSources ?? []).filter(b => b.until === null) :
              w.shop.sprayStream ? [w.shop.sprayStream] : [];
            check(sources.length === Number(playing) && (!playing || sources[0]?.thing === uid), "source lifetime");
            if (tank) check((w.shop.blast?.until === null) === playing, "blast lifetime");
            if (playing) {
              live++;
              check(!!now && w.hands[now].gripBlend === 1 && input.hands[now].tracked &&
                input.hands[now].pinch > T.releasePinch && phase === "activate " + now, "stale loop");
            }
            if (phase === "latched") {
              latch++;
              check(now === first && w.hands[first].tracked && !playing, "latch");
            }
            if (returnedClosed) {
              closed++;
              check(!w.hands[second].holds && !!moreOf(w)[second].awaitingOpen &&
                input.hands[second].tracked && !playing, "closed return");
            }
          }
        };
        const wait = (ok: () => boolean, max = 600) => {
          for (let j = 0; j < max && !ok(); j++) step();
          expect(ok(), phase).toBe(true);
        };
        const play = (...steps: ScriptStep[]) => {
          script.add(steps);
          wait(() => script.idle());
          expect(script.skipped).toEqual([]);
        };
        const key = (what: MouseDo, down: boolean) =>
          mouse.push(w.tick, { type: "key", code: mouseKeys.keys.find(k => k.do === what)!.codes[0]!, down });
        const tab = () => { key("switch", true); step(2); key("switch", false); step(10); };
        const button = (type: "down" | "up") => mouse.push(w.tick, { type });
        let x = 0, y = -0.2;
        const point = (p: Vec3, ticks: number) => {
          const to = mouse.screenOf(p)!;
          expect(Math.max(Math.abs(to[0]), Math.abs(to[1]))).toBeLessThanOrEqual(1);
          for (let j = ticks; j > 0; j--) {
            x += (to[0] - x) / j; y += (to[1] - y) / j;
            mouse.push(w.tick, { type: "move", x, y });
            step();
          }
          step(10);
        };
        const press = (s: HandSide, down: boolean) => {
          if (desktop) key("tip", down);
          else trigger = down ? s : null;
        };
        const expected: [number, string, string][] = [];
        try {
          wait(() => w.tick >= 828 && !!thing()?.asleep, 2400);
          step(60);
          const at: [number, number] = [thing()!.p[0], thing()!.p[2]];
          if (desktop && first === "left") tab();
          for (const s of [first, second] as const) {
            phase = "take " + s;
            if (desktop) {
              point(thing()!.p, 24);
              key("lean", true); step(60);
              point(thing()!.p, 18); point(thing()!.p, 6);
              button("down"); wait(() => owner === s, 150);
              key("lean", false); step(90);
            } else play({ do: "take", hand: s, thing: uid });
            step(25);
            expect(w.hands[s].holds).toBe(uid);
            expect(w.hands[s].gripBlend).toBe(1);
            expect(playing).toBe(false);
            if (tank && s === first) {
              phase = "pin";
              // addSound stamps the current input tick, before engine.step
              // increments the world clock (world.ts:1486, engine.ts:80-84).
              expected.push([w.tick, "ext.pin", "play"]);
              press(s, true); step(12); press(s, false); step(12);
              expect(playing).toBe(false);
            }
            phase = "activate " + s;
            const start = w.tick;
            expected.push([start, tank ? "ext.start" : "spray.burst", "play"],
              [start + (tank ? 0 : delay), loop, "play"]);
            press(s, true); step(42);
            expect(playing).toBe(true);
            const stop = w.tick;
            expected.push([stop, loop, "stop"]);
            if (tank) expected.push([stop, "ext.end", "play"]);
            if (s === first && desktop) {
              phase = "latched";
              tab(); press(s, false); button("up"); step(24);
              tab(); step(4);
              phase = "resume";
              button("down"); step(30);
              expect(w.hands[s].holds).toBe(uid);
            } else if (s === second && !desktop) {
              phase = "loss";
              loss = true; step();
              expect(w.hands[second].tracked).toBe(false);
              expect(w.hands[first].tracked).toBe(true);
              expect(w.hands[second].holds).toBeNull();
              loss = false; returnedClosed = true; step(45);
              returnedClosed = false; press(s, false); phase = "reopen";
              play({ do: "rest", hand: s });
              step(24);
              expect(moreOf(w)[second].awaitingOpen).toBeFalsy();
              continue;
            } else {
              phase = "off"; press(s, false); step(18);
            }
            expect(playing).toBe(false);
            phase = "put " + s;
            if (desktop) {
              point([0, config.seat.tableHeightM, 0.4], 30); step(40);
              buttonUp = w.tick; button("up");
            } else play({ do: "put", hand: s, at }, { do: "rest", hand: s });
            wait(() => !owner && !!thing()?.asleep);
            step(60);
            expect(thing()!.where).toBe("table");
            if (desktop && s === first) tab();
          }
          step(3 * hz + 1);
          expect(charges.map(r => r[1])).toEqual([config.shop.items.find(x => x.id === item)!.price]);
          expect(transfers.map(r => r[1])).toEqual([first, null, second, null]);
          expect(openings.map(r => r[1])).toEqual(desktop ? [first, second] : [first]);
          expect(transfers.map(r => r[2])).toEqual(["take " + first, "put " + first, "take " + second,
            desktop ? "put " + second : "loss"]);
          expect(sounds.map(r => r.slice(0, 3))).toEqual(expected);
          expect(live).toBe(2 * (42 - (tank ? 0 : delay)));
          expect(playing).toBe(false);
          expect(bad).toEqual({});
        } finally {
          console.log("B16402", JSON.stringify({ seed, item, first, desktop, phase, tick: w.tick, uid,
            checks, charges, transfers, openings, held, full, live, latch, closed, sounds, expected, mm, bad,
            last: thing()?.p, hands: HAND_SIDES.map(s => w.hands[s].holds) }));
        }
      }, 60000);
