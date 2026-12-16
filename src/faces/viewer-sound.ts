import { canFetchLooseAudio, fetchPackedAudio } from "../core/packs";

type ViewerManifest = {
  items: Record<string, { pieces?: { file: string }[] }>;
  sets: Record<string, { dir: string; ext: string; mime?: string }>;
};

// The face viewer plays just one line, unlike the table's mixer. A new
// request owns its own clock and URL. A late decode must never stop the
// replacement, start a second voice, or move its face.
export function viewerSound(base: string) {
  let manifest: ViewerManifest | undefined;
  let current: HTMLAudioElement | null = null;
  let url: string | null = null;
  let generation = 0;
  function release() {
    if (current) {
      current.onended = null;
      current.pause();
      current = null;
    }
    if (url) URL.revokeObjectURL(url);
    url = null;
  }
  function stop() {
    generation++;
    release();
  }
  async function play(id: string): Promise<"playing" | "silent" | "cancelled"> {
    stop();
    const request = generation;
    try {
      const data: ViewerManifest = manifest ?? await (await fetch(`${base}audio/manifest.json`)).json();
      if (request !== generation) return "cancelled";
      manifest = data;
      const piece = data.items[id]?.pieces?.[0]?.file;
      if (!piece) return "silent";
      for (const set of Object.values(data.sets)) {
        const path = `${base}audio/${set.dir}/${piece}.${set.ext}`;
        try {
          const bytes = await fetchPackedAudio(path);
          if (request !== generation) return "cancelled";
          const available = !!bytes || await canFetchLooseAudio(path);
          if (request !== generation) return "cancelled";
          if (!available) continue;
          if (bytes) {
            const type = set.mime ?? (set.ext === "mp3" ? "audio/mpeg" : "audio/ogg");
            url = URL.createObjectURL(new Blob([bytes], { type }));
          }
          const audio = new Audio(url ?? path);
          current = audio;
          audio.onended = () => { if (current === audio) release(); };
          await audio.play();
          return request === generation ? "playing" : "cancelled";
        } catch {
          if (request !== generation) return "cancelled";
          release();
        }
      }
    } catch {
      // Missing manifest: preserve the animation on its own clock.
    }
    return request === generation ? "silent" : "cancelled";
  }
  return { play, stop, get audio() { return current; } };
}
