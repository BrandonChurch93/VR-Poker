// The 29 named conditions of script/moments.json, each as a function of the game's state
// (kit/11-TALK.md, section 3). The words of each are in the data and are printed in the trigger list.
import type { Happening, Man, Seat, TableView } from "./facts";

export interface ConditionFacts {
  /** The happening that set the moment off. */
  h: Happening;
  view: TableView;
  phase: "early" | "middle" | "late";
  round: "none" | "before_draw" | "after_draw";
  drawState: "opens" | "your_turn" | null;
  vinceHasWon: boolean;
  /** How many times "Who dealt this?" has been answered tonight. */
  answersTonight: number;
  /** The teller of the story that is being told or is paused. */
  teller: Man | null;
  storyTold(momentId: string): boolean;
  sirenPassing: boolean;
  /** The seats that called the last bet or raise. */
  callers: readonly Seat[];
}

type Test = (f: ConditionFacts) => boolean;
const swap = (count: number): Test => (f) => f.h.count === count;

const TESTS: Record<string, Test> = {
  "swap=0": swap(0),
  "swap=1": swap(1),
  "swap=2": swap(2),
  "swap=3": swap(3),
  "draw=opens": (f) => f.drawState === "opens",
  "draw=your_turn": (f) => f.drawState === "your_turn",
  "round=before_draw": (f) => f.round === "before_draw",
  "round=after_draw": (f) => f.round === "after_draw",
  "last_bet_by=Donnie": (f) => f.h.raised === "Donnie",
  vince_has_won_tonight: (f) => f.vinceHasWon,
  "tie=high_card": (f) => f.h.tie === "high_card",
  "tie=exact": (f) => f.h.tie === "exact",
  "you_hold=less_than_pair": (f) => f.view.handKind("You") === "nothing",
  "you_hold=one_pair": (f) => f.view.handKind("You") === "pair",
  "vince_saw=strong": (f) => f.h.saw === "strong",
  "vince_saw=weak": (f) => f.h.saw === "weak",
  "caller=Sal": (f) => f.callers.includes("Sal"),
  "donnie=bluffing": (f) => f.view.bluffing("Donnie"),
  "donnie=strong": (f) => f.view.strength("Donnie") === "strong" && !f.view.bluffing("Donnie"),
  "phase=early": (f) => f.phase === "early",
  "phase=middle": (f) => f.phase === "middle",
  "phase=late": (f) => f.phase === "late",
  not_first_answer_tonight: (f) => f.answersTonight > 0,
  "teller=Donnie": (f) => f.teller === "Donnie",
  "before_story=D2.m04": (f) => !f.storyTold("D2.m04"),
  siren_passing: (f) => f.sirenPassing,
  donnie_not_bluffing: (f) => !f.view.bluffing("Donnie"),
  "sal=bald": (f) => f.view.salBald(),
  "donnie_mustache=whole": (f) => f.view.donnieMustacheWhole(),
};

export const CONDITION_NAMES: readonly string[] = Object.keys(TESTS);

/** Is the named condition true now? A name the engine does not know stops the build: it is never guessed. */
export const conditionTrue = (name: string, facts: ConditionFacts): boolean => {
  const test = TESTS[name];
  if (!test) throw new Error(`talk: script/moments.json names a condition the engine does not know: ${name}`);
  return test(facts);
};
