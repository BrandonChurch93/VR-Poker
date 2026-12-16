// What a visitor with mouse hands does next, from the page's own state (kit/09-QA-GAUNTLET.md, row 3: "One
// whole hand by mouse hands"). Plain reckoning, no browser: tools/visitor.mjs does the step with real pointer
// events, tests/tools.visitor.test.ts reads this file alone.
//
// The visitor plays the plainest whole hand the rules allow: he antes, checks where nothing is bet and calls
// where something is, keeps all five at the draw, and shows. He never raises and never folds; where he has
// too few loose stacks for what is asked, the plan says so by name and the pass stops there, not passed.
//
// THE OTHER MOVES (kit/09, rows 3 and 4; the lead's B8082: input to the game's own consequence). With `moves`
// the visitor leaves the plain hand once for each move named, at the first chance the game gives:
//   two-at-ante  a stack too many at the ante           the game takes the ante's stacks and no more
//   early        a knock while a man is asked           refused, out of turn
//   short        one stack where two or more are asked  refused, too few; the turn is not over
//   raise        the call and a bet on top (a bet where nothing is to call)
//   swap         two cards slid past the line at the draw
//   fold         the cards laid past the line in a betting round, in the last hand asked for
// What the game then heard is judged by takenOf below, from the game's own happenings.

/** The spots past the line where stacks are put down, [x, z] on the felt, in the order they are used. */
export const STACK_SPOTS = [
  [-0.05, 0.08],
  [0.03, 0.08],
  [-0.09, 0.05],
  [0.08, 0.05],
  [-0.01, 0.03],
  [-0.06, 0.0],
  [0.05, 0.0],
  [0.0, -0.05],
];
/** Where a check is knocked and where shown cards are laid: on the player's side of the line. */
export const KNOCK_SPOT = [0.1, 0.3];
export const SHOW_SPOT = [0, 0.3];

const flat = (p) => Math.hypot(p[0], p[2]);

/**
 * Whether a pixel of the page lies inside the picture's box (left, top, width, height), `margin` pixels in from
 * its edges. The page listens for the pointer on the picture only: a press outside it is no input of a visitor's.
 */
export const insideBox = (px, box, margin = 2) =>
  px[0] >= box.left + margin && px[0] <= box.left + box.width - margin && px[1] >= box.top + margin && px[1] <= box.top + box.height - margin;

/**
 * The player's stacks that lie on his own side of the line, in the order a hand can take them: his stacks stand
 * in piles, so the highest comes first (the top of a pile), and of two as high the one nearer the line.
 */
export const looseStacks = (things, lineRadius) =>
  things
    .filter((t) => (t.owner === undefined ? /^stack\.You\.\d+$/.test(t.id) : /^stack\./.test(t.id) && t.owner === "You") && flat(t.p) > lineRadius)
    .sort((a, b) => Math.round((b.p[1] - a.p[1]) * 1000) || flat(a.p) - flat(b.p) || a.id.localeCompare(b.id))
    .map((t) => t.id);

/**
 * The next step. `pending` is state().game.pending, `view` state().game.view, `things` state().things.
 * Answers: wait (not the player's turn), push (ante or call, with the stacks to carry), knock (check),
 * keep (all five at the draw), show, done (the hand asked for is over), or stop with the reason.
 */
export const MOVES = ["two-at-ante", "early", "short", "raise", "swap", "fold"];
/** The places in the row of the two cards a swap gives up (0 is the first card). */
export const SWAP_SLOTS = [1, 3];

/**
 * The next step. As above, and with `moves` (the moves of MOVES not yet tried) and `lying` (the stacks a short
 * push left past the line): early, swap, fold, and a push whose `uses` names the move it tries.
 */
