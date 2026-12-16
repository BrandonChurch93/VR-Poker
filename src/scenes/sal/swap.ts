// SAL'S OWN EXCHANGE: THE CARDS HE GIVES UP STAY IN HIS LEFT HAND UNTIL HE LETS THEM GO (the lead's B8546,
// B8682 and B8698, Dec 16, 2026: "retain the existing game timing everywhere and fit the appropriate swap into
// the draw"; "no unheld travel except a visible release to the pile").
//
// His action "dealer draws" is 20 puppet steps and is not changed: no step is added, no pose, and the deal of
// his fresh cards lets go on the steps it did (src/scenes/sal/draw.ts). What is told here is only WHEN his left
// hand, which has his fan when the action begins, lets go of each card he gives up: one a tick, on the first
// ticks of the action, while that hand stands at its first step.
//
// WHY NOT LATER, ONE A PUPPET STEP (tried first; MEASURED, seeds 2 and 1987): his left hand's own steps on the
// way to the deck are 35, 61, 56, 96 and 89 mm, so a card still in that hand went up to 97 mm in a tick against
// the house bar of 60 mm for a thing a man moves; and the hand is no nearer the pile on any of those steps (285
// to 330 mm). Let go on the first step the cards never ride a step of his hand.
//
// MEASURED before (a probe with the real drawer, the night of seed 2, his exchange of three at tick 6335): the
// cards he gave up went with his whole fan to his row by no hand (56 to 87 mm from his left hold on the first
// tick, 219 to 229 mm by tick +17), rose from the row at +21 and went to the pile 150 to 336 mm from both holds.
// His right shoulder is 717 to 725 mm from his row and 833 to 840 mm from the pile, with an arm of 545 mm and a
// hold 76 mm past the wrist: the right hand reaches neither. His left shoulder is 597 to 621 mm from the pile.

/** The switch, for a test that plays the night as it was. */
export const SAL_SWAP = { on: true };

/** The action of his own exchange (src/scenes/sal/puppet/actions.ts; not changed). */
export const SWAP_ACTION = "dealer draws";

/** The tick of that action, counted from its first, on which his left hand lets go of the first, second and third card he gives up: all inside its first puppet step. */
export const SWAP_LET_GO_TICKS: readonly number[] = [0, 1, 2];

/** The tick (from the action's first) of the `nth` card of `of` he gives up, or -1 when his hand has none for it (more than three). */
export const swapLetGoTick = (nth: number, of: number): number => (of >= 1 && of <= SWAP_LET_GO_TICKS.length && nth >= 0 && nth < of ? SWAP_LET_GO_TICKS[nth]! : -1);
