// The plan of tools/fit.mjs: the video bit rate at which a clip's file comes out under a size limit, with its
// sound kept as it is. Pure.

/** The least video bit rate a fitted clip may have, in kbit/s: under it the picture is not worth keeping. */
export const FLOOR_KBPS = 300;
/** The part of the limit left unused, for the container's own bytes and the encoder's overshoot. */
export const HEADROOM = 0.04;

/**
 * `bytes`: the file now. `seconds`: its length. `audioBytes`: the bytes of its sound stream (0 with none).
 * `limitBytes`: what the file may not pass. Returns { needed, videoKbps, budgetBytes }; needed false when the
 * file is under the limit already. Throws when the limit leaves the picture under FLOOR_KBPS.
 */
export const fitPlan = ({ bytes, seconds, audioBytes = 0, limitBytes, headroom = HEADROOM, floorKbps = FLOOR_KBPS }) => {
  if (!(bytes > 0) || !(seconds > 0) || !(limitBytes > 0) || audioBytes < 0) throw new Error("fitPlan needs a file's bytes, its seconds and a limit, all over 0.");
  if (bytes <= limitBytes) return { needed: false, videoKbps: null, budgetBytes: limitBytes };
  const budgetBytes = Math.floor(limitBytes * (1 - headroom));
  const videoKbps = Math.floor(((budgetBytes - audioBytes) * 8) / seconds / 1000);
  if (!(videoKbps >= floorKbps)) throw new Error(`The limit leaves ${Math.max(0, videoKbps)} kbit/s for the picture of a ${seconds.toFixed(1)} s clip, under the floor of ${floorKbps}: cut the clip in parts instead.`);
  return { needed: true, videoKbps, budgetBytes };
};
