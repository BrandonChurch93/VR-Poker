// The acts of tools/controls.mjs (the lead's B8057): what a visitor does to a thing with the mouse hands alone,
// and the words of its record. Each act has a name, the control it uses in plain words, the rows of the script
// that wait on such an act (`wanted`: the talk's event names of kit rows B8 to C15 and E5, as read from
// script/lines.json's moments; none for an act kept for its picture of the grip, which then has a `shot`), and `run(hand)`, which uses only the real pointer and the keys of
// src/hands/mouse-keys.json through the helper `hand` of tools/controls.mjs. `run` gives what it measured.
// Pure but for `run`: `linesOf` is tested in tests/tools.controls.test.ts.

const rise = (from, to) => (from && to ? Math.round((to.p[1] - from.p[1]) * 1000) / 1000 : null);

/** Takes a thing, lifts it by the wheel, turns it once with F, waits, and puts it back where it was. */
const liftAndBack = (id, { notches = 6, turns = 0, waitSeconds = 1.5, shot = "", other = false } = {}) => async (hand) => {
  const was = await hand.thing(id);
  if (!was) return { thing: id, took: false, why: "the thing is not on the table" };
  // `other`: Tab gives the mouse to the other hand first, and back when the thing lies again
  if (other) await hand.key("Tab");
  const g = await hand.grab(id);
  if (!g.took) {
    await hand.letGo();
    if (other) await hand.key("Tab");
    return { thing: id, took: false, holds: g.holds };
  }
  const by = g.holds[0] === id ? "left" : g.holds[1] === id ? "right" : null;
  await hand.wheel(notches);
  for (let i = 0; i < turns; i++) await hand.key("KeyF");
  await hand.step(hand.ticksOf(waitSeconds));
  const high = await hand.thing(id);
  // a picture while the thing is held (the act's own picture is of the table after it is laid back)
  if (shot && hand.shot) await hand.shot(shot);
  for (let i = 0; i < turns; i++) await hand.key("KeyF");
  await hand.wheel(-notches);
  await hand.putAt(was.p[0], was.p[2]);
  if (other) await hand.key("Tab");
  return { thing: id, took: true, by, roseM: rise(was, high), turns };
};

