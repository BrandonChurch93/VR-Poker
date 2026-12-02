// The blind description of a kept sound take (kit/12-SOUND.md, section 6; kit/addenda/006, the manager's call M12).
// Pure: what was asked and answered in; what happens next out. The asking itself is done by the buyer with a tool
// that takes audio and costs no ElevenLabs credits; what the tool says is STATED by a tool, never a hearing.

/** How many times a file is described when its first description fails it. */
export const ASKS = 3;

/**
 * `asks`: the descriptions of one file in the order they were asked, each { fails: true | false }.
 * `fails` is true when the description names something in the row's `must_not` or misses the thing in its
 * `sounds_like`. The rule of kit/addenda/006, section 3:
 * - a first description that passes: the take passes this check;
 * - a first description that fails is not yet a failed take: the same file is described twice more;
 * - the take fails only if at least two of the three fail it (then it is remade once, at once);
 * - if only one of the three failed, the take passes and is named at Review stop 2 among those to listen to first.
 */
export const descriptionVerdict = (asks) => {
  if (!asks.length) return { state: "not run", pass: null, askAgain: 0, remake: false, listenFirst: false, failed: 0 };
  const three = asks.slice(0, ASKS);
  const failed = three.filter((a) => a.fails).length;
  if (!three[0].fails) return { state: "passed", pass: true, askAgain: 0, remake: false, listenFirst: false, failed: 0 };
  if (three.length < ASKS) return { state: "asked again", pass: null, askAgain: ASKS - three.length, remake: false, listenFirst: false, failed };
  if (failed >= 2) return { state: "failed", pass: false, askAgain: 0, remake: true, listenFirst: false, failed };
  return { state: "passed, described three times and failed once", pass: true, askAgain: 0, remake: false, listenFirst: true, failed };
};

/** What the ledger row's note gets when the three descriptions fail the take: the words the plan reads (checksSay). */
export const descriptionNote = (verdict, when) => (verdict.remake ? `blind description, asked ${ASKS} times and failed ${verdict.failed} (${when}; kit/addenda/006): check not passed: blind description` : null);

/** A file is described only after its measured checks pass (kit/addenda/006, section 3, "Order"). */
export const mayDescribe = (checksWord) => checksWord === "passed";
