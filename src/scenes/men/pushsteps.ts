// The push clips' steps of touch and let go: a table by itself, so that what reads it alone (each man's played.ts,
// for the going-over: src/scenes/men/drawn.ts, `Book.touchOf`) does not take in the reach's own drawing code.
/**
 * The steps of each push clip on which the hand is at the money (the touch) and at the clip's push pose (the
 * let go), from the builders' own keys: Vince's beats of pipeline/blender/vince/actions.json (bet_grab, then
 * the next bet_push; a pose is reached on the step before the sum of the beats before it), Donnie's keys of
 * pipeline/blender/donnie/actions.json (money_reach, then the next bet_push or raise_push). Two pairs: the
 * clip grabs and pushes twice. tests/men.reach.test.ts holds every push clip of both files to a row here.
 */
export const PUSH_STEPS: Readonly<Record<string, readonly (readonly [touch: number, letGo: number])[]>> = {
  "vince.action.push-a-bet.1": [[3, 10]],
  "vince.action.push-a-bet.2": [[3, 15]],
  "vince.action.push-a-bet.3": [[3, 9], [15, 20]],
  "vince.action.call.1": [[3, 10]],
  "vince.action.call.2": [[3, 15]],
  "vince.action.call.3": [[4, 12]],
  "vince.action.raise.1": [[3, 10], [17, 23]],
  "vince.action.raise.2": [[3, 16]],
  "vince.action.raise.3": [[9, 16]],
  "donnie.action.push-a-bet.1": [[5, 12]],
  "donnie.action.push-a-bet.2": [[4, 10]],
  "donnie.action.push-a-bet.3": [[6, 13]],
  "donnie.action.call.1": [[5, 11]],
  "donnie.action.call.2": [[4, 10]],
  "donnie.action.call.3": [[6, 12]],
  "donnie.action.raise.1": [[5, 12]],
  "donnie.action.raise.2": [[5, 11]],
  "donnie.action.raise.3": [[4, 10]],
};