export const planOf = ({ pending, view, things, anteStacks, lineRadius, hand = 1, moves = [], lying = 0 }) => {
  const has = (m) => moves.includes(m);
  if (!view) return { do: "wait", why: "the night has not started" };
  if (view.nightOver) return view.handNumber > hand || view.showdown ? { do: "done", why: "the night ended with the hand" } : { do: "stop", why: `the night ended in hand ${view.handNumber} before it was played out (${view.nightEndReason})` };
  if (view.handNumber > hand) return { do: "done", why: `hand ${view.handNumber} has started` };
  if (!pending || pending.actor !== "You") {
    if (has("early") && pending && pending.what === "turn" && view.round) return { do: "early", why: "a knock out of turn", uses: "early" };
    return { do: "wait", why: pending ? `${pending.actor}: ${pending.what}` : "nobody is asked" };
  }
  const loose = looseStacks(things, lineRadius);
  const push = (stacks, why, uses) =>
    loose.length >= stacks
      ? { do: "push", why, stacks, ids: loose.slice(0, stacks), ...(uses ? { uses } : {}) }
      : { do: "stop", why: `${why} asks ${stacks} stacks and ${loose.length} lie loose on the player's side: a roll would have to be broken, which this pass does not do` };
  switch (pending.what) {
    case "ante":
      return has("two-at-ante") ? push(anteStacks + 1, "ante, with a stack too many", "two-at-ante") : push(anteStacks, "ante");
    case "turn":
      // a short push left stacks past the line and the turn is not over: the rest of the call follows
      if (lying > 0 && view.toCallStacks > lying) return push(view.toCallStacks - lying, "call, the rest of it");
      if (has("short") && view.toCallStacks >= 2) return push(1, "one stack where more are asked", "short");
      if (has("raise") && view.raisesLeftThisRound > 0) return push(view.toCallStacks + view.betStacks, view.toCallStacks === 0 ? "bet" : "raise", "raise");
      if (has("fold") && view.handNumber >= hand) return { do: "fold", why: "fold", uses: "fold" };
      return view.toCallStacks === 0 ? { do: "knock", why: "check" } : push(view.toCallStacks, "call");
    case "draw":
      return has("swap") ? { do: "swap", why: `swap ${SWAP_SLOTS.length} cards`, slots: SWAP_SLOTS, uses: "swap" } : { do: "keep", why: "keep all five" };
    case "show":
      return { do: "show", why: "show" };
    default:
      return { do: "stop", why: `the player is asked for "${pending.what}", which this pass does not play` };
  }
};

/** A point of the picture (-1 to 1 across, -1 bottom to 1 top) as a point of the window, from the picture's box. */
export const pixelOf = (screen, box) => [box.left + ((screen[0] + 1) / 2) * box.width, box.top + ((1 - screen[1]) / 2) * box.height];

/** The money check of a hand: all the money there is, before and after, must be the same sum. */
export const moneyHeld = (before, after) => Number.isFinite(before) && before === after;

/**
 * Whether the game took a move of MOVES as kit/02-SUBJECT.md, How the player makes a move, says. `heard` is
 * every row of state().game.happenings from the move's first tick until it had settled. Answers
 * { taken, said }: `said` is what the game's own rows hold of it, in words.
 */
export const takenOf = (name, heard, { anteStacks = 1 } = {}) => {
  const mine = (kind) => heard.filter((h) => h.kind === kind && h.seat === "You");
  const refused = heard.filter((h) => h.kind === "move_refused");
  const refusedWords = refused.length ? `; refused: ${refused.map((r) => `${r.tried} (${r.reason})`).join(", ")}` : "";
  const moved = mine("move");
  const movedWords = moved.length ? moved.map((m) => `${m.move} of ${m.stacks} stack${m.stacks === 1 ? "" : "s"}`).join(", ") : "no move of the player's";
  switch (name) {
    case "two-at-ante": {
      const paid = mine("ante_paid");
      return { taken: paid.length === 1 && paid[0].stacks === anteStacks, said: paid.length ? `ante_paid, ${paid.map((p) => p.stacks).join(" and ")} stack${paid.length === 1 && paid[0].stacks === 1 ? "" : "s"}${refusedWords}` : `no ante_paid of the player's${refusedWords}` };
    }
    case "early":
      return { taken: refused.some((r) => r.reason === "out_of_turn") && moved.length === 0, said: `${movedWords}${refusedWords}` };
    case "short":
      return { taken: refused.some((r) => r.reason === "too_few") && moved.length === 0, said: `${movedWords}${refusedWords}` };
    case "raise":
      return { taken: moved.some((m) => m.move === "bet" || m.move === "raise"), said: `${movedWords}${refusedWords}` };
    case "fold":
      return { taken: moved.some((m) => m.move === "fold"), said: `${movedWords}${refusedWords}` };
    case "swap": {
      const swapped = mine("cards_swapped");
      return { taken: swapped.some((x) => x.count === SWAP_SLOTS.length), said: swapped.length ? `cards_swapped, ${swapped.map((x) => x.count).join(" and ")}${refusedWords}` : `no cards_swapped of the player's${refusedWords}` };
    }
    default:
      throw new Error(`no move named ${name}`);
  }
};

