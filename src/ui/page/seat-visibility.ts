// One visit to the desktop table. Unlike blur (which only releases controls),
// hiding the page pauses the clock that owns speech and the room's sounds.
export function watchSeatVisibility(
  desktop: () => boolean,
  visibility: (hidden: boolean) => Promise<boolean>,
): () => void {
  const visit = new AbortController();
  const { signal } = visit;
  let request = 0;
  let retry = false;
  const sync = () => {
    const id = ++request;
    retry = false;
    if (signal.aborted || !desktop()) return;
    const hidden = document.hidden;
    void visibility(hidden).then((ok) => {
      // A late refusal must not arm a retry after leaving or hiding again.
      if (id === request && !signal.aborted && !hidden && !ok && !document.hidden && desktop()) retry = true;
    });
  };
  const press = (event: Event) => {
    if (retry && event.isTrusted && !document.hidden) sync();
  };
  document.addEventListener("visibilitychange", sync, { signal });
  window.addEventListener("pointerdown", press, { capture: true, signal });
  window.addEventListener("keydown", press, { capture: true, signal });
  sync(); // The tab may have gone away while the opening lines were loading.
  return () => visit.abort();
}
