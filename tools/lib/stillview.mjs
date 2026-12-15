// Whether a still may be drawn at the view it was asked at. The page's `still` draws from the player's eyes when
// it is given a name its scene does not know (src/capture/api.ts), so a tool that passed the name on would write
// "view sal.seat" over a frame drawn from the eyes. Pure: `views` is window.vrPoker.info().views after the take.

/** Null when `view` can be drawn as asked; otherwise the words of the refusal. */
export const viewRefusal = (view, views) => {
  if (view === "eyes") return null;
  const named = Array.isArray(views) ? views : [];
  if (!named.length) return `the page names no view for this scene, so ${view} cannot be drawn as asked; only eyes (the player's own) can`;
  if (named.includes(view)) return null;
  return `the page has no view named ${view} for this scene: it would be drawn from the player's eyes under that name. Its views: ${named.join(", ")}, and eyes`;
};
