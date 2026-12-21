type Key = Pick<KeyboardEvent, "key" | "code" | "shiftKey">;

// Poker shortcuts use the printed letter. Do the same for mouse hands so an
// AZERTY A (physical KeyQ) pays the ante instead of switching hands.
export const mouseCode = ({ key, code }: Key): string =>
  /^[a-zA-Z]$/.test(key) ? "Key" + key.toUpperCase() : code;

// Keyup can arrive after the user changed modifiers or keyboard layouts.
// Release the action taken on keydown, not whatever the key now spells.
export function heldMouseKeys(leanCodes: readonly string[]) {
  const held = new Map<string, string>();
  let shiftedLean: string | null = null;
  return {
    down(e: Key, action: string) {
      held.set(e.code, action);
      if (e.shiftKey && leanCodes.includes(action)) shiftedLean = e.code;
    },
    up(e: Key) {
      const physical = shiftedLean !== null && e.key === "Shift" && !e.shiftKey ? shiftedLean : e.code;
      if (physical === shiftedLean) shiftedLean = null;
      const action = held.get(physical);
      held.delete(physical);
      return action;
    },
    releaseAll() {
      const actions = [...held.values()];
      held.clear();
      shiftedLean = null;
      return actions;
    },
  };
}
