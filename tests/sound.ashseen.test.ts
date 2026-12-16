// NO ASH HEARD THAT IS NOT SEEN (the lead's B8468, Dec 16, 2026: "remove the false ash-tap sound unless the actually
// selected body clip has a visible ash tap at that mark. Keep all genuine ashtray events; no changing body map or clock").
//
// WHAT IS ASKED: the men's marks play cigar.ash only where the body the page draws taps the ash. By the built man's
// own rule (playedFor, src/scenes/sal/built/played.ts) and his own record (record.seated.film.json, read and not
// changed): every performance a way of "puff his cigar" plays, and his tell's, holds no pose named for the ash; the
// performances that do hold one are started by no way of the puff. So no row of MARK_SOUNDS names cigar.ash. The day
// a played way of the puff taps the ash, the first bar goes red: the row is due back, at that performance's step.
// The sound cigar.ash itself is kept: the player's lit cigar pressed out in the ashtray (tests/sound.cigarsays.test.ts).
//
// WHAT THIS DOES NOT SHOW: the picture. The record's pose names are STATED by the file; nothing was looked at.
// MEASURED in Node; a real headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import record from "../src/scenes/sal/built/record.seated.film.json";
import { playedFor, TELL_ACTION, TELL_PERFORMANCE } from "../src/scenes/sal/built/played";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { MARK_SOUNDS } from "../src/sound/system";

const performances = (record as unknown as { actions: { performances: { name: string; heldNames: string[] }[] } }).actions.performances;
const names = new Set(performances.map((p) => p.name));
const ashIn = (name: string) => (performances.find((p) => p.name === name)?.heldNames ?? []).filter((pose) => /^ash_/.test(pose));

describe("the ash is heard only where the drawn body taps it (B8468)", () => {
  it("no performance a way of the puff plays, nor his tell's, holds a pose of the ash; the ones that do are played by no way of it; no row of the men's marks names cigar.ash", () => {
    expect(TELL_ACTION).toBe("puff his cigar");
    const ways = ACTIONS[TELL_ACTION]!.variants;
    expect(ways).toBe(3);
    const played = Array.from({ length: ways }, (_, v) => playedFor(TELL_ACTION, v, names));
    expect(played.map((p) => p.kind)).toEqual(["PLAYS", "PLAYS", "PLAYS"]);
    const shown = [...played.map((p) => p.name!), TELL_PERFORMANCE];
    for (const name of shown) {
      expect(names.has(name), name).toBe(true);
      expect(ashIn(name), name).toEqual([]);
    }
    // The record does hold a tap of the ash, in performances the puff does not play.
    const tapping = performances.filter((p) => ashIn(p.name).length > 0).map((p) => p.name);
    expect(tapping.length).toBeGreaterThan(0);
    for (const name of tapping) expect(shown.includes(name), name).toBe(false);
    expect(MARK_SOUNDS.filter((r) => r.id === "cigar.ash")).toEqual([]);
    console.log(`MEASURED: the puff plays ${played.map((p) => p.name).join(", ")} and the tell ${TELL_PERFORMANCE}: 0 poses of the ash; the record's tapping performances, none of them played by the puff: ${tapping.join(", ")}`);
  });
});
