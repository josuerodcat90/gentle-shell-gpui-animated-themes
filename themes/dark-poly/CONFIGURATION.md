# Dark Poly Configuration

Edit the constants at the top of `dark-poly.js` (or inside `background.sceneCode` in the imported theme).

| Setting | Default | Description |
| --- | --- | --- |
| `ANIMATION_SPEED` | `1.0` | Animation speed; 0 pauses the scene. |
| `WAVE_HEIGHT` | `0.6` | Wave height in world units (0–1.1). |
| `MESH_DENSITY` | `24` | Nominal mesh density (12–36). Higher values cost more. |
| `BASE_COLOR` | `#151515` | Terrain base color, in six-digit hex. |
| `LIGHT_COLOR` | `#ffffff` | Light color, in six-digit hex. |
| `LIGHT_INTENSITY` | `0.8` | Diffuse and specular intensity (0–2). |
| `AMBIENT_LIGHT` | `0.15` | Ambient light (0–1). |
| `BLUR_AMOUNT` | `0.1` | Contrast softening (0–1), not optical or Gaussian blur. |

Keep `background.speed` at `1` to avoid double scaling. The animation uses stable world-space vertices and continuous wave functions rather than a timed video loop. The UI palette is independent of the scene colors.
