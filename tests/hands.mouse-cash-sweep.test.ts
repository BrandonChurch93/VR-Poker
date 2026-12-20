// Input-only reconstruction from a first visit (Chrome's client coordinates,
// the visitor's projections and key/button timings). One fixed 1280x720 trace,
// not a recording of simulation state. Each tick consumes its events in order.
// The mouse sweeps across cash at 12886, pauses on stack 9 at 12898 and presses
// at 12919. Measuring the pause from the first pile used to select stack 6.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { seatEyes } from "../src/core/headset";
import type { Inputs, Vec3 } from "../src/core/world";
import { add, dist, sub } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

const trace: [number, MouseEvent][] = [
  [3575, { type: "move", x: -0.061213779449462935, y: -0.427258809407552 }],
  [3581, { type: "move", x: -0.19588413238525393, y: -0.5116728040907117 }],
  [3587, { type: "move", x: -0.3305544853210449, y: -0.5960866292317708 }],
  [3593, { type: "move", x: -0.39176826477050786, y: -0.634456549750434 }],
  [3614, { type: "down" }],
  [3684, { type: "move", x: -0.37257246971130376, y: -0.6268446180555556 }],
  [3690, { type: "move", x: -0.32294750213623047, y: -0.606929694281684 }],
  [3696, { type: "move", x: -0.2552022933959961, y: -0.5797999064127604 }],
  [3702, { type: "move", x: -0.1814958572387695, y: -0.5502332899305555 }],
  [3708, { type: "move", x: -0.11397476196289058, y: -0.5230957031250001 }],
  [3714, { type: "move", x: -0.06470937728881831, y: -0.5032548692491319 }],
  [3720, { type: "move", x: -0.04570960998535156, y: -0.49556901719835067 }],
  [3756, { type: "up" }],
  [3796, { type: "move", x: 0.03297986984252921, y: -0.5422144571940104 }],
  [3802, { type: "move", x: 0.2060968399047851, y: -0.6448343912760417 }],
  [3808, { type: "move", x: 0.3436893463134765, y: -0.7705747816297743 }],
  [3814, { type: "move", x: 0.3835875511169433, y: -0.8424665662977431 }],
  [4738, { type: "move", x: 0.3423479080200196, y: -0.8263729519314236 }],
  [4744, { type: "move", x: 0.2516205787658692, y: -0.790967305501302 }],
  [4750, { type: "move", x: 0.1608933448791503, y: -0.7555616590711804 }],
  [4756, { type: "move", x: 0.11965360641479483, y: -0.7394682142469617 }],
  [4762, { type: "key", code: "Space", down: true }],
  [4765, { type: "key", code: "Space", down: false }],
  [5416, { type: "move", x: 0.10095777511596671, y: -0.7719099256727431 }],
  [5422, { type: "move", x: 0.05982685089111328, y: -0.8432818942599827 }],
  [5428, { type: "move", x: 0.018695926666259854, y: -0.9146538628472223 }],
  [5434, { type: "move", x: 0, y: -0.9470955742730034 }],
  [5455, { type: "down" }],
  [5505, { type: "key", code: "Space", down: true }],
  [5508, { type: "key", code: "Space", down: false }],
  [5569, { type: "move", x: 0, y: -0.9450549655490452 }],
  [5575, { type: "move", x: 0, y: -0.9397922092013888 }],
  [5581, { type: "move", x: 0, y: -0.932596164279514 }],
  [5587, { type: "move", x: 0, y: -0.9247556898328992 }],
  [5593, { type: "move", x: 0, y: -0.917559814453125 }],
  [5599, { type: "move", x: 0, y: -0.9122970581054688 }],
  [5605, { type: "move", x: 0, y: -0.9102562798394098 }],
  [5641, { type: "up" }],
  [6661, { type: "move", x: -0.06082162857055662, y: -0.8685006035698786 }],
  [6667, { type: "move", x: -0.1946290969848633, y: -0.7766377766927084 }],
  [6673, { type: "move", x: -0.3284365653991699, y: -0.6847749498155382 }],
  [6679, { type: "move", x: -0.38925814628601074, y: -0.6430191040039062 }],
  [6700, { type: "down" }],
  [6770, { type: "move", x: -0.3661923408508301, y: -0.6349327935112847 }],
  [6776, { type: "move", x: -0.30655164718627925, y: -0.6137939453125001 }],
  [6782, { type: "move", x: -0.22513818740844727, y: -0.5849897596571181 }],
  [6788, { type: "move", x: -0.13656301498413081, y: -0.5535997178819445 }],
  [6794, { type: "move", x: -0.05542354583740239, y: -0.5247933281792534 }],
  [6800, { type: "move", x: 0.0037784576416015625, y: -0.5037399291992188 }],
  [6806, { type: "move", x: 0.026612949371337846, y: -0.49559156629774304 }],
  [6842, { type: "up" }],
  [6882, { type: "move", x: -0.08753795623779292, y: -0.5072394476996527 }],
  [6888, { type: "move", x: -0.33866982460021977, y: -0.5328652275933159 }],
  [6894, { type: "move", x: -0.4896891593933106, y: -0.6040829128689236 }],
  [6900, { type: "move", x: -0.4931477546691895, y: -0.6661412556966146 }],
  [6921, { type: "down" }],
  [6991, { type: "move", x: -0.47019557952880864, y: -0.6554341634114584 }],
  [6997, { type: "move", x: -0.41093907356262205, y: -0.6275288899739584 }],
  [7003, { type: "move", x: -0.32999491691589355, y: -0.5894792344835069 }],
  [7009, { type: "move", x: -0.2418948173522949, y: -0.5480175442165798 }],
  [7015, { type: "move", x: -0.1611485481262207, y: -0.5099650065104167 }],
  [7021, { type: "move", x: -0.102199649810791, y: -0.4821429782443576 }],
  [7027, { type: "move", x: -0.0794354438781738, y: -0.4713633219401041 }],
  [7063, { type: "up" }],
  [7083, { type: "move", x: -0.006378936767578169, y: -0.5280554877387154 }],
  [7089, { type: "move", x: 0.1423736572265626, y: -0.6618638780381945 }],
  [7095, { type: "move", x: 0.2786555290222168, y: -0.8051359388563368 }],
  [7101, { type: "move", x: 0.3388892173767091, y: -0.8715591430664062 }],
  [7715, { type: "move", x: 0.2859377861022949, y: -0.8833616468641492 }],
  [7721, { type: "move", x: 0.16944456100463867, y: -0.9093273586697048 }],
  [7727, { type: "move", x: 0.05295143127441415, y: -0.9352930704752604 }],
  [7733, { type: "move", x: 0, y: -0.9470955742730034 }],
  [7754, { type: "down" }],
  [7804, { type: "key", code: "KeyF", down: true }],
  [7807, { type: "key", code: "KeyF", down: false }],
  [7844, { type: "key", code: "KeyF", down: true }],
  [7847, { type: "key", code: "KeyF", down: false }],
  [7884, { type: "key", code: "KeyF", down: true }],
  [7887, { type: "key", code: "KeyF", down: false }],
  [7924, { type: "move", x: 0, y: -0.9355943467881944 }],
  [7930, { type: "move", x: 0, y: -0.9059332953559027 }],
  [7936, { type: "move", x: 0, y: -0.8653762817382813 }],
  [7942, { type: "move", x: 0, y: -0.8211873372395833 }],
  [7948, { type: "move", x: 0, y: -0.7806304931640624 }],
  [7954, { type: "move", x: 0, y: -0.7509694417317709 }],
  [7960, { type: "move", x: 0, y: -0.7394682142469617 }],
  [7996, { type: "up" }],
  [8016, { type: "move", x: 0.05295143127441415, y: -0.7601074218749999 }],
  [8022, { type: "move", x: 0.16944456100463867, y: -0.8055136786566841 }],
  [8028, { type: "move", x: 0.2859377861022949, y: -0.8509199354383681 }],
  [8034, { type: "move", x: 0.3388892173767091, y: -0.8715591430664062 }],
  [9808, { type: "move", x: 0.2252538681030274, y: -0.8378785875108508 }],
  [9814, { type: "move", x: -0.024743938446044944, y: -0.7637813991970486 }],
  [9820, { type: "move", x: -0.27474164962768555, y: -0.6896842108832466 }],
  [9826, { type: "move", x: -0.38837699890136723, y: -0.6560036553276909 }],
  [9847, { type: "down" }],
  [9917, { type: "move", x: -0.36298336982727053, y: -0.6458580864800347 }],
  [9923, { type: "move", x: -0.2973248481750488, y: -0.6194037543402777 }],
  [9929, { type: "move", x: -0.20769200325012205, y: -0.5833331637912327 }],
  [9935, { type: "move", x: -0.11016912460327144, y: -0.5440265231662327 }],
  [9941, { type: "move", x: -0.020827293395996094, y: -0.5079577975802951 }],
  [9947, { type: "move", x: 0.04436569213867192, y: -0.4815984090169272 }],
  [9953, { type: "move", x: 0.06951770782470712, y: -0.47139756944444455 }],
  [9989, { type: "up" }],
  [10009, { type: "move", x: 0.11544971466064458, y: -0.5228649563259549 }],
  [10015, { type: "move", x: 0.2121503829956055, y: -0.6486109415690104 }],
  [10021, { type: "move", x: 0.3045084953308106, y: -0.7868521796332466 }],
  [10027, { type: "move", x: 0.3426249504089356, y: -0.8608094957139758 }],
  [10871, { type: "move", x: 0.23444223403930664, y: -0.8424706353081597 }],
  [10877, { type: "move", x: -0.003559589385986328, y: -0.802125210232205 }],
  [10883, { type: "move", x: -0.24156136512756343, y: -0.76177978515625 }],
  [10889, { type: "move", x: -0.3497440338134765, y: -0.7434410942925347 }],
  [10910, { type: "down" }],
  [10980, { type: "move", x: -0.3308452606201172, y: -0.7276055230034721 }],
  [10986, { type: "move", x: -0.2820171356201172, y: -0.6864712185329862 }],
  [10992, { type: "move", x: -0.21533942222595215, y: -0.6303348117404515 }],
  [10998, { type: "move", x: -0.14277944564819334, y: -0.5691679212782117 }],
  [11004, { type: "move", x: -0.0762911796569824, y: -0.5130308363172742 }],
  [11010, { type: "move", x: -0.027765178680419944, y: -0.47198333740234366 }],
  [11016, { type: "move", x: -0.009038257598876998, y: -0.4560760498046874 }],
  [11052, { type: "up" }],
  [11072, { type: "move", x: 0.059270381927490234, y: -0.5094801161024305 }],
  [11078, { type: "move", x: 0.19361448287963867, y: -0.6401273939344618 }],
  [11084, { type: "move", x: 0.31224269866943355, y: -0.7837519327799478 }],
  [11090, { type: "move", x: 0.35227851867675786, y: -0.8605026245117187 }],
  [12024, { type: "move", x: 0.29723501205444336, y: -0.8740327623155382 }],
  [12030, { type: "move", x: 0.17613925933837882, y: -0.903799099392361 }],
  [12036, { type: "move", x: 0.0550435066223145, y: -0.9335654364691841 }],
  [12042, { type: "move", x: 0, y: -0.9470955742730034 }],
  [12063, { type: "down" }],
  [12113, { type: "key", code: "Space", down: true }],
  [12116, { type: "key", code: "Space", down: false }],
  [12177, { type: "move", x: 0, y: -0.9450549655490452 }],
  [12183, { type: "move", x: 0, y: -0.9397922092013888 }],
  [12189, { type: "move", x: 0, y: -0.932596164279514 }],
  [12195, { type: "move", x: 0, y: -0.9247556898328992 }],
  [12201, { type: "move", x: 0, y: -0.917559814453125 }],
  [12207, { type: "move", x: 0, y: -0.9122970581054688 }],
  [12213, { type: "move", x: 0, y: -0.9102562798394098 }],
  [12249, { type: "up" }],
  [12679, { type: "move", x: -0.0603915214538574, y: -0.8723448011610242 }],
  [12685, { type: "move", x: -0.19325294494628908, y: -0.788939242892795 }],
  [12691, { type: "move", x: -0.3261144161224365, y: -0.7055338541666667 }],
  [12697, { type: "move", x: -0.3865059375762939, y: -0.6676223754882813 }],
  [12718, { type: "down" }],
  [12788, { type: "move", x: -0.367857837677002, y: -0.6547817654079862 }],
  [12794, { type: "move", x: -0.31966509819030764, y: -0.6213729858398438 }],
  [12800, { type: "move", x: -0.2538594245910645, y: -0.575797356499566 }],
  [12806, { type: "move", x: -0.1822482109069824, y: -0.5261333889431423 }],
  [12812, { type: "move", x: -0.11662969589233396, y: -0.4805497911241319 }],
  [12818, { type: "move", x: -0.06873960494995113, y: -0.4472169664171006 }],
  [12824, { type: "move", x: -0.0502592086791992, y: -0.4342985365125869 }],
  [12860, { type: "up" }],
  [12880, { type: "move", x: -0.13601465225219722, y: -0.4634143405490452 }],
  [12886, { type: "move", x: -0.280292558670044, y: -0.5508321126302083 }],
  [12892, { type: "move", x: -0.4384405136108398, y: -0.6309488932291667 }],
  [12898, { type: "move", x: -0.49761466979980473, y: -0.6740570068359375 }],
  [12919, { type: "down" }],
];

