// What a visitor with mouse hands does next, from the page's own state (kit/09-QA-GAUNTLET.md, row 3: "One
// whole hand by mouse hands"). Plain reckoning, no browser: tools/visitor.mjs does the step with real pointer
// events, tests/tools.visitor.test.ts reads this file alone.
//
// The visitor plays the plainest whole hand the rules allow: he antes, checks where nothing is bet and calls
// where something is, keeps all five at the draw, and shows. He never raises and never folds; where he has
// too few loose stacks for what is asked, the plan says so by name and the pass stops there, not passed.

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
 * The player's stacks that lie on his own side of the line, in the order a hand can take them: his stacks stand
 * in piles, so the highest comes first (the top of a pile), and of two as high the one nearer the line.
 */
export const looseStacks = (things, lineRadius) =>
  things
    .filter((t) => /^stack\.You\.\d+$/.test(t.id) && flat(t.p) > lineRadius)
    .sort((a, b) => Math.round((b.p[1] - a.p[1]) * 1000) || flat(a.p) - flat(b.p) || a.id.localeCompare(b.id))
    .map((t) => t.id);

/**
 * The next step. `pending` is state().game.pending, `view` state().game.view, `things` state().things.
 * Answers: wait (not the player's turn), push (ante or call, with the stacks to carry), knock (check),
 * keep (all five at the draw), show, done (the hand asked for is over), or stop with the reason.
 */
export const planOf = ({ pending, view, things, anteStacks, lineRadius, hand = 1 }) => {
  if (!view) return { do: "wait", why: "the night has not started" };
  if (view.nightOver) return view.handNumber > hand || view.showdown ? { do: "done", why: "the night ended with the hand" } : { do: "stop", why: `the night ended in hand ${view.handNumber} before it was played out (${view.nightEndReason})` };
  if (view.handNumber > hand) return { do: "done", why: `hand ${view.handNumber} has started` };
  if (!pending || pending.actor !== "You") return { do: "wait", why: pending ? `${pending.actor}: ${pending.what}` : "nobody is asked" };
  const loose = looseStacks(things, lineRadius);
  const push = (stacks, why) =>
    loose.length >= stacks ? { do: "push", why, stacks, ids: loose.slice(0, stacks) } : { do: "stop", why: `${why} asks ${stacks} stacks and ${loose.length} lie loose on the player's side: a roll would have to be broken, which this pass does not do` };
  switch (pending.what) {
    case "ante":
      return push(anteStacks, "ante");
    case "turn":
      return view.toCallStacks === 0 ? { do: "knock", why: "check" } : push(view.toCallStacks, "call");
    case "draw":
      return { do: "keep", why: "keep all five" };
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
