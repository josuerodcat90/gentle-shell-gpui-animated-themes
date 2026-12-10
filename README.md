# Gentle Shell GPUI Animated Themes

A collection of animated themes for **Gentle Shell GPUI (Gentle Shell Desktop, or GSD)**.

## Contents

- [SynthWave 84 Neon Sunset](#synthwave-84-neon-sunset)
  - [Features](#features)
  - [Customization](#customization)
  - [Technical details](#technical-details)
  - [Compatibility](#compatibility)
  - [Credits](#credits)
- [Installation](#installation)
  - [Import the theme](#option-1-import-the-theme)
  - [Manual installation](#option-2-manual-installation)
- [License](#license)
- [Links](#links)

## SynthWave 84 Neon Sunset

The first theme in this collection is inspired by the SynthWave ’84 color palette and the Neon Sunset wallpaper from Wallpaper Engine. It features a retro-futuristic landscape with procedural mountains, a moving neon grid, an animated sunset and customizable lighting effects.

![Animated preview of the SynthWave 84 Neon Sunset theme](assets/synthwave-84-neon-sunset-preview.gif)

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

If `GENTLE_SHELL_GPUI_DATA_DIR` is set, use its `themes` subdirectory instead. This installation method is recommended if you want to customize the animation.

## License

Licensing and redistribution terms may differ between themes. Check each theme's credits and any applicable licensing information before redistributing it.

## Links

- [Gentle Shell](https://github.com/Gentleman-Programming/gentle-shell): the terminal workspace.
- [Gentle Shell GPUI](https://github.com/Gentleman-Programming/gentle-shell-gpui): the desktop application that supports these themes.