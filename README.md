# Gentle Shell GPUI Animated Themes

A collection of animated themes for **Gentle Shell GPUI (Gentle Shell Desktop, or GSD)**.

## Contents

- [SynthWave 84 Neon Sunset](#synthwave-84-neon-sunset)
  - [Features](#features)
  - [Customization](#customization)
  - [Technical details](#technical-details)
  - [Compatibility](#compatibility)
  - [Credits](#credits)
- [Dark Poly](#dark-poly)
  - [Features](#features-1)
  - [Customization](#customization-1)
  - [Technical details](#technical-details-1)
  - [Compatibility](#compatibility-1)
  - [Credits](#credits-1)
- [Installation](#installation)
  - [Import the theme](#option-1-import-the-theme)
  - [Manual installation](#option-2-manual-installation)
- [License](#license)
- [Links](#links)

## SynthWave 84 Neon Sunset

The first theme in this collection is inspired by the SynthWave ’84 color palette and the Neon Sunset wallpaper from Wallpaper Engine. It features a retro-futuristic landscape with procedural mountains, a moving neon grid, an animated sunset and customizable lighting effects.

<p align="center">
  <img src="assets/synthwave-84-neon-sunset-preview.gif" alt="Animated preview of the SynthWave 84 Neon Sunset theme">
</p>

The theme files are in [`themes/synthwave-84-neon-sunset/`](themes/synthwave-84-neon-sunset/). See [Installation](#installation) for setup instructions.

### Features

- Procedurally generated and animated mountains.
- Perspective grid with cyan-to-magenta color transitions.
- Animated sunset with descending horizontal stripes.
- Customizable solar glow with individual horizontal bloom effects.
- Adjustable animation speed and visual softness.
- Responsive scene that adapts to the window size.
- Native Gentle Shell Desktop theme integration.
- No external dependencies.

### Customization

See the [SynthWave 84 Neon Sunset configuration guide](themes/synthwave-84-neon-sunset/CONFIGURATION.md).

### Technical details

The scene is rendered procedurally using JavaScript and the native Gentle Shell Desktop scene API.

The animation does not rely on video files, animated GIFs, external textures or additional dependencies.

The blur effect is a visual approximation rather than a Gaussian blur filter. The scene uses a custom glow implementation to maintain visual consistency across changes to the GSD rendering engine.

### Compatibility

Developed and visually tested on Windows.

Compatibility with macOS and Linux has not been independently verified.

Performance may vary depending on hardware, window resolution and the selected Scene Motion setting.

### Credits

- [SynthWave ’84](https://github.com/robb0wen/synthwave-vscode) by Robb Owen: original color scheme inspiration.
- [Neon Sunset for Wallpaper Engine](https://steamcommunity.com/sharedfiles/filedetails/?id=1548688862): original visual and shader inspiration.
- [Gentleman Programming](https://github.com/Gentleman-Programming): Gentle Shell Desktop and its animated scene engine.

This theme is an independent community adaptation and is not an official release of Gentle Shell Desktop.

This adaptation incorporates algorithms from the original Neon Sunset wallpaper. Redistribution remains subject to the original project's licensing terms.

## Dark Poly

A procedural low-poly animated theme featuring dark triangular surfaces that rise and fall, with perspective projection, per-face lighting and metallic reflections.

<p align="center">
  <img src="assets/dark-poly-preview.gif" alt="Animated preview of the Dark Poly theme">
</p>

The theme files are in [`themes/dark-poly/`](themes/dark-poly/). See [Installation](#installation) for setup instructions.

### Features

- Continuously animated low-poly terrain.
- Perspective projection and per-face lighting.
- Customizable colors, lighting, animation speed and mesh density.
- No video, GIF, texture or external dependency is required to render the scene.

### Customization

See the [Dark Poly configuration guide](themes/dark-poly/CONFIGURATION.md).

### Technical details

The scene uses the Gentle Shell Desktop JavaScript scene API and approximates 3D occlusion with depth-sorted opaque triangles. Its blur setting softens contrast rather than applying optical or Gaussian blur.

### Compatibility

The original theme documentation reports syntax checks and 120 simulated frames across five window sizes in Node.js. Actual Gentle Shell Desktop rendering and QuickJS performance remain to be tested. Try Smooth scene motion and lower mesh density if necessary.

### Credits

Inspired by [Poly Floor](https://steamcommunity.com/sharedfiles/filedetails/?id=887105672), published on Steam Workshop by galunga. The Workshop description credits [FootageCrate](https://footagecrate.com/) as the original source. Dark Poly is an independent procedural recreation; no video frames, textures or shader source from the reference are included. Check the original asset's terms before distributing that asset. This is not an official Gentle Shell Desktop theme.

## Installation

### Option 1: Import the theme

1. Open Gentle Shell Desktop.
2. Go to Configuration > Appearance > Themes.
3. Click Import.
4. Select the theme's `.gentletheme` file.
5. Select the imported theme.

### Option 2: Manual installation

Copy the theme's `.json` file and its accompanying `.js` scene file, if provided, into the Gentle Shell Desktop themes directory.

The default themes directory depends on your operating system:

- Windows: `%APPDATA%\gentle-shell-gpui\themes`
- macOS: `~/Library/Application Support/gentle-shell-gpui/themes`
- Linux: `${XDG_DATA_HOME:-~/.local/share}/gentle-shell-gpui/themes`

If `GENTLE_SHELL_GPUI_DATA_DIR` is set, use its `themes` subdirectory instead. Use one installation method per theme, not both. Manual installation is recommended if you want to customize the animation.

## License

Licensing and redistribution terms may differ between themes. Check each theme's credits and any applicable licensing information before redistributing it.

## Links

- [Gentle Shell](https://github.com/Gentleman-Programming/gentle-shell): the terminal workspace.
- [Gentle Shell GPUI](https://github.com/Gentleman-Programming/gentle-shell-gpui): the desktop application that supports these themes.