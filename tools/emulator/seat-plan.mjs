// The lines of tools/emulator/seat.mjs, in the words of kit/09-QA-GAUNTLET.md, row 14. Pure: it reads what one
// session of each input gave. PASS means the emulator did it; a headset is never measured here.
export const PASS = "PASS";
export const FAIL = "FAIL";
const line = (state, name, words) => ({ state, name, words });
const names = { hand: "tracked-hand input", controller: "controllers" };
const kindOf = { hand: "tracked", controller: "controller" };
/** How far the felt may be from `seat.eyeAboveTableM` below the eyes, metres: a hundredth of a millimetre. */
export const SEAT_SLACK_M = 1e-5;

export const seatLines = (sessions, { eyeAboveTableM, hand = true }) => {
  const out = [];
  for (const s of sessions) {
    const by = names[s.input] ?? s.input;
    if (s.failed) {
      out.push(line(FAIL, `"Sit down" starts an immersive session (${by})`, `the run failed: ${s.failed}`));
      continue;
    }
    // "Sit down" starts an immersive session
    {
      const faults = [];
      if (s.before?.on !== false) faults.push("a session was on before the press");
      if (!s.asked) faults.push("the page asked the browser for no session");
      else if (!/^immersive-/.test(s.asked.mode)) faults.push(`the page asked for "${s.asked.mode}", not an immersive session`);
      else if (!s.asked.given) faults.push("the browser gave no session");
      if (s.state?.on !== true || s.state?.presenting !== true) faults.push(`the page's own state: on ${s.state?.on}, presenting ${s.state?.presenting}`);
      if (s.page !== "seated") faults.push(`the page shows "${s.page}", not "seated"`);
      out.push(line(faults.length ? FAIL : PASS, `"Sit down" starts an immersive session (${by})`, faults.length ? faults.join("; ") : `a real click on "Sit down"; the page asked for "${s.asked.mode}" (${s.asked.requiredFeatures.join(", ") || "no required feature"}) and presents it; the page shows "seated"`));
    }
    // the table sits `seat.eyeAboveTableM` below the eyes
    {
      const name = `the table sits \`seat.eyeAboveTableM\` below the eyes (${by})`;
      const off = Number.isFinite(s.eyesAboveFeltM) ? Math.abs(s.eyesAboveFeltM - eyeAboveTableM) : NaN;
      if (!s.state?.seat || !Number.isFinite(off)) out.push(line(FAIL, name, "the session placed no seat"));
      else if (s.state.seated !== 1) out.push(line(FAIL, name, `the seat was placed ${s.state.seated} times, not once`));
      else out.push(line(off <= SEAT_SLACK_M ? PASS : FAIL, name, `the felt is ${s.eyesAboveFeltM.toFixed(5)} m below the emulated eyes (set ${s.headSet.p[1]} m up, turned 30 degrees); seat.eyeAboveTableM is ${eyeAboveTableM}; off by ${(off * 1000).toFixed(4)} mm`));
    }
    // a scripted hand plays a whole hand with ...
    if (hand) {
      const name = `a scripted hand plays a whole hand with ${by}`;
      const p = s.played;
      const faults = [];
      if (!p) faults.push("nothing was played");
      else {
        if (p.stopped !== "hand_ended") faults.push(`the hand did not end in ${p.to - p.from} ticks`);
        const want = kindOf[s.input];
        const other = Object.entries(p.kinds).filter(([k]) => k !== want);
        if (other.length) faults.push(`not every hand on every tick was ${want}: ${other.map(([k, n]) => `${n} ${k}`).join(", ")}`);
        if (p.frames !== p.to - p.from) faults.push(`${p.frames} frames of the session for ${p.to - p.from} ticks`);
        if (s.errors?.length) faults.push(`${s.errors.length} page errors: ${s.errors[0]}`);
      }
      out.push(line(faults.length ? FAIL : PASS, name, faults.length ? faults.join("; ") : `the hand ended at tick ${p.to - 1} (${p.happenings.join(" ")}); ${p.to - p.from} ticks, one frame of the session each, every hand on every tick ${kindOf[s.input]}; ${s.stills.length} stills`));
    }
  }
  const have = new Set(sessions.map((s) => s.input));
  for (const input of ["hand", "controller"]) if (!have.has(input)) out.push(line(FAIL, `a scripted hand plays a whole hand with ${names[input]}`, "not run"));
  return out;
};

export const lastLine = (lines) => {
  const fail = lines.filter((l) => l.state !== PASS).length;
  return fail === 0 ? `Emulator seat: PASS, ${lines.length} lines (an emulator, not a headset).` : `Emulator seat: FAIL, ${fail} of ${lines.length} lines not passed.`;
};
