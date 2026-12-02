// The checked word times of the voice files, in the shape the captions read (src/talk/captions.ts,
// useWordTimes: items[row].timing = { passed, words }), made from what the sound gives for each line
// (sound.lineTiming(lineId), src/sound). The page asks the sound; it does not fetch the list of sounds again.

/** The list for useWordTimes: every line the sound has timing for, and no other. */
export const wordTimesList = (lineIds: Iterable<string>, lineTiming: (lineId: string) => unknown): { items: Record<string, { timing: unknown }> } => {
  const items: Record<string, { timing: unknown }> = {};
  for (const lineId of lineIds) {
    const timing = lineTiming(lineId);
    if (timing !== undefined && timing !== null) items[lineId] = { timing };
  }
  return { items };
};
