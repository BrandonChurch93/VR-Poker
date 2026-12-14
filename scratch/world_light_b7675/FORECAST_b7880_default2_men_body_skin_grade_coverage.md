# B7880 Default Paper 2 Forecast: `MEN_BODY_SKIN_GRADE` Spatial Coverage & Cross-Talk Across Donnie, Sal, and Vince GLBs

Date: 2026-12-14 (~2:18 PM MST)
Order: B7880 Item 5 (forecast pushed first, by file, no start, nothing typed)

## Forecasts (`RECKONED` before reading `sal-body.rough.glb` and `vince-body.rough.glb` vertex coordinates)
1. **Cross-talk (`F1`)**: `0` skin vertices of Sal or Vince enter Donnie's `bsDonnieL` / `bsDonnieR` spatial zones, and `0` skin vertices of Donnie enter Sal's or Vince's hand/neck zones.
2. **Sal head/neck vs `bsNearFelt` (`F2`)**: `0` Sal head/neck skin vertices lie at `world_y < 1.02 m`; `100%` of Sal's seated hand/wrist skin vertices (`y < 0.94 m`) receive `bsNearFelt = 1.0`.
3. **Vince head/neck vs `bsNearFelt` (`F3`)**: `0` Vince head/neck skin vertices lie at `world_y < 1.02 m`; `100%` of Vince's seated hand/wrist skin vertices (`y < 0.94 m`) lie below `1.02 m`.
4. **Mixed-vertex triangles (`F4`)**: `sal-body.rough.glb` has `0` mixed (`0 < bsMask < 1` or mixed-vertex) triangles on its painted mesh, matching Donnie (`0/8,362`) and Vince (`0/6,456`).
