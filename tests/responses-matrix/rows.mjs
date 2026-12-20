// Each entry is an allowlist, never evidence. Only actual started lines
// from a passing case in that file may be credited. Alternatives sharing
// a file are kept separate (notably B4 vs free folds and D3 vs a stare).
const qa = name => "hands.qa5-" + name;
const route = (file, ids, how, title = /.*/) => ({
  file: "tests/" + file + ".test.ts", ids: ids.split(" "), how, title,
});
const same = (file, ids, how, title) => {
  const r = route(qa(file), ids, how, title);
  return { mouse: r, scripted: r };
};
const pair = (mouse, scripted) => ({ mouse, scripted });
const drinks = (ids, how) => pair(route(qa("whiskey"), ids, how), route(qa("scripted-whiskey"), ids, how));
const look = (ids, how) => pair(route(qa("gaze"), ids, how), route(qa("scripted-gaze"), ids, how));
const contact = (ids, how) => pair(
  route(qa("land"), ids, how + "; live mouse after setup", /^mouse .* land once/),
  route(qa("land"), ids, how + "; scripted joints compiled from mouse solver after setup", /^ScriptRow .* land once/),
);
const stake = route("responses-matrix/keys", "B12.09 B12.10",
  "Two shortcut losses, then hold and release ring past line; no shortcut in offer/stake");

export const routes = {
  B2: same("bet-reply", "B2.01 B2.02 B2.03", "Ante, bet ten, win uncalled", /first win/),
  B3: same("loss-reply", "B3.01", "Check, swap one, check, show, lose small pot"),
  B4: same("fold-reply", "B4.01 B4.04", "Ante and fold eight times; fifth and eighth replies"),
  B5: same("all-in", "B5.07", "Shortcut lead-in; drag final two tens separately to call all in"),
  B6: pair(
    route("player-answer-path/mouse-delay", "B6.01 B6.04 B6.08", "Drag one short; wait through all nudges"),
    route("hands.qa4", "B6.01 B6.04 B6.08", "Lay one short; wait through all nudges", /short stays live/)),
  B7: same("expose", "B7.11", "Turn fan into view; Vince bets vs private control"),
  B8: pair(
    route(qa("peek-mouse"), "B8.01 B8.03 B8.06 B8.10", "Lean and aim at neighbour without grabbing"),
    route(qa("peek-scripted"), "B8.01 B8.03 B8.06 B8.10", "JSON head track to lean endpoints; no grab")),
  B9: same("missing-money", "B9.01", "Take pot money; check it returns", /^pot by/),
  B11: same("watch-rank", "B11.02 B11.05", "Read ranking card or watch at unpaid ante"),
  B12: pair(stake, stake),
  B13: same("bluff", "B13.01 B13.02", "Reveal winning bluff after all fold", /reveals the winning bluff/),
  C1: drinks("C1.01 C1.03", "Raise and tip whiskey for four sips"),
  C2: pair(
    route(qa("overfill"), "C2.01 C2.03 C2.04 C2.05 C2.09 C2.10", "Tip bottle into own glass to overflow or pour for Sal/Vince"),
    route("responses-matrix/pour", "C2.12", "Scripted grip and wrist tip into Donnie’s glass")),
  C3: drinks("C3.06 C3.07 C3.08 C3.09", "Raise for Vince or toast the table"),
  C4: pair(
    route("responses-matrix/beer", "C4.03 C4.05", "Lean to case, use opener, F then T to drink same beer"),
    route(qa("scripted-beer"), "C4.03 C4.05", "Finger samples take, open and drink same beer")),
  C5: same("glass-over", "C5.02 C5.04", "Bottle impact tips glass, vs miss control", /impact/),
  C6: same("peanut", "C6.01 C6.02 C6.03 C6.04 C6.07 C6.11", "Eat a peanut or throw at a man"),
  C7: same("dice-lighter", "C7.02", "Roll rather than lay the die", /^roll by/),
  C8: same("lamp", "C8.01 C8.02 C8.03 C8.04 C8.05", "Reach, pull lamp off and back on", /right hand/),
  C9: same("dice-lighter", "C9.01", "Flick lighter at first prompt", /^flick by/),
  C10: same("throw", "C10.01 C10.05 C10.06 C10.06a C10.07", "Throw cash or fan at a man", /cash|cards/),
  C11: look("C11.01 C11.06 C11.10", "Sustain gaze on a man"),
  C12: look("C12.01 C12.04 C12.05", "Lean away or look at pink light"),
  C14: contact("C14.01 C14.07", "Touch Sal’s crown during delivery or Vince’s jacket"),
  C15: pair(
    route("cigar-noticed/notice", "C15.03 C15.04 C15.05", "Open box, cut, light and draw", /^(?:'mouse'|mouse): C15 follows lighting the cut cigar, with a real first draw$/),
    route("cigar-noticed/notice", "C15.03 C15.04 C15.05", "Finger samples open box, cut, light and draw", /^(?:'finger samples'|finger samples): C15 follows lighting the cut cigar, with a real first draw$/)),
  D3: same("story-gaze", "D3.23", "Physical scripted lead-in; look away during Donnie’s story", /turns away/),
  shop: pair(
    route("hands.mouse-string", "G4.16 G4.17", "Buy firecrackers on house card; light string on felt"),
    route("hands.scripted-card", "C9.01", "Tap felt card, buy lighter, squeeze delivered item", /felt card: cancel/)),
  hands: contact("H1.09", "Pat Donnie"),
};
