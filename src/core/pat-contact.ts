import type { HandSide, Vec3 } from "./world";

// A pat can be named after the wrist has left. Follow its exact action,
// sound hook and game request, never another input sharing the same tick.
// Only the queued gesture needs this small receipt across a saved frame.
export type PatContact = { side: HandSide; at: Vec3 };
const contacts = new WeakMap<object, PatContact>();
export const patContact = (row: object) => contacts.get(row);
export const notePat = (row: object, contact: PatContact): void => { contacts.set(row, contact); };
export function carryPat(from: object, to: object): void {
  const contact = contacts.get(from);
  if (contact) contacts.set(to, contact);
}
