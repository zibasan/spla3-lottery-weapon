<p align="center">
  <img src=".github/readme/header.png">
</p>

<h1 align="center">ブキみくじ<br>Weapon Lottery</h1>

<p align="center">
  <b>A web app for drawing weapons from Splatoon 3</b>
</p>

<p align="center">
  <a href="#demo">Demo</a>・
  <a href="#features">Features</a>・
  <a href="#how-to-use">How to Use</a>・
  <a href="#history">History</a>・
  <a href="#copy-post-and-share-results">Share Result</a>・
  <a href="#advanced-settings">Advanced Settings</a>・
  <a href="#supported-environments">Supported Environments</a>・
  <a href="#contributing">Contributing</a>
</p>

<p align="center">
  🌐 <a href="README.md">日本語</a>・English
</p>

<p align="center">
  <a href="https://github.com/zibasan/spla3-lottery-weapon/stargazers"><img alt="stars" src="https://img.shields.io/github/stars/zibasan/spla3-lottery-weapon?style=flat-square&logoColor=%23ffd700&color=%23ffd700&labelColor=23272e"></a>
  <a href="https://github.com/zibasan/spla3-lottery-weapon/network/members"><img alt="forks" src="https://img.shields.io/github/forks/zibasan/spla3-lottery-weapon?style=flat-square&color=%2387ceeb&labelColor=23272e"></a>
  <a href="https://github.com/zibasan/spla3-lottery-weapon/releases"><img alt="releases" src="https://img.shields.io/github/v/release/zibasan/spla3-lottery-weapon?display_name=release&style=flat-square&color=%23e9967a&labelColor=23272e"></a>
  <a href="LICENSE"><img alt="license" src="https://img.shields.io/github/license/zibasan/spla3-lottery-weapon?style=flat-square&color=%2320b2aa&labelColor=23272e"></a>
  <a href="https://spla3-lottery-weapon.pages.dev/"><img src="https://img.shields.io/badge/App-CF%20Pages?style=flat-square&logo=cloudflarepages&labelColor=23272e&color=%234169e1" alt="app" /></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-v19-blue?style=flat-square&logo=react&labelColor=23272e" alt="react"/>
  <img src="https://img.shields.io/badge/TypeScript-7.0.2-6495ed?style=flat-square&logo=typescript&labelColor=23272e" alt="typescript" />
  <a href="https://github.com/zibasan/spla3-lottery-weapon/commits/main/"><img src="https://img.shields.io/github/last-commit/zibasan/spla3-lottery-weapon?style=flat-square&labelColor=23272e&color=da70d6" alt="last commit" /></a>
</p>

## Download

