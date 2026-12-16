# Ashen Marches

Hold the keep. Take back the land from the dead.

A medieval zombie apocalypse strategy game that runs in the browser, with mouse and touch controls.

## Play

- Open `index.html` in a web browser. It works offline: the fonts are in `fonts/`.
- Press F11 for full screen.

## Windows builds

The `desktop/` folder holds the files for the Windows versions:

- `desktop/lite/lite.nsi`: a small installer (under 1 MB) that opens the game in a Microsoft Edge app window. Build it with `makensis` after copying `index.html`, `fonts.css`, `fonts/` and `desktop/build/icon.ico` next to it (the game files go in a `game/` folder).
- `desktop/package.json`, `main.js`, `installer.nsi`: a full Electron app (about 117 MB). Run `python3 make_game.py`, then `npx electron-builder --win nsis --x64`, then `makensis installer.nsi`.

Saves are kept in the browser (or app) on each device.

## Automatic builds (Windows and Linux)

Every change to the game on `main` makes GitHub build a new Windows installer, a Linux AppImage and a no-install zip (see `.github/workflows/windows.yml`). They appear together under **Releases** on the repository page. You can also start a build by hand from the **Actions** tab: pick "Build PC versions", then **Run workflow**.

On Linux: download the `.AppImage`, make it runnable (right-click, Properties, "Allow executing as program", or `chmod +x`), then double-click it. Some distributions need `libfuse2` installed first.

## Updates for players

The Windows app and the Linux AppImage check this repository's latest release each time it starts. If there's a newer version, it downloads it quietly, then a pop-up tells the player it's ready with two choices: "Restart now", or "Later" (it then installs when they close the game). This only works for other people once the repository is public; while it's private, the check quietly does nothing for them.