export const ACTS = [
  {
    name: "peanut",
    control: "press on the peanut bowl, wheel up to the mouth, let go",
    wanted: ["peanut.eat (a producer exists: this act checks the tool hears one)"],
    // A press beside the bowl with an empty hand makes a peanut in that hand (src/scenes/table/peanut.ts): the
    // bowl itself is not taken, so the hand is read for a peanut.
    async run(hand) {
      const g = await hand.grab("peanut_bowl");
      const held = g.holds.find((h) => typeof h === "string" && h.startsWith("peanut")) ?? null;
      if (!held || held === "peanut_bowl") {
        await hand.letGo();
        return { thing: "a peanut", took: false, holds: g.holds };
      }
      const was = await hand.thing(held);
      await hand.wheel(9);
      await hand.step(hand.ticksOf(2));
      const high = await hand.thing(held);
      await hand.letGo();
      return { thing: held, took: true, roseM: rise(was, high) };
    },
  },
  {
    name: "glass",
    control: "press on the player's own glass, wheel up, hold, wheel down, put it back",
    wanted: ["sip", "glass.up"],
    run: liftAndBack("glass.You", { notches: 9, waitSeconds: 2 }),
  },
  {
    name: "glass-over",
    control: "press on the player's own glass, wheel up, F turns it over, hold, turn back, put it back",
    wanted: ["glass.over"],
    run: liftAndBack("glass.You", { notches: 3, turns: 2, waitSeconds: 2 }),
  },
  {
    name: "bottle",
    control: "press on the whiskey bottle, carry it over the player's glass, wheel up, F tips it, hold, then the same over Sal's glass, put it back",
    wanted: ["bottle.pickup", "pour.own", "pour.overfill", "pour.for", "drink.bottle"],
    async run(hand) {
      const was = await hand.thing("whiskey_bottle");
      const mine = await hand.thing("glass.You");
      const sals = await hand.thing("glass.Sal");
      if (!was || !mine || !sals) return { thing: "whiskey_bottle", took: false, why: "the bottle or a glass is not on the table" };
      const g = await hand.grab("whiskey_bottle");
      if (!g.took) {
        await hand.letGo();
        return { thing: "whiskey_bottle", took: false, holds: g.holds };
      }
      const over = async (glass) => {
        await hand.to([glass.p[0], hand.feltY, glass.p[2]], 0.8);
        await hand.wheel(4);
        await hand.key("KeyF");
        await hand.key("KeyF");
        await hand.step(hand.ticksOf(2.5));
        await hand.key("KeyF");
        await hand.key("KeyF");
        await hand.wheel(-4);
      };
      await over(mine);
      const high = await hand.thing("whiskey_bottle");
      await over(sals);
      await hand.putAt(was.p[0], was.p[2]);
      return { thing: "whiskey_bottle", took: true, roseM: rise(was, high), over: ["glass.You", "glass.Sal"] };
    },
  },
  {
    // The hands' c834d3a5b402 and 6b87d21d036f (B8122): E held leans toward what the mouse points at, F brings a held
    // bottle to the mouth, T held tips it. First a press with no lean, to say whether the lean was needed.
    name: "lean-bottle",
    control: "a press on the whiskey bottle from the seat; then E held, a press on it, E let go; F turns it to the mouth, T held tips it; F back, E held, put it back",
    wanted: ["bottle.pickup", "drink.bottle", "lean.in"],
    async run(hand) {
      const was = await hand.thing("whiskey_bottle");
      if (!was) return { thing: "whiskey_bottle", took: false, why: "the bottle is not on the table" };
      const dist = (a, b) => Math.round(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 1000) / 1000;
      const seat = (await hand.look()).headAt;
      const plain = await hand.grab("whiskey_bottle");
      await hand.letGo();
      if (plain.took) await hand.putAt(was.p[0], was.p[2]);
      await hand.to("whiskey_bottle", 0.4);
      const leaned = await hand.keyDown("KeyE", hand.ticksOf(1.2));
      const g = await hand.grab("whiskey_bottle");
      const back = await hand.keyUp("KeyE", hand.ticksOf(1.5));
      const says = { tookFromTheSeat: plain.took, leanedM: dist(seat, leaned.headAt), satBackWithinM: dist(seat, back.headAt) };
      if (!g.took) {
        await hand.letGo();
        return { thing: "whiskey_bottle", took: false, holds: g.holds, says };
      }
      const held = await hand.thing("whiskey_bottle");
      await hand.key("KeyF");
      await hand.step(hand.ticksOf(1));
      const mouth = await hand.thing("whiskey_bottle");
      const head = (await hand.look()).headAt;
      await hand.keyDown("KeyT", hand.ticksOf(1.5));
      const tipped = await hand.thing("whiskey_bottle");
      await hand.keyUp("KeyT", hand.ticksOf(0.6));
      for (let i = 0; i < 3; i++) await hand.key("KeyF");
      await hand.keyDown("KeyE", hand.ticksOf(1.2));
      await hand.putAt(was.p[0], was.p[2]);
      await hand.keyUp("KeyE", hand.ticksOf(1.5));
      const after = await hand.thing("whiskey_bottle");
      return { thing: "whiskey_bottle", took: true, roseM: rise(was, held), says: { ...says, bottleFromHeadAtMouthM: dist(mouth.p, head), movedWhileTHeldM: dist(mouth.p, tipped.p), putBackWithinM: after ? dist(after.p, was.p) : null } };
    },
  },
  {
    name: "dice",
    control: "press on a die, move fast toward the middle of the table and let go while moving",
    wanted: ["dice.roll", "dice.*"],
    async run(hand) {
      const g = await hand.grab("dice.0");
      if (!g.took) {
        await hand.letGo();
        return { thing: "dice.0", took: false, holds: g.holds };
      }
      await hand.wheel(2);
      await hand.throwTo([0, hand.feltY, 0]);
      return { thing: "dice.0", took: true, thrown: true };
    },
  },
  {
    name: "lighter",
    control: "press on the lighter, wheel up, F turns it, hold, put it back",
    wanted: ["lighter.flick", "cigar.light"],
    run: liftAndBack("lighter", { notches: 4, turns: 1, waitSeconds: 2 }),
  },
  {
    name: "ranking-card",
    control: "press on the worn card of hands, wheel up, hold, put it back",
    wanted: ["ranking_card.pickup"],
    run: liftAndBack("ranking_card", { notches: 5, waitSeconds: 2 }),
  },
  {
    name: "ranking-read",
    control: "press on the worn card of hands, F turns its face to the eyes, hold (a picture of it held), F, put it back",
    wanted: ["ranking_card.pickup"],
    run: liftAndBack("ranking_card", { notches: 0, turns: 1, waitSeconds: 2, shot: "ranking-read.held" }),
  },
  {
    name: "ranking-read-other",
    control: "Tab to the other hand, press on the worn card of hands, F turns its face to the eyes, hold (a picture), F, put it back, Tab",
    wanted: ["ranking_card.pickup"],
    run: liftAndBack("ranking_card", { notches: 0, turns: 1, waitSeconds: 2, shot: "ranking-read-other.held", other: true }),
  },
  {
    name: "house-read",
    control: "press on the house card, F turns its face to the eyes, hold (a picture of it held), F, put it back",
    wanted: [],
    run: liftAndBack("house_card", { notches: 0, turns: 1, waitSeconds: 2, shot: "house-read.held" }),
  },
  {
    name: "house-read-other",
    control: "Tab to the other hand, press on the house card, F turns its face to the eyes, hold (a picture), F, put it back, Tab",
    wanted: [],
    run: liftAndBack("house_card", { notches: 0, turns: 1, waitSeconds: 2, shot: "house-read-other.held", other: true }),
  },
  {
    name: "mans-glass",
    control: "press on Vince's glass, wheel up, hold, put it back",
    wanted: ["hands.grab.glass.vince"],
    run: liftAndBack("glass.Vince", { notches: 4, waitSeconds: 2 }),
  },
  {
    name: "mans-money",
    control: "press on Sal's roll of money and carry it to the player's side",
    wanted: ["hands.grab.money.sal", "money.take.pot"],
    async run(hand) {
      const was = await hand.thing("roll.Sal.0");
      if (!was) return { thing: "roll.Sal.0", took: false, why: "the thing is not on the table" };
      const g = await hand.grab("roll.Sal.0");
      if (!g.took) {
        await hand.letGo();
        return { thing: "roll.Sal.0", took: false, holds: g.holds };
      }
      await hand.to([0.2, hand.feltY, 0.4], 0.8);
      await hand.step(hand.ticksOf(2));
      await hand.putAt(was.p[0], was.p[2]);
      return { thing: "roll.Sal.0", took: true, carriedTo: [0.2, 0.4] };
    },
  },
  {
    name: "watch",
    control: "W brings the watch up, H presses it, H again, W down",
    wanted: ["watch.help"],
    async run(hand) {
      await hand.key("KeyW");
      await hand.step(hand.ticksOf(0.8));
      await hand.key("KeyH");
      const open = await hand.step(hand.ticksOf(1));
      await hand.key("KeyH");
      const shut = await hand.step(hand.ticksOf(1));
      // A press is taken only by a right hand at rest (src/hands/sources/mouse.ts): where the H one second after the
      // first did not close the help, the hand is given four seconds to come away and H is pressed once more.
      let later = null;
      if (shut.ui.helpOpen !== false) {
        await hand.step(hand.ticksOf(4));
        await hand.key("KeyH");
        later = await hand.step(hand.ticksOf(1.5));
      }
      await hand.step(hand.ticksOf(4));
      await hand.key("KeyW");
      const down = await hand.step(hand.ticksOf(1.5));
      return { helpOpened: open.ui.helpOpen === true, helpClosed: shut.ui.helpOpen === false, helpClosedByAnHFiveSecondsLater: later ? later.ui.helpOpen === false : null, watchUpAtTheEnd: down.ui.watchUp === true };
    },
  },
  {
    name: "look-away",
    control: "drag on empty space to turn the head to the right as far as it goes, hold four seconds, drag back",
    wanted: ["stare.start", "stare.end", "look.pink_light", "teller.out_of_view", "lean.back"],
    async run(hand) {
      const before = await hand.look();
      const during = await hand.drag([1180, 60], [300, 60], hand.ticksOf(4));
      await hand.drag([300, 60], [1180, 60], hand.ticksOf(0.5));
      const after = await hand.look();
      return { headBefore: before.head, headDuring: during.head, headAfter: after.head, turned: JSON.stringify(before.head) !== JSON.stringify(during.head) };
    },
  },
];