/**
 * THE CUES: what the game gave a visitor the first time it asked him for each thing. `askings` are the rows the
 * visitor kept each time the game asked the player ({ tick, hand, stage, actor, what, toCallStacks, does, say, lines }),
 * `lines` being the lines that began since the asking before; `rowOf(id)` gives a row of script/lines.json.
 * The things: the ante, a turn with nothing to call, a turn with a bet to call, the draw, the show.
 */
export const CUE_THINGS = ["ante", "turn, nothing to call", "turn, a bet to call", "draw", "show"];
export const cueThingOf = (a) => (a.what === "turn" ? (a.toCallStacks > 0 ? "turn, a bet to call" : "turn, nothing to call") : a.what);
export const cuesOf = (askings, rowOf) =>
  CUE_THINGS.map((thing) => {
    const a = askings.find((x) => x.actor === "You" && cueThingOf(x) === thing);
    if (!a) return { thing, asked: false };
    const lines = a.lines.filter((l) => l.lineId).map((l) => {
      const row = rowOf(l.lineId);
      return { lineId: l.lineId, moment: l.moment ?? null, speaker: l.speaker, tick: l.tick, block: row ? row.block : null, text: row ? row.text : null };
    });
    return { thing, asked: true, tick: a.tick, hand: a.hand, stage: a.stage, did: a.does, say: a.say, lines, teaching: lines.filter((l) => l.block === "E2").map((l) => l.lineId) };
  });
export const cueLines = (cues) =>
  cues.map((c) =>
    !c.asked
      ? `${c.thing}: NOT MEASURED, the game did not ask for it in this visit`
      : `${c.thing} (hand ${c.hand}, tick ${c.tick}; the visitor then did: ${c.did}): ${c.teaching.length ? `taught by ${c.teaching.join(", ")}` : "no line of block E2 began before it"}; lines: ${c.lines.map((l) => `${l.lineId} ${l.speaker} "${l.text ?? "?"}"`).join(" / ") || "none"}; the page said "${c.say}"`,
  );

/** The count of nights in a text the page kept (src/core/storage.ts); null where it holds none. Pure. */
export const nightsKept = (text) => {
  try {
    const m = text ? JSON.parse(text) : null;
    return m && Number.isInteger(m.nightsPlayed) ? m.nightsPlayed : null;
  } catch {
    return null;
  }
};

/**
 * What is wrong with a visitor's coming back (tools/visitor.mjs --again). `kept`: the text the page kept when the
 * night ended by leaving; `sat`: "Sit down" pressed again in the same page; `keptAtReload`: the text kept when the
 * page was loaded anew in the same browser; `reloaded`: sat at there. Each read: { sitShown, seated, night,
 * firstLine }. The night sat at is the one after the nights kept at that time, and no kept night is lost.
 * `writes` (when counted): how many times the page wrote its memory from the load to the night's end; once is
 * asked. `refused`: the browser refused the page its storage (--storage-refused): then nothing can be kept, the
 * same page still knows the night it played (night 2), and the page loaded anew begins at night 1. Pure.
 */
export const againFaults = ({ kept, sat, keptAtReload, reloaded, writes, refused = false }) => {
  const faults = [];
  const nights = refused ? 1 : nightsKept(kept);
  const nightsThen = refused ? 0 : nightsKept(keptAtReload);
  if (refused) {
    if (kept != null || keptAtReload != null) faults.push(`storage was refused and something was kept all the same (${kept ?? keptAtReload})`);
  } else {
    if (nights === null) faults.push(`the page kept no count of nights when the night ended (kept: ${kept ?? "nothing"})`);
    else if (nights < 1) faults.push(`the night that ended was not counted: the page kept ${nights} nights`);
    if (nights !== null && (nightsThen === null || nightsThen < nights)) faults.push(`loaded anew, the page held ${nightsThen ?? "no"} nights where ${nights} were kept`);
    if (writes !== undefined && writes !== 1) faults.push(`the page wrote its memory ${writes} times by the night's end, where once is asked`);
  }
  for (const [name, r, n] of [["in the same page", sat, nights], ["on the page loaded anew", reloaded, nightsThen]]) {
    if (!r || !r.sitShown) faults.push(`${name}: no "Sit down" to press`);
    else if (!r.seated) faults.push(`${name}: "Sit down" was pressed and nobody was seated`);
    else {
      if (!r.firstLine) faults.push(`${name}: seated, and no line began`);
      if (n !== null && r.night !== n + 1) faults.push(refused ? `${name}, storage refused: night ${r.night}, where night ${n + 1} is asked` : `${name}: night ${r.night}, where ${n} nights were kept and the next is ${n + 1}`);
    }
  }
  return faults;
};
