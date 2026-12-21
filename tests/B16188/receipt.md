# B16188 — Visibility and consent at the keys offer

On AG 05715a6692cdd1bdd87539dad0bbc3156bfc9887, both simulated readers staked the ring when their first open sample was obscured or was the first visible sample after a hidden interval. These four outcomes contradict the diagnostic no-stake expectation. The run timed out before Vitest totals or the last tracked control. This is an observation of the stock session adapter with emulated callbacks, not a measurement of how often real hardware supplies these frames.

Live keys.offer, seed 5, starts at 49517 after the offer at 49516, deadline 50716. Each traced row held the same source, no viewer gap, no hand loss and no press commands. Grip closed and acquired the keys at 49599; the ring was over the line at 49653. The ordinary controller squeeze went from 0.923077 to 0; the 25-joint hand's pinch from 0.834631 to 0. Both yielded the same release position [-0.0014555, 0.89447335, 0.0462588].

| Session callbacks | Readers observed | Blocked ticks | Release and intent | Reading | stake_keys and keys_staked |
|---|---|---|---:|---:|---:|
| Visible throughout | Controller and joints | None | 49665 | 49684 | 49756 |
| Open while visible-blurred, visible again at 49668 | Controller and joints | 49665–49668 | 49665 | 49684 | 49756 |
| Hidden then visible between samples, first sample open | Controller and joints | 49665 | 49665 | 49684 | 49756 |
| Same visibility interruption, closed for 12 more ticks | Controller only | 49665 | 49677 | 49696 | 49768 |

Runs on 2026-12-21 UTC, no retries. Stock sources unchanged, 15/15 checked external copies each time. The three logs retain terminal codes and the original command output. Test blob SHA-256 as run: 6c8e05b95cc0bfce625a55ece22de13d637cf0ebcd5db97d16d3ac9fe5e63d8e.

| Start | UTC | Estimate / ceiling (s) | Elapsed (s) | Free bytes before | Outcome |
|---|---|---:|---:|---:|---|
| Setup | 10:27:51 | 120 / 240 | 1.606 | 17338146816 | Exact pinned AG, pipeline and prerequisites present |
| Focused diagnostic | 10:28:19 | 180 / 360 | 358.194 | 17337962496 | Watchdog exit 124 (358 s plus 2 s kill allowance), seven traces, no suite verdict |
| Typecheck | 10:34:20 | 40 / 80 | 8.611 | 17314021376 | Exit 0, npm run typecheck 8.247 s |