it.each(["press", "switch", "wait", "still"] as const)("hand two: a second stack after the first ten, %s", action => {
  const n = startNight({ preset: "night.first", mode: "live", seed: 1987, byHands: true, autoplay: false });
  const { engine } = n, w = engine.world;
  const { aim, from } = gameViews["room.v1"], aspect = 1280 / 720, hz = config.clock.tickHz;
  assert.equal(hz, 60);
  const mouse = mouseHands(config, tablePort, { aspect, fovDegrees: eyesFovDegrees(config, aspect), ahead: sub(aim, from) });
  n.setSource(mouse);
  const seat = seatEyes(config), extent = SLEEVE.upperArmM + SLEEVE.forearmM;
  const held = () => [w.hands.left.holds, w.hands.right.holds];
  const screen = (id: string) => {
    const pile = moneyOf(w.things, "You").find(p => p.id === id);
    assert(pile);
    const q = mouse.screenOf(pile.p);
    assert(q && q.every(a => Math.abs(a) <= 1));
    return q;
  };
  const lastAim = trace.at(-2)![1];
  assert(lastAim.type === "move");
  const noClick = action === "wait" || action === "still";
  const intended = noClick ? null : action === "switch" ? "stack.You.6" : "stack.You.9";
  const previous = new Map<string, Vec3>();
  function checkMotion(key: string, input: Inputs | typeof w.hands) {
    const hands = "hands" in input ? input.hands : input;
    const eye = input.head.p;
    for (const part of ["head", "left", "right"] as const) {
      const p = part === "head" ? eye : hands[part].wrist.p, old = previous.get(key + part);
      if (old) assert(hz * dist(p, old) <= (part === "head" ? .7 : 2.2), key + " " + part + " speed at " + w.tick);
      if (part !== "head") assert(dist(p, add(shoulderOf(part, config), sub(eye, seat))) <= extent, key + " reach at " + w.tick);
      previous.set(key + part, [...p]);
    }
  }
  let cursor = 0, picked = false;
  const seats = ["You", "Sal", "Vince", "Donnie"] as const;
  while (w.tick < 13019) {
    const tick = w.tick;
    if (tick === 12860) assert.deepEqual(held(), ["stack.You.8", null]);
    if (tick === 12918 && action !== "still") {
      const [x, y] = screen("stack.You.9");
      assert(Math.hypot((x - lastAim.x) * 640, (y - lastAim.y) * 360) < 1, "the target must stay under the pointer until the press");
      if (action === "switch") {
        const [x, y] = screen("stack.You.6");
        mouse.push(tick, { type: "move", x, y });
      }
    }
    // Duplicate coordinates are not movement. Keeping them coming must not pin the camera.
    if (action === "wait" && tick >= 12900) mouse.push(tick, lastAim);
    while (trace[cursor]?.[0] === tick) {
      const event = trace[cursor++][1];
      if (action === "still" && tick > 12860) continue;
      if (action !== "wait" || tick !== 12919) mouse.push(tick, event);
    }
    engine.step(1);
    const deck = w.things.list.filter(t => t.kind === "card"), view = w.game.view;
    assert.equal(deck.length, 52);
    assert.equal(new Set(deck.map(t => t.id)).size, 52);
    assert.equal(new Set(deck.map(t => t.data.index)).size, 52);
    if (view) assert.equal(Object.values(view.seats).reduce((sum, s) => sum + s.dollars, view.potDollars), 800);
    assert.equal(seats.reduce((sum, s) => sum + worthOf(moneyOf(w.things, s)), worthOf(potOf(w.things))), 80);
    if (tick >= 12860) {
      checkMotion("input", engine.lastInputs!);
      checkMotion("solved", w.hands);
      // Stack 8 was already let go. With no second click it settles at 12877
      // and is read once, 72 ticks later, whether or not the pointer moves.
      // Holding another stack keeps the reader waiting. A refusal has no seat.
      const short = noClick && tick === 12949;
      const ten = { do: "push_stacks", stacks: 1 };
      assert.deepEqual(w.hands.moves, short ? [ten] : [], "unexpected wager at " + tick);
      const refusals = w.game.happenings.filter(e => e.kind === "move_refused");
      assert.deepEqual(refusals.map(e => [e.tick, e.hand, e.tried, e.reason]),
        short ? [[12949, 2, "push_stacks", "too_few"]] : []);
      if (tick >= 12877) {
        assert.deepEqual(tablePort.pastTheLine(w).money, [{ id: "stack.You.8", units: 1 }]);
        assert.equal(view?.toCallStacks, 2);
        assert.equal(view?.player.stacksPastTheLine, noClick && tick >= 12949 ? 1 : 0);
        if (noClick) assert.deepEqual(w.hands.reading, tick < 12949
          ? [{ sinceTick: 12877, commitTick: 12949, input: ten }] : []);
      }
    }
    if (tick >= 12877) {
      assert(view);
      assert.deepEqual([view.handNumber, view.seats.You.dollars, view.potDollars], [2, 150, 90]);
      assert.deepEqual(w.game.pending, { actor: "You", what: "turn" });
      assert(!w.game.happenings.some(a => "seat" in a && a.seat === "You" &&
        ["ante_paid", "move", "cards_swapped", "money_spent"].includes(a.kind)));
      if (w.hands.left.holds !== null) picked = true;
      assert.deepEqual(held(), picked ? [intended, null] : [null, null], "wrong grip at " + w.tick);
      if (tick < 12919) assert(!picked);
    }
  }
  assert.equal(cursor, trace.length);
  assert.deepEqual(held(), [intended, null]);
  assert.equal(picked, !noClick);
  if (noClick) assert(dist(w.hands.head.p, seat) < .001, "a motionless pointer must release the lean");
}, 180_000);
