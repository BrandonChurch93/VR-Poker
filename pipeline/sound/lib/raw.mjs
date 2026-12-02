// Raw 16-bit sound carries no header, so nothing in the file says how many channels it has.
// The manager's measure (Dec 1, 2026, 11:47 PM MT): in two-channel sound, the two samples of a pair differ
// less than the last sample of one pair and the first of the next; one channel read as two gives about 1.

/** Mean step inside a pair over mean step across pairs, on interleaved 16-bit samples. */
export const channelRatio = (bytes) => {
  const n = Math.floor(bytes.length / 2);
  let inside = 0;
  let across = 0;
  let pairs = 0;
  for (let i = 0; i + 2 < n; i += 2) {
    const a = bytes.readInt16LE(i * 2);
    const b = bytes.readInt16LE(i * 2 + 2);
    const c = bytes.readInt16LE(i * 2 + 4);
    inside += Math.abs(a - b);
    across += Math.abs(b - c);
    pairs++;
  }
  return pairs && across > 0 ? inside / across : NaN;
};

/** What the ratio says: two channels when clearly under 1; otherwise not proven either way. */
export const ratioSays = (ratio) => (Number.isFinite(ratio) && ratio <= 0.9 ? "two channels" : "UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)");
