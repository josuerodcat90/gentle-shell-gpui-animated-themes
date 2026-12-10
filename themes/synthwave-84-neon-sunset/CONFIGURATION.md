# SynthWave 84 Neon Sunset Configuration

All customizable scene parameters are available at the beginning of `synthwave-84-neon-sunset.js`.

## Default configuration

```javascript
const ANIMATION_SPEED = 1.1;
const BLUR_AMOUNT = 0.1;
const SUN_VERTICAL_OFFSET = 0.05;
const SUN_GLOW_COLOR = '#c32051';
const SUN_GLOW_AMOUNT = 0.25;
const SUN_GLOW_SIZE = 0.04;
```

## Available settings

| Parameter | Default | Description |
|---|---|---|
| `ANIMATION_SPEED` | `1.1` | Controls the overall animation speed. |
| `BLUR_AMOUNT` | `0.1` | Controls the visual softness of the scene. |
| `SUN_VERTICAL_OFFSET` | `0.05` | Adjusts the vertical position of the sun. |
| `SUN_GLOW_COLOR` | `#c32051` | Sets the color of the solar glow. |
| `SUN_GLOW_AMOUNT` | `0.25` | Controls the intensity of the solar glow. |
| `SUN_GLOW_SIZE` | `0.04` | Controls the extension of the solar glow. |

Changes are automatically detected by Gentle Shell Desktop through its theme hot-reload mechanism.

Keep `background.speed` set to `1` in the JSON file to avoid applying an additional animation speed multiplier.
