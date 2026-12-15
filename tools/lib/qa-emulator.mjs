// Row 14's evidence for tools/lib/qa-rows.mjs (kit/09-QA-GAUNTLET.md, "The headset emulator": "'Sit down' starts
// an immersive session; the table sits `seat.eyeAboveTableM` below the eyes; a scripted hand plays a whole hand
// with tracked-hand input and again with controllers"; evidence "Stills; `state()`"), from the records of
// tools/emulator/hands-play.mjs --input controller and tools/emulator/seat.mjs. Pure.
// A record counts only when it is of this commit. A red record fails the row; a whole one names its file and
// takes the row's lack away. It never makes the row PASS: the row is run at the live address, and it is not.
export const CONTROLLERS_LACK = "a whole hand played with controllers in the emulator";
export const SEAT_LACK = "stills of the session and the seat's height read against `seat.eyeAboveTableM`";

const sameCommit = (of, head) => {
  const a = String(of ?? "");
  const b = String(head ?? "");
  return a.length >= 7 && b.length >= 7 && (a.startsWith(b) || b.startsWith(a));
};

/**
 * `controllers`: the record of hands-play.mjs --input controller, or null. `seat`: the record of seat.mjs, or
 * null. `head`: this commit. Gives { lines, lacks, red }: lines of evidence (a line that fails the row holds
 * ": FAIL "), the lacks that still stand, and whether a measure of this commit fails the row.
 */
export const emulatorEvidence = ({ controllers = null, seat = null } = {}, head) => {
  const lines = [];
  const lacks = [];
  let red = false;
  // again with controllers
  if (!controllers) lacks.push(CONTROLLERS_LACK);
  else if (controllers.emulator?.input !== "controller" || !Array.isArray(controllers.hands)) {
    lacks.push(CONTROLLERS_LACK);
    lines.push("a record was given for the controllers, but it is not one of tools/emulator/hands-play.mjs --input controller: not read");
  } else if (!sameCommit(controllers.commit, head)) {
    lacks.push(CONTROLLERS_LACK);
    lines.push(`a controllers record of commit ${controllers.commit ?? "none"} was given: not of this commit, not read`);
  } else {
    const hands = controllers.hands;
    const ended = hands.filter((h) => h.handEnded === true);
    const ok = hands.length > 0 && ended.length === hands.length && controllers.gate?.aWholeHandReachedItsEnd === true;
    if (!ok) red = true;
    lines.push(`a whole hand with controllers in the emulator (${controllers.emulator.profile}; an emulator, not a headset): ${ok ? "" : "FAIL "}${ended.length} of ${hands.length} hands reached their end${ended.length ? ` (${ended.map((h) => `seed ${h.seed} at tick ${h.endedAtTick}`).join(", ")})` : ""}; tools/emulator/hands-play.mjs --input controller, commit ${controllers.commit}`);
  }
  // Stills; state(): the session, the seat, a hand by each input on the game's own page
  if (!seat) lacks.push(SEAT_LACK);
  else if (!Array.isArray(seat.lines) || !Array.isArray(seat.sessions)) {
    lacks.push(SEAT_LACK);
    lines.push("a record was given for the seat, but it is not one of tools/emulator/seat.mjs: not read");
  } else if (!sameCommit(seat.commit, head)) {
    lacks.push(SEAT_LACK);
    lines.push(`a seat record of commit ${seat.commit ?? "none"} was given: not of this commit, not read`);
  } else {
    const stills = seat.sessions.flatMap((s) => s.stills ?? []);
    for (const l of seat.lines) {
      const pass = l.state === "PASS";
      if (!pass) red = true;
      lines.push(`in the emulator, on the game's own page: ${l.name}: ${pass ? "" : "FAIL "}${l.words}`);
    }
    if (!seat.lines.length) lacks.push(SEAT_LACK);
    else if (!stills.length) lacks.push("stills of the session in the emulator: the seat record names none");
    else lines.push(`${stills.length} stills of the sessions (${stills.join(", ")}); nobody has read them by eye; tools/emulator/seat.mjs, commit ${seat.commit}`);
  }
  return { lines, lacks, red };
};
