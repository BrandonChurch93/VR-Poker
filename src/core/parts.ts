// How a stand-in flags itself (kit/05-ARCHITECTURE.md, Placeholders; src/core/CONTRACT.md, section F).
// A stand-in is a plain placeholder for a part of parts/PARTS.json. It must say so in code, so that the
// `standins` diagnostic view paints it and `npm run parts` finds it. Two calls, both with the part's id
// written out as a plain string (the parts check reads the source for them):
//   standIn("sal.body")                    in any code path that stands in for a part that is not a shape
//   stage.standIn("sal.body", object)      for a shape: marks the object and everything under it
// When the part is built, the call is deleted. A call left behind fails the parts check.

/** The colour the `standins` view paints a flagged shape, and the name of the mark on the object. */
export const STAND_IN_COLOUR = 0xff00c8;
export const STAND_IN_MARK = "standIn";

const seen = new Set<string>();

/** Flags a code path as the stand-in of a part. Returns the id, so it can sit inside an expression. */
export const standIn = (partId: string): string => {
  seen.add(partId);
  return partId;
};

interface Markable {
  userData: Record<string, unknown>;
  traverse?(visit: (o: Markable) => void): void;
}
/** Flags a shape, and everything under it, as the stand-in of a part. Stage.standIn calls this. */
export const markStandIn = (partId: string, object: Markable): void => {
  standIn(partId);
  const mark = (o: Markable) => void (o.userData[STAND_IN_MARK] = partId);
  if (object.traverse) object.traverse(mark);
  else mark(object);
};

/** Every part flagged since the page loaded, sorted. info().standIns of the frame interface. */
export const standInsSeen = (): string[] => [...seen].sort();
