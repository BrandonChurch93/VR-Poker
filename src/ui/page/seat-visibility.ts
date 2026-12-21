// WebGL loss holds speech on either display. Only desktop play follows tab visibility;
// an immersive session can keep drawing while its flat document is hidden.
export function watchSeatVisibility(
  desktop: () => boolean,
  visibility: ((hidden: boolean) => Promise<boolean>) & {
    retryStart?: () => Promise<boolean>;
    needsGesture?: () => boolean;
  },
  context?: { canvas: EventTarget; lost: () => boolean; xrSeated?: () => boolean },
): () => void {
  const visit = new AbortController();
  const { signal } = visit;
  let request = 0;
  let retry = false;
  // The stage registered its handlers before this visit, so its hold already reflects the event.
  const paused = () => document.hidden || context?.lost() === true;
  const sync = (trustedRetry = false) => {
    const id = ++request;
    retry = false;
    if (signal.aborted || !desktop()) return;
    const hidden = paused();
    const result = trustedRetry && !hidden ? (visibility.retryStart?.() ?? visibility(false)) : visibility(hidden);
    void result.then((ok) => {
      // A late refusal must not arm a retry after leaving or hiding again.
      if (id === request && !signal.aborted && !hidden && !ok && !paused() && desktop()) retry = true;
    });
  };
  const press = (event: Event) => {
    if (!event.isTrusted || ("repeat" in event && event.repeat) || paused() || !desktop()) return;
    if (retry || visibility.needsGesture?.()) sync(true);
  };
  const changed = () => sync();
  const graphicsChanged = () => {
    if (signal.aborted) return;
    if (context?.xrSeated?.()) {
      // The existing owner alone may wake its suspended audio clock. Never
      // borrow a desktop gesture or a hidden tab's state for the headset.
      void visibility(context.lost());
    } else sync();
  };
  document.addEventListener("visibilitychange", changed, { signal });
  context?.canvas.addEventListener("webglcontextlost", graphicsChanged, { signal });
  context?.canvas.addEventListener("webglcontextrestored", graphicsChanged, { signal });
  window.addEventListener("pointerdown", press, { capture: true, signal });
  window.addEventListener("keydown", press, { capture: true, signal });
  if (context?.lost()) graphicsChanged(); // Loss can precede attachment.
  else sync(); // The tab may have gone away while the opening lines were loading.
  return () => visit.abort();
}
