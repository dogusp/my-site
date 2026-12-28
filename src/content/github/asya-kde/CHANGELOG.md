## [3.0.0] - 2026-12-28

### Changed

- The theme is called **Asya KDE** (it was my-kde): the global themes in System Settings, every file,
  widget and setting, and the repository, github.com/dogusp/asya-kde (the old address leads there). The
  first `./install.sh` moves an install made under the old name: panels, widgets, the chosen variant and
  accent and the settings `--uninstall` puts back are kept, and the old files are removed. A themed login
  screen moves with `./install.sh --system`. Open JetBrains IDEs and VS Code take the renamed theme when
  they are started again.

### Fixed

- A second `./install.sh` in a row no longer writes the GTK and application files again.

## [2.9.0] - 2026-12-23

### Added

- A task bar at the bottom: the open windows side by side, each a pill with its icon and title, on a
  bar like the top one. A click goes to the window (or minimises the one in use), a middle click
  closes it, a right click offers minimise, maximise and close. New layouts bring it; on the panels
  you have, `./install.sh --task-bar` adds it and `--no-task-bar` takes it away.

### Changed

- Folders follow the accent; a folder given a colour in Dolphin keeps it.
- App icons stand on neutral grey frames, and their own colours are Apple's system colours. The old
  palette's blue cast is gone from the whole set; brand logos are unchanged.
- The bar's status icons (Wi-Fi, Bluetooth, sound, microphone, Night Light...) are one colour. A
  connected Bluetooth device shows as two dots beside the mark.
- Text fields stand out from buttons: white in the light variant, darker in the dark one, in a soft
  shadow.
- Sliders and progress bars, the Control Center's round buttons included, take the same control blue
  as switches and check boxes.
- The window buttons stand 5 px from the window's right edge, as from its top (10 before), in KWin's
  title bars (after the next login) and in Firefox.
- A chip's remove button is the small x in a faint circle, as every tab's close.
- The usage text on the bar is 9 pt (it was about 8).

### Fixed

- Switching between dark and light, in the Control Center or in System Settings, reaches the windows that
  are open: Dolphin's path field and pressed buttons, tabs, fields and switches kept the other variant's
  colours until the app was restarted. GTK4 windows and Konsole's tab bar switch too. Programs already
  open when this version is installed need one restart. Text in open Kate and KWrite windows and GTK3
  apps still change at their next start.
- The installer says when the login screen's older copy still puts its icons on the desktop
  (`./install.sh --system` brings it up to date).

