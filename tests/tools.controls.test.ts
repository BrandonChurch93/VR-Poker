// tools/controls.mjs: the record of what the page hears from real controls (B8057). Here the list of acts and
// the words of a record, with MADE-UP rows: no page, no file, no wall-time wait.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { ACTS, linesOf } from "../tools/lib/controls-plan.mjs";

describe("the acts done by real controls", () => {
  it("each act has a name, its control in words, the rows that wait on it, and a run", () => {
    expect(ACTS.length).toBeGreaterThanOrEqual(10);
    expect(new Set(ACTS.map((a: { name: string }) => a.name)).size).toBe(ACTS.length);
    for (const a of ACTS) {
      expect(a.control.length).toBeGreaterThan(10);
      // an act with no row of the script waiting on it is one kept for its picture of the grip, and says so
      if (a.wanted.length === 0) expect(a.name).toMatch(/^house-read/);
      else expect(a.wanted.length).toBeGreaterThan(0);
      expect(typeof a.run).toBe("function");
    }
  });

  it("the tool uses the real pointer and keys only: no scripted hand, no press by name, no autoplay", () => {
    const src = readFileSync(resolve("tools/controls.mjs"), "utf8") + readFileSync(resolve("tools/lib/controls-plan.mjs"), "utf8");
    const code = src.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
    expect(code).not.toMatch(/vrPoker\.(press|hands|setAutoplay|mouse)\(/);
    expect(code).not.toMatch(/\bv\.(press|hands|setAutoplay|mouse)\(/);
    expect(code).toContain("page.mouse.down()");
    expect(code).toContain("page.keyboard.down(");
    // the keys the hands gave last (B8122) are pressed as real keys: E held to lean, T held to tip, F to turn
    for (const k of ["KeyE", "KeyT", "KeyF"]) expect(code).toContain(`"${k}"`);
    expect(ACTS.map((a: { name: string }) => a.name)).toContain("lean-bottle");
  });

  it("a record's lines say what was heard and never PASS or FAIL", () => {
    const row = {
      name: "glass", control: "press on the glass", wanted: ["sip"], fromTick: 100, toTick: 700, thing: "glass.You", took: true, roseM: 0.2,
      heard: {
        things: [{ tick: 120, what: "grabbed", id: "glass.You", on: "You" }, { tick: 130, what: "grabbed", id: "glass.You", on: "You" }],
        game: [{ tick: 300, kind: "thing_done", name: "sip", man: "Sal" }, { tick: 310, kind: "line_said" }, { tick: 400, kind: "nudge_due" }],
        lines: [{ tick: 320, lineId: "C1.01", speaker: "Sal", momentId: "C1.m01" }],
        moves: [], presses: [{ tick: 200, press: "watch.help" }],
      },
    };
    const lines = linesOf(row);
    expect(lines[0]).toBe("glass: press on the glass. Ticks 100 to 700. MEASURED: the hand took glass.You, it rose 0.200 m.");
    expect(lines[1]).toBe("  the table said: grabbed glass.You on You x2");
    expect(lines[2]).toBe("  the game heard of the player: thing_done sip Sal");
    expect(lines[3]).toBe("  the hands' reader: press watch.help");
    expect(lines[4]).toBe("  lines that began: C1.01 (C1.m01)");
    expect(lines[5]).toBe("  the script waits on: sip");
    expect(lines.join("\n")).not.toMatch(/PASS|FAIL/);
  });

  it("an act after which nothing was heard says so, and a press that took nothing says so", () => {
    expect(linesOf({ name: "house-read", control: "press on the house card", wanted: [], fromTick: 1, toTick: 2, thing: "house_card", took: true, by: "left", roseM: 0.3 }).join("\n")).toMatch(/the left hand took house_card[\s\S]*the script waits on: no row/);
    const quiet = linesOf({ name: "dice", control: "press on a die", wanted: ["dice.roll"], fromTick: 1, toTick: 2, thing: "dice.0", took: false, heard: { things: [], game: [], lines: [], moves: [], presses: [] } });
    expect(quiet[0]).toContain("MEASURED: a press on dice.0 did not take it.");
    expect(quiet.slice(1, 5)).toEqual(["  the table said: nothing", "  the game heard of the player: nothing", "  the hands' reader: nothing", "  lines that began: none"]);
    expect(linesOf({ name: "x", control: "c", wanted: ["w"], fromTick: 1, toTick: 2, stopped: "glass.You is not in the picture" })[0]).toContain("MEASURED: stopped: glass.You is not in the picture.");
    expect(linesOf({ name: "watch", control: "W", wanted: ["watch.help"], fromTick: 1, toTick: 2, helpOpened: true, helpClosed: true })[0]).toContain("MEASURED: helpOpened true, helpClosed true.");
    // the H that came too soon and the H that closed it are both printed
    expect(linesOf({ name: "watch", control: "W", wanted: ["watch.help"], fromTick: 1, toTick: 2, helpOpened: true, helpClosed: false, helpClosedByAnHFiveSecondsLater: true, watchUpAtTheEnd: false })[0]).toContain("MEASURED: helpOpened true, helpClosed false, helpClosedByAnHFiveSecondsLater true, watchUpAtTheEnd false.");
    const leaned = linesOf({ name: "lean-bottle", control: "E held", wanted: ["lean.in"], fromTick: 1, toTick: 2, thing: "whiskey_bottle", took: true, roseM: 0.1, says: { tookFromTheSeat: false, leanedM: 0.31 } });
    expect(leaned[1]).toBe("  measures: tookFromTheSeat false, leanedM 0.31");
    expect(leaned[2]).toBe("  the table said: nothing");
  });
});
