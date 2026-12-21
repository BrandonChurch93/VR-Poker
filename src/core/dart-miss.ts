// The room knows whether Vince returned this dart. A timestamp is not an
// identity: a second impact or a scripted thing can share the same tick.
// Follow only the objects made for that miss, not a replay field or a
// world-wide latch. Fresh objects of another night cannot match.
const misses = new WeakSet<object>();

export const markVinceMiss = (row: object): void => { misses.add(row); };
export const isVinceMiss = (row: object): boolean => misses.has(row);
