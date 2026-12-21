import { expect, it } from "vitest";
import { heldMouseKeys, mouseCode } from "../src/hands/desktop-letters";

const press = (key: string, code: string, shiftKey = false) => ({ key, code, shiftKey });

it("uses printed ASCII letters for both sets of shortcuts, not just A/Q", () => {
  for (const [key, code, want] of [
    ["a", "KeyQ", "KeyA"], ["Q", "KeyA", "KeyQ"], ["b", "KeyT", "KeyB"],
    ["W", "KeyZ", "KeyW"], ["z", "KeyW", "KeyZ"], ["s", "Semicolon", "KeyS"],
    ["A", "KeyA", "KeyA"], ["й", "KeyQ", "KeyQ"], [";", "KeyZ", "KeyZ"],
    [" ", "Space", "Space"], ["Tab", "Tab", "Tab"], ["~", "Backquote", "Backquote"],
  ]) expect(mouseCode(press(key, code))).toBe(want);
});

it("releases the original action once even after a layout change or blur", () => {
  const held = heldMouseKeys(["KeyE"]);
  const down = press("t", "KeyK");
  held.down(down, mouseCode(down));
  expect(held.up(press("k", "KeyK"))).toBe("KeyT");
  expect(held.up(down)).toBeUndefined();
  held.down(down, mouseCode(down));
  const lean = press("E", "KeyD", true);
  held.down(lean, mouseCode(lean));
  expect(held.releaseAll()).toEqual(["KeyT", "KeyE"]);
  expect(held.up(press("Shift", "ShiftLeft"))).toBeUndefined();
  expect(held.up(lean)).toBeUndefined();
});

it("either half ends Shift+E but Shift released later does not end ordinary E", () => {
  const held = heldMouseKeys(["KeyE"]);
  const lean = press("E", "KeyD", true);
  const shiftUp = press("Shift", "ShiftRight");
  held.down(lean, mouseCode(lean));
  expect(held.up(shiftUp)).toBe("KeyE");
  expect(held.up(lean)).toBeUndefined();
  held.down(lean, mouseCode(lean));
  expect(held.up(lean)).toBe("KeyE");
  expect(held.up(shiftUp)).toBeUndefined();
  held.down(press("e", "KeyD"), "KeyE");
  expect(held.up(shiftUp)).toBeUndefined();
  expect(held.up(lean)).toBe("KeyE");
});
