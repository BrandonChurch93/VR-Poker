# B7090 (1) By-File Inventory Rule & Forecast (No Start, No `src/` Edit)

Headset: UNKNOWN.

- Method: Purely static by-file inspection (`rg` + read-only Node metadata scan of `src/` and asset GLB/texture headers on disk; zero browser starts, zero `src/` edits).
- Rule: Group every shader-program source (`MeshStandardMaterial`, `MeshPhysicalMaterial`, `MeshBasicMaterial`, `ShaderMaterial`, `SpriteMaterial`, GLB materials, `Sampler`, shadows) and every texture upload source (GLB embedded textures, `CanvasTexture`, `DataTexture`, `PMREM`, `Sampler` FBOs, procedural maps) by caller/subsystem, with counts, sizes where files give them, and duplicate names; mark anything only determinable at runtime as NOT READ BY FILE.
- Forecast & bound (static scan): `10 s` forecast, `15 s` outer bound.
