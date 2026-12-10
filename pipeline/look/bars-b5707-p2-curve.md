# B5707 (2) Bars — Sal Brow-Band Forward-Pitch Curve (0.048 to 0.100)

Base commit: `b581e6db7` (tip stays `0.36`, NOT MET; no test file edited).
Scope: ONE scratch trial in `src/world/lights.ts` alone, Sal's brow lines alone (`mix(0.048, 0.100, smoothstep(0.10, 0.50, max(0.0, -vSalHeadFwdY)))`).

## Bars & Pre-Build Forecasts (exact y2 brow-to-lid band over cheek, bar `0.610..0.956` on both eyes)

1. `film  rest_close` (`s = 0.048`): forecast `0.75, 0.76` — bar `0.610..0.956`
2. `rough rest_close` (`s = 0.048`): forecast `0.65, 0.70` — bar `0.610..0.956`
3. `film  seat_rest` (`s = 0.048`): forecast `0.74, 0.76` — bar `0.610..0.956`
4. `rough seat_rest` (`s = 0.048`): forecast `0.64, 0.70` — bar `0.610..0.956`
5. `film  laugh_peak_close` (`s = 0.048`): forecast `0.81, 0.62` — bar `0.610..0.956`
6. `rough laugh_peak_close` (`s = 0.048`): forecast `0.81, 0.93` — bar `0.610..0.956`
7. `film  cards_close` (`s = 0.100`): forecast `0.78, 0.85` — bar `0.610..0.956`
8. `rough cards_close` (`s = 0.100`): forecast `0.75, 0.87` — bar `0.610..0.956`
9. Lamp out `0 px` differ; Vince's and Donnie's faces `0 px` differ.
10. Monotonic, stepless function of head forward pitch alone (`0.048` upright -> `0.100` at cards).