| OS      | Format                              | File name                                                                              | Link                                                                            |
| ------- | ----------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Windows | Installer (`.exe`)                  | `Weapon-Loterry-Setup-[version]-x64.exe`                                               | **[Download](https://github.com/zibasan/spla3-lottery-weapon/releases/latest)** |
|         | Portable (no installation required) | `Weapon-Loterry-[version]-x64.exe`                                                     | **[Download](https://github.com/zibasan/spla3-lottery-weapon/releases/latest)** |
| macOS   | Apple Silicon / Intel (`.dmg`)      | `Weapon-Loterry-Setup-[version]-x64.dmg`<br>`Weapon-Loterry-Setup-[version]-arm64.dmg` | **[Download](https://github.com/zibasan/spla3-lottery-weapon/releases/latest)** |
| Linux   | AppImage                            | `Weapon-Loterry-Setup-[version]-x86_64.AppImage`                                       | **[Download](https://github.com/zibasan/spla3-lottery-weapon/releases/latest)** |

> [!INFO]
>
> - Previous versions and all available files can be found in [Releases](https://github.com/zibasan/spla3-lottery-weapon/releases/).
> - `.blockmap` and `.yml` files are required for features such as automatic updates. You do not need to download them.

> [!CAUTION]
> When launching the Windows installer or portable version, you may see a message saying "**`Windows protected your PC`**".
>
> If this happens, click `More info`, then click **`Run anyway`**.\
> <span style="border-bottom: solid 2px">※ If you do not trust the application, click `Don't run` instead.</span>
>
> <img src=".github/readme/smartscreen_en.png" alt="smartscreen_en" height="300" />
>
> You may also be prevented from launching the application by **Smart App Control** or your antivirus software.\
> In such cases, please take appropriate measures, such as **adding this application to your exclusions**.

> [!NOTE]
>
> This README contains screenshots from both older and newer versions of the app. The overview screenshot below shows the latest overall layout.

---

## Demo

<p align="center">
  <h3 align="center">🔗 <b><a href="https://spla3-lottery-weapon.pages.dev/">Open the app (CF Pages)</a></b></h3>
</p>

<p align="center">
  <h3 align="center">Overview</h3>
  <img src=".github/readme/overview_en.png" alt="overview" />
</p>

<p align="center">
  <h3 align="center">Drawing animation</h3>
  <img src=".github/readme/drawing.gif" alt="drawing" />
</p>

## Features

- 🎲 Draw **weapons for multiple players** at once

- ♻️ **Redraw** weapons for individual players

- 🔒️ **Lock lottery results** to prevent accidental redraws

- 🚫 **Exclude weapons** from the draw

- 🔍 Filter weapons by **category / variant**

- 📜 **Three drawing rules**
  - 🎲 **Random**: Draw weapons randomly
  - 🔍 **Weapon category**: Draw one weapon category, then draw each player's weapon from that category
  - 🔫 **Variety weapons**: Draw weapons so that every player gets a different weapon category

- 🎬 **Drawing animation**: Can be enabled or disabled, with optional sound

- ↩️ **Drawing history**: Saves the conditions and results of the last 10 draws

- 👥 **Templates**: Save player lists and drawing settings

- 🔗 **Share drawing conditions and results via URL**

- 💾 **Save drawing results as images**

- 📋️ **Copy results as Markdown or plain text**

- 🌐 **Japanese / English** support

- 🎛️ **PWA** support

## How to Use

> [!NOTE]
> The layout changes depending on whether you access the app from a PC or a smartphone.
>
> <h3 align="center">PC Ver.</h3>
> <img src=".github/readme/overview_en.png" alt="PC Layout"/>
> <h3 align="center">Smartphone Ver.</h3>
> <img src=".github/readme/smartphone_en.png" alt="Smartphone Layout" height="350" />

1. Open the **[app](https://spla3-lottery-weapon.pages.dev/)**.

2. **PC:** Choose the drawing conditions from the menu on the left.\
   **Smartphone:** Choose the drawing conditions from the displayed screen.

3. Press `Draw weapons for N players!` / `Draw!` to draw weapons.

> [!TIP]
> On PC, you can press Enter to draw when no button is focused.

4. Press `Draw weapons for N players!` / `Draw!` again to redraw.

5. **PC:** Change the drawing conditions from the menu on the left to redraw with different conditions.\
   **Smartphone:** Press `Settings` in the bottom-left to open the drawing condition menu, then change the conditions and redraw.

> [!NOTE]
> Press the button (↓) on the right side of a result to redraw the weapon for an individual player.
>
> <figure>
>    <img src=".github/readme/redraw_button.png" alt="redraw button"/>
>    <figcaption align="left"><em>Redraw button</em></figcaption>
> </figure>

## Locking Lottery Results

Press the **result lock button** to the left of the draw button to lock the current results and **prevent accidental redraws**.

<figure>
  <img src=".github/readme/lock_result.png" alt="result lock button">
  <figcaption align="left"><em>Result lock button</em></figcaption>
</figure>

The lock button turns red when the results are locked.

<figure>
  <img src=".github/readme/locked_result.png" alt="locked result button">
  <figcaption align="left"><em>Locked result button</em></figcaption>
</figure>

To unlock the results, **press and hold the button**.

## History

Press the **History button** in the top-right corner to open the history menu.

> [!TIP]
> The number displayed at the top-right of the History button shows the number of saved history entries.

<figure>
   <img src=".github/readme/history.png" alt="history button"/>
   <figcaption align="left"><em>History button</em></figcaption>
</figure>

Select a history entry to restore its **drawing conditions and results** and draw again.\
Up to **10 entries** are saved in the history.

## Copy, Post, and Share Results

From the share area above the drawing results, you can:

- Save the results as an image

- Copy the results as text (Markdown / plain text)

- Post the results to X (formerly Twitter)

<figure>
   <img src=".github/readme/share_area.png" alt="share area"/>
   <figcaption align="left"><em>Share area</em></figcaption>
</figure>

> [!NOTE]
> On the smartphone version, you can save the results as an image using the button (↓) at the top.
>
> <figure>
>    <img src=".github/readme/download_image_btn.png" alt="smartphone download button"/>
>    <figcaption align="left"><em>Download button on smartphone</em></figcaption>
> </figure>

> [!TIP]
> Copying the results as Markdown makes them easier to read when pasted into Discord or similar services.
>
> <figure>
>    <img src=".github/readme/discord_markdown_img.png" alt="discord markdown image"/>
>    <figcaption align="left"><em>Example of Markdown results pasted into Discord</em></figcaption>
> </figure>

When you save the results as an image, an image like the following will be saved.

<figure>
   <img src=".github/readme/weapon_result.png" alt="saved result image"/>
   <figcaption align="left"><em>Saved result image</em></figcaption>
</figure>

You can also copy/share a link for **sharing the drawing conditions and results** from the share menu at the top.

<figure>
   <img src=".github/readme/share_button.png" alt="share button"/>
   <figcaption align="left"><em>Share button</em></figcaption>
</figure>

## Advanced Settings

Press the settings button (↓) at the top to open the advanced settings.

<figure>
   <img src=".github/readme/settings_button.png" alt="settings button"/>
   <figcaption align="left"><em>Advanced settings button</em></figcaption>
</figure>

### Settings

#### Excluded Weapons

- Click a weapon name to exclude that weapon from the draw.

- Press `Clear all exclusions` to clear all excluded weapons.

#### Player List

| Setting                     | Description                                                                                                                          |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Save player list in browser | When enabled, the players from the most recent draw are saved in the browser and automatically shown the next time you open the app. |

#### Templates

- You can save the current player list or drawing settings as a template.

- Enter a template name and press the save button on the right. The saved template will then appear below.

#### Drawing Animation

| Setting                      | Description                                                                             |
| ---------------------------- | --------------------------------------------------------------------------------------- |
| Enable drawing animation     | When enabled, an animation plays during a draw. Press the draw button again to skip it. |
| Animation length             | Adjusts the length of the animation.                                                    |
| Play drawing animation sound | When enabled, sound plays during the animation.                                         |
| Volume                       | Adjusts the volume of the drawing animation sound.                                      |

## Supported Environments

※ Only environments that have been tested are listed.\
※ All software was updated to the latest version at the time of testing.

### PC (Windows 11 26H2 (26300.9550))

- [x] Google Chrome

- [x] Microsoft Edge

### Smartphone (Android 17)

- [x] Google Chrome

### PC / Smartphone

- PWA (Progressive Web App)

> [!NOTE]
> With a PWA, you can access the app directly from your home screen, taskbar, etc.
> For instructions on how to install a PWA, [please check the relevant instructions as needed.](https://www.google.com/search?q=pwa+install+how+to)

## Contributing

If you have a feature request or would like to contribute to this app, feel free to let us know through **[Pull Requests](https://github.com/zibasan/spla3-lottery-weapon/pulls) or [Issues](https://github.com/zibasan/spla3-lottery-weapon/issues)**.\
For more information, please see **[CONTRIBUTING.md](CONTRIBUTING.en.md)**.

## Current Version

<a href="https://github.com/zibasan/spla3-lottery-weapon/releases"><img alt="releases" src="https://img.shields.io/github/v/release/zibasan/spla3-lottery-weapon?display_name=release&style=flat-square&color=%23e9967a&labelColor=23272e"></a>

## Tech Stacks

- React

- Vite

- Tailwind CSS

- TypeScript

## License

[MIT License](LICENSE)

## Disclaimer

This is a fan-made application for drawing weapons from "Splatoon 3".\
It is not officially endorsed or approved by Nintendo Co., Ltd. or its affiliates.