/** Rows of the game that come whether or not the player does anything: a man's line said, the nudge of a wait. */
export const NOT_THE_PLAYERS = ["line_said", "nudge_due"];

const names = (rows, of) => {
  const counts = new Map();
  for (const r of rows) counts.set(of(r), (counts.get(of(r)) ?? 0) + 1);
  return [...counts].map(([k, n]) => (n > 1 ? `${k} x${n}` : k)).join(", ");
};

/** The printed lines of one act's record. Never PASS or FAIL: what was heard on this run. */
export const linesOf = (row) => {
  const h = row.heard ?? { things: [], game: [], lines: [], moves: [], presses: [] };
  const took = row.stopped
    ? `stopped: ${row.stopped}`
    : row.thing === undefined
      ? Object.entries(row).filter(([k]) => ["helpOpened", "helpClosed", "helpClosedByAnHFiveSecondsLater", "watchUpAtTheEnd", "turned"].includes(k)).map(([k, v]) => `${k} ${v}`).join(", ")
      : row.took
        ? `the ${row.by ? `${row.by} ` : ""}hand took ${row.thing}${typeof row.roseM === "number" ? `, it rose ${row.roseM.toFixed(3)} m` : ""}`
        : `a press on ${row.thing} did not take it${row.why ? ` (${row.why})` : ""}`;
  return [
    `${row.name}: ${row.control}. Ticks ${row.fromTick} to ${row.toTick}. MEASURED: ${took}.`,
    ...(row.says ? [`  measures: ${Object.entries(row.says).map(([k, v]) => `${k} ${v}`).join(", ")}`] : []),
    `  the table said: ${names(h.things, (r) => `${r.what} ${r.id}${r.on ? ` on ${r.on}` : ""}`) || "nothing"}`,
    `  the game heard of the player: ${names(h.game.filter((r) => !NOT_THE_PLAYERS.includes(r.kind)), (r) => [r.kind, r.name, r.man].filter(Boolean).join(" ")) || "nothing"}`,
    `  the hands' reader: ${names([...h.moves.map((m) => `move ${m.do ?? m.kind ?? JSON.stringify(m)}`), ...h.presses.map((p) => `press ${p.press}`)], (x) => x) || "nothing"}`,
    `  lines that began: ${names(h.lines, (r) => `${r.lineId}${r.momentId ? ` (${r.momentId})` : ""}`) || "none"}`,
    `  the script waits on: ${row.wanted.length ? row.wanted.join(", ") : "no row (a picture of the grip only)"}`,
  ];
};
